import { BarChart3, CalendarHeart, Check, Pencil, Plus, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { FriendshipActions } from "../../../../components/FriendshipActions";
import { ProfileAvatar } from "../../../../components/ProfileAvatar";
import { SupporterBadge } from "../../../../components/SupporterBadge";
import { AvatarLightbox } from "../AvatarLightbox";
import type { ProfileHeaderProps } from "../types";
import { t } from "../../../../i18n/index.ts";

const BUTTON_CLASS = "flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-300 transition hover:border-white/20 hover:text-white";

export function ProfileHeader({ follow, friendCount, isBusy, onAccept, onEdit, onRemove, onSend, profile, relation, stats }: ProfileHeaderProps) {
  const name = profile.display_name || profile.username;
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);
  const isSelf = relation === "self";
  const statItems = [
    stats && { label: t("social.statTitles"), value: stats.total },
    stats && { label: t("social.concluidas"), value: stats.completed },
    friendCount !== null && { label: friendCount === 1 ? t("social.statFriendOne") : t("social.statFriends"), value: friendCount, to: isSelf ? "/friends" : undefined },
    follow.followers !== null && { label: follow.followers === 1 ? t("social.statFollowerOne") : t("social.statFollowers"), value: follow.followers },
  ].filter((item): item is { label: string; value: number; to?: string } => Boolean(item));

  return (
    <header className="flex flex-col gap-5 border-b border-white/5 pb-8">
      <div className="flex items-center gap-5 sm:gap-8">
        {profile.avatar_url ? (
          <button type="button" onClick={() => setIsAvatarOpen(true)} aria-label={t("social.verFotoAmpliada")} className="shrink-0 rounded-full transition hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-noir-gold/50">
            <ProfileAvatar avatarUrl={profile.avatar_url} name={name} size="lg" />
          </button>
        ) : (
          <ProfileAvatar name={name} size="lg" />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="truncate font-serif text-2xl font-extrabold text-white sm:text-3xl">@{profile.username}</h1>
            {profile.is_supporter && <SupporterBadge />}
            {!profile.is_public && <span title={t("social.aBibliotecaDestePerfilSo")} className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-neutral-600"><Users size={11} /> {t("social.soParaAmigos")}</span>}
          </div>
          <dl className="flex flex-wrap gap-x-6 gap-y-1">
            {statItems.map((item) => {
              const content = <><dt className="sr-only">{item.label}</dt><dd><strong className="text-noir-champagne">{item.value}</strong> <span className="text-neutral-500">{item.label}</span></dd></>;

              return item.to
                ? <Link key={item.label} to={item.to} className="flex text-sm hover:opacity-80">{content}</Link>
                : <div key={item.label} className="flex text-sm">{content}</div>;
            })}
          </dl>
        </div>
      </div>

      <div>
        <p className="text-sm font-bold text-white">{name}</p>
        {profile.bio && <p className="mt-1 max-w-xl whitespace-pre-line text-sm leading-6 text-neutral-400">{profile.bio}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {isSelf ? (
          <>
            <button type="button" onClick={onEdit} className={BUTTON_CLASS}><Pencil size={14} /> {t("social.editarPerfil")}</button>
            <Link to="/friends" className={BUTTON_CLASS}><UserPlus size={14} /> {t("social.adicionarAmigos")}</Link>
            <Link to="/stats" className={BUTTON_CLASS}><BarChart3 size={14} /> {t("social.estatisticas")}</Link>
            <Link to="/retrospective" className={BUTTON_CLASS}><CalendarHeart size={14} /> {t("social.retrospectiva")}</Link>
          </>
        ) : (
          <>
            {follow.canFollow && (
              <button
                type="button"
                disabled={follow.isBusy}
                onClick={follow.onToggle}
                className={follow.isFollowing ? BUTTON_CLASS : "flex h-9 items-center gap-2 rounded-lg border border-noir-gold/40 bg-noir-gold/15 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-noir-champagne transition hover:bg-noir-gold/25 disabled:opacity-50"}
              >
                {follow.isFollowing ? <><Check size={14} /> {t("social.seguindo")}</> : <><Plus size={14} /> {t("social.seguir")}</>}
              </button>
            )}
            <FriendshipActions isBusy={isBusy} name={name} relation={relation} onAccept={onAccept} onRemove={onRemove} onSend={onSend} />
          </>
        )}
      </div>
      {isAvatarOpen && profile.avatar_url && <AvatarLightbox avatarUrl={profile.avatar_url} name={name} onClose={() => setIsAvatarOpen(false)} />}
    </header>
  );
}
