import { pool } from '../db.js';

export async function trovaTutte() {
  const risultato = await pool.query(
    'SELECT categoria_id, nome FROM categorie ORDER BY nome'
  );
  return risultato.rows;
}

export async function esiste(categoriaId) {
  const risultato = await pool.query(
    'SELECT categoria_id FROM categorie WHERE categoria_id = $1',
    [categoriaId]
  );
  return risultato.rows.length > 0;
}
