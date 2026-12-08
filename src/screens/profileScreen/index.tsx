import { Lock } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppLayout } from "../../components/AppLayout";
import { FriendSuggestions } from "../../components/FriendSuggestions";
import { MediaPreviewSheet } from "../../components/MediaPreviewSheet";
import { WantTooActions } from "../../components/MediaPreviewSheet/components/WantTooActions";
import { getMediaStatusLabel } from "../../consts/mediaStatus";
import { useFollow } from "../../hooks/useFollow";
import { useFriendships } from "../../hooks/useFriendships";
import { EditProfileDialog } from "./components/EditProfileDialog";
import { ProfileHeader } from "./components/ProfileHeader";
import { ProfileLibrary } from "./components/ProfileLibrary";
import { ProfileReviews } from "./components/ProfileReviews";
import { ProfileSectionTabs } from "./components/ProfileSectionTabs";
import type { ProfileSection } from "./components/types";
import { ProfileSetup } from "./components/ProfileSetup";
import { useFriendCount } from "./hooks/useFriendCount";
import { useProfileCustomLists } from "./hooks/useProfileCustomLists";
import { useProfileLibrary } from "./hooks/useProfileLibrary";
import { useProfilePage } from "./hooks/useProfilePage";
import type { MediaItem } from "../../types";
import type { ProfileScreenProps } from "./types";
import { t } from "../../i18n/index.ts";

export function ProfileScreen({ username }: ProfileScreenProps) {
  const { profile, replaceProfile, status } = useProfilePage(username);
  const [isEditing, setIsEditing] = useState(false);
  const [listsRefreshKey, setListsRefreshKey] = useState(0);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [section, setSection] = useState<ProfileSection>("library");
  const navigate = useNavigate();
  const friendships = useFriendships();
  const relation = profile ? friendships.getRelation(profile.user_id) : "none";
  const canView = Boolean(profile && (relation === "self" || relation === "friends" || profile.is_public));
  const isResolvingAccess = Boolean(profile && !canView && friendships.isLoading);
  const library = useProfileLibrary({ canView, ownerId: profile?.user_id ?? null });
  const customLists = useProfileCustomLists({ canView, ownerId: profile?.user_id ?? null, refreshKey: listsRefreshKey });
  const friendCount = useFriendCount(profile?.user_id ?? null);
  const follow = useFollow(profile?.user_id ?? null);
  const stats = canView && !library.isLoading
    ? { completed: library.items.filter((item) => item.status === "complete").length, total: library.items.length }
    : null;

  return (
    <AppLayout title={profile ? `@${profile.username}` : t("social.meuPerfil")}>
      {status === "loading" && <div className="flex min-h-80 items-center justify-center font-mono text-[10px] uppercase tracking-widest text-neutral-600">{t("social.carregandoPerfil")}</div>}

      {status === "needs_setup" && <ProfileSetup onSaved={replaceProfile} />}

      {(status === "not_found" || status === "error") && (
        <div className="flex min-h-80 flex-col items-center justify-center text-center">
          <h1 className="font-serif text-2xl font-bold text-white">{status === "not_found" ? t("social.perfilNaoEncontrado") : t("social.naoFoiPossivelCarregarO2")}</h1>
          <p className="mt-2 max-w-lg text-sm text-neutral-500">{t("social.confiraONomeDeUsuario")}</p>
          <Link to="/friends" className="mt-5 rounded-lg border border-white/10 px-4 py-2 text-xs text-neutral-300">{t("social.irParaAmigos")}</Link>
        </div>
      )}

      {profile && (
        <>
          <ProfileHeader
            follow={{
              canFollow: Boolean(profile.is_public && relation !== "self" && relation !== "friends" && follow.counts),
              followers: follow.counts?.followers ?? null,
              isBusy: follow.isBusy,
              isFollowing: follow.counts?.is_following ?? false,
              onToggle: () => void follow.toggle(),
            }}
            friendCount={friendCount}
            isBusy={friendships.busyUserId === profile.user_id}
            onAccept={() => void friendships.acceptRequest(profile.user_id)}
            onEdit={() => setIsEditing(true)}
            onRemove={() => void friendships.removeRelation(profile.user_id)}
            onSend={() => void friendships.sendRequest(profile.user_id)}
            profile={profile}
            relation={relation}
            stats={stats}
          />
          {relation === "self" && <FriendSuggestions friendships={friendships} />}
          {canView && <ProfileSectionTabs active={section} onChange={setSection} />}
          {canView && section === "reviews" ? (
            <ProfileReviews isSelf={relation === "self"} ownerId={profile.user_id} />
          ) : canView || isResolvingAccess ? (
            <ProfileLibrary
              customLists={customLists}
              isLoading={library.isLoading || isResolvingAccess}
              items={library.items}
              onSelectItem={(item) => (relation === "self" ? navigate(`/dossier/${item.id}`) : setSelectedItem(item))}
            />
          ) : (
            <div className="flex min-h-60 flex-col items-center justify-center gap-3 text-center text-neutral-500">
              <Lock size={22} />
              <p className="max-w-md text-sm">{t("social.aBibliotecaDestePerfilE")}</p>
            </div>
          )}
          {selectedItem && relation !== "self" && (
            <MediaPreviewSheet
              actions={<WantTooActions item={selectedItem} />}
              context={<>{profile.display_name || `@${profile.username}`}: <strong className="text-noir-champagne">{getMediaStatusLabel(selectedItem.status, selectedItem.type)}</strong></>}
              item={selectedItem}
              onClose={() => setSelectedItem(null)}
              showRating
            />
          )}
          {isEditing && (
            <EditProfileDialog
              profile={profile}
              onClose={() => setIsEditing(false)}
              onSaved={(savedProfile) => {
                replaceProfile(savedProfile);
                setListsRefreshKey((current) => current + 1);
                setIsEditing(false);
              }}
            />
          )}
        </>
      )}
    </AppLayout>
  );
}
