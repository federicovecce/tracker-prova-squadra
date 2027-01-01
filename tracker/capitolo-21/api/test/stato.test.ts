import { expect, test } from "vitest";
import { creaApp } from "../src/app.ts";
import { apriDatabase } from "../src/db/connessione.ts";

const app = creaApp(apriDatabase(":memory:"));

test("l'API risponde e il database è aperto", async () => {
  const risposta = await app.request("/api/stato");

  expect(risposta.status).toBe(200);
  expect(await risposta.json()).toEqual({ api: "ok", database: "ok" });
});

test("il documento OpenAPI descrive le rotte", async () => {
  const risposta = await app.request("/api/doc");
  const documento = (await risposta.json()) as {
    paths: Record<string, object>;
  };

  expect(Object.keys(documento.paths)).toEqual([
    "/api/stato",
    "/api/allenamenti",
    "/api/statistiche",
    "/api/allenamenti/{id}",
    "/api/obiettivi",
  ]);
  expect(Object.keys(documento.paths["/api/obiettivi"] ?? {}).sort()).toEqual([
    "get",
    "post",
  ]);
  expect(Object.keys(documento.paths["/api/allenamenti"] ?? {}).sort()).toEqual([
    "get",
    "post",
  ]);
  expect(
    Object.keys(documento.paths["/api/allenamenti/{id}"] ?? {}).sort(),
  ).toEqual(["delete", "put"]);
});
