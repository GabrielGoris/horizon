import assert from "node:assert/strict";
import test from "node:test";
import { pickMovieRelease, pickSeriesRelease } from "../../src/services/releaseInfoService/utils.ts";

const response = (brazil: Array<{ release_date: string; type: number }>, others: Array<{ release_date: string; type: number }> = []) => ({
  results: [
    { iso_3166_1: "US", release_dates: others },
    { iso_3166_1: "BR", release_dates: brazil },
  ],
});

test("usa a estreia nos cinemas do Brasil e diz se ainda está em cartaz", () => {
  const release = response([{ release_date: "2026-07-16T00:00:00.000Z", type: 3 }], [{ release_date: "2026-07-10T00:00:00.000Z", type: 3 }]);

  assert.deepEqual(pickMovieRelease(release, "2026-06-01"), { date: "2026-07-16", kind: "theatrical", region: "BR", status: "upcoming" });
  assert.equal(pickMovieRelease(release, "2026-08-01")?.status, "in_theaters");
  assert.equal(pickMovieRelease(release, "2027-01-20")?.status, "released");
});

test("sai de cartaz quando chega no digital e cai para a data mundial sem Brasil", () => {
  const release = response([{ release_date: "2026-07-16T00:00:00.000Z", type: 3 }, { release_date: "2026-09-01T00:00:00.000Z", type: 4 }]);

  assert.equal(pickMovieRelease(release, "2026-09-02")?.status, "released");
  assert.deepEqual(pickMovieRelease(response([], [{ release_date: "2026-03-01T00:00:00.000Z", type: 3 }]), "2026-12-01"), { date: "2026-03-01", kind: "theatrical", region: "world", status: "released" });
  assert.equal(pickSeriesRelease("2027-02-01", "2026-12-01")?.status, "upcoming");
});
