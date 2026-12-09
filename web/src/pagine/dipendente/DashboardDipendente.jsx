import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { chiamaApi } from '../../api.js';
import { leggiUtente } from '../../sessione.js';
import { formattaData, isAperta } from '../../formato.js';

export default function DashboardDipendente() {
  const utente = leggiUtente();
  const [assegnazioni, setAssegnazioni] = useState(null);
  const [errore, setErrore] = useState('');

  useEffect(function () {
    carica();
  }, []);

  async function carica() {
    try {
      const dati = await chiamaApi('GET', '/assegnazioni-corsi');
      setAssegnazioni(dati);
    } catch (err) {
      setErrore(err.message);
    }
  }

  if (errore !== '') {
    return <p className="messaggio errore">{errore}</p>;
  }

  if (assegnazioni === null) {
    return <p>Caricamento...</p>;
  }

  let daCompletare = 0;
  let scaduti = 0;
  let completati = 0;
  const scadenze = [];

  for (const assegnazione of assegnazioni) {
    if (assegnazione.stato === 'Assegnato') {
      daCompletare = daCompletare + 1;
    }
    if (assegnazione.stato === 'Scaduto') {
      scaduti = scaduti + 1;
    }
    if (assegnazione.stato === 'Completato') {
      completati = completati + 1;
    }
    if (isAperta(assegnazione)) {
      scadenze.push(assegnazione);
    }
  }

  return (
    <div>
      <h1>Ciao {utente.nome}</h1>

      <div className="riepilogo">
        <div className="casella">
          <span className="numero">{daCompletare}</span>
          <span>da completare</span>
        </div>
        <div className="casella">
          <span className="numero">{scaduti}</span>
          <span>scaduti</span>
        </div>
        <div className="casella">
          <span className="numero">{completati}</span>
          <span>completati</span>
        </div>
      </div>

      <h2>Le mie scadenze formative</h2>

      {scadenze.length === 0 && <p>Non hai corsi da completare.</p>}

      {scadenze.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Corso</th>
              <th>Categoria</th>
              <th>Scadenza</th>
              <th>Stato</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {scadenze.map(function (assegnazione) {
              return (
                <tr key={assegnazione.assegnazione_id}>
                  <td>{assegnazione.titolo}</td>
                  <td>{assegnazione.categoria}</td>
                  <td>{formattaData(assegnazione.data_scadenza)}</td>
                  <td><span className={'stato stato-' + assegnazione.stato}>{assegnazione.stato}</span></td>
                  <td><Link to={'/dipendente/corsi/' + assegnazione.assegnazione_id}>Dettaglio</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
