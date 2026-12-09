import assert from "node:assert/strict";
import test from "node:test";
import { extractCatalogBooks } from "../catalogBooks.ts";

test("extrai livros das buscas do Google Books", () => {
  const payload = JSON.stringify({
    items: [
      { id: "abc", volumeInfo: { authors: ["Patrick Rothfuss"], categories: ["Fantasia"], description: "<p>Um</p><p>Dois</p>", imageLinks: { thumbnail: "http://books.google.com/x.jpg" }, industryIdentifiers: [{ identifier: "8599296493" }, { identifier: "978-85-99296-49-6" }], pageCount: 656, publishedDate: "2009-05-01", publisher: "Arqueiro", title: "O Nome do Vento" } },
      { id: "sem-capa", volumeInfo: { title: "Sem capa" } },
    ],
  });
  const rows = extractCatalogBooks("google-books", "volumes?q=nome+do+vento", payload);

  assert.equal(rows.length, 1);
  assert.equal(rows[0].source_id, "google-books/abc");
  assert.equal(rows[0].search_text, "o nome do vento patrick rothfuss");
  assert.equal(rows[0].release_year, 2009);
  assert.deepEqual({ cover: rows[0].data.cover, description: rows[0].data.description, isbn: rows[0].data.isbn }, { cover: "https://books.google.com/x.jpg", description: "Um\n\nDois", isbn: "9788599296496" });
});

test("extrai obras da busca da Open Library preferindo a edição em português", () => {
  const payload = JSON.stringify({
    docs: [{
      author_name: ["Machado de Assis"],
      cover_i: 1,
      editions: { docs: [{ isbn: ["111"], language: ["eng"], title: "Dom Casmurro (EN)" }, { cover_i: 42, isbn: ["9788535910663"], language: ["por"], number_of_pages: 256, publish_date: ["2016"], publisher: ["Penguin"], title: "Dom Casmurro" }] },
      first_publish_year: 1899,
      key: "/works/OL1W",
      title: "Dom Casmurro",
    }],
  });
  const [row] = extractCatalogBooks("books", "search.json?q=dom", payload);

  assert.equal(row.source_id, "works/OL1W");
  assert.equal(row.data.cover, "https://covers.openlibrary.org/b/id/42-L.jpg");
  assert.equal(row.data.isbn, "9788535910663");
  assert.equal(row.data.releaseYear, "2016");
  assert.deepEqual(extractCatalogBooks("tmdb", "search/multi", payload), []);
});
