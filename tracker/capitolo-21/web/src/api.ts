import { hc } from "hono/client";
import type { AppType } from "../../api/src/app.ts";

/** Il client dell'API, con i tipi presi dalle rotte. */
export const api = hc<AppType>("/");
