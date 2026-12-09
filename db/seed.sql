-- Academy aziendale: dati iniziali di prova
-- Tutti gli utenti hanno la password: Password123!


-- Utenti (id da 1 a 7)
-- 1-2 referenti, 3-7 dipendenti. Elena Marino (7) non ha corsi assegnati.
INSERT INTO utenti (nome, cognome, email, password_hash, ruolo) VALUES
    ('Laura',  'Bianchi',  'laura.bianchi@azienda.it',  '$2a$12$alvKs7gYG3Fm/CS6HPdAgOOHXaDVcOmHZng.yRuqSpkFMZYQht7bq', 'Referente'),
    ('Marco',  'Ferri',    'marco.ferri@azienda.it',    '$2a$12$alvKs7gYG3Fm/CS6HPdAgOOHXaDVcOmHZng.yRuqSpkFMZYQht7bq', 'Referente'),
    ('Giulia', 'Rossi',    'giulia.rossi@azienda.it',   '$2a$12$alvKs7gYG3Fm/CS6HPdAgOOHXaDVcOmHZng.yRuqSpkFMZYQht7bq', 'Dipendente'),
    ('Luca',   'Ferrari',  'luca.ferrari@azienda.it',   '$2a$12$alvKs7gYG3Fm/CS6HPdAgOOHXaDVcOmHZng.yRuqSpkFMZYQht7bq', 'Dipendente'),
    ('Sara',   'Esposito', 'sara.esposito@azienda.it',  '$2a$12$alvKs7gYG3Fm/CS6HPdAgOOHXaDVcOmHZng.yRuqSpkFMZYQht7bq', 'Dipendente'),
    ('Paolo',  'Ricci',    'paolo.ricci@azienda.it',    '$2a$12$alvKs7gYG3Fm/CS6HPdAgOOHXaDVcOmHZng.yRuqSpkFMZYQht7bq', 'Dipendente'),
    ('Elena',  'Marino',   'elena.marino@azienda.it',   '$2a$12$alvKs7gYG3Fm/CS6HPdAgOOHXaDVcOmHZng.yRuqSpkFMZYQht7bq', 'Dipendente');


-- Categorie (id da 1 a 5)
INSERT INTO categorie (nome) VALUES
    ('Sicurezza'),
    ('Informatica'),
    ('Soft skills'),
    ('Normativa'),
    ('Lingue');


-- Corsi (id da 1 a 9)
-- Il corso 8 non è attivo ma ha assegnazioni: non si può eliminare.
-- Il corso 9 non è attivo e non ha assegnazioni: si può eliminare.
INSERT INTO corsi (titolo, descrizione, categoria_id, durata_ore, obbligatorio, attivo) VALUES
    ('Sicurezza sul lavoro - formazione generale', 'Concetti di rischio, danno, prevenzione e protezione.', 1, 4, true, true),
    ('Primo soccorso aziendale', 'Gestione delle emergenze sanitarie in ufficio.', 1, 12, false, true),
    ('Excel avanzato', 'Tabelle pivot, funzioni di ricerca e grafici.', 2, 8, false, true),
    ('Sicurezza informatica e phishing', 'Come riconoscere email truffa e proteggere le password.', 2, 3, true, true),
    ('Comunicazione efficace', 'Ascolto attivo e gestione delle riunioni.', 3, 6, false, true),
    ('GDPR e protezione dei dati', 'Regole per trattare i dati personali di clienti e colleghi.', 4, 4, true, true),
    ('Inglese commerciale', 'Email, telefonate e riunioni in inglese.', 5, 20, false, true),
    ('Posta elettronica con il vecchio gestionale', 'Corso sul programma dismesso a ottobre 2026.', 2, 6, false, false),
    ('Gestione del tempo', 'Priorità, pianificazione e scadenze.', 3, 4, false, false);


-- Assegnazioni da settembre a dicembre 2026, in tutti gli stati.
-- Le assegnazioni 'Assegnato' con scadenza già passata risultano Scadute.
INSERT INTO assegnazioni (corso_id, dipendente_id, data_assegnazione, data_scadenza, stato, data_completamento) VALUES
    -- settembre
    (1, 3, '2026-09-07', '2026-09-30', 'Completato', '2026-09-18'),
    (1, 4, '2026-09-07', '2026-09-30', 'Completato', '2026-09-25'),
    (1, 5, '2026-09-07', '2026-09-30', 'Completato', '2026-09-29'),
    (1, 6, '2026-09-07', '2026-09-30', 'Assegnato',  NULL),
    (6, 3, '2026-09-14', '2026-10-31', 'Completato', '2026-10-10'),
    (8, 4, '2026-09-14', '2026-10-15', 'Annullato',  NULL),
    -- ottobre
    (6, 4, '2026-10-05', '2026-11-30', 'Completato', '2026-11-12'),
    (6, 5, '2026-10-05', '2026-11-30', 'Assegnato',  NULL),
    (3, 3, '2026-10-12', '2026-12-20', 'Completato', '2026-11-28'),
    (5, 6, '2026-10-19', '2027-01-31', 'Assegnato',  NULL),
    (8, 5, '2026-10-20', '2026-12-31', 'Completato', '2026-10-30'),
    -- novembre
    (4, 3, '2026-11-02', '2027-09-30', 'Assegnato',  NULL),
    (4, 4, '2026-11-02', '2027-09-30', 'Completato', '2026-11-20'),
    (4, 5, '2026-11-02', '2027-09-30', 'Completato', '2026-11-16'),
    (4, 6, '2026-11-02', '2027-09-30', 'Assegnato',  NULL),
    (2, 4, '2026-11-09', '2027-03-31', 'Annullato',  NULL),
    (7, 5, '2026-11-16', '2027-12-31', 'Assegnato',  NULL),
    -- dicembre
    (5, 3, '2026-12-01', '2027-06-30', 'Assegnato',  NULL),
    (2, 6, '2026-12-01', '2027-03-31', 'Completato', '2026-12-05'),
    (7, 3, '2026-12-07', '2027-12-31', 'Assegnato',  NULL);
