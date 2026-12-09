import { EyeOff, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "../../../../components/ToastProvider/hooks/useToast";
import { restoreDismissal } from "../../../../hooks/useDismissals";
import { getIntlLocale, t } from "../../../../i18n/index.ts";
import { fetchAllDismissals } from "../../../../services/dismissalService";
import type { MediaDismissal } from "../../../../services/dismissalService/types";
import { CATEGORIES } from "../../../initialScreen/consts";

export function DismissalSettings() {
  const { notify } = useToast();
  const [dismissals, setDismissals] = useState<MediaDismissal[] | null>(null);
  const [hasError, setHasError] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    fetchAllDismissals()
      .then((items) => {
        if (isActive) setDismissals(items);
      })
      .catch((error) => {
        console.error(error);
        if (isActive) setHasError(true);
      });

    return () => {
      isActive = false;
    };
  }, []);

  const handleRestore = async (dismissal: MediaDismissal) => {
    setRestoringId(dismissal.id);

    try {
      await restoreDismissal(dismissal);
      setDismissals((current) => current?.filter((item) => item.id !== dismissal.id) ?? null);
      notify({ tone: "success", title: t("settings.dismissals.restoredTitle"), message: t("settings.dismissals.restoredMessage", { title: dismissal.title }) });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("app.naoFoiPossivelDesfazer"), message: t("app.tenteNovamente") });
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <section className="overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1e]">
      <div className="flex items-start gap-3 border-b border-white/5 px-6 py-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-noir-gold/10 text-noir-gold"><EyeOff size={16} /></span>
        <div>
          <h2 className="text-sm font-bold text-white">{t("settings.dismissals.title")}</h2>
          <p className="mt-1 max-w-xl text-sm leading-5 text-neutral-500">{t("settings.dismissals.description")}</p>
        </div>
      </div>

      {hasError ? (
        <p className="px-6 py-5 text-sm text-red-200">{t("settings.dismissals.loadError")}</p>
      ) : dismissals === null ? (
        <p className="px-6 py-5 text-sm text-neutral-500">{t("settings.dismissals.loading")}</p>
      ) : dismissals.length === 0 ? (
        <p className="px-6 py-5 text-sm text-neutral-500">{t("settings.dismissals.empty")}</p>
      ) : (
        <ul className="max-h-[28rem] overflow-y-auto">
          {dismissals.map((dismissal) => {
            const category = CATEGORIES.find((item) => item.id === dismissal.media_type);
            const date = dismissal.created_at ? new Date(dismissal.created_at).toLocaleDateString(getIntlLocale()) : "";

            return (
              <li key={dismissal.id} className="flex items-center justify-between gap-4 border-b border-white/5 px-6 py-3 last:border-b-0">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.03] text-neutral-500">{category?.icon}</span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{dismissal.title}</p>
                    <p className="mt-0.5 text-xs text-neutral-500">{[category?.singular, date].filter(Boolean).join(" · ")}</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={restoringId !== null}
                  onClick={() => void handleRestore(dismissal)}
                  className="flex h-8 shrink-0 items-center gap-2 rounded-md border border-white/10 px-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-neutral-300 transition hover:border-noir-gold/30 hover:text-noir-champagne disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw size={12} className={restoringId === dismissal.id ? "animate-spin" : ""} />
                  {t("settings.dismissals.restore")}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
