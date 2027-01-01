import { existsSync } from "node:fs";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { creaApp } from "./app.ts";
import { apriDatabase } from "./db/connessione.ts";

const porta = Number(process.env.PORTA_API ?? 8787);
const percorsoDatabase = process.env.TRACKER_DB ?? "dati/tracker.sqlite";

const app = creaApp(apriDatabase(percorsoDatabase));

// Dopo `npm run build` la stessa porta serve anche l'interfaccia.
if (existsSync("web/dist")) {
  app.use("*", serveStatic({ root: "./web/dist" }));
}

// 127.0.0.1: il tracker risponde solo a questo computer.
serve({ fetch: app.fetch, port: porta, hostname: "127.0.0.1" }, () => {
  console.log(`Tracker su http://127.0.0.1:${porta}`);
});
