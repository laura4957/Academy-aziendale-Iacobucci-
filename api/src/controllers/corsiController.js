import * as corsiService from '../services/corsiService.js';
import { leggiId } from '../utils/validazione.js';

export async function elenco(req, res) {
  const corsi = await corsiService.elenco(req.query);
  res.json(corsi);
}

export async function dettaglio(req, res) {
  const corsoId = leggiId(req.params.id);
  const corso = await corsiService.dettaglio(corsoId);
  res.json(corso);
}

export async function crea(req, res) {
  const corso = await corsiService.crea(req.body);
  res.status(201).json(corso);
}

export async function modifica(req, res) {
  const corsoId = leggiId(req.params.id);
  const corso = await corsiService.modifica(corsoId, req.body);
  res.json(corso);
}

export async function disattiva(req, res) {
  const corsoId = leggiId(req.params.id);
  const corso = await corsiService.disattiva(corsoId);
  res.json(corso);
}

export async function elimina(req, res) {
  const corsoId = leggiId(req.params.id);
  await corsiService.elimina(corsoId);
  res.status(204).end();
}
