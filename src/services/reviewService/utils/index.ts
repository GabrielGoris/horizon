import { getIntlLocale, t } from "../../../i18n/index.ts";
import { getYouTubeVideoId } from "../../../utils/youtube.ts";
import type { ReviewVideo } from "../types";

export function parseReviewVideo(value: string | null | undefined): ReviewVideo | null {
  const raw = value?.trim();
  if (!raw) return null;

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }

  if (url.protocol !== "https:") return null;

  const videoId = getYouTubeVideoId(raw);
  if (videoId) return { kind: "youtube", url: raw, videoId };

  const host = url.hostname.toLowerCase().replace(/^(www|m|vm)\./, "");
  if (host === "tiktok.com" || host.endsWith(".tiktok.com")) return { kind: "link", platform: "TikTok", url: raw };
  if (host === "instagram.com" || host === "instagr.am") return { kind: "link", platform: "Instagram", url: raw };

  return null;
}

export function getReviewVideoError(value: string) {
  if (!value.trim()) return "";

  return parseReviewVideo(value) ? "" : t("errors.useUmLinkDoYoutube");
}

const RELATIVE_UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ["year", 365 * 24 * 60 * 60],
  ["month", 30 * 24 * 60 * 60],
  ["week", 7 * 24 * 60 * 60],
  ["day", 24 * 60 * 60],
  ["hour", 60 * 60],
  ["minute", 60],
];

export function formatRelativeTime(isoDate: string, now = Date.now()) {
  const seconds = Math.round((new Date(isoDate).getTime() - now) / 1000);
  const formatter = new Intl.RelativeTimeFormat(getIntlLocale(), { numeric: "auto" });

  for (const [unit, size] of RELATIVE_UNITS) {
    if (Math.abs(seconds) >= size) return formatter.format(Math.round(seconds / size), unit);
  }

  return "agora";
}
