import { expect, type Page, test } from "@playwright/test";
import { Tracker } from "./tracker.ts";

let tracker: Tracker;
test.beforeEach(async () => {
  tracker = await Tracker.crea();
});
test.afterEach(async () => {
  await tracker.chiudi();
});

/** Registra dal modulo una corsa del 2026-11-02 di 42 minuti. */
async function registraLaCorsa(page: Page) {
  await page.locator("#campo-data").fill("2026-11-02");
  await page.locator("#campo-tipo").selectOption("corsa");
  await page.locator("#campo-durata").fill("42");
  await page.getByRole("button", { name: "Registra" }).click();
  await expect(page.locator("form").first().getByRole("status")).toHaveText(
    "Allenamento registrato",
  );
}

/** La riga della corsa nello storico: data, tipo e durata dello scenario. */
function rigaDellaCorsa(page: Page) {
  return page
    .getByRole("listitem")
    .filter({ hasText: "2 novembre 2026" })
    .filter({ hasText: "corsa" })
    .filter({ hasText: "42 minuti" });
}

test("Scenario: Registrazione senza rete", async ({ page, context }) => {
  // GIVEN il computer non è connesso a internet: ogni richiesta verso un indirizzo
  // diverso da quello del tracker fallisce (nessuna rete oltre il computer stesso)
  const bloccate: string[] = [];
  await context.route(
    (url) => url.hostname !== "127.0.0.1",
    (route) => {
      bloccate.push(route.request().url());
      return route.abort("internetdisconnected");
    },
  );
  await page.goto(tracker.indirizzo);

  // WHEN registro una corsa del 2026-11-02 di 42 minuti
  await registraLaCorsa(page);

  // THEN l'allenamento è salvato e compare nello storico
  await expect(rigaDellaCorsa(page)).toHaveCount(1);
  expect(bloccate).toEqual([]);
});

test("Scenario: Primo avvio senza account", async ({ page }) => {
  // GIVEN il tracker appena installato, senza dati
  const rifiutate: string[] = [];
  page.on("response", (risposta) => {
    if ([401, 403].includes(risposta.status())) rifiutate.push(risposta.url());
  });

  // WHEN lo apro per la prima volta
  await page.goto(tracker.indirizzo);

  // THEN posso registrare un allenamento senza creare un account e senza
  // inserire una password: il modulo è subito lì, senza accesso né campi password
  await expect(page).toHaveURL(`${tracker.indirizzo}/`);
  await expect(page.getByText("Nessun allenamento registrato")).toBeVisible();
  await expect(page.locator("input[type=password]")).toHaveCount(0);
  await expect(page.getByText(/account|password|accedi|login/i)).toHaveCount(0);

  await registraLaCorsa(page);
  await expect(rigaDellaCorsa(page)).toHaveCount(1);
  expect(rifiutate).toEqual([]);
});

test("Scenario: Riapertura del tracker", async ({ browser }) => {
  // GIVEN una corsa del 2026-11-02 di 42 minuti registrata
  const primaSessione = await browser.newContext();
  const prima = await primaSessione.newPage();
  await prima.goto(tracker.indirizzo);
  await registraLaCorsa(prima);
  await expect(rigaDellaCorsa(prima)).toHaveCount(1);

  // WHEN chiudo il tracker (il processo si ferma davvero, il browser si chiude)
  await primaSessione.close();
  await tracker.ferma();
  const spento = await browser.newContext();
  const paginaSpenta = await spento.newPage();
  await expect(paginaSpenta.goto(tracker.indirizzo)).rejects.toThrow();
  await spento.close();

  // ...e lo riapro: nuovo processo, stesso file di database
  await tracker.avvia();
  const secondaSessione = await browser.newContext();
  const seconda = await secondaSessione.newPage();
  await seconda.goto(tracker.indirizzo);

  // THEN la corsa del 2026-11-02 compare nello storico
  await expect(rigaDellaCorsa(seconda)).toHaveCount(1);
  await secondaSessione.close();
});

test("Scenario: Una sessione d'uso completa", async ({ page }) => {
  // GIVEN il tracker aperto nel browser all'indirizzo locale
  const richieste: string[] = [];
  page.on("request", (richiesta) => richieste.push(richiesta.url()));
  await page.goto(tracker.indirizzo);

  // WHEN registro una corsa del 2026-11-02 di 42 minuti, apro lo storico e apro
  // le statistiche (sono sezioni della stessa pagina: le porto in vista e le leggo)
  await registraLaCorsa(page);
  const storico = page.getByRole("region", { name: "Storico" });
  await storico.scrollIntoViewIfNeeded();
  await expect(storico).toContainText("2 novembre 2026");
  const statistiche = page.getByRole("region", { name: "Statistiche" });
  await statistiche.scrollIntoViewIfNeeded();
  await expect(statistiche).toContainText("corsa: 1 seduta, 42 minuti");
  await page.waitForLoadState("networkidle");

  // THEN tutte le richieste di rete fatte dal browser sono dirette all'indirizzo locale
  expect(richieste.length).toBeGreaterThan(0);
  for (const url of richieste) {
    expect(new URL(url).origin, url).toBe(tracker.indirizzo);
  }
});
