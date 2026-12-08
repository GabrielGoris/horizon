import { ExternalLink, Play } from "lucide-react";
import { useState } from "react";
import type { ReviewVideoEmbedProps } from "../../types";
import { t } from "../../../../i18n/index.ts";

export function ReviewVideoEmbed({ video }: ReviewVideoEmbedProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  if (video.kind === "link") {
    return (
      <a href={video.url} target="_blank" rel="noreferrer" className="flex h-11 w-fit items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-neutral-200 transition hover:border-white/25 hover:text-white">
        <Play size={14} className="text-noir-gold" /> {t("social.watchVideoOn", { platform: video.platform })} <ExternalLink size={12} className="text-neutral-500" />
      </a>
    );
  }

  if (isPlaying) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.videoId}?autoplay=1&rel=0`}
          title={t("social.videoDaReview")}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    );
  }

  return (
    <button type="button" onClick={() => setIsPlaying(true)} className="group relative block aspect-video w-full overflow-hidden rounded-lg bg-black">
      <img src={`https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-80 transition group-hover:opacity-100" />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm"><Play size={22} className="ml-1" /></span>
      </span>
    </button>
  );
}
