import * as corsiRepository from '../repositories/corsiRepository.js';
import * as categorieRepository from '../repositories/categorieRepository.js';
import { ErroreHttp } from '../utils/ErroreHttp.js';
import { isTestoPieno, isIdValido, leggiId } from '../utils/validazione.js';

const DURATA_MASSIMA = 1000;

async function trovaCorso(corsoId) {
  const corso = await corsiRepository.trovaPerId(corsoId);
  if (!corso) {
    throw new ErroreHttp(404, 'Corso non trovato');
  }
  return corso;
}

async function validaCorso(dati) {
  if (!dati) {
    throw new ErroreHttp(400, 'Dati mancanti');
  }

  if (!isTestoPieno(dati.titolo)) {
    throw new ErroreHttp(400, 'Il titolo è obbligatorio');
  }
  const titolo = dati.titolo.trim();
  if (titolo.length > 100) {
    throw new ErroreHttp(400, 'Il titolo può avere al massimo 100 caratteri');
  }

  let descrizione = null;
  if (dati.descrizione !== undefined && dati.descrizione !== null) {
    if (typeof dati.descrizione !== 'string') {
      throw new ErroreHttp(400, 'La descrizione deve essere un testo');
    }
    descrizione = dati.descrizione.trim();
  }

  if (!isIdValido(dati.categoria_id)) {
    throw new ErroreHttp(400, 'La categoria è obbligatoria');
  }
  const categoriaEsiste = await categorieRepository.esiste(dati.categoria_id);
  if (!categoriaEsiste) {
    throw new ErroreHttp(400, 'Categoria non esistente');
  }

  if (!Number.isInteger(dati.durata_ore) || dati.durata_ore <= 0 || dati.durata_ore > DURATA_MASSIMA) {
    throw new ErroreHttp(400, 'La durata deve essere un numero intero di ore tra 1 e ' + DURATA_MASSIMA);
  }

  let obbligatorio = false;
  if (dati.obbligatorio !== undefined) {
    if (typeof dati.obbligatorio !== 'boolean') {
      throw new ErroreHttp(400, 'Il campo obbligatorio deve essere true o false');
    }
    obbligatorio = dati.obbligatorio;
  }

  return {
    titolo: titolo,
    descrizione: descrizione,
    categoria_id: dati.categoria_id,
    durata_ore: dati.durata_ore,
    obbligatorio: obbligatorio,
  };
}

export async function elenco(filtri) {
  let categoriaId = null;
  if (filtri.categoria !== undefined && filtri.categoria !== '') {
    categoriaId = leggiId(filtri.categoria);
  }

  let attivo = null;
  if (filtri.attivo === 'true') {
    attivo = true;
  } else if (filtri.attivo === 'false') {
    attivo = false;
  } else if (filtri.attivo !== undefined && filtri.attivo !== '') {
    throw new ErroreHttp(400, 'Il filtro attivo deve essere true o false');
  }

  const corsi = await corsiRepository.trovaTutti(categoriaId, attivo);
  return corsi;
}

export async function dettaglio(corsoId) {
  const corso = await trovaCorso(corsoId);
  return corso;
}

export async function crea(dati) {
  const corso = await validaCorso(dati);
  const nuovoId = await corsiRepository.inserisci(corso);
  const corsoCreato = await corsiRepository.trovaPerId(nuovoId);
  return corsoCreato;
}

export async function modifica(corsoId, dati) {
  await trovaCorso(corsoId);
  const corso = await validaCorso(dati);
  await corsiRepository.aggiorna(corsoId, corso);
  const corsoModificato = await corsiRepository.trovaPerId(corsoId);
  return corsoModificato;
}

export async function disattiva(corsoId) {
  await trovaCorso(corsoId);
  await corsiRepository.disattiva(corsoId);
  const corsoDisattivato = await corsiRepository.trovaPerId(corsoId);
  return corsoDisattivato;
}

export async function elimina(corsoId) {
  await trovaCorso(corsoId);

  const numeroAssegnazioni = await corsiRepository.contaAssegnazioni(corsoId);
  if (numeroAssegnazioni > 0) {
    throw new ErroreHttp(409, 'Il corso ha assegnazioni collegate: non si può eliminare, si può solo disattivare');
  }

  await corsiRepository.elimina(corsoId);
}
