import assert from "node:assert/strict";
import test from "node:test";
import { getBookVolume, getMediaTypeTag, getSeriesTitle, isManga, shouldLookupManga } from "../../src/utils/mediaTypeLabel/index.ts";

test("reconhece mangá pela categoria e mostra o volume", () => {
  const berserk = { category: "Comics & Graphic Novels, Manga", title: "Berserk Vol. 3", type: "books" as const };

  assert.equal(isManga(berserk), true);
  assert.equal(getBookVolume(berserk), 3);
  assert.equal(getMediaTypeTag(berserk), "Mangá · Vol. 3");
  assert.equal(getMediaTypeTag({ category: "Mangá", title: "One Piece 105", type: "books" }), "Mangá · Vol. 105");
});

test("mantém livro comum sem volume inventado", () => {
  assert.equal(getMediaTypeTag({ category: "Ficção", title: "Fahrenheit 451", type: "books" }), "Livro");
  assert.equal(getMediaTypeTag({ category: "Fantasia", title: "Duna - Volume 2", type: "books" }), "Livro · Vol. 2");
  assert.equal(getMediaTypeTag({ media_format: "series", title: "Dark", type: "movies" }), "Série");
});

test("reconhece mangá pela sinopse ou pela editora quando a categoria é só quadrinhos", () => {
  assert.equal(getMediaTypeTag({ category: "Comics & Graphic Novels", description: "O clássico mangá de Akimi Yoshida.", title: "Banana Fish 5", type: "books" }), "Mangá · Vol. 5");
  assert.equal(getMediaTypeTag({ category: "Comics & Graphic Novels", meta: "JBC", title: "Banana Fish - 5", type: "books" }), "Mangá · Vol. 5");
  assert.equal(getMediaTypeTag({ category: "Comics & Graphic Novels", meta: "DC Comics", title: "Watchmen", type: "books" }), "HQ");
});

test("tipo e volume escolhidos na obra têm prioridade sobre a detecção", () => {
  assert.equal(getMediaTypeTag({ book_format: "manga", category: "Comics & Graphic Novels", title: "Banana Fish", type: "books", volume_number: 5 }), "Mangá · Vol. 5");
  assert.equal(getMediaTypeTag({ book_format: "book", category: "Mangá", title: "Guia do mangá", type: "books" }), "Livro");
  assert.equal(getMediaTypeTag({ book_format: "", category: "Comics & Graphic Novels", title: "Banana Fish", type: "books", volume_number: "7" }), "HQ · Vol. 7");
});

test("usa a confirmação do AniList para quadrinhos sem pista no texto", () => {
  const bananaFish = { category: "Comics & Graphic Novels", title: "Banana Fish", type: "books" as const };

  assert.equal(shouldLookupManga(bananaFish), true);
  assert.equal(getMediaTypeTag(bananaFish), "HQ");
  assert.equal(getMediaTypeTag(bananaFish, true), "Mangá");
  assert.equal(shouldLookupManga({ category: "Ficção", title: "Duna", type: "books" }), false);
  assert.equal(getSeriesTitle("Banana Fish Vol. 5"), "Banana Fish");
  assert.equal(getSeriesTitle("Berserk - 12"), "Berserk");
  assert.equal(getSeriesTitle("One Piece: Edição 3 em 1"), "One Piece");
});
