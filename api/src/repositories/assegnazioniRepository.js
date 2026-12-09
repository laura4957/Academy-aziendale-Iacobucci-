import { pool } from '../db.js';

const STATO_CALCOLATO = `
  CASE
    WHEN a.stato = 'Assegnato' AND a.data_scadenza < CURRENT_DATE THEN 'Scaduto'
    ELSE a.stato
  END`;

const SELECT_ASSEGNAZIONI = `
  SELECT a.assegnazione_id,
         a.corso_id, c.titolo, c.descrizione, c.durata_ore, c.obbligatorio,
         c.categoria_id, cat.nome AS categoria,
         a.dipendente_id, u.nome, u.cognome,
         to_char(a.data_assegnazione, 'YYYY-MM-DD') AS data_assegnazione,
         to_char(a.data_scadenza, 'YYYY-MM-DD') AS data_scadenza,
         to_char(a.data_completamento, 'YYYY-MM-DD') AS data_completamento,
         ${STATO_CALCOLATO} AS stato
  FROM assegnazioni a
  JOIN corsi c ON c.corso_id = a.corso_id
  JOIN categorie cat ON cat.categoria_id = c.categoria_id
  JOIN utenti u ON u.utente_id = a.dipendente_id`;

export async function trovaTutte(filtri) {
  const risultato = await pool.query(
    SELECT_ASSEGNAZIONI + `
     WHERE ($1::integer IS NULL OR a.dipendente_id = $1)
       AND ($2::integer IS NULL OR a.corso_id = $2)
       AND ($3::integer IS NULL OR c.categoria_id = $3)
       AND ($4::text IS NULL OR ${STATO_CALCOLATO} = $4)
       AND ($5::date IS NULL OR a.data_scadenza <= $5)
     ORDER BY a.data_scadenza, a.assegnazione_id`,
    [filtri.dipendenteId, filtri.corsoId, filtri.categoriaId, filtri.stato, filtri.scadenzaEntro]
  );
  return risultato.rows;
}

export async function trovaPerId(assegnazioneId) {
  const risultato = await pool.query(
    SELECT_ASSEGNAZIONI + ' WHERE a.assegnazione_id = $1',
    [assegnazioneId]
  );
  return risultato.rows[0];
}

export async function inserisci(corsoId, dipendenteId, dataAssegnazione, dataScadenza) {
  const risultato = await pool.query(
    `INSERT INTO assegnazioni (corso_id, dipendente_id, data_assegnazione, data_scadenza)
     VALUES ($1, $2, $3, $4)
     RETURNING assegnazione_id`,
    [corsoId, dipendenteId, dataAssegnazione, dataScadenza]
  );
  return risultato.rows[0].assegnazione_id;
}

export async function aggiornaScadenzaSeAssegnata(assegnazioneId, dataScadenza) {
  const risultato = await pool.query(
    `UPDATE assegnazioni
     SET data_scadenza = $2
     WHERE assegnazione_id = $1 AND stato = 'Assegnato'`,
    [assegnazioneId, dataScadenza]
  );
  return risultato.rowCount > 0;
}

export async function completaSeAssegnata(assegnazioneId, dipendenteId, dataCompletamento) {
  const risultato = await pool.query(
    `UPDATE assegnazioni
     SET stato = 'Completato', data_completamento = $3
     WHERE assegnazione_id = $1 AND dipendente_id = $2 AND stato = 'Assegnato'`,
    [assegnazioneId, dipendenteId, dataCompletamento]
  );
  return risultato.rowCount > 0;
}

export async function annullaSeAssegnata(assegnazioneId) {
  const risultato = await pool.query(
    `UPDATE assegnazioni
     SET stato = 'Annullato'
     WHERE assegnazione_id = $1 AND stato = 'Assegnato'`,
    [assegnazioneId]
  );
  return risultato.rowCount > 0;
}

export async function elimina(assegnazioneId) {
  await pool.query('DELETE FROM assegnazioni WHERE assegnazione_id = $1', [assegnazioneId]);
}
