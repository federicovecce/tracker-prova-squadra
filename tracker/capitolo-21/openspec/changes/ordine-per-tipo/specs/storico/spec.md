## MODIFIED Requirements
### Requirement: Ordine dello storico
Il sistema SHALL mostrare gli allenamenti registrati che rispettano i filtri attivi, ordinati per data, dal più recente al meno recente; senza filtri attivi li mostra tutti. A parità di data gli allenamenti sono in ordine alfabetico di tipo.

#### Scenario: Allenamenti registrati in disordine
- **GIVEN** registro nell'ordine un nuoto del 2026-11-09, una corsa del 2026-11-02 e una palestra del 2026-11-04
- **WHEN** apro lo storico
- **THEN** vedo nell'ordine il nuoto del 2026-11-09, la palestra del 2026-11-04 e la corsa del 2026-11-02

#### Scenario: Due allenamenti nella stessa data
- **GIVEN** registro una corsa del 2026-11-02 di 30 minuti e poi una palestra del 2026-11-02 di 50 minuti
- **WHEN** apro lo storico
- **THEN** la corsa compare prima della palestra (c viene prima di p)

#### Scenario: Ordine con un filtro attivo
- **GIVEN** registro nell'ordine un nuoto del 2026-11-02, una corsa del 2026-11-05 e un nuoto del 2026-11-09
- **WHEN** apro lo storico e scelgo il tipo nuoto
- **THEN** vedo nell'ordine il nuoto del 2026-11-09 e il nuoto del 2026-11-02
