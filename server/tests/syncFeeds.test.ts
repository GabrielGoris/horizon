import assert from "node:assert/strict";
import test from "node:test";
import { parseGoodreadsRss, parseLetterboxdRss, parseMalListRows } from "../../src/services/importService/parsers/feeds.ts";

test("lê o RSS do diário do Letterboxd e ignora listas", () => {
  const xml = `<rss><channel>
    <item><title>Perfect Days, 2023 - ★★★★★</title><letterboxd:watchedDate>2024-01-13</letterboxd:watchedDate><letterboxd:rewatch>No</letterboxd:rewatch><letterboxd:filmTitle>Perfect Days</letterboxd:filmTitle><letterboxd:filmYear>2023</letterboxd:filmYear><letterboxd:memberRating>5.0</letterboxd:memberRating><tmdb:movieId>976893</tmdb:movieId></item>
    <item><title>Perfect Days, 2023</title><letterboxd:watchedDate>2024-06-01</letterboxd:watchedDate><letterboxd:filmTitle>Perfect Days</letterboxd:filmTitle><letterboxd:filmYear>2023</letterboxd:filmYear><tmdb:movieId>976893</tmdb:movieId></item>
    <item><title>Minha lista</title><link>https://letterboxd.com/x/list/y/</link></item>
    <item><letterboxd:filmTitle>Amélie &amp; Co</letterboxd:filmTitle><letterboxd:filmYear>2001</letterboxd:filmYear><letterboxd:memberRating>3.5</letterboxd:memberRating></item>
  </channel></rss>`;
  const entries = parseLetterboxdRss(xml);

  assert.equal(entries.length, 2);
  assert.deepEqual([entries[0].tmdbId, entries[0].completedAt, entries[0].rating], [976893, "2024-06-01", 5]);
  assert.equal(entries[1].title, "Amélie & Co");
  assert.equal(entries[1].rating, 3.5);
});

test("lê o RSS das estantes do Goodreads", () => {
  const xml = `<rss><channel>
    <item><title><![CDATA[Dune (Dune, #1)]]></title><book_id>234225</book_id><book_large_image_url><![CDATA[https://i.gr-assets.com/dune.jpg]]></book_large_image_url><author_name>Frank Herbert</author_name><isbn>0441172717</isbn><user_rating>5</user_rating><user_read_at><![CDATA[Fri, 14 Jul 2023 12:00:00 +0000]]></user_read_at><user_shelves></user_shelves><book_published>1965</book_published><book><num_pages>688</num_pages></book></item>
    <item><title>Atomic Habits</title><book_id>1</book_id><book_large_image_url>https://s.gr-assets.com/assets/nophoto/book.png</book_large_image_url><user_rating>0</user_rating><user_shelves>to-read</user_shelves></item>
  </channel></rss>`;
  const [dune, habits] = parseGoodreadsRss(xml);

  assert.deepEqual([dune.title, dune.volume, dune.status, dune.completedAt, dune.rating, dune.pages, dune.cover], ["Dune", 1, "complete", "2023-07-14", 5, 688, "https://i.gr-assets.com/dune.jpg"]);
  assert.deepEqual([habits.status, habits.cover, habits.rating], ["queue", undefined, undefined]);
});

test("lê as listas públicas do MyAnimeList", () => {
  const [movie, manga] = [
    ...parseMalListRows([{ anime_id: 199, anime_media_type_string: "Movie", anime_title: "Sen to Chihiro", score: 9, status: 2 }, { anime_id: 0, anime_title: "x" }], "anime"),
    ...parseMalListRows([{ manga_id: 2, manga_title: "Berserk", score: 0, status: 1 }], "manga"),
  ];

  assert.deepEqual([movie.mediaFormat, movie.status, movie.rating, movie.malId], ["movie", "complete", 4.5, 199]);
  assert.deepEqual([manga.type, manga.bookFormat, manga.status, manga.rating], ["books", "manga", "in_progress", undefined]);
});
