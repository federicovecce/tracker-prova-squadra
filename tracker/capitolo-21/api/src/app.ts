import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import type { Db } from "./db/connessione.ts";
import { allenamenti, obiettivi } from "./db/schema.ts";

// Messaggi di Zod in italiano da un solo punto (design, decisione 4): un campo con il
// tipo JSON sbagliato è rifiutato, mai convertito. Le regole nostre scrivono già il loro testo.
z.config({
  customError: (problema) => {
    const campo = String(problema.path?.[0] ?? "");
    if (problema.code === "invalid_type") {
      return campo === "saltato"
        ? "Il valore di saltato deve essere vero o falso"
        : `Il valore di ${campo} deve essere un testo`;
    }
    return campo ? `Il valore di ${campo} non è valido` : "Il valore non è valido";
  },
});

const Stato = z
  .object({ api: z.literal("ok"), database: z.literal("ok") })
  .openapi("Stato");

const leggiStato = createRoute({
  method: "get",
  path: "/api/stato",
  responses: {
    200: {
      description: "L'API risponde e il database è aperto",
      content: { "application/json": { schema: Stato } },
    },
  },
});

// Durata e distanza arrivano come testo (design, decisione 1).
const TIPI = ["corsa", "bici", "nuoto", "palestra", "altro"];
const TIPI_CON_DISTANZA = ["corsa", "bici", "nuoto"];
// "Km scritti bene": una sola regola, per la distanza degli allenamenti e per i km degli obiettivi.
const FORMATO_DISTANZA = /^\d+([.,]\d{1,2})?$/;
// Cinque o più cifre intere scritte, zeri iniziali compresi (change massimo-distanza).
// Vale per la distanza degli allenamenti e per i km degli obiettivi (change massimo-km-obiettivi).
const PIU_DI_QUATTRO_CIFRE_INTERE = /^\d{5,}/;
const MISURE = ["minuti", "km"];
const FORMATO_MESE = /^(\d{4})-(0[1-9]|1[0-2])$/;

// Le regole stanno tutte nel superRefine, con al massimo un errore per campo
// (design, decisione 2); l'ordine su ogni campo è: tipo, formato, valore.
// La data dipende dall'orologio (design, decisione 3), quindi lo schema nasce
// con `creaApp`.
function nuovoAllenamento(adesso: () => Date) {
  return z
  .object({
    data: z.string().optional(),
    tipo: z.string().optional(),
    durata: z.string().optional(),
    distanza: z.string().optional(),
    nota: z.string().optional(),
    saltato: z.boolean().default(false),
  })
  .superRefine((dati, ctx) => {
    const errore = (campo: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [campo], message });

    // La data vale per ogni allenamento, svolto o saltato: si controlla prima.
    const messaggioData = erroreData(dati.data, oggi(adesso()));
    if (messaggioData) errore("data", messaggioData);

    const tipoAmmesso = dati.tipo !== undefined && TIPI.includes(dati.tipo);
    if (!tipoAmmesso) {
      const mancante = dati.tipo === undefined || dati.tipo === "";
      errore(
        "tipo",
        mancante
          ? `Il tipo è obbligatorio. Tipi ammessi: ${TIPI.join(", ")}`
          : `Il tipo ${dati.tipo} non è ammesso. Tipi ammessi: ${TIPI.join(", ")}`,
      );
    }

    // Un allenamento saltato non ha durata né distanza, qualunque siano il tipo
    // e il valore scritto; vuoto vale assente. Queste regole vengono prima
    // di formato e valore, che per un saltato non si controllano.
    if (dati.saltato) {
      if (dati.durata !== undefined && dati.durata !== "") {
        errore("durata", "Un allenamento saltato non ha durata");
      }
      if (dati.distanza !== undefined && dati.distanza !== "") {
        errore("distanza", "Un allenamento saltato non ha distanza");
      }
      return;
    }

    if (dati.durata === undefined || dati.durata === "") {
      errore("durata", "La durata è obbligatoria");
    } else if (!/^\d+$/.test(dati.durata)) {
      errore("durata", "La durata va scritta solo con cifre, in minuti interi");
    } else if (Number(dati.durata) < 1 || Number(dati.durata) > 600) {
      errore("durata", "La durata va da 1 a 600 minuti");
    }

    if (dati.distanza !== undefined && dati.distanza !== "") {
      if (tipoAmmesso && !TIPI_CON_DISTANZA.includes(dati.tipo as string)) {
        errore(
          "distanza",
          `Il tipo ${dati.tipo} non ammette una distanza. Ammettono una distanza: ${TIPI_CON_DISTANZA.join(", ")}`,
        );
      } else if (!FORMATO_DISTANZA.test(dati.distanza)) {
        errore(
          "distanza",
          "La distanza va scritta con cifre e, al massimo, una virgola o un punto seguiti da una o due cifre",
        );
      } else if (PIU_DI_QUATTRO_CIFRE_INTERE.test(dati.distanza)) {
        errore(
          "distanza",
          "La distanza non può avere più di quattro cifre intere (massimo 9999,99 km)",
        );
      } else if (!(inNumero(dati.distanza)! > 0)) {
        errore("distanza", "La distanza deve essere maggiore di zero");
      }
    }
  })
  .openapi("NuovoAllenamento");
}

const AllenamentoSalvato = z
  .object({
    id: z.number(),
    data: z.string(),
    tipo: z.string(),
    saltato: z.boolean(),
    durata: z.number().nullable(),
    distanza: z.number().nullable(),
    nota: z.string().nullable(),
  })
  .openapi("AllenamentoSalvato");

const Errori = z
  .object({
    errori: z.array(z.object({ campo: z.string(), messaggio: z.string() })),
  })
  .openapi("Errori");

const registraAllenamento = (schema: ReturnType<typeof nuovoAllenamento>) =>
  createRoute({
  method: "post",
  path: "/api/allenamenti",
  request: {
    body: {
      required: true,
      content: { "application/json": { schema } },
    },
  },
  responses: {
    201: {
      description: "L'allenamento è salvato",
      content: { "application/json": { schema: AllenamentoSalvato } },
    },
    400: {
      description: "L'allenamento è rifiutato e non viene salvato",
      content: { "application/json": { schema: Errori } },
    },
  },
  });

// Solo cifre decimali, senza zeri iniziali, e un intero sicuro (design, decisione 1):
// ogni altro testo non indica nessun allenamento e non è mai letto come un altro numero.
const IdAllenamento = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/)
    .refine((testo) => Number.isSafeInteger(Number(testo)))
    .transform(Number)
    .openapi({ param: { name: "id", in: "path" }, type: "integer" }),
});

// La correzione usa lo stesso schema della registrazione (design, decisione 1).
const correggiAllenamento = (schema: ReturnType<typeof nuovoAllenamento>) =>
  createRoute({
    method: "put",
    path: "/api/allenamenti/{id}",
    request: {
      params: IdAllenamento,
      body: {
        required: true,
        content: { "application/json": { schema } },
      },
    },
    responses: {
      200: {
        description: "L'allenamento è corretto",
        content: { "application/json": { schema: AllenamentoSalvato } },
      },
      400: {
        description: "La correzione è rifiutata e l'allenamento non cambia",
        content: { "application/json": { schema: Errori } },
      },
      404: { description: "L'allenamento non esiste" },
    },
  });

const cancellaAllenamento = createRoute({
  method: "delete",
  path: "/api/allenamenti/{id}",
  request: { params: IdAllenamento },
  responses: {
    204: { description: "L'allenamento è cancellato" },
    404: { description: "L'allenamento non esiste" },
  },
});

const leggiAllenamenti = createRoute({
  method: "get",
  path: "/api/allenamenti",
  responses: {
    200: {
      description:
        "Gli allenamenti registrati, per data decrescente e a parità per id decrescente",
      content: {
        "application/json": { schema: z.array(AllenamentoSalvato) },
      },
    },
  },
});

const TotaleTipo = z
  .object({
    tipo: z.string(),
    sedute: z.number(),
    minuti: z.number(),
    km: z.number().optional(),
  })
  .openapi("TotaleTipo");

const Statistiche = z
  .object({ tipi: z.array(TotaleTipo) })
  .openapi("Statistiche");

const leggiStatistiche = createRoute({
  method: "get",
  path: "/api/statistiche",
  responses: {
    200: {
      description:
        "I totali per tipo degli allenamenti svolti, in ordine alfabetico; i saltati sono esclusi",
      content: { "application/json": { schema: Statistiche } },
    },
  },
});

// Un obiettivo (design, decisione 7): quantità come testo, al massimo un errore per campo.
// Rifiuta anche ciò che dal modulo non può arrivare (mese malformato, tipo o misura fuori elenco).
const nuovoObiettivo = z
  .object({
    mese: z.string().optional(),
    tipo: z.string().optional(),
    misura: z.string().optional(),
    quantita: z.string().optional(),
  })
  .superRefine((dati, ctx) => {
    const errore = (campo: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [campo], message });

    if (dati.mese === undefined || dati.mese === "") {
      errore("mese", "Il mese è obbligatorio");
    } else if (!FORMATO_MESE.test(dati.mese)) {
      errore("mese", "Il mese va scritto come AAAA-MM, con un mese da 01 a 12");
    }

    const tipoAmmesso = dati.tipo !== undefined && TIPI.includes(dati.tipo);
    if (!tipoAmmesso) {
      errore(
        "tipo",
        dati.tipo === undefined || dati.tipo === ""
          ? `Il tipo è obbligatorio. Tipi ammessi: ${TIPI.join(", ")}`
          : `Il tipo ${dati.tipo} non è ammesso. Tipi ammessi: ${TIPI.join(", ")}`,
      );
    }

    const misuraAmmessa = dati.misura !== undefined && MISURE.includes(dati.misura);
    if (!misuraAmmessa) {
      errore(
        "misura",
        dati.misura === undefined || dati.misura === ""
          ? `La misura è obbligatoria. Misure ammesse: ${MISURE.join(", ")}`
          : `La misura ${dati.misura} non è ammessa. Misure ammesse: ${MISURE.join(", ")}`,
      );
    } else if (
      dati.misura === "km" &&
      tipoAmmesso &&
      !TIPI_CON_DISTANZA.includes(dati.tipo as string)
    ) {
      errore(
        "misura",
        `Il tipo ${dati.tipo} non ammette i km. Ammettono i km: ${TIPI_CON_DISTANZA.join(", ")}`,
      );
    }

    if (dati.quantita === undefined || dati.quantita === "") {
      errore("quantita", "La quantità è obbligatoria");
    } else if (dati.misura === "minuti") {
      if (!/^\d+$/.test(dati.quantita)) {
        errore("quantita", "La quantità va scritta solo con cifre, in minuti interi");
      } else if (Number(dati.quantita) < 1) {
        errore("quantita", "La quantità deve essere da 1 minuto in su");
      }
    } else if (dati.misura === "km") {
      if (!FORMATO_DISTANZA.test(dati.quantita)) {
        errore(
          "quantita",
          "La quantità va scritta con cifre e, al massimo, una virgola o un punto seguiti da una o due cifre",
        );
      } else if (PIU_DI_QUATTRO_CIFRE_INTERE.test(dati.quantita)) {
        errore(
          "quantita",
          "La quantità non può avere più di quattro cifre intere (massimo 9999,99 km)",
        );
      } else if (!(inNumero(dati.quantita)! > 0)) {
        errore("quantita", "La quantità deve essere maggiore di zero");
      }
    }
  })
  .openapi("NuovoObiettivo");

const ObiettivoSalvato = z
  .object({
    id: z.number(),
    mese: z.string(),
    tipo: z.string(),
    misura: z.string(),
    quantita: z.number(),
  })
  .openapi("ObiettivoSalvato");

const impostaObiettivo = createRoute({
  method: "post",
  path: "/api/obiettivi",
  request: {
    body: {
      required: true,
      content: { "application/json": { schema: nuovoObiettivo } },
    },
  },
  responses: {
    200: {
      description:
        "L'obiettivo è salvato; con gli stessi mese, tipo e misura di uno esistente lo sostituisce",
      content: { "application/json": { schema: ObiettivoSalvato } },
    },
    400: {
      description: "L'obiettivo è rifiutato e non viene salvato",
      content: { "application/json": { schema: Errori } },
    },
  },
});

const Obiettivo = ObiettivoSalvato.extend({
  progresso: z.number(),
  raggiunto: z.boolean(),
}).openapi("Obiettivo");

const leggiObiettivi = createRoute({
  method: "get",
  path: "/api/obiettivi",
  responses: {
    200: {
      description:
        "Gli obiettivi con progresso e raggiunto, per mese decrescente, poi per tipo e per misura in ordine alfabetico",
      content: { "application/json": { schema: z.array(Obiettivo) } },
    },
  },
});

/** Oggi nel calendario locale del dispositivo: mai `toISOString`, che è in UTC. */
function oggi(adesso: Date) {
  const due = (n: number) => String(n).padStart(2, "0");
  return `${adesso.getFullYear()}-${due(adesso.getMonth() + 1)}-${due(adesso.getDate())}`;
}

/** Il messaggio di errore sulla data, o niente se la data va bene. */
function erroreData(data: string | undefined, oggiTesto: string) {
  const forma = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data ?? "");
  if (!forma) return "La data è obbligatoria e va scritta come AAAA-MM-GG";
  const anno = Number(forma[1]);
  const mese = Number(forma[2]);
  const giorno = Number(forma[3]);
  // `Date.UTC` legge gli anni da 0 a 99 come 1900-1999: l'anno si fissa a parte
  // con `setUTCFullYear`. L'anno 0000 non esiste nel calendario del tracker
  // (come nel campo data del browser); in alto non c'è un limite.
  const controllo = new Date(0);
  controllo.setUTCFullYear(anno, mese - 1, giorno);
  const esiste =
    anno >= 1 &&
    controllo.getUTCFullYear() === anno &&
    controllo.getUTCMonth() === mese - 1 &&
    controllo.getUTCDate() === giorno;
  if (!esiste) return "La data non esiste nel calendario";
  if ((data as string) > oggiTesto) {
    return "La data non può essere successiva a oggi";
  }
  return undefined;
}

/** Testo vuoto o di soli spazi: assente. */
function notaOAssente(testo: string | undefined) {
  return testo === undefined || testo.trim() === "" ? null : testo;
}

/** Vuoto: assente. Altrimenti il testo diventa un numero (la virgola vale come il punto). */
function inNumero(testo: string | undefined) {
  return testo === undefined || testo === ""
    ? null
    : Number(testo.replace(",", "."));
}

/** Costruisce l'API sul database indicato, senza aprire nessuna porta. */
export function creaApp(db: Db, adesso: () => Date = () => new Date()) {
  const schemaAllenamento = nuovoAllenamento(adesso);
  // Stessi casi e stessi messaggi per registrazione e correzione (design, decisione 1).
  const comeErrori = (
    problemi: { path: PropertyKey[]; message: string }[],
  ) => ({
    errori: problemi.map((problema) => ({
      campo: String(problema.path[0] ?? ""),
      messaggio: problema.message,
    })),
  });
  // Una sola gestione degli errori di validazione per tutte le rotte (design, decisione 3).
  const app = new OpenAPIHono({
    defaultHook: (risultato, c) => {
      if (risultato.success) return;
      // Un identificativo non valido non indica nessun allenamento: 404, senza corpo.
      if (risultato.target === "param") return c.body(null, 404);
      return c.json(comeErrori(risultato.error.issues), 400);
    },
  })
    .openapi(leggiStato, (c) => {
      db.get(sql`select 1`);
      return c.json({ api: "ok", database: "ok" } as const, 200);
    })
    .openapi(leggiAllenamenti, (c) => {
      // L'ordine dello storico lo decide solo l'API (design, decisione 1).
      const righe = db
        .select()
        .from(allenamenti)
        .orderBy(desc(allenamenti.data), desc(allenamenti.id))
        .all();
      return c.json(righe, 200);
    })
    .openapi(leggiStatistiche, (c) => {
      const righe = db.select().from(allenamenti).all();
      const perTipo = new Map<
        string,
        { sedute: number; minuti: number; centesimi: number; conDistanza: boolean }
      >();
      for (const riga of righe) {
        if (riga.saltato) continue;
        const totale = perTipo.get(riga.tipo) ?? {
          sedute: 0,
          minuti: 0,
          centesimi: 0,
          conDistanza: false,
        };
        totale.sedute += 1;
        totale.minuti += riga.durata ?? 0;
        // Distanze in centesimi di km, somme tra interi (design, decisione 2).
        if (riga.distanza !== null) {
          totale.centesimi += Math.round(riga.distanza * 100);
          totale.conDistanza = true;
        }
        perTipo.set(riga.tipo, totale);
      }
      // Ordine alfabetico fissato qui (design, decisione 4).
      const tipi = [...perTipo.entries()]
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([tipo, t]) => ({
          tipo,
          sedute: t.sedute,
          minuti: t.minuti,
          ...(t.conDistanza ? { km: t.centesimi / 100 } : {}),
        }));
      return c.json({ tipi }, 200);
    })
    .openapi(
      registraAllenamento(schemaAllenamento),
      (c) => {
        const dati = c.req.valid("json");
        const riga = db
          .insert(allenamenti)
          .values({
            data: dati.data as string, // il superRefine ha già escluso una data mancante
            tipo: dati.tipo as string, // il superRefine ha già escluso un tipo mancante
            saltato: dati.saltato,
            durata: inNumero(dati.durata),
            distanza: inNumero(dati.distanza),
            nota: notaOAssente(dati.nota),
          })
          .returning()
          .get();
        return c.json(riga, 201);
      },
    )
    .openapi(
      correggiAllenamento(schemaAllenamento),
      (c) => {
        const { id } = c.req.valid("param");
        const dati = c.req.valid("json");
        // L'update tiene l'id: l'allenamento corretto resta al suo posto (design, decisione 2).
        const riga = db
          .update(allenamenti)
          .set({
            data: dati.data as string,
            tipo: dati.tipo as string,
            saltato: dati.saltato,
            durata: inNumero(dati.durata),
            distanza: inNumero(dati.distanza),
            nota: notaOAssente(dati.nota),
          })
          .where(eq(allenamenti.id, id))
          .returning()
          .get();
        return riga ? c.json(riga, 200) : c.body(null, 404);
      },
    )
    .openapi(cancellaAllenamento, (c) => {
      const { id } = c.req.valid("param");
      const cancellate = db
        .delete(allenamenti)
        .where(eq(allenamenti.id, id))
        .returning()
        .all();
      return cancellate.length > 0 ? c.body(null, 204) : c.body(null, 404);
    })
    .openapi(
      impostaObiettivo,
      (c) => {
        const dati = c.req.valid("json");
        const valori = {
          mese: dati.mese as string, // il superRefine ha già escluso un mese mancante
          tipo: dati.tipo as string,
          misura: dati.misura as string,
          quantita: inNumero(dati.quantita) as number,
        };
        // Una sola istruzione, quindi atomica (design, decisione 4).
        const riga = db
          .insert(obiettivi)
          .values(valori)
          .onConflictDoUpdate({
            target: [obiettivi.mese, obiettivi.tipo, obiettivi.misura],
            set: { quantita: valori.quantita },
          })
          .returning()
          .get();
        return c.json(riga, 200);
      },
    )
    .openapi(leggiObiettivi, (c) => {
      // Ordine fissato qui: mese più recente, tipo, misura (design, decisione 8).
      const righe = db
        .select()
        .from(obiettivi)
        .orderBy(desc(obiettivi.mese), asc(obiettivi.tipo), asc(obiettivi.misura))
        .all();
      const risposta = righe.map((o) => {
        // Contano solo gli allenamenti svolti del tipo e del mese (design, decisione 5).
        const svolti = db
          .select()
          .from(allenamenti)
          .where(
            and(
              eq(allenamenti.saltato, false),
              eq(allenamenti.tipo, o.tipo),
              sql`substr(${allenamenti.data}, 1, 7) = ${o.mese}`,
            ),
          )
          .all();
        // In centesimi, interi: 0,1 + 0,2 raggiunge 0,3 (design, decisione 5).
        const fatto =
          o.misura === "km"
            ? svolti.reduce((s, a) => s + Math.round((a.distanza ?? 0) * 100), 0)
            : svolti.reduce((s, a) => s + (a.durata ?? 0) * 100, 0);
        const richiesto = Math.round(o.quantita * 100);
        return { ...o, progresso: fatto / 100, raggiunto: fatto >= richiesto };
      });
      return c.json(risposta, 200);
    });

  app.doc("/api/doc", {
    openapi: "3.0.0",
    info: { title: "API del tracker", version: "0.21.0" },
  });

  return app;
}

/** Il contratto dell'API: il frontend importa questo tipo, non il codice. */
export type AppType = ReturnType<typeof creaApp>;
