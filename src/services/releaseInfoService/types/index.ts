export type ReleaseKind = "digital" | "first_air" | "theatrical";

export type ReleaseStatus = "in_theaters" | "released" | "upcoming";

export type ReleaseInfo = {
  date: string;
  kind: ReleaseKind;
  region: "BR" | "world";
  status: ReleaseStatus;
};

export type TmdbReleaseDate = {
  release_date?: string;
  type?: number;
};

export type TmdbReleaseDatesResponse = {
  results?: Array<{ iso_3166_1?: string; release_dates?: TmdbReleaseDate[] }>;
};
