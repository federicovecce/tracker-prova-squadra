import { expect, test } from "@playwright/test";
import { Tracker } from "./tracker.ts";

let tracker: Tracker;
test.beforeEach(async () => {
  tracker = await Tracker.crea();
});
test.afterEach(async () => {
  await tracker.chiudi();
});

test("Scenario: Registrazione senza mouse", async ({ page }) => {
  // GIVEN nessun allenamento registrato
  await page.goto(tracker.indirizzo);
  await expect(page.getByText("Nessun allenamento registrato")).toBeVisible();

  // WHEN registro una corsa del 2026-11-02 di 42 minuti solo con la tastiera
  // (mai click(), mai fill(): solo tasti). Il campo data del browser ha più tappe
  // interne: si preme Tab finché il fuoco non arriva al campo atteso.
  const { keyboard } = page;
  const idDelFuoco = () => page.evaluate(() => document.activeElement?.id);
  async function tabFinoA(id: string) {
    for (let i = 0; i < 6 && (await idDelFuoco()) !== id; i++) {
      await keyboard.press("Tab");
    }
    expect(await idDelFuoco()).toBe(id);
  }

  await tabFinoA("campo-data");
  await keyboard.type("02112026"); // il campo data, in italiano, è gg/mm/aaaa
  await expect(page.locator("#campo-data")).toHaveValue("2026-11-02");

  await keyboard.press("Tab");
  await tabFinoA("campo-tipo");
  await keyboard.type("corsa");
  await expect(page.locator("#campo-tipo")).toHaveValue("corsa");

  await keyboard.press("Tab");
  await tabFinoA("campo-durata");
  await keyboard.type("42");

  await keyboard.press("Enter"); // Invio in un campo invia il modulo

  // THEN l'allenamento è salvato e compare nello storico
  await expect(page.locator("form").first().getByRole("status")).toHaveText(
    "Allenamento registrato",
  );
  const riga = page.getByRole("listitem").filter({ hasText: "2 novembre 2026" });
  await expect(riga).toHaveCount(1);
  await expect(riga).toContainText("corsa");
  await expect(riga).toContainText("42 minuti");
});
