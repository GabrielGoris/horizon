import assert from "node:assert/strict";
import test from "node:test";
import { isSyncDue, normalizeSyncAccount } from "../../src/services/syncService/utils.ts";

test("aceita @ ou link do perfil em cada site", () => {
  assert.equal(normalizeSyncAccount("letterboxd", "https://letterboxd.com/goris_m/films/"), "goris_m");
  assert.equal(normalizeSyncAccount("letterboxd", "@goris"), "goris");
  assert.equal(normalizeSyncAccount("anilist", "https://anilist.co/user/Goris/animelist"), "Goris");
  assert.equal(normalizeSyncAccount("myanimelist", "https://myanimelist.net/profile/goris-m"), "goris-m");
  assert.equal(normalizeSyncAccount("goodreads", "https://www.goodreads.com/user/show/12345678-gabriel"), "12345678");
  assert.equal(normalizeSyncAccount("goodreads", "gabriel"), "");
  assert.equal(normalizeSyncAccount("letterboxd", "nome com espaço"), "");
});

test("sincroniza no máximo a cada 6 horas", () => {
  const now = Date.parse("2026-12-08T12:00:00Z");
  assert.equal(isSyncDue(null, now), true);
  assert.equal(isSyncDue("2026-12-08T07:00:00Z", now), false);
  assert.equal(isSyncDue("2026-12-08T05:59:00Z", now), true);
});
