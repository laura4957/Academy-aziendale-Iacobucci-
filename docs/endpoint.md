# Endpoint e passi logici

## Il percorso di ogni richiesta

```
rotta  →  middleware (login e ruolo)  →  controller  →  service  →  repository  →  database
```

- **rotta**: decide quale funzione chiamare (cartella `routes`)
- **middleware**: `autentica` controlla il token (401), `soloReferenti` / `soloDipendenti` controllano il ruolo (403)
- **controller**: legge i dati dalla richiesta e manda la risposta
- **service**: fa i controlli (dati, proprietà, stato)
- **repository**: contiene le query SQL

## Elenco degli endpoint

| Metodo | URL                                  | Che cosa fa                                          | Successo |
| ------ | ------------------------------------ | ---------------------------------------------------- | -------- |
| POST   | /api/utenti/register                 | registra un nuovo dipendente                         | 201      |
| POST   | /api/utenti/login                    | login: restituisce il token                          | 200      |
| GET    | /api/utenti/dipendenti               | elenco dei dipendenti (solo referente)               | 200      |
| GET    | /api/categorie                       | elenco delle categorie                               | 200      |
| GET    | /api/corsi                           | catalogo corsi, con filtri (solo referente)          | 200      |
| GET    | /api/corsi/:id                       | un corso (solo referente)                            | 200      |
| POST   | /api/corsi                           | crea un corso (solo referente)                       | 201      |
| PUT    | /api/corsi/:id                       | modifica un corso (solo referente)                   | 200      |
| PUT    | /api/corsi/:id/disattiva             | disattiva un corso (solo referente)                  | 200      |
| DELETE | /api/corsi/:id                       | elimina un corso senza assegnazioni (solo referente) | 204      |
| GET    | /api/assegnazioni-corsi              | elenco assegnazioni: il dipendente vede solo le sue  | 200      |
| GET    | /api/assegnazioni-corsi/:id          | una assegnazione: il dipendente vede solo le sue     | 200      |
| POST   | /api/assegnazioni-corsi              | assegna un corso a un dipendente (solo referente)    | 201      |
| PUT    | /api/assegnazioni-corsi/:id          | modifica la scadenza (solo referente)                | 200      |
| PUT    | /api/assegnazioni-corsi/:id/completa | segna il corso come completato (solo dipendente)     | 200      |
| PUT    | /api/assegnazioni-corsi/:id/annulla  | annulla l'assegnazione (solo referente)              | 200      |
| DELETE | /api/assegnazioni-corsi/:id          | elimina l'assegnazione (solo referente)              | 204      |
| GET    | /api/statistiche/academy             | statistiche per mese e categoria (solo referente)    | 200      |

---

## Utenti

### POST /api/utenti/register

| Passo | Che cosa fa                                           | Se va male                 |
| ----- | ----------------------------------------------------- | -------------------------- |
| 1     | nessun controllo login: è un'API aperta               |                            |
| 2     | prende nome, cognome, email e password dal corpo JSON | 400 - dati mancanti        |
| 3     | trasforma la password in hash con bcrypt              |                            |
| 4     | query insert (il ruolo è sempre Dipendente)           | 409 - email già registrata |
| 5     | risposta: utente creato, senza password               | 201 Created                |

### POST /api/utenti/login

| Passo | Che cosa fa                               | Se va male                    |
| ----- | ----------------------------------------- | ----------------------------- |
| 1     | nessun controllo login: è un'API aperta   |                               |
| 2     | prende email e password dal corpo JSON    | 400 - dati mancanti           |
| 3     | query select dell'utente per email        | 401 - email o password errate |
| 4     | confronta la password con l'hash (bcrypt) | 401 - email o password errate |
| 5     | crea il token con id e ruolo              |                               |
| 6     | risposta: token e dati dell'utente        | 200 OK                        |

### GET /api/utenti/dipendenti

| Passo | Che cosa fa                                    | Se va male            |
| ----- | ---------------------------------------------- | --------------------- |
| 1     | controllo login                                | 401 - non autenticato |
| 2     | controllo referente sì/no                      | 403 - non autorizzato |
| 3     | query select degli utenti con ruolo Dipendente |                       |
| 4     | risposta: elenco dipendenti                    | 200 OK                |

---

## Categorie

### GET /api/categorie

| Passo | Che cosa fa                  | Se va male            |
| ----- | ---------------------------- | --------------------- |
| 1     | controllo login              | 401 - non autenticato |
| 2     | query select delle categorie |                       |
| 3     | risposta: elenco categorie   | 200 OK                |

---

## Corsi

Tutte le rotte dei corsi fanno prima questi due controlli:

| Passo | Che cosa fa               | Se va male            |
| ----- | ------------------------- | --------------------- |
| 1     | controllo login           | 401 - non autenticato |
| 2     | controllo referente sì/no | 403 - non autorizzato |

### GET /api/corsi

| Passo | Che cosa fa                                     | Se va male              |
| ----- | ----------------------------------------------- | ----------------------- |
| 3     | legge i filtri categoria e attivo dall'URL      | 400 - filtro non valido |
| 4     | query select dei corsi con JOIN sulle categorie |                         |
| 5     | risposta: elenco corsi                          | 200 OK                  |

### GET /api/corsi/:id

| Passo | Che cosa fa                                  | Se va male              |
| ----- | -------------------------------------------- | ----------------------- |
| 3     | prende l'id dall'URL e lo converte in numero | 400 - id non valido     |
| 4     | query select del corso                       | 404 - corso non trovato |
| 5     | risposta: il corso                           | 200 OK                  |

### POST /api/corsi

| Passo | Che cosa fa                                       | Se va male                    |
| ----- | ------------------------------------------------- | ----------------------------- |
| 3     | controlla titolo, categoria, durata, obbligatorio | 400 - dati non validi         |
| 4     | query select: la categoria esiste?                | 400 - categoria non esistente |
| 5     | query insert (il corso nasce sempre attivo)       |                               |
| 6     | risposta: il corso creato                         | 201 Created                   |

### PUT /api/corsi/:id

| Passo | Che cosa fa                                  | Se va male              |
| ----- | -------------------------------------------- | ----------------------- |
| 3     | prende l'id dall'URL e lo converte in numero | 400 - id non valido     |
| 4     | query select del corso                       | 404 - corso non trovato |
| 5     | controlla i dati come nella POST             | 400 - dati non validi   |
| 6     | query update del corso                       |                         |
| 7     | risposta: il corso modificato                | 200 OK                  |

### PUT /api/corsi/:id/disattiva

| Passo | Che cosa fa                                  | Se va male              |
| ----- | -------------------------------------------- | ----------------------- |
| 3     | prende l'id dall'URL e lo converte in numero | 400 - id non valido     |
| 4     | query select del corso                       | 404 - corso non trovato |
| 5     | query update (attivo = false)                |                         |
| 6     | risposta: il corso disattivato               | 200 OK                  |

### DELETE /api/corsi/:id

| Passo | Che cosa fa                                  | Se va male                     |
| ----- | -------------------------------------------- | ------------------------------ |
| 3     | prende l'id dall'URL e lo converte in numero | 400 - id non valido            |
| 4     | query select del corso                       | 404 - corso non trovato        |
| 5     | query count delle assegnazioni del corso     | 409 - il corso ha assegnazioni |
| 6     | query delete                                 |                                |
| 7     | risposta: corso eliminato, senza corpo       | 204 nessun contenuto           |

---

## Assegnazioni

Lo stato **Scaduto** non è salvato nel database: lo calcola la query select
(stato Assegnato + scadenza già passata = Scaduto).

### GET /api/assegnazioni-corsi

| Passo | Che cosa fa                                                             | Se va male              |
| ----- | ----------------------------------------------------------------------- | ----------------------- |
| 1     | controllo login                                                         | 401 - non autenticato   |
| 2     | se dipendente: il filtro dipendente diventa il suo id (preso dal token) |                         |
| 3     | legge gli altri filtri: corso, categoria, stato, scadenza_entro         | 400 - filtro non valido |
| 4     | query select con JOIN su corsi, categorie e utenti                      |                         |
| 5     | risposta: elenco assegnazioni                                           | 200 OK                  |

### GET /api/assegnazioni-corsi/:id

| Passo | Che cosa fa                                  | Se va male            |
| ----- | -------------------------------------------- | --------------------- |
| 1     | controllo login                              | 401 - non autenticato |
| 2     | prende l'id dall'URL e lo converte in numero | 400 - id non valido   |
| 3     | query select dell'assegnazione               | 404 - non esiste      |
| 4     | se dipendente: controllo che sia sua         | 404 - non trovata     |
| 5     | risposta: l'assegnazione                     | 200 OK                |

### POST /api/assegnazioni-corsi

| Passo | Che cosa fa                                                      | Se va male                     |
| ----- | ---------------------------------------------------------------- | ------------------------------ |
| 1     | controllo login                                                  | 401 - non autenticato          |
| 2     | controllo referente sì/no                                        | 403 - non autorizzato          |
| 3     | controlla corso_id, dipendente_id e data_scadenza                | 400 - dati non validi          |
| 4     | la data di assegnazione è oggi: la scadenza non può essere prima | 400 - scadenza non valida      |
| 5     | query select del corso                                           | 400 - corso non esistente      |
| 6     | controllo corso attivo                                           | 409 - corso non attivo         |
| 7     | query select del dipendente                                      | 400 - dipendente non esistente |
| 8     | query insert (stato Assegnato)                                   |                                |
| 9     | risposta: l'assegnazione creata                                  | 201 Created                    |

### PUT /api/assegnazioni-corsi/:id

| Passo | Che cosa fa                                                 | Se va male                              |
| ----- | ----------------------------------------------------------- | --------------------------------------- |
| 1     | controllo login                                             | 401 - non autenticato                   |
| 2     | controllo referente sì/no                                   | 403 - non autorizzato                   |
| 3     | prende l'id dall'URL e la nuova data_scadenza dal corpo     | 400 - dati non validi                   |
| 4     | query select dell'assegnazione                              | 404 - non esiste                        |
| 5     | controllo stato: deve essere Assegnato o Scaduto            | 409 - già completata o annullata        |
| 6     | la scadenza non può essere prima della data di assegnazione | 400 - scadenza non valida               |
| 7     | query update della scadenza solo se stato = Assegnato       | 409 - nel frattempo è cambiato lo stato |
| 8     | risposta: l'assegnazione modificata                         | 200 OK                                  |

### PUT /api/assegnazioni-corsi/:id/completa

| Passo | Che cosa fa                                                                           | Se va male                              |
| ----- | ------------------------------------------------------------------------------------- | --------------------------------------- |
| 1     | controllo login                                                                       | 401 - non autenticato                   |
| 2     | controllo dipendente sì/no                                                            | 403 - non autorizzato                   |
| 3     | prende l'id dall'URL e lo converte in numero                                          | 400 - id non valido                     |
| 4     | query select dell'assegnazione                                                        | 404 - non esiste                        |
| 5     | controllo che sia sua                                                                 | 404 - non trovata                       |
| 6     | controllo stato: deve essere Assegnato o Scaduto                                      | 409 - già completata o annullata        |
| 7     | query update (stato Completato, data di completamento oggi) solo se stato = Assegnato | 409 - nel frattempo è cambiato lo stato |
| 8     | risposta: l'assegnazione completata                                                   | 200 OK                                  |

### PUT /api/assegnazioni-corsi/:id/annulla

| Passo | Che cosa fa                                              | Se va male                              |
| ----- | -------------------------------------------------------- | --------------------------------------- |
| 1     | controllo login                                          | 401 - non autenticato                   |
| 2     | controllo referente sì/no                                | 403 - non autorizzato                   |
| 3     | prende l'id dall'URL e lo converte in numero             | 400 - id non valido                     |
| 4     | query select dell'assegnazione                           | 404 - non esiste                        |
| 5     | controllo stato: deve essere Assegnato o Scaduto         | 409 - già completata o annullata        |
| 6     | query update (stato Annullato) solo se stato = Assegnato | 409 - nel frattempo è cambiato lo stato |
| 7     | risposta: l'assegnazione annullata                       | 200 OK                                  |

### DELETE /api/assegnazioni-corsi/:id

| Passo | Che cosa fa                                   | Se va male            |
| ----- | --------------------------------------------- | --------------------- |
| 1     | controllo login                               | 401 - non autenticato |
| 2     | controllo referente sì/no                     | 403 - non autorizzato |
| 3     | prende l'id dall'URL e lo converte in numero  | 400 - id non valido   |
| 4     | query select dell'assegnazione                | 404 - non esiste      |
| 5     | query delete                                  |                       |
| 6     | risposta: assegnazione eliminata, senza corpo | 204 nessun contenuto  |

---

## Statistiche

### GET /api/statistiche/academy

| Passo | Che cosa fa                                                             | Se va male              |
| ----- | ----------------------------------------------------------------------- | ----------------------- |
| 1     | controllo login                                                         | 401 - non autenticato   |
| 2     | controllo referente sì/no                                               | 403 - non autorizzato   |
| 3     | legge i filtri mese (AAAA-MM), categoria e dipendente                   | 400 - filtro non valido |
| 4     | query select con COUNT e GROUP BY mese e categoria (senza le annullate) |                         |
| 5     | calcola la percentuale: completati / assegnati × 100                    |                         |
| 6     | risposta: una riga per mese e categoria                                 | 200 OK                  |
