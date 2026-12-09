import { useState, useEffect } from 'react';
import { chiamaApi } from '../../api.js';

export default function Dipendenti() {
  const [dipendenti, setDipendenti] = useState(null);
  const [errore, setErrore] = useState('');

  useEffect(function () {
    carica();
  }, []);

  async function carica() {
    try {
      const dati = await chiamaApi('GET', '/utenti/dipendenti');
      setDipendenti(dati);
    } catch (err) {
      setErrore(err.message);
    }
  }

  return (
    <div>
      <h1>Dipendenti</h1>

      {errore !== '' && <p className="messaggio errore">{errore}</p>}

      {dipendenti === null && errore === '' && <p>Caricamento...</p>}

      {dipendenti !== null && (
        <table>
          <thead>
            <tr>
              <th>Cognome</th>
              <th>Nome</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {dipendenti.map(function (d) {
              return (
                <tr key={d.utente_id}>
                  <td>{d.cognome}</td>
                  <td>{d.nome}</td>
                  <td>{d.email}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
