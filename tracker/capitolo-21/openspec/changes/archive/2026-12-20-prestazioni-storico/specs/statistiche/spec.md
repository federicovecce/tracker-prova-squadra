## ADDED Requirements

### Requirement: Statistiche con molti allenamenti
Il sistema SHALL calcolare le statistiche con 10.000 allenamenti registrati in meno di 500 ms, con i totali per tipo giusti come con pochi allenamenti. Il tempo di una lettura è quello dell'API, senza rete, dalla richiesta alla fine della risposta; il limite vale per la mediana di cinque letture consecutive, dopo una lettura di riscaldamento.

#### Scenario: Statistiche con 10.000 allenamenti
- **GIVEN** 10.000 allenamenti registrati, svolti e saltati, di tutti i tipi, con durate e distanze note
- **WHEN** leggo le statistiche
- **THEN** la mediana di cinque letture è sotto i 500 ms
- **AND** per ogni tipo le sedute, i minuti e i km sono quelli dei soli allenamenti svolti, senza gli allenamenti saltati
