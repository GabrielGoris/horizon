import { Star } from "lucide-react";
import { useHorizonRating } from "../../hooks/useHorizonRating";
import { getIntlLocale, t } from "../../i18n/index.ts";
import type { HorizonRatingProps } from "./types";

export function HorizonRating({ className = "", item, refreshKey }: HorizonRatingProps) {
  const rating = useHorizonRating({ releaseYear: item.releaseYear, title: item.title, type: item.type }, refreshKey);

  if (!rating) return null;

  const average = rating.average.toLocaleString(getIntlLocale(), { maximumFractionDigits: 1, minimumFractionDigits: 1 });

  return (
    <p className={`flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-400 ${className}`} title={t("app.horizonRatingHint")}>
      <Star size={12} className="fill-noir-gold text-noir-gold" />
      <span className="font-bold text-noir-champagne">{average}</span>
      <span>{t("app.horizonRating")}</span>
      <span className="text-neutral-600">·</span>
      <span>{t("app.horizonRatingCount", { count: rating.ratings })}</span>
    </p>
  );
}
