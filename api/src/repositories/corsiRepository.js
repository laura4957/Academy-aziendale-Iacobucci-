import { pool } from "../db.js";

const SELECT_CORSI = `
  SELECT c.corso_id, c.titolo, c.descrizione,
         c.categoria_id, cat.nome AS categoria,
         c.durata_ore, c.obbligatorio, c.attivo
  FROM corsi c
  JOIN categorie cat ON cat.categoria_id = c.categoria_id`;

export async function trovaTutti(categoriaId, attivo) {
  const risultato = await pool.query(
    SELECT_CORSI +
      `
     WHERE ($1::integer IS NULL OR c.categoria_id = $1)
       AND ($2::boolean IS NULL OR c.attivo = $2)
     ORDER BY c.titolo`,
    [categoriaId, attivo],
  );
  return risultato.rows;
}

export async function trovaPerId(corsoId) {
  const risultato = await pool.query(SELECT_CORSI + " WHERE c.corso_id = $1", [
    corsoId,
  ]);
  return risultato.rows[0];
}

export async function inserisci(corso) {
  const risultato = await pool.query(
    `INSERT INTO corsi (titolo, descrizione, categoria_id, durata_ore, obbligatorio)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING corso_id`,
    [
      corso.titolo,
      corso.descrizione,
      corso.categoria_id,
      corso.durata_ore,
      corso.obbligatorio,
    ],
  );
  return risultato.rows[0].corso_id;
}

export async function aggiorna(corsoId, corso) {
  await pool.query(
    `UPDATE corsi
     SET titolo = $2, descrizione = $3, categoria_id = $4, durata_ore = $5, obbligatorio = $6
     WHERE corso_id = $1`,
    [
      corsoId,
      corso.titolo,
      corso.descrizione,
      corso.categoria_id,
      corso.durata_ore,
      corso.obbligatorio,
    ],
  );
}

export async function disattiva(corsoId) {
  await pool.query("UPDATE corsi SET attivo = false WHERE corso_id = $1", [
    corsoId,
  ]);
}

export async function contaAssegnazioni(corsoId) {
  const risultato = await pool.query(
    "SELECT COUNT(*) AS totale FROM assegnazioni WHERE corso_id = $1",
    [corsoId],
  );
  return Number(risultato.rows[0].totale);
}

export async function elimina(corsoId) {
  await pool.query("DELETE FROM corsi WHERE corso_id = $1", [corsoId]);
}
