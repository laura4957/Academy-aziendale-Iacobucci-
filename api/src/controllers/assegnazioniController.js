import * as assegnazioniService from '../services/assegnazioniService.js';
import { leggiId } from '../utils/validazione.js';

export async function elenco(req, res) {
  const assegnazioni = await assegnazioniService.elenco(req.utente, req.query);
  res.json(assegnazioni);
}

export async function dettaglio(req, res) {
  const assegnazioneId = leggiId(req.params.id);
  const assegnazione = await assegnazioniService.dettaglio(assegnazioneId, req.utente);
  res.json(assegnazione);
}

export async function crea(req, res) {
  const assegnazione = await assegnazioniService.crea(req.body);
  res.status(201).json(assegnazione);
}

export async function modifica(req, res) {
  const assegnazioneId = leggiId(req.params.id);
  const assegnazione = await assegnazioniService.modifica(assegnazioneId, req.body, req.utente);
  res.json(assegnazione);
}

export async function completa(req, res) {
  const assegnazioneId = leggiId(req.params.id);
  const assegnazione = await assegnazioniService.completa(assegnazioneId, req.utente);
  res.json(assegnazione);
}

export async function annulla(req, res) {
  const assegnazioneId = leggiId(req.params.id);
  const assegnazione = await assegnazioniService.annulla(assegnazioneId, req.utente);
  res.json(assegnazione);
}

export async function elimina(req, res) {
  const assegnazioneId = leggiId(req.params.id);
  await assegnazioniService.elimina(assegnazioneId, req.utente);
  res.status(204).end();
}
