import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Carousel } from "../../../../components/Carousel";
import type { DiscoverRowProps } from "../../types";
import { t } from "../../../../i18n/index.ts";

export function DiscoverRow({ children, emptyMessage, isEmpty, itemCount, seeAllTo, status, subtitle, title }: DiscoverRowProps) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-serif text-xl font-extrabold text-white">{title}</h2>
          <p className="mt-1 text-sm text-neutral-500">{subtitle}</p>
        </div>
        {seeAllTo && status === "ready" && !isEmpty && (
          <Link to={seeAllTo} className="flex shrink-0 items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400 transition hover:text-noir-champagne">
            Ver tudo <ChevronRight size={14} />
          </Link>
        )}
      </div>

      {status === "loading" ? (
        <div className="flex gap-3 overflow-hidden sm:gap-5">
          {Array.from({ length: 6 }, (_, index) => <div key={index} className="aspect-[2/3] w-32 shrink-0 animate-pulse bg-white/[0.04] sm:w-40" />)}
        </div>
      ) : status === "error" ? (
        <p className="py-6 text-sm text-neutral-500">{t("discover.naoFoiPossivelCarregarAgora")}</p>
      ) : isEmpty ? (
        <p className="py-6 text-sm text-neutral-500">{emptyMessage}</p>
      ) : (
        <Carousel itemCount={itemCount}>{children}</Carousel>
      )}
    </section>
  );
}
