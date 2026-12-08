import { getProviderLogoUrl } from "../../../../services/watchProvidersService";
import { retryWithTmdbFallback } from "../../../../utils/mediaImages";
import type { ProviderGroupProps } from "../../types";
import { t } from "../../../../i18n/index.ts";

export function ProviderGroup({ label, offers }: ProviderGroupProps) {
  if (offers.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <span className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-neutral-500">{label}</span>
      <div className="flex flex-wrap gap-2">
        {offers.map((offer) => {
          const logo = getProviderLogoUrl(offer);
          const hint = offer.isDirect ? t("dossier.openOn", { provider: offer.provider_name }) : t("dossier.searchOn", { provider: offer.provider_name });
          const content = logo
            ? <img src={logo} alt={offer.provider_name} onError={retryWithTmdbFallback} className="h-10 w-10 rounded-lg object-cover shadow-md shadow-black/40" />
            : <span className="flex h-10 items-center rounded-lg bg-white/[0.06] px-3 text-xs text-neutral-300">{offer.provider_name}</span>;

          return offer.url
            ? <a key={offer.provider_id} href={offer.url} target="_blank" rel="noreferrer" title={hint} aria-label={hint} className="transition hover:scale-105 hover:opacity-90">{content}</a>
            : <span key={offer.provider_id} title={offer.provider_name}>{content}</span>;
        })}
      </div>
    </div>
  );
}
