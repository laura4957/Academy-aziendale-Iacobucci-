export function salvaSessione(token, utente) {
  localStorage.setItem('token', token);
  localStorage.setItem('utente', JSON.stringify(utente));
}

export function leggiUtente() {
  const testo = localStorage.getItem('utente');
  if (testo === null) {
    return null;
  }
  return JSON.parse(testo);
}

export function cancellaSessione() {
  localStorage.removeItem('token');
  localStorage.removeItem('utente');
}
