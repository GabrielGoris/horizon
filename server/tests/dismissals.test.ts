import assert from "node:assert/strict";
import test from "node:test";
import { applyDismissals, getDismissalKey } from "../../src/services/dismissalService/utils/index.ts";

const media = (title: string, category: string, releaseYear = "2024") => ({ category, releaseYear, title, type: "movies" as const });
const dismissal = (title: string, genres: string[], similar: Array<{ releaseYear: string; title: string }> = []) => ({
  genres,
  id: title,
  item_key: getDismissalKey({ releaseYear: "2024", title }),
  media_type: "movies" as const,
  similar_keys: similar.map(getDismissalKey),
  title,
});

test("esconde a obra marcada e as parecidas, sem esconder o gênero inteiro", () => {
  const items = [media("Terror A", "Terror"), media("Terror Parecido", "Terror", "2019"), media("Outro Terror", "Terror"), media("Comédia B", "Comédia")];
  const result = applyDismissals(items, [dismissal("Terror A", ["terror"], [{ releaseYear: "2019", title: "Terror Parecido" }])], (item) => item);

  assert.deepEqual(result.map((item) => item.title), ["Comédia B", "Outro Terror"]);
});

test("gêneros marcados só vão para o fim da lista", () => {
  const items = [media("Terror D", "Terror"), media("Drama E", "Drama")];
  const dismissals = ["Terror A", "Terror B", "Terror C"].map((title) => dismissal(title, ["terror"]));

  assert.deepEqual(applyDismissals(items, dismissals, (item) => item).map((item) => item.title), ["Drama E", "Terror D"]);
});
