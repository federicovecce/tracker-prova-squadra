import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const portaApi = process.env.PORTA_API ?? "8787";

export default defineConfig({
  plugins: [react()],
  server: {
    // In sviluppo le richieste a /api passano all'API: per il browser c'è un solo indirizzo.
    proxy: { "/api": `http://127.0.0.1:${portaApi}` },
  },
});
