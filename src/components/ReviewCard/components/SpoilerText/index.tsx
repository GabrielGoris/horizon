import { EyeOff } from "lucide-react";
import { useState } from "react";
import type { SpoilerTextProps } from "../../types";
import { t } from "../../../../i18n/index.ts";

export function SpoilerText({ hasSpoiler, text }: SpoilerTextProps) {
  const [isRevealed, setIsRevealed] = useState(!hasSpoiler);

  if (isRevealed) return <p className="whitespace-pre-line text-sm leading-6 text-neutral-200">{text}</p>;

  return (
    <button type="button" onClick={() => setIsRevealed(true)} className="relative block w-full overflow-hidden rounded-lg text-left">
      <p aria-hidden="true" className="select-none whitespace-pre-line text-sm leading-6 text-neutral-200 blur-[6px]">{text}</p>
      <span className="absolute inset-0 flex items-center justify-center gap-2 bg-black/30 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-noir-champagne">
        <EyeOff size={14} /> {t("social.spoilerTapToRead")}
      </span>
    </button>
  );
}
