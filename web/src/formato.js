export function formattaData(testo) {
  if (testo === null || testo === '') {
    return '-';
  }
  const parti = testo.split('-');
  return parti[2] + '/' + parti[1] + '/' + parti[0];
}

export function formattaMese(testo) {
  const parti = testo.split('-');
  return parti[1] + '/' + parti[0];
}

export function isAperta(assegnazione) {
  return assegnazione.stato === 'Assegnato' || assegnazione.stato === 'Scaduto';
}

export function leggiConferma(posizione) {
  if (posizione.state && posizione.state.conferma) {
    return posizione.state.conferma;
  }
  return '';
}
