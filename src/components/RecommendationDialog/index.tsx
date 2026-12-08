import { Image, X } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ProfileAvatar } from "../ProfileAvatar";
import { AcceptActions } from "./components/AcceptActions";
import type { RecommendationDialogProps } from "./types";
import { t } from "../../i18n/index.ts";

export function RecommendationDialog({ isBusy, onAccept, onClose, onDecline, recommendation }: RecommendationDialogProps) {
  const { media, profile } = recommendation;
  const name = profile.display_name || profile.username;

  useEffect(() => {
    const handleBack = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!isBusy) onClose();
    };

    window.addEventListener("horizon:back", handleBack, true);
    return () => window.removeEventListener("horizon:back", handleBack, true);
  }, [isBusy, onClose]);

  return (
    <div className="fixed inset-0 z-[75] flex items-end justify-center bg-black/75 backdrop-blur-[6px] sm:items-center sm:px-5">
      <button type="button" aria-label={t("social.fecharRecomendacao")} className="absolute inset-0 cursor-default" onClick={() => !isBusy && onClose()} />
      <section role="dialog" aria-modal="true" aria-labelledby="recommendation-title" className="relative z-10 flex max-h-[92vh] w-full max-w-[560px] flex-col overflow-y-auto rounded-t-2xl border border-white/10 bg-[#1a1a1e] shadow-[0_28px_90px_rgba(0,0,0,0.72)] sm:rounded-2xl">
        <button type="button" onClick={onClose} disabled={isBusy} aria-label={t("social.fechar")} className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/40 text-neutral-400 hover:text-white disabled:opacity-50"><X size={18} /></button>

        <div className="flex gap-5 p-6 pr-14">
          <div className="aspect-[2/3] w-28 shrink-0 overflow-hidden bg-white/[0.04] shadow-xl shadow-black/40">
            {media.cover
              ? <img src={media.cover} alt="" className="h-full w-full object-cover" />
              : <span className="flex h-full w-full items-center justify-center text-neutral-700"><Image size={24} /></span>}
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.24em] text-noir-gold">{t("social.recomendacao")}</p>
            <h2 id="recommendation-title" className="font-serif text-2xl font-extrabold leading-tight text-white">{media.title}</h2>
            {(media.creator || media.release_year) && <p className="text-sm text-neutral-500">{[media.creator, media.release_year].filter(Boolean).join(" · ")}</p>}
            <Link to={`/u/${profile.username}`} onClick={onClose} className="mt-1 flex w-fit items-center gap-2 text-xs text-neutral-400 transition hover:text-white">
              <ProfileAvatar avatarUrl={profile.avatar_url} name={name} />
              <span>{t("social.recomendadoPor")} <strong className="text-noir-champagne">{name}</strong></span>
            </Link>
          </div>
        </div>

        {recommendation.message && (
          <p className="mx-6 whitespace-pre-line rounded-lg bg-black/25 px-4 py-3 text-sm leading-6 text-neutral-200">“{recommendation.message}”</p>
        )}
        {media.description && <p className="mx-6 mt-4 line-clamp-4 text-sm leading-6 text-neutral-400">{media.description}</p>}

        <footer className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/10 px-6 py-4">
          <AcceptActions recommendation={recommendation} isBusy={isBusy} onAccept={onAccept} onDecline={onDecline} />
        </footer>
      </section>
    </div>
  );
}
