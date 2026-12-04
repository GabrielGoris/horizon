import type { ServerResponse } from "node:http";
import type { ApiRequest } from "../server/http.js";
import cartuchoLibraryHandler from "../server/cartuchoRoutes/cartucho-library.js";

export const maxDuration = 60;

export default async function handler(req: ApiRequest, res: ServerResponse) {
  await cartuchoLibraryHandler(req, res);
}
