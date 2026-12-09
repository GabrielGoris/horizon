import assert from "node:assert/strict";
import test from "node:test";
import {
  compactTitle,
  durationToHours,
  getTitleSearchVariants,
  isRecompDescription,
  pickIgdbMatch,
  secondsToHours,
  shouldRaisePlaytime,
} from "../cartuchoMetadata.ts";

test("acha o jogo no IGDB mesmo com o nome colado ou com outra grafia", () => {
  assert.ok(getTitleSearchVariants("BALLxPIT").includes("BALL x PIT"));
  assert.equal(compactTitle("BALLxPIT"), compactTitle("Ball x Pit"));
  assert.equal(pickIgdbMatch([{ name: "Pit People" }, { name: "Ball x Pit" }], "BALLxPIT")?.name, "Ball x Pit");
  assert.ok(getTitleSearchVariants("SuperMeatBoy").includes("Super Meat Boy"));
  assert.ok(getTitleSearchVariants("Zatch Bell! Mamodo Fury (USA)").includes("Zatch Bell! Mamodo Fury"));
});

test("não aceita um jogo qualquer do IGDB só porque veio na busca", () => {
  assert.equal(pickIgdbMatch([{ name: "Pit People" }], "BALLxPIT"), null);
  assert.equal(pickIgdbMatch([{ name: "Zatch Bell! Electric Arena" }], "Zatch Bell! Mamodo Fury"), null);
  assert.equal(pickIgdbMatch([{ name: "Zatch Bell! Mamodo Fury" }], "Zatch Bell Mamodo Fury")?.name, "Zatch Bell! Mamodo Fury");
  assert.equal(pickIgdbMatch([{ name: "Kyoryuger", alternative_names: [{ name: "Bloons TD 6" }] }], "Bloons TD 6")?.name, "Kyoryuger");
});

test("reconhece a descrição do recomp para não usar como resumo do jogo", () => {
  assert.equal(isRecompDescription("Hookshot: a static recompilation of The Legend of Zelda: Ocarina of Time for Switch 2 into a native program for Windows and Linux, with no emulator."), true);
  assert.equal(isRecompDescription("Native PC port built from the decompilation. Bring your own copy of the game."), true);
  assert.equal(isRecompDescription("Zatch Bell! Mamodo Fury is a fighting game released by Bandai in 2004. A GameCube port was released exclusively there."), false);
  assert.equal(isRecompDescription(null), false);
});

test("tempo de campanha e tempo de jogo", () => {
  assert.equal(secondsToHours(5400), 1.5);
  assert.equal(secondsToHours(0), null);
  assert.equal(durationToHours("8h 30 min"), 8.5);
  assert.equal(durationToHours("45 min"), 0.75);
  assert.equal(durationToHours(""), null);
  assert.equal(shouldRaisePlaytime(10, 12), true);
  assert.equal(shouldRaisePlaytime(30, 12), false);
  assert.equal(shouldRaisePlaytime(null, 0), false);
  assert.equal(shouldRaisePlaytime(undefined, 2), true);
});
