import type { AppLanguage } from "../locale.ts";
import type { Text, Texts } from "../types.ts";
import { addMedia } from "./addMedia.ts";
import { app } from "./app.ts";
import { auth } from "./auth.ts";
import { common } from "./common.ts";
import { custom } from "./custom.ts";
import { discover } from "./discover.ts";
import { dossier } from "./dossier.ts";
import { errors } from "./errors.ts";
import { importer } from "./importer.ts";
import { library } from "./library.ts";
import { settings } from "./settings.ts";
import { social } from "./social.ts";
import { stats } from "./stats.ts";

const texts: Texts = { ...addMedia, ...app, ...auth, ...common, ...custom, ...discover, ...dossier, ...errors, ...importer, ...library, ...settings, ...social, ...stats };

type Translation = { [key: string]: string | Translation };

function isText(node: Text | Texts): node is Text {
  return typeof node["pt-BR"] === "string";
}

function pick(node: Texts, language: AppLanguage): Translation {
  return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, isText(value) ? value[language] : pick(value, language)]));
}

export function getTranslation(language: AppLanguage) {
  return pick(texts, language);
}
