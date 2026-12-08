import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CarouselProps } from "./types";
import { t } from "../../i18n/index.ts";

export function Carousel({ children, itemCount }: CarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateNavigation = useCallback(() => {
    const track = trackRef.current;

    if (!track) return;

    const maximumScroll = track.scrollWidth - track.clientWidth;
    setCanScrollLeft(track.scrollLeft > 8);
    setCanScrollRight(maximumScroll > 8 && track.scrollLeft < maximumScroll - 8);
  }, []);

  useEffect(() => {
    const track = trackRef.current;

    if (!track) return;

    const resizeObserver = new ResizeObserver(updateNavigation);
    resizeObserver.observe(track);
    updateNavigation();

    return () => resizeObserver.disconnect();
  }, [itemCount, updateNavigation]);

  const move = (direction: -1 | 1) => {
    const track = trackRef.current;
    const firstItem = track?.firstElementChild as HTMLElement | null;

    if (!track || !firstItem) return;

    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    track.scrollBy({
      left: direction * (firstItem.offsetWidth + gap),
      behavior: "smooth",
    });
  };

  return (
    <div data-horizontal-scroll className="relative lg:-mx-12 lg:px-12">
      {canScrollLeft && <button
        type="button"
        aria-label={t("library.verItemAnterior")}
        onClick={() => move(-1)}
        className="absolute left-1 top-1/2 z-40 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#111113] text-noir-champagne shadow-[0_8px_24px_rgba(0,0,0,0.65)] transition hover:border-noir-gold/60 hover:text-noir-gold md:bg-[#111113]/95 md:backdrop-blur-md lg:h-10 lg:w-10"
      >
        <ChevronLeft size={21} />
      </button>}
      {canScrollRight && <button
        type="button"
        aria-label={t("library.verProximoItem")}
        onClick={() => move(1)}
        className="absolute right-1 top-1/2 z-40 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#111113] text-noir-champagne shadow-[0_8px_24px_rgba(0,0,0,0.65)] transition hover:border-noir-gold/60 hover:text-noir-gold md:bg-[#111113]/95 md:backdrop-blur-md lg:h-10 lg:w-10"
      >
        <ChevronRight size={21} />
      </button>}

      <div
        ref={trackRef}
        onScroll={updateNavigation}
        className="-my-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain px-px py-3 sm:gap-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&_.media-card]:[touch-action:pan-x_pan-y]"
      >
        {children}
      </div>
    </div>
  );
}
