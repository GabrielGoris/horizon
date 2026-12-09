import assert from "node:assert/strict";
import test from "node:test";
import { getRequestLanguage, getSteamReasonFormatter, serverText, toServerLanguage } from "../i18n.ts";
import { getIncompleteSteamGame } from "../steamEnrichment.ts";

test("escolhe o idioma pelo Accept-Language e cai no português", () => {
  assert.equal(getRequestLanguage({ headers: { "accept-language": "en" } } as never), "en");
  assert.equal(getRequestLanguage({ headers: { "accept-language": "es-MX,es;q=0.9" } } as never), "es");
  assert.equal(getRequestLanguage({ headers: {} } as never), "pt-BR");
  assert.equal(toServerLanguage("fr"), "pt-BR");
});

test("monta os textos do servidor com variáveis", () => {
  assert.equal(serverText("en", "steamNewGames", { count: 3 }), "We found 3 new games in your Steam library.");
  assert.equal(serverText("es", "friendRequestBody", { name: "Dani" }), "Dani quiere ser tu amigo en Horizon.");
  assert.equal(getIncompleteSteamGame({ external_id: "10", title: "Hades", creator: "Supergiant", description: "x", release_year: "2020", campaign_hours: "20" }, getSteamReasonFormatter("en"))?.reason, "Missing: genres.");
});
