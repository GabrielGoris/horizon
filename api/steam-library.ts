import type { ServerResponse } from "node:http";
import type { ApiRequest } from "../server/http.js";
import steamLibraryHandler from "../server/steamRoutes/steam-library.js";
import cartuchoLibraryHandler from "../server/cartuchoRoutes/cartucho-library.js";

export const maxDuration = 60;

export default async function handler(req: ApiRequest, res: ServerResponse) {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (url.searchParams.get("provider") === "cartucho") {
    await cartuchoLibraryHandler(req, res);
    return;
  }
  await steamLibraryHandler(req, res);
}
