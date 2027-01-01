# Design

## Context

Oggi l'API ha `GET /api/stato` e `POST /api/allenamenti`; la tabella `allenamenti` ha `id` autoincrementale, `data` come testo `AAAA-MM-GG`, `durata` intera, `distanza` come `real` (7,5 è salvato come 7.5), `saltato`, `nota`. Non c'è nessuna lettura. `App.tsx` monta lo stato del collegamento e il modulo. Il motivo della change e le tre scelte di presentazione sono in `proposal.md`, "Why"; le regole sono nel delta di `storico`.

## Goals / Non-Goals

**Goals:**
- Leggere gli allenamenti dall'API già ordinati, e mostrarli sotto il modulo.
- Tenere in un solo punto la scrittura di data e distanza.

**Non-Goals:**
- Filtri, paginazione, modifica e cancellazione.
- Un messaggio durante il caricamento dello storico: non c'è (decisione 6).

## Decisions

### 1. L'ordine lo decide l'API, con una sola ordinazione

`GET /api/allenamenti` risponde con l'elenco ordinato per `data` decrescente e, a parità di data, per `id` decrescente. L'`id` è autoincrementale, quindi "registrato per ultimo" vuol dire "`id` più alto": è l'ordine di registrazione richiesto dal requisito "Ordine dello storico", senza aggiungere una colonna.

Alternativa scartata: ordinare nel browser. Obbligherebbe a duplicare la regola in due posti, e il browser non sa chi è stato registrato per ultimo se non guardando l'`id` comunque. Le date `AAAA-MM-GG` si ordinano bene come testo, quindi non servono conversioni.

La risposta usa lo schema `AllenamentoSalvato` già esistente, in un array.

### 2. Dopo un 201 il browser rilegge l'elenco

Dopo ogni risposta 201 `App` richiede di nuovo `GET /api/allenamenti` e sostituisce l'elenco. Motivo: l'ordine resta deciso solo dall'API (decisione 1), e lo storico mostra ciò che è davvero nel database, non una copia locale.

Alternativa scartata: inserire la riga nuova nell'elenco locale. È una richiesta in meno, ma obbliga il browser a conoscere le regole di ordine; due posti da tenere allineati per un risparmio che su un elenco personale non si nota.

### 3. Data scritta senza `Date` né `Intl`

La data `AAAA-MM-GG` si spezza in testo e si scrive con una tabella dei dodici mesi in minuscolo e il giorno passato da `Number`, così lo zero davanti sparisce. Niente `new Date("2026-11-02")` né `toLocaleDateString`: la prima interpreta la stringa in UTC e può far scivolare di un giorno nel fuso locale (lo stesso rischio che il requisito "Data di oggi" di `allenamenti` evita), la seconda dipende dalla lingua e dai dati del browser, e non dà garanzie sul mese minuscolo. La funzione sta in `web/src/` ed è pura, provabile senza browser.

### 4. Distanza scritta dal numero salvato

La distanza arriva come numero; si scrive con `String(numero)`, sostituendo il punto con la virgola, più " km". `String(7.25)` è `"7.25"`, `String(32)` è `"32"`: i decimali con cui è stata salvata, senza arrotondare né aggiungere zeri. Con al massimo due decimali la rappresentazione del numero è esatta quanto serve, quindi non c'è rischio di code come `7.2500000001`. Alternativa scartata: `toFixed(2)` darebbe "7,50" e "32,00", contro la scelta di mostrare ciò che è stato salvato.

### 5. Storico nella stessa pagina

`App` monta il componente dello storico sotto il modulo, nello stesso `main`. Lo stato dell'elenco sta in `App`, perché è `App` che sa quando un invio è andato a buon fine. Il componente dello storico disegna solo l'elenco che riceve, con "Nessun allenamento registrato" quando è vuoto, così si prova come il modulo: passando uno stato, senza browser.

La distinzione tra "saltato" e "svolto" sta nella riga: un saltato mostra la scritta "saltato" al posto della durata e nessuna distanza (requisito "Allenamenti saltati nello storico", già in vigore).

### 6. Caricamento e lettura non riuscita

Durante il caricamento non si mostra nessun messaggio: l'API è sullo stesso computer, l'attesa non si nota. Se la lettura non riesce, per qualunque motivo (all'apertura o dopo un salvataggio riuscito), al posto dell'elenco compare "Storico non disponibile"; il messaggio del modulo resta quello del salvataggio. Motivo: un elenco vuoto farebbe credere che i dati siano persi. La regola vista dall'utente è nel delta, requisito "Storico non disponibile". Nello stato di `App` l'elenco è quindi "non ancora letto", "letto" o "non disponibile"; il componente dello storico disegna "Storico non disponibile" quando riceve quest'ultimo.

### 7. Come si scrivono tipo, durata, distanza e nota

Dettagli di scrittura, non regole da provare a parte:

- Il tipo è scritto come nella specifica, in minuscolo ("corsa", "bici", "palestra").
- La durata è "42 minuti"; al singolare "1 minuto".
- Una distanza inserita come "7,50" si vede "7,5 km": l'API salva un numero, non il testo, e la scrittura parte dal numero (decisione 4).
- La nota si mostra intera, senza tagliarla.

## Risks / Trade-offs

- [Dopo un 201 la rilettura può fallire, e il modulo dice "Allenamento registrato" mentre lo storico non mostra la riga] → Lo storico mostra "Storico non disponibile" (decisione 6), non un elenco vecchio o vuoto.
- [Una richiesta in più per ogni registrazione] → Accettato (decisione 2): l'elenco è personale e piccolo, e l'API è sullo stesso computer.
- [L'ordine a parità di data dipende dall'`id`: se un giorno gli `id` non fossero più crescenti, l'ordine sbaglierebbe] → Un test dello scenario "Due allenamenti nella stessa data" lo tiene fermo.

## Domande aperte

Nessuna: le cinque domande della prima revisione sono risolte nelle decisioni 6 e 7 e nel delta.
