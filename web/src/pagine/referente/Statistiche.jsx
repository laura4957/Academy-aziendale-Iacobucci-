import { useState, useEffect } from 'react';
import { chiamaApi } from '../../api.js';
import { formattaMese } from '../../formato.js';

export default function Statistiche() {
  const [righe, setRighe] = useState(null);
  const [categorie, setCategorie] = useState([]);
  const [dipendenti, setDipendenti] = useState([]);
  const [mese, setMese] = useState('');
  const [categoria, setCategoria] = useState('');
  const [dipendente, setDipendente] = useState('');
  const [errore, setErrore] = useState('');

  useEffect(function () {
    caricaElenchiFiltri();
  }, []);

  useEffect(function () {
    caricaStatistiche();
  }, [mese, categoria, dipendente]);

  async function caricaElenchiFiltri() {
    try {
      const datiCategorie = await chiamaApi('GET', '/categorie');
      const datiDipendenti = await chiamaApi('GET', '/utenti/dipendenti');
      setCategorie(datiCategorie);
      setDipendenti(datiDipendenti);
    } catch (err) {
      setErrore(err.message);
    }
  }

  async function caricaStatistiche() {
    try {
      const percorso = '/statistiche/academy?mese=' + mese + '&categoria=' + categoria + '&dipendente=' + dipendente;
      const dati = await chiamaApi('GET', percorso);
      setRighe(dati);
    } catch (err) {
      setErrore(err.message);
    }
  }

  return (
    <div>
      <h1>Statistiche</h1>
      <p>Corsi assegnati e completati per mese di assegnazione e categoria. Le assegnazioni annullate non sono contate.</p>

      <div className="filtri">
        <label>
          Mese
          <input type="month" value={mese} onChange={function (evento) { setMese(evento.target.value); }} />
        </label>

        <label>
          Categoria
          <select value={categoria} onChange={function (evento) { setCategoria(evento.target.value); }}>
            <option value="">Tutte</option>
            {categorie.map(function (c) {
              return <option key={c.categoria_id} value={c.categoria_id}>{c.nome}</option>;
            })}
          </select>
        </label>

        <label>
          Dipendente
          <select value={dipendente} onChange={function (evento) { setDipendente(evento.target.value); }}>
            <option value="">Tutti</option>
            {dipendenti.map(function (d) {
              return <option key={d.utente_id} value={d.utente_id}>{d.cognome} {d.nome}</option>;
            })}
          </select>
        </label>
      </div>

      {errore !== '' && <p className="messaggio errore">{errore}</p>}

      {righe === null && errore === '' && <p>Caricamento...</p>}

      {righe !== null && righe.length === 0 && <p>Nessun dato per i filtri scelti.</p>}

      {righe !== null && righe.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Mese</th>
              <th>Categoria</th>
              <th>Assegnati</th>
              <th>Completati</th>
              <th>Completamento</th>
            </tr>
          </thead>
          <tbody>
            {righe.map(function (riga) {
              return (
                <tr key={riga.mese + riga.categoria}>
                  <td>{formattaMese(riga.mese)}</td>
                  <td>{riga.categoria}</td>
                  <td>{riga.numero_assegnazioni}</td>
                  <td>{riga.numero_completamenti}</td>
                  <td>{riga.percentuale_completamento} %</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
