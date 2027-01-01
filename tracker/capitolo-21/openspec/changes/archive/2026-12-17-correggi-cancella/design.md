# Design

## Context

L'API ha `GET /api/stato`, `GET` e `POST /api/allenamenti` e `GET /api/statistiche`. Le regole di validità stanno tutte in uno schema Zod, `nuovoAllenamento`, usato dalla sola `POST`; la tabella `allenamenti` ha `id` autoincrementale. In `web/src/`, `App` tiene lo stato di modulo, storico e statistiche; dopo un 201 rilegge storico e statistiche (`registraEAggiorna`); il modulo parte da `valoriVuoti` e dopo un salvataggio torna vuoto. Il motivo della change è in `proposal.md`, "Why"; le regole sono nei delta.

## Goals / Non-Goals

**Goals:**
- Una sola definizione delle regole di validità, usata da registrazione e correzione.
- Correggere e cancellare un allenamento per `id`, senza toccare gli altri.

**Non-Goals:**
- Cancellazione multipla, annullamento, registro delle modifiche.
- Nessun cambio alla tabella `allenamenti`.

## Decisions

### 1. La correzione usa lo stesso schema della registrazione

Una rotta `PUT /api/allenamenti/{id}` riceve gli stessi campi della `POST` e li valida con lo stesso schema. Motivo: la decisione 2 della proposta dice che le regole valgono per come un allenamento è salvato, non per come ci è arrivato; con uno schema solo non possono divergere e i messaggi sono gli stessi per costruzione. La rotta risponde 200 con `AllenamentoSalvato`, 400 con `Errori` come la `POST`, 404 se l'`id` non esiste.

Alternativa scartata: uno schema per la correzione. Due copie delle regole da tenere allineate, contro il requisito "Le regole valgono anche per la correzione".

Alternativa scartata: `PATCH` con campi parziali. Il modulo di correzione invia sempre tutti i valori (decisione 2: "sostituisce i valori vecchi"); un `PATCH` obbligherebbe a decidere come si toglie un campo, per esempio la distanza.

### 2. La correzione sostituisce la riga e ne conserva l'`id`

L'`update` riscrive tutti i campi della riga con quel `id`. Motivo: "sostituisce i valori vecchi, senza creare un secondo allenamento"; cancellare e reinserire cambierebbe l'`id` e quindi l'ordine a parità di data. Un allenamento corretto conserva il suo posto: a parità di data l'ordine dello storico ("registrato per ultimo") resta quello della registrazione, non della correzione. Nei casi di rifiuto la riga non si tocca: la validazione viene prima della scrittura.

### 3. La cancellazione è una `DELETE` per `id`, senza cestino

`DELETE /api/allenamenti/{id}` toglie la riga: 204 se c'era, 404 se non c'era (il 404 è il caso del requisito "Cancellazione non riuscita"). Motivo: "non si recupera" è la decisione 3; un campo "cancellato" lascerebbe il dato nel database e invece la cancellazione deve toglierlo. Si cancella per `id` e non per valori: due allenamenti uguali (il caso del doppione) devono poter essere distinti.

### 4. L'`id` arriva alla riga dell'interfaccia

`AllenamentoSalvato` ha già `id`, quindi la riga dello storico sa quale allenamento correggere o cancellare senza altre richieste; i valori del modulo di correzione si leggono dalla riga già in elenco, non con una `GET` per `id` (rotta in più non richiesta). La distanza si scrive nel modulo con la virgola, come nello storico ("7,5"); il formato accetta anche il punto, ma il modulo precompilato usa la scrittura italiana.

### 5. Dopo ogni esito positivo, rilettura come per la registrazione

Dopo un 200 (correzione) o un 204 (cancellazione) `App` rilegge storico e statistiche, come oggi dopo un 201. Motivo: l'ordine lo decide solo l'API e le statistiche si calcolano solo nell'API; il browser non deve ricalcolare né riordinare (stesso motivo della change `mostra-storico`, decisione 2). Senza esito positivo non si rilegge nulla, e lo storico mostra ancora i valori di prima. Vale anche per un 404 sulla cancellazione: la specifica dice che storico e statistiche restano come sono.

### 6. Il modulo ha due modi

`StatoModulo` distingue "registrazione" (valori vuoti, come oggi) e "correzione dell'allenamento N" (valori dell'allenamento). Lo stesso componente `Modulo` disegna entrambi, e `Invia` chiama `POST` o `PUT` secondo il modo. Motivo: stesse etichette, stessi errori testuali collegati ai campi (`accessibilita`), stesso blocco del pulsante durante l'invio ("Un invio alla volta"), senza duplicare nulla.

- **Dopo una correzione salvata** il modulo mostra "Allenamento corretto", torna vuoto e rientra nel modo registrazione. Dopo una correzione non riuscita resta nel modo correzione con i valori scritti ("Salvataggio non riuscito").
- **"Annulla"** compare solo nel modo correzione: riporta il modulo vuoto nel modo registrazione senza inviare niente.
- **"Correggi" su un'altra riga** durante una correzione, o con valori già scritti, sostituisce i valori del modulo senza chiedere. Rischio accettato: i valori scritti a metà si perdono.

### 7. Conferma di cancellazione con `window.confirm`

"Cancella" chiama `window.confirm` con il testo "Cancellare l'allenamento del 2 novembre 2026?", con la data della riga scritta come nello storico. La `DELETE` parte solo se la risposta è sì. Motivo: niente da costruire, e la finestra del browser si usa anche con la tastiera. Alternativa scartata: una conferma dentro la pagina, che richiederebbe stato, markup e gestione del fuoco.

### 8. Nomi accessibili dei pulsanti

Il testo visibile resta "Correggi" e "Cancella"; il nome per il lettore di schermo dice anche data e tipo della riga, per esempio "Correggi la corsa del 2 novembre 2026" e "Cancella la corsa del 2 novembre 2026" (`aria-label`). Motivo: in ogni riga i due pulsanti avrebbero lo stesso nome, e chi usa tastiera o lettore di schermo non saprebbe su quale allenamento agisce. La specifica `accessibilita` non lo richiede oggi: è una scelta di questo design, non un requisito.

### 9. Dove compare "Allenamento non cancellato"

Il messaggio compare nella sezione dello storico, sopra l'elenco, non nella riga né nel modulo. Motivo: la cancellazione si decide nello storico; il messaggio resta visibile anche quando la riga non c'è più (il caso del 404: la rilettura la farebbe sparire e porterebbe via un messaggio messo nella riga), e il modulo resta per registrare e correggere. Il messaggio sparisce alla prossima azione riuscita: una registrazione, una correzione o una cancellazione salvate. Fino ad allora resta, anche se si apre un'altra correzione. Non è un requisito nuovo: il testo e il fatto che compaia sono già in "Cancellazione non riuscita"; posizione e durata sono scelte di questo design.

### 10. Cancellare l'allenamento che si sta correggendo

Se la cancellazione riuscita (204) riguarda l'allenamento aperto nel modulo di correzione, la correzione si chiude: il modulo torna vuoto nel modo registrazione, come con "Annulla", senza inviare niente. Motivo: l'allenamento non esiste più e un `PUT` su quell'`id` darebbe 404. Se la cancellazione non riesce, il modulo resta com'è. È un caso raro e non cambia i dati, quindi non ha un requisito né uno scenario: sta solo nel design. Cancellando un'altra riga, la correzione in corso non si tocca.

## Risks / Trade-offs

- [Chi preme "Correggi" mentre ha un modulo mezzo scritto perde quei valori] → Accettato: decisione 6, "Correggi" sostituisce senza chiedere.
- [Rilettura dopo un 200/204 che fallisce: il modulo dice che è andata bene, lo storico no] → Vale già "Storico non disponibile" e "Statistiche non disponibili" ("per qualunque motivo"); lo stesso schema di oggi dopo un 201.
- [Un clic su "Cancella" nello storico è vicino a "Correggi"] → La conferma (decisione 3 della proposta) protegge la cancellazione; la correzione non perde nulla finché non si salva.
- [Due schede aperte: una cancella, l'altra corregge o cancella lo stesso `id`] → La `PUT` e la `DELETE` rispondono 404. Per la cancellazione vale "Cancellazione non riuscita"; per la correzione vale "Salvataggio non riuscito" ("per qualunque motivo").

## Domande aperte

Nessuna.
