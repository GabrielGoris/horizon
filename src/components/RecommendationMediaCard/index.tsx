import { ProfileAvatar } from "../ProfileAvatar";
import type { RecommendationMediaCardProps } from "./types";
import { t } from "../../i18n/index.ts";

export function RecommendationMediaCard({ onOpen, recommendation }: RecommendationMediaCardProps) {
  const { media, profile } = recommendation;
  const name = profile.display_name || profile.username;

  return (
    <button
      type="button"
      onClick={() => onOpen(recommendation)}
      aria-label={t("app.recommendationFromFor", { name, title: media.title })}
      className="group relative aspect-[2/3] w-full overflow-hidden border border-dashed border-noir-gold/40 bg-[#1a1a1e] text-left transition hover:border-noir-gold/70"
    >
      {media.cover
        ? <img src={media.cover} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-45 grayscale-[35%] transition duration-300 group-hover:opacity-75 group-hover:grayscale-0" />
        : <span className="absolute inset-0 flex items-center justify-center px-3 text-center font-mono text-[10px] uppercase tracking-widest text-neutral-600">{t("app.semCapa")}</span>}
      <span className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
      <span className="absolute left-2 right-2 top-2 flex items-center gap-1.5 rounded-full bg-black/75 py-1 pl-1 pr-2.5 backdrop-blur-md">
        <ProfileAvatar avatarUrl={profile.avatar_url} name={name} size="xs" />
        <span className="min-w-0 truncate font-mono text-[8px] font-bold uppercase tracking-wider text-noir-champagne">
          <span className="sm:hidden">{t("app.fromName", { name: name.split(" ")[0] })}</span>
          <span className="hidden sm:inline">{t("app.recommendationFrom", { name })}</span>
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
        <strong className="line-clamp-2 font-serif text-sm font-bold leading-tight text-white sm:text-base">{media.title}</strong>
        <span className="mt-1 block font-mono text-[9px] uppercase tracking-widest text-noir-gold">
          <span className="sm:hidden">{t("app.responder")}</span>
          <span className="hidden sm:inline">{t("app.toqueParaResponder")}</span>
        </span>
      </span>
    </button>
  );
}
