import { Sparkles } from "lucide-react";
import type { SupporterBadgeProps } from "./types";
import { t } from "../../i18n/index.ts";

export function SupporterBadge({ compact = false }: SupporterBadgeProps) {
  return (
    <span title={t("stats.apoiadorDoHorizon")} className={`inline-flex shrink-0 items-center gap-1 rounded-full border border-noir-gold/40 bg-noir-gold/15 font-mono font-bold uppercase tracking-[0.14em] text-noir-champagne ${compact ? "h-5 px-1.5 text-[8px]" : "h-6 px-2 text-[9px]"}`}>
      <Sparkles size={compact ? 10 : 11} className="text-noir-gold" />
      {!compact && t("stats.supporter")}
    </span>
  );
}
