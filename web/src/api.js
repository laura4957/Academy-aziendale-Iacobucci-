import { cancellaSessione } from './sessione.js';

const INDIRIZZO_API = 'http://localhost:3000/api';

export async function chiamaApi(metodo, percorso, corpo) {
  const opzioni = {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + localStorage.getItem('token'),
    },
  };

  if (corpo !== undefined) {
    opzioni.body = JSON.stringify(corpo);
  }

  let risposta;
  try {
    risposta = await fetch(INDIRIZZO_API + percorso, opzioni);
  } catch (err) {
    throw new Error('Server non raggiungibile: controlla che il backend sia acceso');
  }

  if (risposta.status === 401 && percorso !== '/utenti/login') {
    cancellaSessione();
    window.location.href = '/login';
  }

  if (risposta.status === 204) {
    return null;
  }

  const dati = await risposta.json();

  if (!risposta.ok) {
    throw new Error(dati.errore);
  }

  return dati;
}
