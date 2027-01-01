# Lacune note

Comportamenti che le specifiche non decidono: il codice ha scelto da sé, nessuno ha deciso la regola. Se ce ne sono, in una sezione a parte in fondo ("Drift tenuti per una decisione") i drift che una decisione tiene com'è: la specifica dice una cosa, il codice ne fa un'altra, e si è deciso di non correggere per ora. Oggi non ce ne sono.

Regole per questo file:

- Una lacuna si chiude con una change che scrive la regola nella specifica. La stessa change toglie la riga da questo file. Vale anche per un drift chiuso.
- Una voce **rinviata** aspetta una decisione già presa su quando affrontarla: non chiuderla in un'altra change senza che una persona lo chieda.
- Una lacuna nuova, trovata e non decisa, si aggiunge qui solo se una persona lo chiede; altrimenti si scrive nella risposta.

## allenamenti

- Una data scritta in un'altra forma (17/12/2026) è rifiutata con "La data è obbligatoria e va scritta come AAAA-MM-GG", anche se la data c'è.

## gestione-allenamenti

- In correzione il pulsante del modulo dice ancora "Registra".
- I valori scritti nel modulo mentre un invio aspetta la risposta si perdono alla risposta.
- Quando la risposta arriva dopo "Annulla", "Correggi" o una cancellazione, la risposta sostituisce il modulo: una correzione aperta durante l'attesa si perde.

## storico

- Un filtro con l'inizio dopo la fine dà un elenco vuoto.
- Le prestazioni dell'interfaccia con molti allenamenti (per esempio 10.000 righe nello storico e nelle statistiche, 1,2 MB di JSON) non hanno né una soglia né una misura: il requisito di `prestazioni-storico` copre solo la risposta dell'API.

## obiettivi

- Quando sparisce il messaggio "Obiettivo non salvato".
- Il messaggio "Obiettivo salvato", che la specifica non chiede.
- L'ordine degli obiettivi usa anche la misura.
- Il mese di un obiettivo accetta anni da 0000 a 9999.
- I minuti di un obiettivo non hanno un massimo: un valore di venti cifre si salva arrotondato (12345678901234567890 diventa 12345678901234567000). I km e la distanza lo hanno.
- Le prestazioni della lettura degli obiettivi con molti allenamenti non hanno né una soglia né una misura: il codice legge gli allenamenti una volta per ogni obiettivo, e il requisito di `prestazioni-storico` copre solo storico e statistiche.

## dati-personali

- Il percorso del database (`dati/tracker.sqlite`) è relativo alla cartella da cui parte il tracker.
