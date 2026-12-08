import { ExternalLink } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { fetchCompleteWatchAvailability, fetchWatchAvailability, getCachedWatchAvailability, getWatchSourceKey } from "../../services/watchProvidersService";
import type { WatchAvailability } from "../../services/watchProvidersService/types";
import type { WatchProvidersProps } from "./types";
import { ProviderGroup } from "./components/ProviderGroup";
import { t } from "../../i18n/index.ts";

type LoadState = { availability: WatchAvailability | null; key: string; status: "ready" | "error" };

export function WatchProviders({ className = "", source }: WatchProvidersProps) {
  const key = getWatchSourceKey(source);
  const [state, setState] = useState<LoadState | null>(null);
  const cachedAvailability = useMemo(() => getCachedWatchAvailability(source), [source]);

  useEffect(() => {
    if (cachedAvailability) return;

    let isMounted = true;

    fetchWatchAvailability(source)
      .then((availability) => {
        if (!isMounted) return null;
        setState({ availability, key, status: "ready" });
        return fetchCompleteWatchAvailability(source);
      })
      .then((availability) => {
        if (isMounted && availability) setState({ availability, key, status: "ready" });
      })
      .catch((error) => {
        console.warn("Não foi possível carregar onde assistir.", error);
        if (isMounted) setState((current) => (current?.key === key && current.availability ? current : { availability: null, key, status: "error" }));
      });

    return () => {
      isMounted = false;
    };
  }, [cachedAvailability, key, source]);

  const current = cachedAvailability ? { availability: cachedAvailability, key, status: "ready" as const } : state?.key === key ? state : null;
  const availability = current?.availability;
  const hasProviders = Boolean(availability && (availability.subscription.length || availability.free.length || availability.rent.length || availability.buy.length));
  const hasOfficialLinks = Boolean(availability?.officialLinks.length);

  return (
    <section className={`rounded-xl border border-white/10 bg-white/[0.025] p-5 ${className}`}>
      <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-neutral-500">{t("dossier.ondeAssistirNoBrasil")}</p>

      {!current ? (
        <div className="flex gap-2">{Array.from({ length: 4 }, (_, index) => <span key={index} className="h-10 w-10 animate-pulse rounded-lg bg-white/[0.06]" />)}</div>
      ) : current.status === "error" ? (
        <p className="text-sm text-neutral-500">{t("dossier.naoFoiPossivelConsultarAgora")}</p>
      ) : !hasProviders && !hasOfficialLinks ? (
        <p className="text-sm text-neutral-500">{t("dossier.nenhumaPlataformaEncontradaNoMomento")}</p>
      ) : (
        <div className="flex flex-wrap gap-x-7 gap-y-4">
          <ProviderGroup label={t("dossier.assinatura")} offers={availability?.subscription ?? []} />
          <ProviderGroup label={t("dossier.gratis")} offers={availability?.free ?? []} />
          <ProviderGroup label={t("dossier.alugar")} offers={availability?.rent ?? []} />
          <ProviderGroup label={t("dossier.comprar")} offers={availability?.buy ?? []} />
          {hasOfficialLinks && (
            <div className="flex basis-full flex-col gap-2">
              <span className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-neutral-500">{t("dossier.linksOficiais")}</span>
              <div className="flex flex-wrap gap-2">
                {availability?.officialLinks.map((link) => (
                  <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-xs font-semibold text-neutral-200 transition hover:border-white/25 hover:text-white">
                    {link.icon && <img src={link.icon} alt="" className="h-4 w-4 rounded-sm" style={link.color ? { backgroundColor: link.color } : undefined} />}
                    {link.site}
                    <ExternalLink size={12} className="text-neutral-500" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {hasProviders && <p className="mt-4 text-[10px] text-neutral-600">{t("dossier.disponibilidadePorJustwatchViaTmdb")}</p>}
    </section>
  );
}
