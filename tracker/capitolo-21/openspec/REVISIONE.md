# Revisione di una change

Lista per chi rivede una change **prima** che si scriva il codice (la *spec review*). Una persona la usa per rivedere, l'agente la usa se glielo chiedi. Ogni punto ha una risposta: *ok*, *problema* (con file e riga) o *non so*. Una change con un *problema* o un *non so* non passa.

1. **Il perché.** Ogni regola di comportamento decisa da una persona ha il suo perché nella proposta, accanto alla regola. Una regola senza perché ha una domanda aperta che lo chiede (regola di `config.yaml`). Un perché dedotto o inventato è un problema.
2. **Scenari con valori.** Ogni requisito ha almeno uno scenario, e ogni scenario ha valori concreti (date, quantità, testi) e un risultato che si può controllare senza leggere il codice. "Un errore adeguato" non è un risultato.
3. **I confini.** Dove una regola ha un limite (un massimo, un minimo, un'uguaglianza), c'è uno scenario sul valore del limite e uno su quello subito oltre.
4. **Coerenza con la specifica esistente.** Un blocco `MODIFIED` sostituisce l'intero requisito: gli scenari copiati dal vecchio testo non contraddicono la regola nuova. `openspec validate --strict` controlla che nessuno scenario sia perso, non che i rimasti siano ancora veri.
5. **Impatto vero.** La proposta dice che cosa cambia per chi chiama l'API (nuovi errori, campi, codici), per l'interfaccia e per i dati già salvati. "Nessun impatto" va controllato.
6. **Nessun conflitto con le altre change aperte.** `npm run conflitti` non segnala nulla. Due change aperte che modificano lo stesso requisito passano entrambe la validazione, e quella archiviata per seconda cancella la prima in silenzio.
7. **Task che provano.** Ogni regola ha un task che la prova (un test, con il titolo dello scenario). Un task di verifica spuntato ha accanto il comando e l'output.
8. **Fuori ambito detto.** La proposta dice che cosa non fa. Una domanda aperta ha qualcuno che deve rispondere.

Chi rivede scrive l'esito nella pull request, un punto per riga. Il rispondere "non so" non è una colpa.
