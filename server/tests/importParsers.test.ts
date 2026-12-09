import assert from "node:assert/strict";
import test from "node:test";
import { parseCsv, toHalfStars, toIsoDate } from "../../src/services/importService/parsers/csv.ts";
import { parseGoodreads } from "../../src/services/importService/parsers/goodreads.ts";
import { cleanLetterboxdReview, getLetterboxdFileKind, parseLetterboxd } from "../../src/services/importService/parsers/letterboxd.ts";
import { parseMyAnimeList } from "../../src/services/importService/parsers/myanimelist.ts";

test("lê CSV com aspas, vírgulas e quebras de linha", () => {
  const rows = parseCsv("\uFEFFName,Year\r\n\"Me, Myself\",2001\r\n\"Linha\nDupla\",\"\"\r\n");
  assert.deepEqual(rows, [{ Name: "Me, Myself", Year: "2001" }, { Name: "Linha\nDupla", Year: "" }]);
  assert.equal(toIsoDate("2021/5/3"), "2021-05-03");
  assert.equal(toIsoDate("0000-00-00"), undefined);
  assert.equal(toHalfStars(7, 10), 3.5);
  assert.equal(toHalfStars(85, 100), 4.5);
});

test("junta assistidos, diário, notas e watchlist do Letterboxd", () => {
  const entries = parseLetterboxd({
    diary: "Date,Name,Year,Letterboxd URI,Rating,Rewatch,Tags,Watched Date\n2024-01-02,Perfect Days,2023,https://boxd.it/a,4.5,,,2024-01-01\n2024-03-02,Perfect Days,2023,https://boxd.it/b,5,Yes,,2024-03-01\n",
    ratings: "Date,Name,Year,Letterboxd URI,Rating\n2024-03-02,Perfect Days,2023,https://boxd.it/x,5\n",
    watched: "Date,Name,Year,Letterboxd URI\n2024-01-02,Perfect Days,2023,https://boxd.it/x\n2020-01-01,Alien,1979,https://boxd.it/y\n",
    watchlist: "Date,Name,Year,Letterboxd URI\n2024-05-05,Dune,2021,https://boxd.it/z\n2024-05-05,Alien,1979,https://boxd.it/y\n",
  });

  assert.equal(entries.length, 3);
  assert.deepEqual(entries.find((entry) => entry.title === "Perfect Days"), { completedAt: "2024-03-01", key: "letterboxd:perfect days|2023", mediaFormat: "movie", rating: 5, status: "complete", title: "Perfect Days", type: "movies", year: "2023" });
  assert.equal(entries.find((entry) => entry.title === "Alien")?.status, "complete");
  assert.equal(entries.find((entry) => entry.title === "Dune")?.status, "queue");
  assert.equal(getLetterboxdFileKind("letterboxd-goris/watched.csv"), "watched");
  assert.equal(getLetterboxdFileKind("lists/favoritos.csv"), undefined);
  assert.equal(getLetterboxdFileKind("likes/films.csv"), undefined);
});

test("lê as reviews do Letterboxd e fica com a mais recente", () => {
  const entries = parseLetterboxd({
    reviews: 'Date,Name,Year,Letterboxd URI,Rating,Rewatch,Review,Tags,Watched Date\n2024-01-02,Perfect Days,2023,https://boxd.it/a,4.5,,"Bonito.",,2024-01-01\n2024-03-02,Perfect Days,2023,https://boxd.it/b,5,Yes,"<i>Ainda</i> melhor<br />na segunda vez &amp; mais.",,2024-03-01\n',
  });

  assert.equal(entries.length, 1);
  assert.deepEqual(entries[0].review, { body: "Ainda melhor\nna segunda vez & mais.", date: "2024-03-01" });
  assert.equal(entries[0].rating, 4.5);
  assert.equal(entries[0].status, "complete");
  assert.equal(getLetterboxdFileKind("reviews.csv"), "reviews");
  assert.equal(cleanLetterboxdReview("<p>Um</p><p>Dois &#33;</p>"), "Um\n\nDois !");
});

test("lê estante, nota, ISBN e volume da série no Goodreads", () => {
  const csv = "Book Id,Title,Author,ISBN,ISBN13,My Rating,Number of Pages,Year Published,Original Publication Year,Date Read,Bookshelves,Exclusive Shelf\n1,\"Berserk, Vol. 1 (Berserk, #1)\",Kentaro Miura,\"=\"\"1593070209\"\"\",\"=\"\"9781593070205\"\"\",5,224,2003,1990,2024/02/10,manga,read\n2,Duna,Frank Herbert,,,0,,,1965,,to-read,to-read\n";
  const [berserk, dune] = parseGoodreads(csv);

  assert.equal(berserk.title, "Berserk, Vol. 1");
  assert.equal(berserk.volume, 1);
  assert.equal(berserk.isbn, "9781593070205");
  assert.equal(berserk.bookFormat, "manga");
  assert.equal(berserk.completedAt, "2024-02-10");
  assert.equal(berserk.rating, 5);
  assert.equal(berserk.year, "1990");
  assert.equal(dune.status, "queue");
  assert.equal(dune.rating, undefined);
});

test("lê a exportação XML do MyAnimeList", () => {
  const xml = `<myanimelist><anime><series_animedb_id>5114</series_animedb_id><series_title><![CDATA[Fullmetal Alchemist: Brotherhood]]></series_title><series_type>TV</series_type><my_finish_date>2020-06-01</my_finish_date><my_score>10</my_score><my_status>Completed</my_status></anime><anime><series_animedb_id>199</series_animedb_id><series_title><![CDATA[Sen to Chihiro no Kamikakushi]]></series_title><series_type>Movie</series_type><my_finish_date>0000-00-00</my_finish_date><my_score>0</my_score><my_status>Plan to Watch</my_status></anime><manga><manga_mangadb_id>2</manga_mangadb_id><manga_title><![CDATA[Berserk]]></manga_title><my_score>9</my_score><my_status>On-Hold</my_status></manga></myanimelist>`;
  const [fma, spirited, berserk] = parseMyAnimeList(xml);

  assert.deepEqual(fma, { bookFormat: undefined, completedAt: "2020-06-01", key: "myanimelist:anime:5114", malId: 5114, mediaFormat: "series", rating: 5, status: "complete", title: "Fullmetal Alchemist: Brotherhood", type: "animes" });
  assert.equal(spirited.mediaFormat, "movie");
  assert.equal(spirited.status, "queue");
  assert.equal(berserk.type, "books");
  assert.equal(berserk.bookFormat, "manga");
  assert.equal(berserk.status, "in_progress");
  assert.equal(berserk.rating, 4.5);
});
