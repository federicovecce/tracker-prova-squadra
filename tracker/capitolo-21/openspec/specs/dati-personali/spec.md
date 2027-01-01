# dati-personali Specification

## Purpose

Tenere i dati personali del tracker, allenamenti e obiettivi, solo sul computer di chi lo usa, senza account e senza servizi esterni.

## Requirements

### Requirement: Dati solo sul dispositivo
Il sistema MUST salvare gli allenamenti e gli obiettivi solo sul dispositivo dell'utente, senza inviarli a servizi esterni e senza richiedere un account.

#### Scenario: Registrazione senza rete
- **GIVEN** il computer non è connesso a internet
- **WHEN** registro una corsa del 2026-11-02 di 42 minuti
- **THEN** l'allenamento è salvato e compare nello storico

#### Scenario: Primo avvio senza account
- **GIVEN** il tracker appena installato, senza dati
- **WHEN** lo apro per la prima volta
- **THEN** posso registrare un allenamento senza creare un account e senza inserire una password

### Requirement: Dati conservati
Il sistema SHALL conservare gli allenamenti e gli obiettivi registrati quando il tracker viene chiuso e riaperto, o quando il computer viene riavviato.

#### Scenario: Riapertura del tracker
- **GIVEN** una corsa del 2026-11-02 di 42 minuti registrata
- **WHEN** chiudo il tracker e lo riapro
- **THEN** la corsa del 2026-11-02 compare nello storico

#### Scenario: Riapertura del tracker con un obiettivo
- **GIVEN** un obiettivo di corsa per novembre 2026 di 50 km
- **WHEN** chiudo il tracker e lo riapro
- **THEN** tra gli obiettivi c'è l'obiettivo di corsa per novembre 2026 di 50 km

### Requirement: Nessuna richiesta verso l'esterno
Il sistema MUST caricare pagine, script, fogli di stile e caratteri solo dall'indirizzo locale del tracker, e non contattare altri indirizzi, nemmeno per statistiche d'uso o segnalazioni di errore.

#### Scenario: Una sessione d'uso completa
- **GIVEN** il tracker aperto nel browser all'indirizzo locale
- **WHEN** registro una corsa del 2026-11-02 di 42 minuti, apro lo storico e apro le statistiche
- **THEN** tutte le richieste di rete fatte dal browser sono dirette all'indirizzo locale del tracker
