import { pool } from '../db.js';

export async function trovaPerEmail(email) {
  const risultato = await pool.query(
    'SELECT utente_id, nome, cognome, email, ruolo, password_hash FROM utenti WHERE email = $1',
    [email]
  );
  return risultato.rows[0];
}

export async function inserisci(nome, cognome, email, passwordHash) {
  const risultato = await pool.query(
    `INSERT INTO utenti (nome, cognome, email, password_hash)
     VALUES ($1, $2, $3, $4)
     RETURNING utente_id, nome, cognome, email, ruolo`,
    [nome, cognome, email, passwordHash]
  );
  return risultato.rows[0];
}

export async function trovaDipendentePerId(utenteId) {
  const risultato = await pool.query(
    `SELECT utente_id, nome, cognome, email
     FROM utenti
     WHERE utente_id = $1 AND ruolo = 'Dipendente'`,
    [utenteId]
  );
  return risultato.rows[0];
}

export async function trovaDipendenti() {
  const risultato = await pool.query(
    `SELECT utente_id, nome, cognome, email
     FROM utenti
     WHERE ruolo = 'Dipendente'
     ORDER BY cognome, nome`
  );
  return risultato.rows;
}
