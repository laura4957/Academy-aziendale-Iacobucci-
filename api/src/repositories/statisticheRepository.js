import { pool } from '../db.js';

export async function riepilogoAcademy(mese, categoriaId, dipendenteId) {
  const risultato = await pool.query(
    `SELECT to_char(a.data_assegnazione, 'YYYY-MM') AS mese,
            cat.nome AS categoria,
            COUNT(*) AS numero_assegnazioni,
            COUNT(*) FILTER (WHERE a.stato = 'Completato') AS numero_completamenti
     FROM assegnazioni a
     JOIN corsi c ON c.corso_id = a.corso_id
     JOIN categorie cat ON cat.categoria_id = c.categoria_id
     WHERE a.stato <> 'Annullato'
       AND ($1::text IS NULL OR to_char(a.data_assegnazione, 'YYYY-MM') = $1)
       AND ($2::integer IS NULL OR c.categoria_id = $2)
       AND ($3::integer IS NULL OR a.dipendente_id = $3)
     GROUP BY mese, cat.nome
     ORDER BY mese, cat.nome`,
    [mese, categoriaId, dipendenteId]
  );
  return risultato.rows;
}
