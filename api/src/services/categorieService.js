import * as categorieRepository from '../repositories/categorieRepository.js';

export async function elenco() {
  const categorie = await categorieRepository.trovaTutte();
  return categorie;
}
