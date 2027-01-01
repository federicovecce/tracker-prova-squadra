## ADDED Requirements

### Requirement: Massimo dei km di un obiettivo
Il sistema MUST rifiutare, senza salvarlo, un obiettivo in km con una quantità che ha più cifre intere di quante ne ammette il requisito "Massimo della distanza" della capability `allenamenti`: è la stessa regola, che sta solo là. La quantità non è mai corretta né arrotondata. Il messaggio di errore indica il campo quantità.

#### Scenario: Quantità in km oltre il massimo
- **WHEN** provo a impostare per novembre 2026 un obiettivo di corsa di "12345678901234567890" km
- **THEN** l'obiettivo è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo quantità

## MODIFIED Requirements

### Requirement: Valori di un obiettivo
Il sistema MUST rifiutare, senza salvarlo, un obiettivo senza mese, senza tipo o senza misura, o con una quantità non valida, e il messaggio di errore MUST indicare il campo sbagliato. La quantità in minuti è un numero intero da 1 in su; la quantità in km segue il formato della distanza degli allenamenti (una o più cifre, entro il massimo del requisito "Massimo dei km di un obiettivo", seguite al massimo da una virgola o un punto e da una o due cifre) ed è maggiore di zero.

#### Scenario: Quantità zero
- **WHEN** provo a impostare per novembre 2026 un obiettivo di corsa di 0 km
- **THEN** l'obiettivo è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo quantità

#### Scenario: Obiettivo senza mese
- **WHEN** provo a impostare, senza scegliere il mese, un obiettivo di corsa di 50 km
- **THEN** l'obiettivo è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo mese
