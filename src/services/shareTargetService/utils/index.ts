import type { MediaType } from "../../../types";
import type { SharedContent } from "../types";

const URL_PATTERN = /https?:\/\/[^\s"'<>]+/gi;
const QUOTED_TITLE = /["“”'‘’«]([^"“”'‘’«»]{2,80})["“”'‘’»]/;

function slugToTitle(slug: string) {
  return decodeURIComponent(slug)
    .replace(/^\d+[-.]/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function fromUrl(url: string): SharedContent | null {
  const tmdb = url.match(/themoviedb\.org\/(movie|tv)\/(\d+)/i);
  if (tmdb) return { id: Number(tmdb[2]), kind: "tmdb", mediaType: tmdb[1].toLowerCase() as "movie" | "tv" };

  const imdb = url.match(/imdb\.com\/(?:[a-z]{2}\/)?title\/(tt\d+)/i);
  if (imdb) return { imdbId: imdb[1], kind: "imdb" };

  const steam = url.match(/store\.steampowered\.com\/app\/(\d+)/i);
  if (steam) return { appId: Number(steam[1]), kind: "steam" };

  const slugRules: Array<{ pattern: RegExp; type: MediaType }> = [
    { pattern: /myanimelist\.net\/anime\/\d+\/([^/?#]+)/i, type: "animes" },
    { pattern: /anilist\.co\/anime\/\d+\/([^/?#]+)/i, type: "animes" },
    { pattern: /letterboxd\.com\/film\/([^/?#]+)/i, type: "movies" },
    { pattern: /goodreads\.com\/(?:[a-z]{2}\/)?book\/show\/([^/?#]+)/i, type: "books" },
    { pattern: /store\.steampowered\.com\/app\/\d+\/([^/?#]+)/i, type: "games" },
  ];

  for (const { pattern, type } of slugRules) {
    const match = url.match(pattern);
    const query = match ? slugToTitle(match[1]) : "";
    if (query) return { kind: "search", query, type };
  }

  return null;
}

function guessTypeFromText(text: string): MediaType | null {
  if (/crunchyroll|anime/i.test(text)) return "animes";
  if (/netflix|primevideo|prime video|disneyplus|disney\+|max\.com|hbomax|apple\.tv|tv\.apple|globoplay|filme|série|serie/i.test(text)) return "movies";
  if (/steam|playstation|xbox|nintendo|epicgames|jogo/i.test(text)) return "games";
  if (/livro|book|amazon\.com\.br\/.*livro|skoob/i.test(text)) return "books";

  return null;
}

export function parseSharedContent(rawText: string): SharedContent | null {
  const text = rawText.trim();
  if (!text) return null;

  const urls = text.match(URL_PATTERN) ?? [];

  for (const url of urls) {
    const content = fromUrl(url);
    if (content) return content;
  }

  const withoutUrls = text.replace(URL_PATTERN, " ").replace(/\s+/g, " ").trim();
  const quoted = withoutUrls.match(QUOTED_TITLE)?.[1]?.trim();
  const query = (quoted || withoutUrls).slice(0, 100).trim();

  if (query.length < 2) return null;

  return { kind: "search", query, type: guessTypeFromText(text) };
}
