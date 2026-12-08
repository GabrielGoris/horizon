import { getSortOptions } from "./sortOptions";
import { Lock, LockKeyholeOpen, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef } from "react";
import { HorizonSelect } from "../../../../components/HorizonSelect";
import { GAME_PLATFORM_OPTIONS } from "../../../../consts/gamePlatforms";
import { getMediaStatusLabel, getMediaStatusOptions } from "../../../../consts/mediaStatus";
import type { GamePlatformFilter, SortMode } from "../../types";
import { MediaFormatFilters } from "../MediaFormatFilters/index";
import { OriginFilters } from "../OriginFilters";
import type { LibraryFiltersProps } from "../types";
import { t } from "../../../../i18n/index.ts";

function getCompletionYearLabel(activeTab: string) {
  if (activeTab === "games") return t("library.anoQueZerou");
  if (activeTab === "movies" || activeTab === "animes") return t("library.anoQueAssistiu");
  if (activeTab === "books") return t("library.anoQueLeu");

  return t("library.anoFinalizado");
}

export function LibraryFilters({
  activeTab,
  mediaType,
  itemCount,
  isOpen,
  hasActiveFilters,
  isLocked = false,
  statusFilter,
  completedYearFilter,
  gamePlatformFilter,
  mediaFormatFilter,
  originFilter,
  sortMode,
  onToggle,
  onClose,
  onStatusFilterChange,
  onCompletedYearFilterChange,
  onGamePlatformFilterChange,
  onMediaFormatFilterChange,
  onOriginFilterChange,
  onSortModeChange,
  onClearFilters,
  onToggleLock,
}: LibraryFiltersProps) {
  const filtersRef = useRef<HTMLDivElement>(null);
  const sortOptions = getSortOptions(activeTab);
  const statusOptions = getMediaStatusOptions(
    mediaType,
    mediaFormatFilter === "all" ? undefined : mediaFormatFilter
  );
  const statusFilterOptions = [
    { value: "all", label: t("library.todos") },
    ...statusOptions.map((status) => ({
      value: status,
      label: getMediaStatusLabel(status, mediaType),
    })),
  ];
  const platformOptions = [
    { value: "all", label: t("library.todasAsPlataformas") },
    ...GAME_PLATFORM_OPTIONS.map((platform) => ({ value: platform.label, label: platform.label })),
  ];

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (filtersRef.current?.contains(event.target as Node)) return;
      onClose();
    };

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen, onClose]);

  return (
    <div ref={filtersRef} className="relative flex w-full items-center justify-between gap-3 md:w-auto md:justify-end">
      <span className="whitespace-nowrap rounded border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-neutral-500">
        {t("library.itemsCount", { count: itemCount })}
      </span>
      <button
        type="button"
        onClick={onToggle}
        className={`flex h-8 items-center gap-2 rounded border px-3 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors ${
          isOpen || hasActiveFilters || isLocked
            ? "border-noir-gold/45 bg-noir-gold/15 text-noir-gold"
            : "border-white/10 bg-white/5 text-neutral-500 hover:border-white/20 hover:text-white"
        }`}
      >
        <SlidersHorizontal size={13} />
        {t("library.filtros")}
        {isLocked && <Lock size={11} aria-label={t("library.predefinicaoDeFiltroFixada")} />}
        {hasActiveFilters && (
          <span className="h-1.5 w-1.5 rounded-full bg-noir-gold" />
        )}
      </button>

      {isOpen && (
        <div
          className="absolute right-0 top-[calc(100%+0.75rem)] z-[80] flex w-[min(34rem,calc(100vw-2rem))] flex-col gap-4 rounded-xl border border-white/10 bg-[#17171a] p-4 shadow-2xl shadow-black/50"
        >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                {t("library.filtrarBiblioteca")}
              </span>
              <div className="flex items-center gap-3">
                {onToggleLock && <button
                  type="button"
                  onClick={onToggleLock}
                  title={isLocked ? t("library.destravarPredefinicao") : t("library.fixarFiltrosComoPredefinicao")}
                  className={`flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors ${
                    isLocked ? "text-noir-gold hover:text-noir-champagne" : "text-neutral-500 hover:text-white"
                  }`}
                >
                  {isLocked ? <Lock size={12} /> : <LockKeyholeOpen size={12} />}
                  {isLocked ? t("library.fixado") : t("library.fixar")}
                </button>}
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-500 transition-colors hover:text-white"
                >
                  {t("library.limpar")}
                </button>
              </div>
            </div>

            {(activeTab === "movies" || activeTab === "animes") && (
              <MediaFormatFilters
                mediaFormatFilter={mediaFormatFilter}
                onChange={onMediaFormatFilterChange}
              />
            )}

            {originFilter && onOriginFilterChange && (
              <OriginFilters originFilter={originFilter} onChange={onOriginFilterChange} />
            )}

            <div className="flex flex-col gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                {t("library.estado")}
              </span>
              <HorizonSelect
                ariaLabel={t("library.filterByStatus")}
                value={statusFilter}
                options={statusFilterOptions}
                onChange={(value) => onStatusFilterChange(value as typeof statusFilter)}
              />
            </div>

            <div className={`grid grid-cols-1 gap-3 ${activeTab === "games" ? "md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)_minmax(0,0.8fr)]" : "md:grid-cols-2"}`}>
              <label className="flex min-w-0 flex-col gap-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                {t("library.ordenarPor")}
                <HorizonSelect
                  ariaLabel={t("library.ordenarPor")}
                  value={sortMode}
                  options={sortOptions}
                  onChange={(value) => onSortModeChange(value as SortMode)}
                />
              </label>

              {activeTab === "games" && (
                <label className="flex min-w-0 flex-col gap-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                  {t("library.plataforma")}
                  <HorizonSelect
                    ariaLabel={t("library.filterByPlatform")}
                    value={gamePlatformFilter}
                    options={platformOptions}
                    onChange={(value) => onGamePlatformFilterChange(value as GamePlatformFilter)}
                  />
                </label>
              )}

              <label className="flex min-w-0 flex-col gap-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                {getCompletionYearLabel(activeTab)}
                <input
                  value={completedYearFilter}
                  onChange={(event) => onCompletedYearFilterChange(event.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder={t("library.ex2026")}
                  inputMode="numeric"
                  maxLength={4}
                  className="w-full min-w-0 rounded-lg border border-white/10 bg-[#131315] px-3 py-2 text-sm text-white placeholder-neutral-700 outline-none transition-all focus:border-noir-gold focus:ring-1 focus:ring-noir-gold"
                />
              </label>
            </div>
        </div>
      )}
    </div>
  );
}
