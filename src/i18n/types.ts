import type { AppLanguage } from "./locale.ts";

export type Text = Record<AppLanguage, string>;

export type Texts = { [key: string]: Text | Texts };
