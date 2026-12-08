import assert from "node:assert/strict";
import test from "node:test";
import { buildImportPlan } from "../../src/services/importService/plan.ts";
import type { MediaItem } from "../../src/types/index.ts";
import type { ResolvedImportEntry } from "../../src/services/importService/types/index.ts";

const item = (overrides: Partial<MediaItem>): MediaItem => ({
  category: "", cover: "", creator: "", description: "", id: "x", meta: "", rating: "", releaseYear: "", status: "queue", title: "", type: "movies", ...overrides,
});
const entry = (overrides: Partial<ResolvedImportEntry>): ResolvedImportEntry => ({ isMatched: true, key: Math.random().toString(), status: "complete", title: "", type: "movies", ...overrides });

test("completa sem sobrescrever e nunca rebaixa o status", () => {
  const library = [
    item({ id: "alien", releaseYear: "1979", status: "queue", title: "Alien" }),
    item({ id: "dune", rating: "4", releaseYear: "2021", status: "complete", title: "Duna", watched_at: "2022-01-01" }),
    item({ id: "fma", media_format: "series", status: "complete", title: "Fullmetal Alchemist: Brotherhood", type: "animes" }),
  ];
  const plan = buildImportPlan([
    entry({ completedAt: "2020-02-02", rating: 4.5, title: "Alien", year: "1979" }),
    entry({ altTitles: ["Dune"], rating: 5, status: "queue", title: "Duna", year: "2021" }),
    entry({ altTitles: ["Hagane no Renkinjutsushi: Fullmetal Alchemist"], mediaFormat: "series", rating: 5, title: "Fullmetal Alchemist: Brotherhood", type: "animes" }),
    entry({ title: "Perfect Days", year: "2023" }),
    entry({ title: "Perfect Days", year: "2023" }),
  ], library);

  assert.deepEqual(plan.updates.map((update) => [update.itemId, update.status, update.rating, update.completedAt]), [
    ["alien", "complete", 4.5, "2020-02-02"],
    ["fma", undefined, 5, undefined],
  ]);
  assert.deepEqual(plan.unchanged.map((value) => value.title), ["Duna"]);
  assert.deepEqual(plan.creates.map((value) => value.title), ["Perfect Days"]);
});

test("não confunde anos distantes nem volumes diferentes", () => {
  const library = [
    item({ id: "old", releaseYear: "1984", title: "Duna" }),
    item({ id: "v1", title: "Berserk", type: "books", volume_number: 1 }),
  ];
  const plan = buildImportPlan([
    entry({ title: "Duna", year: "2021" }),
    entry({ title: "Berserk", type: "books", volume: 2 }),
  ], library);

  assert.equal(plan.creates.length, 2);
});
