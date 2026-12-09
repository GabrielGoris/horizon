import { lazy, Suspense, useDeferredValue, useEffect, useLayoutEffect, useRef, useState, type TouchEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { getCustomCategoryKey } from "../../utils/categoryLayout";
import { Header } from "../../components/Header";
import { Sidebar } from "../../components/Sidebar";
import { warmGameCatalog } from "../../services/gameCatalogService";
import { CategorySection } from "./components/CategorySection";
import { CustomCategorySection } from "./components/CustomCategorySection";
import { OverviewSection } from "./components/OverviewSection";
import { CATEGORIES } from "./consts";
import { useCategoryNavigation } from "./hooks/useCategoryNavigation";
import { useOverviewData } from "./hooks/useOverviewData";
import { useCustomCategories } from "./hooks/useCustomCategories";
import { useCustomLibraryWorkspace } from "./hooks/useCustomLibraryWorkspace";
import { useLibraryPage } from "./hooks/useLibraryPage";
import { useLibraryFilters } from "./hooks/useLibraryFilters";
import { useMediaCollection } from "./hooks/useMediaCollection";
import { useWishlistPriority } from "./hooks/useWishlistPriority";
import { useCustomWishlistPriority } from "./hooks/useCustomWishlistPriority";
import { useRecommendationInbox } from "./hooks/useRecommendationInbox";
import { useRecommendationsModal } from "./hooks/useRecommendationsModal";
import type { InitialScreenProps } from "./types";
import type { MediaItem } from "../../types";
import { getMediaStatusLabel, getMediaStatusOptions } from "../../consts/mediaStatus";
import { QuickActions } from "../../components/QuickActions";
import { t } from "../../i18n/index.ts";

const AddMediaDialog = lazy(() => import("../../components/AddMediaDialog").then((module) => ({ default: module.AddMediaDialog })));
const DeleteMediaDialog = lazy(() => import("../../components/DeleteMediaDialog").then((module) => ({ default: module.DeleteMediaDialog })));
const loadMediaDossier = () => import("../../components/MediaDossier").then((module) => ({ default: module.MediaDossier }));
const MediaDossier = lazy(loadMediaDossier);
const RecommendationOverlays = lazy(() => import("./components/RecommendationOverlays").then((module) => ({ default: module.RecommendationOverlays })));
const WishlistOverlays = lazy(() => import("./components/WishlistOverlays").then((module) => ({ default: module.WishlistOverlays })));
const CustomLibraryOverlays = lazy(() => import("./components/CustomLibraryOverlays").then((module) => ({ default: module.CustomLibraryOverlays })));
const SWIPE_MIN_DISTANCE = 84;
const SWIPE_EDGE_GUARD = 32;

export function InitialScreen({ activeTab, customCategorySlug, dossierMediaId, userEmail }: InitialScreenProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const dossierReturnPath = location.state?.returnTo === "/games" ? "/games" : "/";
  const [quickMedia, setQuickMedia] = useState<MediaItem | null>(null);
  const quickMediaFormat = quickMedia?.type === "movies"
    ? quickMedia.media_format === "series" || Number(quickMedia.season_count) > 0 || Number(quickMedia.episode_count) > 0 ? "series" : "movie"
    : quickMedia?.media_format;
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddMediaModalOpen, setIsAddMediaModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [slideAnimation, setSlideAnimation] = useState<"backward" | "forward" | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const slideAnimationFrameRef = useRef<number | null>(null);
  const swipeStartRef = useRef<{ target: EventTarget | null; x: number; y: number } | null>(null);
  const filters = useLibraryFilters(activeTab);
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const debouncedSearchQuery = useDebouncedValue(deferredSearchQuery);
  const libraryPage = useLibraryPage({
    activeTab,
    completedYearFilter: filters.completedYearFilter,
    gamePlatformFilter: filters.gamePlatformFilter,
    mediaFormatFilter: filters.mediaFormatFilter,
    originFilter: filters.originFilter,
    searchQuery: debouncedSearchQuery,
    sortMode: filters.sortMode,
    statusFilter: filters.statusFilter,
  });
  const mediaCollection = useMediaCollection({ skipInitialLoad: true });
  const { openMediaById } = mediaCollection;
  const { isLoadingMedia, setSelectedMedia } = mediaCollection;
  const customCategories = useCustomCategories();
  const categoryNavigation = useCategoryNavigation(customCategories.categories);
  const overview = useOverviewData({
    activeTab,
    items: libraryPage.items,
    navigation: categoryNavigation,
    searchQuery: debouncedSearchQuery,
  });
  const wishlistPriority = useWishlistPriority({
    refreshMedia: libraryPage.refresh,
  });

  useEffect(() => {
    const clearSearchTimer = window.setTimeout(() => {
      setSearchQuery((currentQuery) => currentQuery ? "" : currentQuery);
    }, 0);

    return () => window.clearTimeout(clearSearchTimer);
  }, [activeTab, customCategorySlug]);

  useEffect(() => {
    if (activeTab !== "games") return;

    const warmupTimer = window.setTimeout(() => {
      void warmGameCatalog();
    }, 1200);

    return () => window.clearTimeout(warmupTimer);
  }, [activeTab]);

  useEffect(() => {
    const preloadTimer = window.setTimeout(() => {
      void loadMediaDossier();
    }, 2_000);

    return () => window.clearTimeout(preloadTimer);
  }, []);

  const activeCategory = CATEGORIES.find((category) => category.id === activeTab);
  const customCategory = customCategories.categories.find((category) => category.slug === customCategorySlug);
  const isActiveCategoryHidden = Boolean(
    (activeCategory && categoryNavigation.isHidden(activeCategory.id))
    || (activeTab === "custom" && customCategory && categoryNavigation.isHidden(getCustomCategoryKey(customCategory.id))),
  );
  const isCustomCategoryRoute = activeTab === "custom";
  const customLibrary = useCustomLibraryWorkspace({
    category: customCategory,
    isActive: isCustomCategoryRoute,
    navigate,
    refreshCategories: customCategories.refresh,
  });
  const { refreshEntries: refreshCustomEntries } = customLibrary;
  const customWishlistPriority = useCustomWishlistPriority({
    onChanged: async () => {
      overview.refreshCustomPriorityEntries();
      if (isCustomCategoryRoute) await refreshCustomEntries();
    },
  });
  const recommendationInbox = useRecommendationInbox({
    scope: debouncedSearchQuery.trim() ? undefined : activeTab === "overview" ? "all" : activeCategory?.id,
    onAccepted: () => libraryPage.refresh(),
    onOpenMedia: (mediaItemId) => void openMediaById(mediaItemId).catch((error) => console.error(error)),
  });
  const recommendationsModal = useRecommendationsModal(
    recommendationInbox.recommendations,
    activeTab === "overview" && !dossierMediaId && !debouncedSearchQuery.trim(),
  );

  useEffect(() => {
    if (!dossierMediaId || isLoadingMedia) return;

    const item = libraryPage.items.find((media) => media.id === dossierMediaId);
    if (item) {
      setSelectedMedia(item);
      return;
    }

    void openMediaById(dossierMediaId).catch((error) => console.error(error));
  }, [dossierMediaId, isLoadingMedia, libraryPage.items, openMediaById, setSelectedMedia]);

  useEffect(() => {
    const handleNativeBack = (event: Event) => {
      if (mediaCollection.selectedMedia) {
        event.preventDefault();
        mediaCollection.setSelectedMedia(null);
        if (dossierMediaId) navigate(dossierReturnPath, { replace: true });
        return;
      }

      if (mediaCollection.mediaToDelete && !mediaCollection.isDeletingMedia) {
        event.preventDefault();
        mediaCollection.setMediaToDelete(null);
        return;
      }

      if (wishlistPriority.mediaToPrioritize || wishlistPriority.managedWishlistType) {
        event.preventDefault();
        wishlistPriority.cancelWishlistPriority();
        return;
      }

      if (customWishlistPriority.entryToPrioritize || customWishlistPriority.managedCategory) {
        event.preventDefault();
        customWishlistPriority.cancel();
        return;
      }

      if (isAddMediaModalOpen) {
        event.preventDefault();
        setIsAddMediaModalOpen(false);
        return;
      }

      if (customLibrary.selectedEntry) {
        event.preventDefault();
        customLibrary.selectEntry(null);
        return;
      }

      if (customLibrary.entryToDelete && !customLibrary.isSavingEntry) {
        event.preventDefault();
        customLibrary.cancelRemoveEntry();
        return;
      }

      if (customLibrary.isEntryDialogOpen && !customLibrary.isSavingEntry) {
        event.preventDefault();
        customLibrary.closeEntryDialog();
        return;
      }

      if (customLibrary.categoryToDelete && !customLibrary.isSavingCategory) {
        event.preventDefault();
        customLibrary.cancelRemoveCategory();
        return;
      }

      if (customLibrary.isCategoryDialogOpen && !customLibrary.isSavingCategory) {
        event.preventDefault();
        customLibrary.closeCategoryDialog();
      }
    };

    window.addEventListener("horizon:back", handleNativeBack);
    return () => window.removeEventListener("horizon:back", handleNativeBack);
  }, [customLibrary, customWishlistPriority, dossierMediaId, dossierReturnPath, isAddMediaModalOpen, mediaCollection, navigate, wishlistPriority]);
  const activeLabel = activeTab === "overview" ? t("library.estante") : activeCategory?.plural ?? t("library.novaCategoria");
  const addMediaInitialType = activeTab === "overview" ? null : activeCategory?.id;
  const { visibleMediaCategories } = categoryNavigation;
  const addMediaDialogInitialType = addMediaInitialType ?? (visibleMediaCategories.length === 1 ? visibleMediaCategories[0].id : null);
  useLayoutEffect(() => {
    mainRef.current?.scrollTo({ behavior: "auto", top: 0 });
  }, [activeTab, customCategorySlug]);

  const runDossierUpdate = async (operation: () => Promise<unknown>) => {
    const scrollTop = mainRef.current?.scrollTop ?? 0;
    const loadedItemCount = libraryPage.items.length;

    await operation();
    await libraryPage.refresh(loadedItemCount);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        mainRef.current?.scrollTo({ behavior: "auto", top: scrollTop });
      });
    });
  };

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    if (!touch || event.touches.length !== 1 || activeTab === "overview") return;
    if (touch.clientX < SWIPE_EDGE_GUARD || touch.clientX > window.innerWidth - SWIPE_EDGE_GUARD) return;

    swipeStartRef.current = { target: event.target, x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    const touch = event.changedTouches[0];

    if (!start || !touch) return;
    if (start.target instanceof Element && start.target.closest("[data-horizontal-scroll]")) return;

    const horizontalDistance = touch.clientX - start.x;
    const verticalDistance = touch.clientY - start.y;

    if (Math.abs(horizontalDistance) < SWIPE_MIN_DISTANCE || Math.abs(horizontalDistance) < Math.abs(verticalDistance) * 1.4) return;

    const tabs = categoryNavigation.mainSidebarCategories.map((category) => category.to);
    const currentPath = activeTab === "custom" ? `/c/${customCategorySlug ?? ""}` : `/${activeTab}`;
    const currentIndex = tabs.indexOf(currentPath);

    if (currentIndex < 0) return;

    const nextIndex = currentIndex + (horizontalDistance < 0 ? 1 : -1);
    const nextTab = tabs[nextIndex];

    if (!nextTab) return;
    const direction = horizontalDistance < 0 ? "forward" : "backward";

    if (slideAnimationFrameRef.current !== null) window.cancelAnimationFrame(slideAnimationFrameRef.current);
    setSlideAnimation(null);
    slideAnimationFrameRef.current = window.requestAnimationFrame(() => {
      setSlideAnimation(direction);
      slideAnimationFrameRef.current = null;
    });

    navigate(nextTab);
  };

  if (isActiveCategoryHidden) return <Navigate to="/" replace />;

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-noir-base font-sans text-white">
      <Sidebar mainCategories={categoryNavigation.mainSidebarCategories} secondaryCategories={categoryNavigation.secondarySidebarCategories} onAddCategory={customLibrary.openNewCategory} onLibraryClick={() => setSearchQuery((current) => current ? "" : current)} isMobileMenuOpen={isMobileMenuOpen} onMobileMenuOpenChange={setIsMobileMenuOpen} />

      <div className="relative flex h-full min-w-0 flex-1 flex-col">
        <Header
          addLabel={customCategory ? t("library.addCustom", { name: customCategory.name_singular }) : t("library.adicionarObra")}
          searchPlaceholder={customCategory
            ? t("library.searchCustom", { name: customCategory.name_plural.toLowerCase() })
            : activeTab === "overview"
              ? t("library.buscarEmTodoOAcervo")
              : t("library.buscarObrasNaBiblioteca")}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddClick={() => customCategory ? customLibrary.openNewEntry() : setIsAddMediaModalOpen(true)}
          onMobileMenuClick={() => setIsMobileMenuOpen(true)}
          userEmail={userEmail}
        />

        <main
          ref={mainRef}
          className="min-h-0 flex-1 overflow-y-auto p-4 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:p-8 sm:pb-[calc(6rem+env(safe-area-inset-bottom))] lg:p-12"
          onTouchEnd={handleTouchEnd}
          onTouchStart={handleTouchStart}
        >
          <div
            className={`mx-auto flex w-full max-w-7xl flex-col gap-8 pb-4 sm:gap-12 sm:pb-10 ${
              slideAnimation === "forward"
                ? "animate-library-swipe-forward"
                : slideAnimation === "backward"
                  ? "animate-library-swipe-backward"
                  : ""
            }`}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget) setSlideAnimation(null);
            }}
          >
            {libraryPage.error && (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-5 py-4 text-sm text-red-100 sm:flex-row sm:items-center sm:justify-between"
              >
                <span>{libraryPage.error}</span>
                <button
                  type="button"
                  className="self-start rounded-lg border border-red-300/30 px-3 py-1.5 font-semibold transition hover:bg-red-400/10 disabled:opacity-50 sm:self-auto"
                  disabled={libraryPage.isLoading}
                  onClick={() => void libraryPage.refresh().catch(() => undefined)}
                >
                  {libraryPage.isLoading ? t("library.tentando") : t("library.tentarNovamente")}
                </button>
              </div>
            )}
            {isCustomCategoryRoute ? (
              customCategories.isLoading ? (
                <div className="flex min-h-80 items-center justify-center font-mono text-[10px] uppercase tracking-widest text-neutral-600">{t("library.carregandoCategoria")}</div>
              ) : customCategory ? (
                <CustomCategorySection
                  key={customCategory.id}
                  category={customCategory}
                  entries={customLibrary.entries}
                  error={customLibrary.entriesError}
                  isLoading={customLibrary.isLoadingEntries}
                  searchQuery={searchQuery}
                  onAddEntry={customLibrary.openNewEntry}
                  onPrioritizeEntry={(entry) => void customWishlistPriority.openPrioritizeEntry(customCategory, entry)}
                  onEditCategory={() => customLibrary.openCategoryEditor(customCategory)}
                  onSelectEntry={customLibrary.selectEntry}
                  onStatusChange={async (entry, status) => {
                    if (status === "completed" && customCategory.fields.some((field) => field.required && (entry.values[field.id] === undefined || entry.values[field.id] === null || entry.values[field.id] === "" || (Array.isArray(entry.values[field.id]) && (entry.values[field.id] as string[]).length === 0)))) {
                      customLibrary.openEntryEditor({ ...entry, status });
                      return;
                    }
                    await customLibrary.changeEntryStatus(entry, status, false);
                  }}
                  onRetry={() => void customLibrary.refreshEntries()}
                />
              ) : (
                <div className="flex min-h-80 flex-col items-center justify-center text-center">
                  <h2 className="font-serif text-2xl font-bold text-white">{t("library.categoriaNaoEncontrada")}</h2>
                  <p className="mt-2 max-w-lg text-sm text-neutral-500">{customCategories.error || t("library.elaPodeTerSidoRemovida")}</p>
                  <button type="button" onClick={() => navigate("/")} className="mt-5 rounded-lg border border-white/10 px-4 py-2 text-xs text-neutral-300">{t("library.voltarABiblioteca")}</button>
                </div>
              )
            ) : activeTab === "overview" ? (
              <OverviewSection
                customCategories={categoryNavigation.visibleCustomCategories}
                customPriorityEntries={overview.customPriorityEntries}
                mainCategories={categoryNavigation.mainCategories}
                searchCategories={visibleMediaCategories}
                customSearchResults={overview.customSearchResults}
                isSearching={libraryPage.isLoading}
                onAddClick={() => setIsAddMediaModalOpen(true)}
                onManageCustomWishlist={(category) => void customWishlistPriority.openManagedWishlist(category)}
                onManageWishlist={wishlistPriority.setManagedWishlistType}
                onPrioritizeCustomEntry={(category, entry) => void customWishlistPriority.openPrioritizeEntry(category, entry)}
                onPrioritizeMedia={wishlistPriority.setMediaToPrioritize}
                onQuickActions={setQuickMedia}
                priorityItemsByCategory={overview.priorityItemsByCategory}
                searchQuery={debouncedSearchQuery}
                searchResults={overview.searchResults}
                onSelectCustomEntry={(category, entry) => {
                  customLibrary.selectEntry(entry);
                  navigate(`/c/${category.slug}`);
                }}
                onSelectMedia={mediaCollection.setSelectedMedia}
              />
            ) : (
              <CategorySection
                activeItems={libraryPage.activeItems}
                activeLabel={activeLabel}
                activeTab={activeTab}
                filters={filters}
                hasMore={libraryPage.hasMore}
                isLoadingMore={libraryPage.isLoadingMore}
                itemCount={libraryPage.total}
                items={libraryPage.items}
                mediaType={addMediaInitialType ?? undefined}
                onAddClick={() => setIsAddMediaModalOpen(true)}
                onLoadMore={() => void libraryPage.loadMore()}
                onOpenRecommendation={recommendationInbox.open}
                onPrioritizeMedia={wishlistPriority.setMediaToPrioritize}
                onQuickActions={setQuickMedia}
                onSelectMedia={mediaCollection.setSelectedMedia}
                recommendations={recommendationInbox.recommendations}
              />
            )}
          </div>
        </main>
      </div>

      {!isCustomCategoryRoute && (
        isAddMediaModalOpen && (
          <Suspense fallback={null}>
            <AddMediaDialog
              isOpen
              onClose={() => setIsAddMediaModalOpen(false)}
              onOpenDossier={mediaCollection.setSelectedMedia}
              onSuccess={async () => {
                await libraryPage.refresh();
              }}
              onPriorityCreate={wishlistPriority.setMediaToPrioritize}
              initialType={addMediaDialogInitialType}
              availableTypes={visibleMediaCategories.map((category) => category.id)}
            />
          </Suspense>
        )
      )}

      {quickMedia && <QuickActions title={quickMedia.title} onClose={() => setQuickMedia(null)} onOpen={() => { mediaCollection.setSelectedMedia(quickMedia); setQuickMedia(null); }} options={getMediaStatusOptions(quickMedia.type, quickMediaFormat).map((status) => ({ label: getMediaStatusLabel(status, quickMedia.type), selected: status === quickMedia.status, run: async () => {
        await runDossierUpdate(() => mediaCollection.handleUpdateMediaStatus(quickMedia, status, false));
      } }))} />}

      {(customLibrary.isCategoryDialogOpen || customLibrary.isEntryDialogOpen || customLibrary.selectedEntry || customLibrary.entryToDelete || customLibrary.categoryToDelete) && (
        <Suspense fallback={null}>
          <CustomLibraryOverlays category={customCategory} workspace={customLibrary} />
        </Suspense>
      )}

      {mediaCollection.selectedMedia && (
        <Suspense fallback={null}>
          <MediaDossier
            item={mediaCollection.selectedMedia}
            onClose={() => {
              mediaCollection.setSelectedMedia(null);
              if (dossierMediaId) navigate(dossierReturnPath, { replace: true });
            }}
            onComplete={async (item) => {
              await runDossierUpdate(() => mediaCollection.handleCompleteMedia(item));
            }}
            onDelete={mediaCollection.setMediaToDelete}
            onDetailsChange={async (item, details) => {
              await runDossierUpdate(() => mediaCollection.handleUpdateMediaDetails(item, details));
            }}
            onMetaChange={async (item, meta) => {
              await runDossierUpdate(() => mediaCollection.handleUpdateMediaMeta(item, meta));
            }}
            onRatingChange={async (item, rating) => {
              await runDossierUpdate(() => mediaCollection.handleUpdateMediaRating(item, rating));
            }}
            onStatusChange={async (item, status) => {
              await runDossierUpdate(() => mediaCollection.handleUpdateMediaStatus(item, status));
            }}
            onSaveAudiovisualCompletion={async (item, completion) => {
              await runDossierUpdate(() => mediaCollection.handleSaveAudiovisualCompletion(item, completion));
            }}
            onSaveBookCompletion={async (item, completion) => {
              await runDossierUpdate(() => mediaCollection.handleSaveBookCompletion(item, completion));
            }}
            onSaveGameCompletion={async (item, completion) => {
              await runDossierUpdate(() => mediaCollection.handleSaveGameCompletion(item, completion));
            }}
          />
        </Suspense>
      )}

      {mediaCollection.mediaToDelete && (
        <Suspense fallback={null}>
          <DeleteMediaDialog
            item={mediaCollection.mediaToDelete}
            isDeleting={mediaCollection.isDeletingMedia}
            onCancel={() => {
              if (!mediaCollection.isDeletingMedia) {
                mediaCollection.setMediaToDelete(null);
              }
            }}
            onConfirm={async () => {
              await mediaCollection.confirmDeleteMedia();
              await libraryPage.refresh();
            }}
          />
        </Suspense>
      )}

      {(wishlistPriority.mediaToPrioritize || wishlistPriority.managedWishlistType || customWishlistPriority.entryToPrioritize || customWishlistPriority.managedCategory) && (
        <Suspense fallback={null}>
          <WishlistOverlays customWishlist={customWishlistPriority} mediaWishlist={wishlistPriority} />
        </Suspense>
      )}
      {(recommendationsModal.isOpen || recommendationInbox.selected) && (
        <Suspense fallback={null}>
          <RecommendationOverlays inbox={recommendationInbox} isModalOpen={recommendationsModal.isOpen} onDismissModal={recommendationsModal.dismiss} />
        </Suspense>
      )}
    </div>
  );
}
