import { defineConfig } from "@playwright/test";

// Il browser è quello già installato sul computer: niente download.
const percorsoChromium = process.env.PLAYWRIGHT_CHROMIUM;

export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/costruisci.ts",
  // Ogni test avvia il suo tracker, con la sua porta e il suo database.
  fullyParallel: true,
  reporter: "list",
  use: {
    locale: "it-IT",
    // --lang: il campo data del browser scrive gg/mm/aaaa solo se il browser è in italiano.
    launchOptions: {
      args: ["--lang=it-IT"],
      env: { ...process.env, LANGUAGE: "it_IT", LC_ALL: "it_IT.UTF-8" } as Record<string, string>,
      ...(percorsoChromium ? { executablePath: percorsoChromium } : {}),
    },
  },
});
