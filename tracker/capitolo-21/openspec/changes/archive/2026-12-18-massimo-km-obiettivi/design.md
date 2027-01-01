# Design

## Context

Vedi `proposal.md` per il perché e per chi ha deciso che cosa. Oggi `api/src/app.ts` valida la quantità di un obiettivo in km così: `FORMATO_DISTANZA.test(dati.quantita)`, poi "maggiore di zero", con un solo errore per campo (`quantita`). Il controllo `PIU_DI_QUATTRO_CIFRE_INTERE = /^\d{5,}/` esiste già e vale solo per la distanza degli allenamenti; il suo commento dice "Solo per gli allenamenti: i km degli obiettivi non hanno un massimo". `Number("12345678901234567890")` perde precisione, da cui il valore arrotondato salvato.

La web mostra gli errori dell'API sotto il campo (`testoErrore("quantita")` in `web/src/Obiettivi.tsx`).

## Goals / Non-Goals

**Goals:**
- Rifiutare cinque o più cifre intere scritte nella quantità in km di un obiettivo, con errore sul campo `quantita`.
- Lasciare invariato tutto quello che oggi è ammesso fino a 9999,99 km, e le quantità in minuti.

**Non-Goals:**
- Non toccare la distanza degli allenamenti né `FORMATO_DISTANZA`.
- Nessuna migrazione e nessuna regola nuova sugli obiettivi già salvati oltre il massimo: vedi la decisione 6.
- Non toccare `web/src/` se non serve.

## Decisions

1. **Riusare il controllo esistente, dopo il formato.** Nel ramo `km` della quantità, dopo `FORMATO_DISTANZA` e prima del "maggiore di zero", un `else if (PIU_DI_QUATTRO_CIFRE_INTERE.test(dati.quantita))` con errore sul campo `quantita`. Stessa posizione che ha il controllo nella distanza: tipo/formato, massimo, maggiore di zero, un solo errore per campo. Alternativa scartata: mettere `\d{1,4}` dentro `FORMATO_DISTANZA`, che cambierebbe il messaggio del formato e confonderebbe due errori diversi; il controllo separato dà un messaggio chiaro e il numero di cifre sta in una costante sola, comune alle due regole, come la decisione E23 (stesso massimo della distanza) chiede.
2. **Commento.** Il commento sopra `PIU_DI_QUATTRO_CIFRE_INTERE` diventa vero: vale per la distanza e per i km degli obiettivi (decisione E23).
3. **Messaggio** (decisione del revisore). "La quantità non può avere più di quattro cifre intere (massimo 9999,99 km)", non scritto nella specifica. Perché: ha la stessa forma del messaggio della distanza, e i messaggi della quantità non sono nella specifica; lo scenario chiede solo il campo, e il test controlla il campo, non il testo.
4. **Test** (bordo ammesso: decisione del revisore). Un test in `api/test/obiettivi.test.ts`, `Scenario: Quantità in km oltre il massimo`, accanto agli altri sui valori. Nessuno scenario per il bordo ammesso: lo prova il test esistente "minuti: solo interi da 1 in su; km: formato della distanza, senza massimo", che oggi ammette "99999.99" km. Cambia così (modifica autorizzata dal revisore): "99999.99" passa tra i rifiuti e "9999.99" è la quantità ammessa, il numero di obiettivi salvati che il test si aspetta (3) non cambia, e il titolo perde "senza massimo". Perché: il bordo ammesso sta già nel testo del requisito, e il test sui valori è il posto dove il codice lo controlla.
5. **Web.** Nessuna modifica prevista e nessuno scenario web nuovo: che l'errore compaia sotto il campo è già coperto da "Salvataggio di un obiettivo non riuscito". In apply si prova a mano o con il test web esistente e si riporta l'esito.
6. **Dati già salvati** (decisione del revisore). Nessun codice, nessuna migrazione: gli obiettivi salvati prima con più di quattro cifre intere restano nell'elenco come sono, perché il controllo vale solo per i nuovi invii. Un obiettivo nuovo con lo stesso tipo, mese e misura li sostituisce solo se la sua quantità è ammessa. Perché: come per gli allenamenti, la decisione dice che cosa si può salvare da adesso; cambiare o cancellare righe già salvate sarebbe correggere un dato, e i dati restano sul computer di chi li ha scritti.
7. **Zeri iniziali** (decisione del revisore). Il controllo esistente conta le cifre scritte, quindi "0000012" è rifiutata, senza scenario in più. Perché: il massimo della distanza conta le cifre scritte (change `massimo-distanza`), e contare il valore sarebbe una seconda regola per lo stesso formato.

## Risks / Trade-offs

- [Un obiettivo salvato prima della change con più di quattro cifre intere resta com'è nell'elenco] → deciso dal revisore (decisione 6): nessuna migrazione.
- [Il massimo è nel codice in una costante sola per due regole: chi lo cambia per la distanza lo cambia anche per gli obiettivi] → l'autore (E23) ha deciso lo stesso valore, non il legame; il rimando tra i due requisiti è una scelta di scrittura (una regola sta in un posto solo), e chi cambia un massimo deve rivedere l'altro requisito.
