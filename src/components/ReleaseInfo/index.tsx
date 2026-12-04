import { CalendarDays } from "lucide-react";
import { useEffect, useState } from "react";
import { fetchReleaseInfo } from "../../services/releaseInfoService";
import type { ReleaseInfo as ReleaseInfoData } from "../../services/releaseInfoService/types";
import { formatReleaseDate, getReleaseLabel, getReleaseStatusLabel } from "../../services/releaseInfoService/utils";
import { getWatchSourceKey } from "../../services/watchProvidersService";
import type { ReleaseInfoProps } from "./types";

const STATUS_CLASSES = {
  in_theaters: "border-emerald-300/30 bg-emerald-400/10 text-emerald-200",
  released: "border-white/10 bg-white/[0.03] text-neutral-400",
  upcoming: "border-noir-gold/35 bg-noir-gold/10 text-noir-champagne",
} as const;

export function ReleaseInfo({ className = "", source }: ReleaseInfoProps) {
  const key = getWatchSourceKey(source);
  const [state, setState] = useState<{ info: ReleaseInfoData | null; key: string } | null>(null);

  useEffect(() => {
    let isMounted = true;

    fetchReleaseInfo(source)
      .then((info) => {
        if (isMounted) setState({ info, key });
      })
      .catch((error) => {
        console.warn("Não foi possível carregar a data de lançamento.", error);
        if (isMounted) setState({ info: null, key });
      });

    return () => {
      isMounted = false;
    };
  }, [key, source]);

  const info = state?.key === key ? state.info : null;
  if (!info) return null;

  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 text-xs text-neutral-400 ${className}`}>
      <CalendarDays size={13} className="text-noir-gold" />
      <span>{getReleaseLabel(info)}: <strong className="font-semibold text-neutral-200">{formatReleaseDate(info.date)}</strong></span>
      <span className={`rounded-full border px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em] ${STATUS_CLASSES[info.status]}`}>{getReleaseStatusLabel(info)}</span>
    </div>
  );
}
