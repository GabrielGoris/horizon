import { ChevronRight, Gift, Image, X } from "lucide-react";
import { useEffect } from "react";
import { ProfileAvatar } from "../../../../components/ProfileAvatar";
import { CATEGORIES } from "../../consts";
import type { PendingRecommendationsModalProps } from "../types";
import { t } from "../../../../i18n/index.ts";

export function PendingRecommendationsModal({ onClose, onOpenRecommendation, recommendations }: PendingRecommendationsModalProps) {
  const count = recommendations.length;

  useEffect(() => {
    const handleBack = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      onClose();
    };

    window.addEventListener("horizon:back", handleBack, true);
    return () => window.removeEventListener("horizon:back", handleBack, true);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 backdrop-blur-[6px] sm:items-center sm:px-5">
      <button type="button" aria-label={t("library.fechar")} className="absolute inset-0 cursor-default" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-labelledby="pending-recommendations-title" className="relative z-10 flex max-h-[85vh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-2xl border border-noir-gold/25 bg-[#1a1a1e] shadow-[0_28px_90px_rgba(0,0,0,0.72)] sm:rounded-2xl">
        <header className="flex items-start gap-4 border-b border-white/10 px-6 py-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-noir-gold/15 text-noir-gold"><Gift size={20} /></span>
          <div className="min-w-0 flex-1">
            <h2 id="pending-recommendations-title" className="font-serif text-2xl font-extrabold text-white">
              {count === 1 ? t("library.voceTemUmaRecomendacao") : t("library.youHaveRecommendations", { count })}
            </h2>
            <p className="mt-1 text-sm text-neutral-400">{count === 1 ? t("library.friendsRecommendedOne") : t("library.friendsRecommendedMany")}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={t("library.fechar")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 hover:text-white"><X size={18} /></button>
        </header>

        <ul className="flex flex-col overflow-y-auto">
          {recommendations.map((recommendation) => {
            const name = recommendation.profile.display_name || recommendation.profile.username;
            const typeLabel = CATEGORIES.find((category) => category.id === recommendation.media_type)?.singular ?? "";

            return (
              <li key={recommendation.id} className="border-b border-white/5 last:border-b-0">
                <button type="button" onClick={() => onOpenRecommendation(recommendation)} className="flex w-full items-center gap-4 px-6 py-3 text-left transition hover:bg-white/[0.03]">
                  <span className="aspect-[2/3] w-12 shrink-0 overflow-hidden bg-white/[0.04]">
                    {recommendation.media.cover
                      ? <img src={recommendation.media.cover} alt="" className="h-full w-full object-cover" />
                      : <span className="flex h-full w-full items-center justify-center text-neutral-700"><Image size={16} /></span>}
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate text-sm text-white">{recommendation.media.title}</strong>
                    <span className="mt-1 flex items-center gap-1.5 text-xs text-neutral-500">
                      <ProfileAvatar avatarUrl={recommendation.profile.avatar_url} name={name} size="xs" />
                      <span className="truncate">{t("library.typeFrom", { name, type: typeLabel })}</span>
                    </span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-neutral-600" />
                </button>
              </li>
            );
          })}
        </ul>

        <footer className="flex justify-end border-t border-white/10 px-6 py-4">
          <button type="button" onClick={onClose} className="px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400 hover:text-white">{t("library.verDepois")}</button>
        </footer>
      </section>
    </div>
  );
}
