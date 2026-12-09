import * as assegnazioniRepository from '../repositories/assegnazioniRepository.js';
import * as corsiRepository from '../repositories/corsiRepository.js';
import * as utentiRepository from '../repositories/utentiRepository.js';
import { ErroreHttp } from '../utils/ErroreHttp.js';
import { isIdValido, isDataValida, leggiId, oggi } from '../utils/validazione.js';

const STATI = ['Assegnato', 'Completato', 'Scaduto', 'Annullato'];

function isReferente(utente) {
  return utente.ruolo === 'Referente';
}

function isAncoraAperta(assegnazione) {
  return assegnazione.stato === 'Assegnato' || assegnazione.stato === 'Scaduto';
}

async function trovaSeProprietarioOReferente(assegnazioneId, utente) {
  const assegnazione = await assegnazioniRepository.trovaPerId(assegnazioneId);

  if (!assegnazione) {
    throw new ErroreHttp(404, 'Assegnazione non trovata');
  }

  if (!isReferente(utente) && assegnazione.dipendente_id !== utente.id) {
    throw new ErroreHttp(404, 'Assegnazione non trovata');
  }

  return assegnazione;
}

function leggiDataScadenza(dati) {
  if (!dati || !isDataValida(dati.data_scadenza)) {
    throw new ErroreHttp(400, 'La data di scadenza è obbligatoria nel formato AAAA-MM-GG');
  }
  return dati.data_scadenza;
}

export async function elenco(utente, filtri) {
  let dipendenteId = null;
  if (isReferente(utente)) {
    if (filtri.dipendente !== undefined && filtri.dipendente !== '') {
      dipendenteId = leggiId(filtri.dipendente);
    }
  } else {
    dipendenteId = utente.id;
  }

  let corsoId = null;
  if (filtri.corso !== undefined && filtri.corso !== '') {
    corsoId = leggiId(filtri.corso);
  }

  let categoriaId = null;
  if (filtri.categoria !== undefined && filtri.categoria !== '') {
    categoriaId = leggiId(filtri.categoria);
  }

  let stato = null;
  if (filtri.stato !== undefined && filtri.stato !== '') {
    if (!STATI.includes(filtri.stato)) {
      throw new ErroreHttp(400, 'Stato non valido: usa Assegnato, Completato, Scaduto o Annullato');
    }
    stato = filtri.stato;
  }

  let scadenzaEntro = null;
  if (filtri.scadenza_entro !== undefined && filtri.scadenza_entro !== '') {
    if (!isDataValida(filtri.scadenza_entro)) {
      throw new ErroreHttp(400, 'Il filtro scadenza_entro deve essere una data AAAA-MM-GG');
    }
    scadenzaEntro = filtri.scadenza_entro;
  }

  const assegnazioni = await assegnazioniRepository.trovaTutte({
    dipendenteId: dipendenteId,
    corsoId: corsoId,
    categoriaId: categoriaId,
    stato: stato,
    scadenzaEntro: scadenzaEntro,
  });
  return assegnazioni;
}

export async function dettaglio(assegnazioneId, utente) {
  const assegnazione = await trovaSeProprietarioOReferente(assegnazioneId, utente);
  return assegnazione;
}

export async function crea(dati) {
  if (!dati) {
    throw new ErroreHttp(400, 'Dati mancanti');
  }
  if (!isIdValido(dati.corso_id)) {
    throw new ErroreHttp(400, 'Il corso è obbligatorio');
  }
  if (!isIdValido(dati.dipendente_id)) {
    throw new ErroreHttp(400, 'Il dipendente è obbligatorio');
  }
  const dataScadenza = leggiDataScadenza(dati);
  const dataAssegnazione = oggi();

  if (dataScadenza < dataAssegnazione) {
    throw new ErroreHttp(400, 'La data di scadenza non può essere precedente alla data di assegnazione');
  }

  const corso = await corsiRepository.trovaPerId(dati.corso_id);
  if (!corso) {
    throw new ErroreHttp(400, 'Corso non esistente');
  }
  if (!corso.attivo) {
    throw new ErroreHttp(409, 'Il corso non è attivo: non può essere assegnato');
  }

  const dipendente = await utentiRepository.trovaDipendentePerId(dati.dipendente_id);
  if (!dipendente) {
    throw new ErroreHttp(400, 'Dipendente non esistente');
  }

  const nuovoId = await assegnazioniRepository.inserisci(dati.corso_id, dati.dipendente_id, dataAssegnazione, dataScadenza);
  const assegnazione = await assegnazioniRepository.trovaPerId(nuovoId);
  return assegnazione;
}

export async function modifica(assegnazioneId, dati, utente) {
  const dataScadenza = leggiDataScadenza(dati);
  const assegnazione = await trovaSeProprietarioOReferente(assegnazioneId, utente);

  if (!isAncoraAperta(assegnazione)) {
    throw new ErroreHttp(409, 'Si possono modificare solo le assegnazioni non ancora completate o annullate');
  }
  if (dataScadenza < assegnazione.data_assegnazione) {
    throw new ErroreHttp(400, 'La data di scadenza non può essere precedente alla data di assegnazione');
  }

  const aggiornata = await assegnazioniRepository.aggiornaScadenzaSeAssegnata(assegnazioneId, dataScadenza);
  if (!aggiornata) {
    throw new ErroreHttp(409, 'Si possono modificare solo le assegnazioni non ancora completate o annullate');
  }

  const assegnazioneModificata = await assegnazioniRepository.trovaPerId(assegnazioneId);
  return assegnazioneModificata;
}

export async function completa(assegnazioneId, utente) {
  const assegnazione = await trovaSeProprietarioOReferente(assegnazioneId, utente);

  if (!isAncoraAperta(assegnazione)) {
    throw new ErroreHttp(409, 'Il corso è già stato completato o l\'assegnazione è stata annullata');
  }

  const completata = await assegnazioniRepository.completaSeAssegnata(assegnazioneId, utente.id, oggi());
  if (!completata) {
    throw new ErroreHttp(409, 'Il corso è già stato completato o l\'assegnazione è stata annullata');
  }

  const assegnazioneCompletata = await assegnazioniRepository.trovaPerId(assegnazioneId);
  return assegnazioneCompletata;
}

export async function annulla(assegnazioneId, utente) {
  const assegnazione = await trovaSeProprietarioOReferente(assegnazioneId, utente);

  if (!isAncoraAperta(assegnazione)) {
    throw new ErroreHttp(409, 'Si possono annullare solo le assegnazioni non ancora completate o annullate');
  }

  const annullata = await assegnazioniRepository.annullaSeAssegnata(assegnazioneId);
  if (!annullata) {
    throw new ErroreHttp(409, 'Si possono annullare solo le assegnazioni non ancora completate o annullate');
  }

  const assegnazioneAnnullata = await assegnazioniRepository.trovaPerId(assegnazioneId);
  return assegnazioneAnnullata;
}

export async function elimina(assegnazioneId, utente) {
  await trovaSeProprietarioOReferente(assegnazioneId, utente);
  await assegnazioniRepository.elimina(assegnazioneId);
}
