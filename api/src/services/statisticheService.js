import * as statisticheRepository from '../repositories/statisticheRepository.js';
import { ErroreHttp } from '../utils/ErroreHttp.js';
import { leggiId } from '../utils/validazione.js';

export async function riepilogoAcademy(filtri) {
  let mese = null;
  if (filtri.mese !== undefined && filtri.mese !== '') {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(filtri.mese)) {
      throw new ErroreHttp(400, 'Il mese deve essere nel formato AAAA-MM');
    }
    mese = filtri.mese;
  }

  let categoriaId = null;
  if (filtri.categoria !== undefined && filtri.categoria !== '') {
    categoriaId = leggiId(filtri.categoria);
  }

  let dipendenteId = null;
  if (filtri.dipendente !== undefined && filtri.dipendente !== '') {
    dipendenteId = leggiId(filtri.dipendente);
  }

  const righe = await statisticheRepository.riepilogoAcademy(mese, categoriaId, dipendenteId);

  const riepilogo = [];
  for (const riga of righe) {
    const assegnazioni = Number(riga.numero_assegnazioni);
    const completamenti = Number(riga.numero_completamenti);
    const percentuale = Math.round((completamenti / assegnazioni) * 10000) / 100;

    riepilogo.push({
      mese: riga.mese,
      categoria: riga.categoria,
      numero_assegnazioni: assegnazioni,
      numero_completamenti: completamenti,
      percentuale_completamento: percentuale,
    });
  }
  return riepilogo;
}
