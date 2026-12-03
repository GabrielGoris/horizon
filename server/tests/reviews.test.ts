import assert from "node:assert/strict";
import test from "node:test";
import { getReviewVideoError, parseReviewVideo } from "../../src/services/reviewService/utils/index.ts";

test("aceita vídeos do YouTube, TikTok e Instagram", () => {
  assert.deepEqual(parseReviewVideo("https://youtu.be/dQw4w9WgXcQ"), { kind: "youtube", url: "https://youtu.be/dQw4w9WgXcQ", videoId: "dQw4w9WgXcQ" });
  assert.deepEqual(parseReviewVideo("https://www.tiktok.com/@horizon/video/123"), { kind: "link", platform: "TikTok", url: "https://www.tiktok.com/@horizon/video/123" });
  assert.deepEqual(parseReviewVideo("https://www.instagram.com/reel/abc/"), { kind: "link", platform: "Instagram", url: "https://www.instagram.com/reel/abc/" });
});

test("recusa links de outros sites ou sem https", () => {
  assert.equal(parseReviewVideo("http://youtu.be/dQw4w9WgXcQ"), null);
  assert.equal(parseReviewVideo("https://vimeo.com/123"), null);
  assert.equal(getReviewVideoError(""), "");
  assert.equal(getReviewVideoError("https://example.com"), "Use um link do YouTube, TikTok ou Instagram.");
});
