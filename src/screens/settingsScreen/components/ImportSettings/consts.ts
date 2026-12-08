import { t } from "../../../../i18n/index.ts";
import type { SourceDefinition } from "./types";

export const IMPORT_SOURCES: SourceDefinition[] = [
  {
    accept: ".zip,.csv",
    description: t("importer.sources.letterboxd.description"),
    howTo: t("importer.sources.letterboxd.howTo"),
    id: "letterboxd",
    kind: "file",
    label: "Letterboxd",
    link: "https://letterboxd.com/settings/data/",
    multiple: true,
    types: t("importer.sources.letterboxd.types"),
  },
  {
    description: t("importer.sources.anilist.description"),
    howTo: t("importer.sources.anilist.howTo"),
    id: "anilist",
    kind: "username",
    label: "AniList",
    link: "https://anilist.co/settings/lists",
    types: t("importer.sources.anilist.types"),
  },
  {
    accept: ".xml,.gz",
    description: t("importer.sources.myanimelist.description"),
    howTo: t("importer.sources.myanimelist.howTo"),
    id: "myanimelist",
    kind: "file",
    label: "MyAnimeList",
    link: "https://myanimelist.net/panel.php?go=export",
    multiple: true,
    types: t("importer.sources.myanimelist.types"),
  },
  {
    accept: ".csv",
    description: t("importer.sources.goodreads.description"),
    howTo: t("importer.sources.goodreads.howTo"),
    id: "goodreads",
    kind: "file",
    label: "Goodreads",
    link: "https://www.goodreads.com/review/import",
    types: t("importer.sources.goodreads.types"),
  },
];
