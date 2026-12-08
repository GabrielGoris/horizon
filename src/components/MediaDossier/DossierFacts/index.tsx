import { ArrowLeftRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { MediaItem } from "../../../types";
import { fetchAudiovisualSeasonCompletions } from "../../../services/audiovisualSeasonService";
import { useMangaHint } from "../../../hooks/useMediaTypeTag";
import { getBookVolume, getMediaTypeLabel } from "../../../utils/mediaTypeLabel";
import { formatTicketDate } from "../utils";
import { t } from "../../../i18n/index.ts";

type Fact = {
  label: string;
  value?: string | number;
};

function formatGameCampaignTime(value?: string | number) {
  if (value === undefined || value === null || value === "") return "";

  if (typeof value === "string" && /h|min/i.test(value)) return value;

  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) return String(value);

  const totalMinutes = Math.round(numericValue * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (!hours) return `${minutes} min`;
  if (!minutes) return `${hours}h`;

  return `${hours}h ${minutes} min`;
}

function hasTime(value?: string | number) {
  return value !== undefined && value !== null && String(value).trim() !== "";
}

function getGameTimeFact(item: MediaItem, timeView: "campaign" | "played"): Fact {
  if (timeView === "played" && hasTime(item.hours_played)) {
    return { label: t("dossier.tempoJogado"), value: formatGameCampaignTime(item.hours_played) };
  }

  return { label: t("dossier.historiaPrincipal"), value: formatGameCampaignTime(item.campaign_hours) };
}

function getDossierFacts(item: MediaItem, mediaDisplayType: string, gameTimeView: "campaign" | "played", seasonPeriod: string, mangaHint?: boolean): Fact[] {
  const isSeries = item.media_format === "series";
  const isAudiovisual = item.type === "movies" || item.type === "animes";

  if (isAudiovisual && isSeries) {
    return [
      { label: t("dossier.tipo"), value: item.type === "animes" ? t("dossier.animeSerie") : mediaDisplayType },
      { label: t("dossier.temporadas"), value: item.season_count || t("dossier.naoInformado") },
      { label: t("dossier.episodios"), value: item.episode_count || t("dossier.naoInformado") },
      { label: t("dossier.criador"), value: item.director || item.creator },
      { label: t("dossier.ano"), value: item.releaseYear },
      { label: seasonPeriod ? t("dossier.assistidaEntre") : t("dossier.assistidaEm"), value: seasonPeriod || (item.watched_at ? formatTicketDate(item.watched_at) : "") },
    ];
  }

  if (isAudiovisual) {
    return [
      { label: t("dossier.tipo"), value: item.type === "animes" ? t("dossier.animeFilme") : mediaDisplayType },
      { label: t("dossier.duracao"), value: item.runtime_minutes ? `${item.runtime_minutes} min` : "" },
      { label: t("dossier.diretor"), value: item.director },
      { label: t("dossier.ano"), value: item.releaseYear },
      { label: t("dossier.assistidoEm"), value: item.watched_at ? formatTicketDate(item.watched_at) : "" },
    ];
  }

  if (item.type === "books") {
    const volume = getBookVolume(item, mangaHint);

    return [
      { label: t("dossier.tipo"), value: getMediaTypeLabel(item, mangaHint) },
      ...(volume ? [{ label: t("dossier.volume"), value: String(volume) }] : []),
      { label: t("dossier.paginas"), value: item.page_count },
      { label: t("dossier.autor"), value: item.creator },
      { label: t("dossier.ano"), value: item.releaseYear },
      { label: t("dossier.lidoEm"), value: item.completed_at ? formatTicketDate(item.completed_at) : "" },
    ];
  }

  return [
    { label: t("dossier.tipo"), value: t("mediaType.game") },
    getGameTimeFact(item, gameTimeView),
    { label: t("dossier.estudio"), value: item.creator },
    { label: t("dossier.ano"), value: item.releaseYear },
  ];
}

export function DossierFacts({ item, mediaDisplayType }: { item: MediaItem; mediaDisplayType: string }) {
  const [gameTimeView, setGameTimeView] = useState<"campaign" | "played">("played");
  const [seasonPeriod, setSeasonPeriod] = useState("");
  const mangaHint = useMangaHint(item);
  const isAudiovisualSeries = (item.type === "movies" || item.type === "animes")
    && (item.media_format === "series" || Number(item.season_count) > 0 || Number(item.episode_count) > 0);

  useEffect(() => {
    if (!isAudiovisualSeries) return;

    void fetchAudiovisualSeasonCompletions(item.id)
      .then((entries) => {
        const years = entries.map((entry) => entry.watchedAt.slice(0, 4)).filter(Boolean).sort();
        setSeasonPeriod(years.length ? (years[0] === years.at(-1) ? years[0] : `${years[0]} — ${years.at(-1)}`) : "");
      })
      .catch(() => setSeasonPeriod(""));
  }, [isAudiovisualSeries, item.id]);
  const hasCampaignTime = hasTime(item.campaign_hours);
  const hasPlayedTime = hasTime(item.hours_played);
  const canSwitchGameTime = item.type === "games" && hasCampaignTime && hasPlayedTime;
  const activeGameTimeView = gameTimeView === "campaign" && hasCampaignTime
    ? "campaign"
    : hasPlayedTime
      ? "played"
      : "campaign";
  const facts = getDossierFacts(item, mediaDisplayType, activeGameTimeView, seasonPeriod, mangaHint);
  const visibleFacts = facts.filter((fact) => fact.value !== undefined && fact.value !== null && String(fact.value).trim() !== "");

  if (visibleFacts.length === 0) return null;

  return (
    <section className="mt-8 rounded-xl border border-white/10 bg-white/[0.025] p-5">
      <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-neutral-600">
        {t("dossier.ficha")}
      </p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-4">
        {visibleFacts.map((fact) => {
          const isGameTimeFact = fact.label === t("dossier.tempoJogado") || fact.label === t("dossier.historiaPrincipal");

          if (canSwitchGameTime && isGameTimeFact) {
            return (
              <div key="game-time" className="min-w-0">
                <div className="flex h-4 items-center gap-1.5">
                  <span className="font-mono text-[9px] font-bold uppercase leading-none tracking-[0.18em] text-neutral-600">
                    {activeGameTimeView === "campaign" ? t("dossier.tempoDeCampanha") : t("dossier.tempoJogado")}
                  </span>
                  <button
                    type="button"
                    onClick={() => setGameTimeView(activeGameTimeView === "campaign" ? "played" : "campaign")}
                    aria-label={activeGameTimeView === "campaign" ? t("dossier.verTempoJogado") : t("dossier.verTempoDeCampanha")}
                    title={activeGameTimeView === "campaign" ? t("dossier.verTempoJogado") : t("dossier.verTempoDeCampanha")}
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full leading-none text-neutral-600 transition-colors hover:bg-white/5 hover:text-noir-champagne"
                  >
                    <ArrowLeftRight size={9} className="block" />
                  </button>
                </div>
                <span className="mt-1 block truncate text-sm font-semibold text-neutral-200">
                  {fact.value}
                </span>
              </div>
            );
          }

          return (
            <div key={fact.label} className="min-w-0">
              <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-neutral-600">
                {fact.label}
              </span>
              <span className="mt-1 block truncate text-sm font-semibold text-neutral-200">
                {fact.value}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
