import { Check, X } from "lucide-react";
import { useState } from "react";
import { HorizonSelect } from "../../../HorizonSelect";
import { getMediaStatusLabel, getMediaStatusOptions } from "../../../../consts/mediaStatus";
import type { MediaStatus } from "../../../../types";
import type { AcceptActionsProps } from "../../types";
import { t } from "../../../../i18n/index.ts";

export function AcceptActions({ isBusy, onAccept, onDecline, recommendation }: AcceptActionsProps) {
  const [status, setStatus] = useState<MediaStatus>("queue");
  const statusOptions = getMediaStatusOptions(recommendation.media_type, recommendation.media.media_format)
    .map((option) => ({ value: option, label: getMediaStatusLabel(option, recommendation.media_type) }));

  return (
    <>
      <div className="min-w-0 flex-1 sm:w-48 sm:flex-none">
        <HorizonSelect ariaLabel={t("social.statusOnAdd")} value={status} options={statusOptions} onChange={(value) => setStatus(value as MediaStatus)} />
      </div>
      <button type="button" disabled={isBusy} onClick={() => onAccept(status)} className="flex h-10 items-center gap-2 rounded-lg bg-noir-gold px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-black transition hover:bg-noir-champagne disabled:cursor-not-allowed disabled:opacity-50">
        <Check size={14} /> {t("social.adicionar")}
      </button>
      <button type="button" disabled={isBusy} onClick={onDecline} className="flex h-10 items-center gap-2 rounded-lg border border-white/10 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-400 transition hover:border-white/20 hover:text-white disabled:opacity-50">
        <X size={14} /> {t("social.recusar")}
      </button>
    </>
  );
}
