import type { TrendingCopy } from "../types";
import { t } from "../../../i18n/index.ts";

export const TRENDING_COPY: TrendingCopy = {
  animes: { subtitle: t("discover.osAnimesMaisPopularesNo"), title: t("discover.emAltaNosAnimes") },
  books: null,
  games: { subtitle: t("discover.lancamentosDosUltimosMesesCom"), title: t("discover.jogosEmDestaque") },
  movies: { subtitle: t("discover.filmesESeriesMaisVistos"), title: t("discover.emAltaNaSemana") },
};
