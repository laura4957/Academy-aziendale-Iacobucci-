import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as utentiRepository from '../repositories/utentiRepository.js';
import { ErroreHttp } from '../utils/ErroreHttp.js';
import { isTestoPieno } from '../utils/validazione.js';

export async function registra(dati) {
  if (!dati) {
    throw new ErroreHttp(400, 'Dati mancanti');
  }

  if (!isTestoPieno(dati.nome) || !isTestoPieno(dati.cognome) || !isTestoPieno(dati.email) || !isTestoPieno(dati.password)) {
    throw new ErroreHttp(400, 'Nome, cognome, email e password sono obbligatori');
  }

  const nome = dati.nome.trim();
  const cognome = dati.cognome.trim();
  const email = dati.email.trim().toLowerCase();

  if (!email.includes('@')) {
    throw new ErroreHttp(400, 'Email non valida');
  }

  if (nome.length > 50 || cognome.length > 50 || email.length > 100) {
    throw new ErroreHttp(400, 'Nome e cognome al massimo 50 caratteri, email al massimo 100');
  }

  const passwordHash = await bcrypt.hash(dati.password, 10);

  try {
    const utente = await utentiRepository.inserisci(nome, cognome, email, passwordHash);
    return utente;
  } catch (err) {
    if (err.code === '23505') {
      throw new ErroreHttp(409, 'Email già registrata');
    }
    throw err;
  }
}

export async function login(dati) {
  if (!dati || !isTestoPieno(dati.email) || !isTestoPieno(dati.password)) {
    throw new ErroreHttp(400, 'Email e password sono obbligatorie');
  }

  const email = dati.email.trim().toLowerCase();
  const utente = await utentiRepository.trovaPerEmail(email);

  if (!utente) {
    throw new ErroreHttp(401, 'Email o password errate');
  }

  const passwordGiusta = await bcrypt.compare(dati.password, utente.password_hash);

  if (!passwordGiusta) {
    throw new ErroreHttp(401, 'Email o password errate');
  }

  const token = jwt.sign(
    { id: utente.utente_id, ruolo: utente.ruolo },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  return {
    token: token,
    utente: {
      utente_id: utente.utente_id,
      nome: utente.nome,
      cognome: utente.cognome,
      email: utente.email,
      ruolo: utente.ruolo,
    },
  };
}

export async function elencoDipendenti() {
  const dipendenti = await utentiRepository.trovaDipendenti();
  return dipendenti;
}
