export type SteamGameInformation = {
  campaign_hours?: number | string | null;
  category?: string | null;
  creator?: string | null;
  description?: string | null;
  enrichment_checked_at?: string | null;
  external_id?: string | null;
  hidden_at?: string | null;
  id?: string | null;
  release_year?: string | null;
  title: string;
};

export type IncompleteSteamGame = {
  appId: number;
  mediaId: string;
  reason: string;
  title: string;
};

function hasValue(value: unknown) {
  return value !== undefined && value !== null && String(value).trim() !== "";
}

export type SteamDetailField = "campaign" | "description" | "genres" | "releaseYear" | "studio";

export type SteamReasonFormatter = (fields: SteamDetailField[]) => string;

const DEFAULT_FIELD_LABELS: Record<SteamDetailField, string> = {
  campaign: "tempo de campanha",
  description: "descrição",
  genres: "gêneros",
  releaseYear: "ano de lançamento",
  studio: "estúdio",
};

const formatDefaultReason: SteamReasonFormatter = (fields) => `Faltando: ${fields.map((field) => DEFAULT_FIELD_LABELS[field]).join(", ")}.`;

export function getMissingSteamDetails(game: SteamGameInformation): SteamDetailField[] {
  return [
    !hasValue(game.creator) ? "studio" as const : null,
    !hasValue(game.category) ? "genres" as const : null,
    !hasValue(game.description) ? "description" as const : null,
    !hasValue(game.release_year) ? "releaseYear" as const : null,
    !hasValue(game.campaign_hours) ? "campaign" as const : null,
  ].filter((field): field is SteamDetailField => Boolean(field));
}

export function needsSteamEnrichment(game?: SteamGameInformation) {
  if (!game) return true;
  if (game.hidden_at) return false;
  if (game.enrichment_checked_at) return false;

  return !hasValue(game.creator)
    || !hasValue(game.category)
    || !hasValue(game.description)
    || !hasValue(game.release_year);
}

export function getIncompleteSteamGames(games: SteamGameInformation[], formatReason: SteamReasonFormatter = formatDefaultReason) {
  return games
    .map((game) => getIncompleteSteamGame(game, formatReason))
    .filter((game): game is IncompleteSteamGame => Boolean(game));
}

export function getIncompleteSteamGame(game: SteamGameInformation, formatReason: SteamReasonFormatter = formatDefaultReason): IncompleteSteamGame | null {
  const missingDetails = getMissingSteamDetails(game);
  const appId = Number(game.external_id);

  if (!missingDetails.length || !Number.isInteger(appId) || appId <= 0) return null;

  return {
    appId,
    mediaId: game.id ?? "",
    title: game.title,
    reason: formatReason(missingDetails),
  };
}
