import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { StatoApi } from "../src/StatoApi.tsx";

test("quando l'API risponde, la pagina lo dice", () => {
  const html = renderToStaticMarkup(<StatoApi collegamento="ok" />);

  expect(html).toBe('<p role="status">API e database pronti</p>');
});

test("quando l'API non risponde, la pagina lo dice", () => {
  const html = renderToStaticMarkup(<StatoApi collegamento="errore" />);

  expect(html).toContain("L&#x27;API non risponde");
});
