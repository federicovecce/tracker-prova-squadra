## ADDED Requirements

### Requirement: Statistiche indipendenti dai filtri dello storico
Il sistema SHALL calcolare le statistiche su tutti gli allenamenti registrati, qualunque filtro dello storico sia attivo.

#### Scenario: Filtro attivo sullo storico
- **GIVEN** una corsa di 42 minuti e 7,5 km e un nuoto di 30 minuti e 1 km registrati, con le statistiche visibili
- **WHEN** scelgo il tipo nuoto nei filtri dello storico
- **THEN** lo storico mostra solo il nuoto
- **AND** le statistiche mostrano ancora la corsa con 1 seduta, 42 minuti e 7,5 km e il nuoto con 1 seduta, 30 minuti e 1 km
