export type IgdbCandidate = {
  alternative_names?: { name?: string }[];
  name?: string;
};

export function normalizeGameTitle(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function compactTitle(value: string) {
  return normalizeGameTitle(value).replace(/ /g, "");
}

export function getTitleSearchVariants(title: string) {
  const base = title.replace(/[©®™]/g, " ").replace(/\s+/g, " ").trim();
  const spacedX = base.replace(/([A-Z0-9]{2,})x([A-Z0-9]{2,})/g, "$1 x $2");
  const camel = base.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/([A-Za-z])(\d)/g, "$1 $2");
  const noParens = base.replace(/\s*[([][^)\]]*[)\]]\s*/g, " ").replace(/\s+/g, " ").trim();
  const beforeColon = base.split(/\s*[:–—]\s*|\s+-\s+/)[0]?.trim() ?? "";

  return [...new Set([base, spacedX, camel, noParens, beforeColon])]
    .filter((variant) => variant.length >= 2);
}

export function pickIgdbMatch<T extends IgdbCandidate>(rows: T[], title: string): T | null {
  const expected = normalizeGameTitle(title);
  const expectedCompact = compactTitle(title);
  const tokens = expected.split(" ").filter(Boolean);
  if (!tokens.length) return null;

  const scored = rows.map((row) => {
    const names = [row.name, ...(row.alternative_names?.map((alt) => alt.name) ?? [])]
      .filter((name): name is string => Boolean(name));
    const normalized = names.map(normalizeGameTitle);
    const exact = normalized.some((name) => name === expected);
    const compact = names.some((name) => compactTitle(name) === expectedCompact);
    const nameTokens = normalizeGameTitle(row.name ?? "").split(" ").filter(Boolean);
    const covered = tokens.filter((token) => normalized.some((name) => name.split(" ").includes(token))).length / tokens.length;
    const backCovered = nameTokens.length
      ? nameTokens.filter((token) => tokens.includes(token)).length / nameTokens.length
      : 0;
    const close = covered >= 0.75 && backCovered >= 0.5;

    return { row, score: exact ? 3 : compact ? 2 : close ? covered + backCovered - 1 : -1 };
  });

  return scored
    .filter(({ score }) => score >= 0)
    .sort((a, b) => b.score - a.score)[0]?.row ?? null;
}

const RECOMP_WORDS = /\b(?:recomp(?:ilation|iled|iler)?s?|decomp(?:ilation|iled)?s?|static recompilation|native (?:pc )?port|pc port|source port|readme|repository|repo|your (?:own )?copy|own copy|emulators?|no emulator|vulkan|shaders?)\b/gi;

export function isRecompDescription(text: string | null | undefined) {
  if (!text) return false;
  const hits = new Set((text.match(RECOMP_WORDS) ?? []).map((word) => word.toLowerCase()));
  return hits.size >= 2 || /\b(?:static )?recompilation\b|\bdecompilation\b/i.test(text);
}

export function secondsToHours(value?: number | null) {
  if (!value || value <= 0) return null;
  return Number((value / 3600).toFixed(2));
}

export function durationToHours(value: string | null | undefined) {
  if (!value?.trim()) return null;
  const normalized = value.toLowerCase().replace(",", ".");
  const hours = normalized.match(/(\d+(?:\.\d+)?)\s*h/);
  const minutes = normalized.match(/(\d+(?:\.\d+)?)\s*(?:m|min)/);
  if (!hours && !minutes) return null;
  const total = (hours ? Number(hours[1]) : 0) + (minutes ? Number(minutes[1]) : 0) / 60;
  return Number.isFinite(total) && total > 0 ? Number(total.toFixed(2)) : null;
}

export function shouldRaisePlaytime(current: number | null | undefined, incoming: number) {
  return incoming > 0 && incoming > (current ?? 0) + 0.009;
}
