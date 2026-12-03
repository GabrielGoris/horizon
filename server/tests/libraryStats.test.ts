import assert from "node:assert/strict";
import test from "node:test";
import { computeLibraryStats, computeRetrospective, getRetrospectiveYears, parseRuntimeMinutes } from "../../src/utils/libraryStats/index.ts";
import type { MediaItem } from "../../src/types/index.ts";

const item = (overrides: Partial<MediaItem>): MediaItem => ({
  category: "", cover: "", creator: "", description: "", id: Math.random().toString(), meta: "", rating: "", releaseYear: "", status: "complete", title: "Obra", type: "movies", ...overrides,
});

test("lê a duração no formato usado pelo app", () => {
  assert.equal(parseRuntimeMinutes("2h 46 min"), 166);
  assert.equal(parseRuntimeMinutes("45 min"), 45);
  assert.equal(parseRuntimeMinutes("3h"), 180);
  assert.equal(parseRuntimeMinutes(""), 0);
});

test("soma totais, horas, páginas e gêneros das obras concluídas", () => {
  const stats = computeLibraryStats([
    item({ category: "Ficção, Drama", completed_year: 2025, rating: "4.5", runtime_minutes: "2h 30 min", title: "A" }),
    item({ category: "Drama", completed_year: 2026, media_format: "series", episode_count: 10, rating: "3", title: "B" }),
    item({ completed_year: 2026, hours_played: "40", title: "C", type: "games" }),
    item({ completed_year: 2026, page_count: "300", title: "D", type: "books" }),
    item({ status: "queue", title: "E" }),
  ]);

  assert.equal(stats.total, 5);
  assert.equal(stats.totalCompleted, 4);
  assert.equal(stats.byType.movies.queue, 1);
  assert.equal(stats.byType.movies.averageRating, 3.8);
  assert.equal(stats.minutesWatched, 150);
  assert.equal(stats.episodes, 10);
  assert.equal(stats.hoursPlayed, 40);
  assert.equal(stats.pagesRead, 300);
  assert.deepEqual(stats.topGenres[0], { count: 2, genre: "Drama" });
  assert.deepEqual(stats.completedByYear, [{ count: 1, year: 2025 }, { count: 3, year: 2026 }]);
  assert.equal(stats.topRated[0].title, "A");
});

test("monta a retrospectiva do ano escolhido", () => {
  const items = [
    item({ completed_at: "2026-03-10", title: "A" }),
    item({ completed_at: "2026-03-20", title: "B" }),
    item({ completed_at: "2025-07-01", title: "C" }),
  ];

  assert.deepEqual(getRetrospectiveYears(items), [2026, 2025]);

  const retrospective = computeRetrospective(items, 2026);
  assert.equal(retrospective.completed.length, 2);
  assert.deepEqual(retrospective.busiestMonth, { count: 2, month: 3 });
});
