# Tracker, capitolo 21: lavorare in squadra

Il tracker 0.19.0 con **gli strumenti per lavorare in più persone**: un controllo che ferma due change aperte sullo stesso requisito, la lista di revisione di una change, e due file di esempio per la squadra. Nessun cambiamento al comportamento del tracker. Il workflow di controllo sta nella radice del repository (`.github/workflows/tracker.yml`). Le prove, il prompt della revisione e le misure sono in [`../esperimenti/capitolo-21-team/`](../esperimenti/capitolo-21-team/). Il testo è il capitolo 21.

## Cosa cambia rispetto alla versione precedente (`capitolo-19/`)

1. **`npm run conflitti`** (`scripts/change-in-conflitto.ts`, 9 test): esce con errore se due change aperte modificano, rimuovono o rinominano lo stesso requisito della stessa capability. `openspec validate` non lo vede, e `openspec archive` applica un blocco `MODIFIED` sostituendo l'intero requisito: la seconda change archiviata cancella in silenzio la prima (prova in `../esperimenti/capitolo-21-team/output/conflitto-2.txt`). Il controllo gira anche dentro `tsc -p scripts` (nuovo passo di `npm run typecheck`).
2. **`openspec/REVISIONE.md`**: otto punti per rivedere una change prima del codice (il perché, scenari con valori, i confini, coerenza con la specifica esistente, impatto vero, nessun conflitto, task che provano, fuori ambito). `CLAUDE.md` li richiama.
3. **`squadra/`**: `CODEOWNERS` e `pull_request_template.md` **di esempio**, non attivi (vanno copiati in `.github/`).
4. **Workflow** `.github/workflows/tracker.yml` (nella radice): `npm ci`, installazione di OpenSpec 2.4.1, `npm run check`, `npm run build`, `openspec validate --all --strict`, `npm run conflitti`. Non esegue Playwright.
5. **A mano**: la versione 0.21.0 (`package.json`, `package-lock.json`, documento OpenAPI).

Specifiche: 8, 165 scenari. Test: **239** in 18 file (230 + 9 del controllo), più 5 e2e.

## Limiti noti

- Il controllo guarda i **titoli** dei requisiti: non vede due change che si contraddicono su requisiti diversi, né una change che dipende dall'ordine di archiviazione dell'altra.
- `import.meta.main` richiede Node 22.18 o superiore (nel `CLAUDE.md` il minimo è 22.20).
- Il workflow è provato con due esecuzioni verdi e una rossa su GitHub Actions (`ubuntu-latest`, Node v22.24.0): non è stato provato con una pull request né con la protezione di ramo, che è un'impostazione del repository.
- `CODEOWNERS` e il modulo della pull request non sono stati provati su GitHub.
- Come per i capitoli precedenti: solo Linux; Playwright solo con Chromium (E59).

## Requisiti

Node.js 22.20 o superiore. Per lavorare con le change serve anche il comando `openspec`, che le skill chiamano per nome:

```bash
npm install -g @fission-ai/openspec@2.4.1
```

Poi imposta il profilo, come in "Le verifiche".

OpenSpec raccoglie statistiche d'uso anonime. Per spegnerle prima del primo invio: `OPENSPEC_TELEMETRY=0 openspec config set telemetry.enabled false` (in PowerShell: `$env:OPENSPEC_TELEMETRY = "0"`, poi `openspec config set telemetry.enabled false`).

Per il tracker non serve nessun compilatore: `better-sqlite3` porta con sé i file compilati. Il file `.npmrc` spegne gli script di installazione dei pacchetti. `npm audit` segnala le stesse 4 vulnerabilità moderate del capitolo 11, tutte da `esbuild` 0.18.20 portato da `drizzle-kit`, solo tra le dipendenze di sviluppo: la spiegazione è nel README di `capitolo-11`. `npm audit fix --force` non va usato.

Questa versione è provata **solo su Linux** (container, Node.js 22.23.5, npm 10.9.9, OpenSpec 2.4.1, Claude Code 2.1.353) da una copia pulita: `npm ci`, `npm run check` (18 file, 239 test), `npm run build`, `npm run e2e` (5 test), `openspec validate --all --strict` (8 su 8) e `openspec list` (`output/capitolo-21-check.txt` dell'esperimento). Windows e macOS non sono provati con questa versione.

## Comandi

| Comando | Cosa fa |
| --- | --- |
| `npm ci` | Installa le versioni esatte di `package-lock.json` |
| `npm run check` | Controlla i tipi (API e interfaccia) ed esegue i test |
| `npm run dev` | Avvia API e interfaccia insieme; apri `http://localhost:5173` |
| `npm run conflitti` | Segnala le change aperte che toccano lo stesso requisito (esce con errore se ce ne sono) |
| `npm run e2e` | Prova nel browser (Playwright): costruisce l'interfaccia e avvia un tracker per ogni test. Con `PLAYWRIGHT_CHROMIUM=<percorso>` usa quel browser |
| `npm run build`, poi `npm start` | Costruisce l'interfaccia e la serve insieme all'API su `http://127.0.0.1:8787` |
| `npm run db:genera` | Dopo una modifica a `schema.ts`: genera la migrazione in `api/src/db/migrazioni/`. Rileggi il SQL prima di usarlo |
| `openspec config list` | Mostra il profilo del tuo computer: deve essere `custom` con `verify` |
| `openspec update --dry-run` | Che cosa farebbe `openspec update` alle skill del progetto |
| `openspec list` | Elenca le change aperte e quanti task sono spuntati |
| `openspec list --archived` | Elenca le change archiviate |
| `openspec list --specs` | Elenca le specifiche, con il numero di requisiti |
| `openspec validate --all --strict` | Controlla la forma di specifiche e change |

Variabili d'ambiente facoltative: `PORTA_API` (predefinita 8787) e `TRACKER_DB` (predefinita `dati/tracker.sqlite`, relativa alla cartella da cui avvii il tracker: avvialo sempre da questa cartella). Un database del capitolo 11, 12 o 13 si apre senza perdere righe: questa versione non ha migrazioni nuove. Una distanza di cinque o più cifre intere salvata prima resta com'è; una sua correzione è rifiutata finché la distanza non rientra nel massimo. Lo stesso per un obiettivo in km salvato prima oltre il massimo: resta nell'elenco, e lo sostituisce solo un obiettivo con una quantità ammessa.

## Struttura

```
capitolo-21/
├── CLAUDE.md                # Istruzioni per l'agente (con le regole sulle lacune e sul profilo)
├── drizzle.config.ts        # Dove drizzle-kit legge lo schema e scrive le migrazioni
├── .agents/skills/          # Le skill di OpenSpec, profilo custom con verify (non modificarle: le riscrive openspec update)
├── .claude/
│   ├── settings.json        # Permesso per npm run check (vale in una cartella fidata)
│   └── skills/              # Le stesse skill per Claude Code, più verifica-scenari
├── openspec/
│   ├── config.yaml          # Schema, lingua, il file delle lacune nel context, la regola sul perché
│   ├── lacune.md            # Le lacune note, per capability
│   ├── specs/               # Otto specifiche: accessibilita, allenamenti, dati-personali, errori-api,
│   │                        #   gestione-allenamenti, obiettivi, statistiche, storico
│   └── changes/
│       └── archive/         # Le quattordici change archiviate, dal capitolo 9 in poi
├── api/
│   ├── src/                 # app.ts (rotte e regole), server.ts
│   │   └── db/              # schema.ts, connessione.ts, migrazioni/ (SQL e meta/)
│   └── test/                # allenamenti, gestione-allenamenti, storico, statistiche, obiettivi,
│                            #   dati-personali, errori-api, connessione, stato, proprieta, riempi-database
├── web/
│   ├── src/                 # App, Modulo, Storico, Filtri, Statistiche, Obiettivi, StatoApi
│   └── test/                # gestione-allenamenti, storico, statistiche, obiettivi, accessibilita, StatoApi, proprieta
├── scripts/                 # change-in-conflitto.ts e il suo test
├── squadra/                 # CODEOWNERS e modulo della pull request, di esempio
├── e2e/                     # Playwright: accessibilita, dati-personali, tracker.ts, costruisci.ts
├── playwright.config.ts
├── vitest.config.ts         # Esclude e2e/ da Vitest
├── tsconfig.base.json
└── package.json
```
