import * as utentiService from '../services/utentiService.js';

export async function registra(req, res) {
  const utente = await utentiService.registra(req.body);
  res.status(201).json(utente);
}

export async function login(req, res) {
  const risultato = await utentiService.login(req.body);
  res.json(risultato);
}

export async function elencoDipendenti(req, res) {
  const dipendenti = await utentiService.elencoDipendenti();
  res.json(dipendenti);
}
