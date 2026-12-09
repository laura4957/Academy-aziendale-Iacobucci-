-- Academy aziendale: creazione delle tabelle (PostgreSQL)

DROP TABLE IF EXISTS assegnazioni, corsi, categorie, utenti;


CREATE TABLE utenti (
    utente_id     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome          VARCHAR(50)  NOT NULL,
    cognome       VARCHAR(50)  NOT NULL,
    email         VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    ruolo         VARCHAR(20)  NOT NULL DEFAULT 'Dipendente'
                  CHECK (ruolo IN ('Dipendente', 'Referente'))
);


CREATE TABLE categorie (
    categoria_id  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome          VARCHAR(50) NOT NULL UNIQUE
);


CREATE TABLE corsi (
    corso_id      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titolo        VARCHAR(100) NOT NULL,
    descrizione   TEXT,
    categoria_id  INTEGER NOT NULL REFERENCES categorie (categoria_id) ON DELETE RESTRICT,
    durata_ore    INTEGER NOT NULL CHECK (durata_ore > 0),
    obbligatorio  BOOLEAN NOT NULL DEFAULT false,
    attivo        BOOLEAN NOT NULL DEFAULT true
);


CREATE TABLE assegnazioni (
    assegnazione_id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    corso_id           INTEGER NOT NULL REFERENCES corsi (corso_id) ON DELETE RESTRICT,
    dipendente_id      INTEGER NOT NULL REFERENCES utenti (utente_id) ON DELETE RESTRICT,
    data_assegnazione  DATE NOT NULL DEFAULT CURRENT_DATE,
    data_scadenza      DATE NOT NULL,
    stato              VARCHAR(20) NOT NULL DEFAULT 'Assegnato'
                       CHECK (stato IN ('Assegnato', 'Completato', 'Annullato')),
    data_completamento DATE,

    CHECK (data_scadenza >= data_assegnazione),
    CHECK (data_completamento IS NULL OR data_completamento >= data_assegnazione),
    CHECK (
        (stato = 'Completato' AND data_completamento IS NOT NULL)
        OR (stato <> 'Completato' AND data_completamento IS NULL)
    )
);
