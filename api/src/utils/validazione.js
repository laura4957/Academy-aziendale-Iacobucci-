import { ErroreHttp } from './ErroreHttp.js';

const ID_MASSIMO = 2147483647;

export function isTestoPieno(valore) {
  return typeof valore === 'string' && valore.trim() !== '';
}

export function isIdValido(valore) {
  return Number.isInteger(valore) && valore > 0 && valore <= ID_MASSIMO;
}

export function leggiId(valore) {
  const id = Number(valore);
  if (!isIdValido(id)) {
    throw new ErroreHttp(400, 'Id non valido');
  }
  return id;
}

export function isDataValida(valore) {
  if (typeof valore !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valore)) {
    return false;
  }
  const data = new Date(valore);
  if (isNaN(data.getTime())) {
    return false;
  }
  return data.toISOString().substring(0, 10) === valore;
}

export function oggi() {
  const adesso = new Date();
  const anno = String(adesso.getFullYear());
  const mese = String(adesso.getMonth() + 1).padStart(2, '0');
  const giorno = String(adesso.getDate()).padStart(2, '0');
  return anno + '-' + mese + '-' + giorno;
}
