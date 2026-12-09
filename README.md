# Academy aziendale – Gestione dei percorsi formativi interni

Applicazione web per gestire i corsi di formazione interni di un'azienda.

- Il **Referente Academy** gestisce il catalogo dei corsi, assegna i corsi ai dipendenti e consulta le statistiche.
- Il **Dipendente** vede i corsi che gli sono stati assegnati e li segna come completati.

## Tecnologie

| Parte    | Tecnologia                               | Cartella |
| -------- | ---------------------------------------- | -------- |
| Database | PostgreSQL 18 (in Docker)                | `db/`    |
| Backend  | Node.js + Express 5, API REST, token JWT | `api/`   |
| Frontend | React + Vite (CSR), react-router-dom     | `web/`   |

Lo schema del database (diagramma ER) è in `docs/schema-er.png`.

## Requisiti

- Docker Desktop (deve essere acceso prima di avviare il database)
- Node.js (versione 20.6 o successiva, serve per l'opzione `--env-file`)
- Porte libere: `5434` (database), `3000` (backend), `5173` (frontend)

## Come avviare l'applicazione

### 1. Database

```
cd db
docker compose up -d
```

Al primo avvio PostgreSQL esegue `schema.sql` (crea le tabelle) e `seed.sql` (inserisce i dati di prova).
Il database è raggiungibile su `localhost:5434`, database `academy_db`, utente `academy_user`, password `academy_password`.

Per ripartire da zero con i dati di prova originali:

```
cd db
docker compose down -v
docker compose up -d
```

### 2. Backend

```
cd api
npm install
```

Il file `.env` con le impostazioni non è nel repository (contiene una chiave segreta). Va creato copiando l'esempio:

```
cp .env.example .env
```

(su Windows: `copy .env.example .env`)

Poi aprire `api/.env` e scrivere dopo `JWT_SECRET=` una stringa lunga e casuale, che si può generare con:

```
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Gli altri valori di `.env.example` sono già corretti per il database di `db/compose.yml`.

Poi avviare il server:

```
npm run dev
```

Le API rispondono su `http://localhost:3000/api`.

### 3. Frontend

In un secondo terminale:

```
cd web
npm install
npm run dev
```

L'applicazione si apre su `http://localhost:5173`.

## Credenziali di test

Tutti gli utenti hanno la password **`Password123!`**

| Ruolo      | Nome          | Email                    | Note                             |
| ---------- | ------------- | ------------------------ | -------------------------------- |
| Referente  | Laura Bianchi | laura.bianchi@azienda.it |                                  |
| Referente  | Marco Ferri   | marco.ferri@azienda.it   |                                  |
| Dipendente | Giulia Rossi  | giulia.rossi@azienda.it  | corsi completati e da completare |
| Dipendente | Luca Ferrari  | luca.ferrari@azienda.it  | ha due corsi annullati           |
| Dipendente | Sara Esposito | sara.esposito@azienda.it | ha un corso scaduto              |
| Dipendente | Paolo Ricci   | paolo.ricci@azienda.it   | ha un corso scaduto              |
| Dipendente | Elena Marino  | elena.marino@azienda.it  | nessun corso assegnato           |

Nei dati di prova ci sono anche:

- un corso non attivo **con** assegnazioni (_Posta elettronica con il vecchio gestionale_): non si può eliminare né assegnare;
- un corso non attivo **senza** assegnazioni (_Gestione del tempo_): si può eliminare;
- assegnazioni da settembre a dicembre 2026 in tutti gli stati, per provare filtri e statistiche.

Lo stato _Scaduto_ si calcola con la data di oggi: aprendo l'applicazione più avanti nel tempo, altre assegnazioni non completate risulteranno scadute.

## Provare le API

Il file `api/test-api.http` contiene una richiesta per ogni endpoint, con il codice di risposta atteso.
Si usa con l'estensione **REST Client** di Visual Studio Code: si apre il file e si clicca su _Send Request_ sopra ogni richiesta.
Prima vanno eseguite le richieste di login, così il token viene salvato e usato dalle richieste successive.

## Endpoint

Tutti gli endpoint, tranne registrazione e login, richiedono l'intestazione `Authorization: Bearer <token>`.

| Metodo | Percorso                             | Chi può usarlo        | Cosa fa                                                                       |
| ------ | ------------------------------------ | --------------------- | ----------------------------------------------------------------------------- |
| POST   | /api/utenti/register                 | tutti                 | registra un nuovo dipendente                                                  |
| POST   | /api/utenti/login                    | tutti                 | login, restituisce il token e i dati utente                                   |
| GET    | /api/utenti/dipendenti               | referente             | elenco dei dipendenti                                                         |
| GET    | /api/categorie                       | utente autenticato    | elenco delle categorie                                                        |
| GET    | /api/corsi                           | referente             | catalogo (filtri `categoria`, `attivo`)                                       |
| GET    | /api/corsi/:id                       | referente             | dettaglio di un corso                                                         |
| POST   | /api/corsi                           | referente             | crea un corso                                                                 |
| PUT    | /api/corsi/:id                       | referente             | modifica un corso                                                             |
| PUT    | /api/corsi/:id/disattiva             | referente             | disattiva un corso                                                            |
| DELETE | /api/corsi/:id                       | referente             | elimina un corso senza assegnazioni                                           |
| GET    | /api/assegnazioni-corsi              | referente, dipendente | elenco (filtri `dipendente`, `corso`, `categoria`, `stato`, `scadenza_entro`) |
| GET    | /api/assegnazioni-corsi/:id          | referente, dipendente | dettaglio di un'assegnazione                                                  |
| POST   | /api/assegnazioni-corsi              | referente             | assegna un corso a un dipendente                                              |
| PUT    | /api/assegnazioni-corsi/:id          | referente             | modifica la data di scadenza                                                  |
| PUT    | /api/assegnazioni-corsi/:id/completa | dipendente            | segna il corso come completato                                                |
| PUT    | /api/assegnazioni-corsi/:id/annulla  | referente             | annulla l'assegnazione                                                        |
| DELETE | /api/assegnazioni-corsi/:id          | referente             | elimina l'assegnazione                                                        |
| GET    | /api/statistiche/academy             | referente             | riepilogo per mese e categoria (filtri `mese`, `categoria`, `dipendente`)     |

La registrazione crea sempre un utente con ruolo Dipendente: il ruolo non si può scegliere dal client.

## Regole principali

- **Ruolo:** ogni rotta controlla il ruolo con un middleware (`soloReferenti`, `soloDipendenti`). Se il ruolo è sbagliato la risposta è **403**.
- **Proprietà:** un dipendente vede e completa solo le proprie assegnazioni. L'id dell'utente viene sempre preso dal token, mai dal corpo della richiesta. Se l'assegnazione è di un altro la risposta è **404**, così non si rivela che esiste.
- **Stato:**
  - si possono modificare, completare o annullare solo le assegnazioni ancora aperte (Assegnato o Scaduto), altrimenti la risposta è **409**;
  - un corso non attivo non si può assegnare (**409**);
  - un corso con assegnazioni non si può eliminare, si può solo disattivare (**409**).
- **Stato Scaduto:** non è salvato nel database. Viene calcolato nella query: un'assegnazione è scaduta se è ancora "Assegnato" e la data di scadenza è già passata.
- **Validazione:** tutti i dati ricevuti dal client sono controllati nel backend. Se un dato non è valido la risposta è **400** con un messaggio `{ "errore": "..." }`.
