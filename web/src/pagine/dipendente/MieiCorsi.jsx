import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { chiamaApi } from '../../api.js';
import { formattaData } from '../../formato.js';

export default function MieiCorsi() {
  const [assegnazioni, setAssegnazioni] = useState(null);
  const [categorie, setCategorie] = useState([]);
  const [stato, setStato] = useState('');
  const [categoria, setCategoria] = useState('');
  const [scadenzaEntro, setScadenzaEntro] = useState('');
  const [errore, setErrore] = useState('');

  useEffect(function () {
    caricaCategorie();
  }, []);

  useEffect(function () {
    caricaAssegnazioni();
  }, [stato, categoria, scadenzaEntro]);

  async function caricaCategorie() {
    try {
      const dati = await chiamaApi('GET', '/categorie');
      setCategorie(dati);
    } catch (err) {
      setErrore(err.message);
    }
  }

  async function caricaAssegnazioni() {
    setErrore('');
    try {
      const percorso = '/assegnazioni-corsi?stato=' + stato + '&categoria=' + categoria + '&scadenza_entro=' + scadenzaEntro;
      const dati = await chiamaApi('GET', percorso);
      setAssegnazioni(dati);
    } catch (err) {
      setErrore(err.message);
    }
  }

  return (
    <div>
      <h1>I miei corsi</h1>

      <div className="filtri">
        <label>
          Stato
          <select value={stato} onChange={function (evento) { setStato(evento.target.value); }}>
            <option value="">Tutti</option>
            <option value="Assegnato">Assegnato</option>
            <option value="Scaduto">Scaduto</option>
            <option value="Completato">Completato</option>
            <option value="Annullato">Annullato</option>
          </select>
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
          Scadenza entro il
          <input type="date" value={scadenzaEntro} onChange={function (evento) { setScadenzaEntro(evento.target.value); }} />
        </label>
      </div>

      {errore !== '' && <p className="messaggio errore">{errore}</p>}

      {assegnazioni === null && <p>Caricamento...</p>}

      {assegnazioni !== null && assegnazioni.length === 0 && <p>Nessun corso trovato.</p>}

      {assegnazioni !== null && assegnazioni.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Corso</th>
              <th>Categoria</th>
              <th>Durata</th>
              <th>Assegnato il</th>
              <th>Scadenza</th>
              <th>Stato</th>
              <th>Completato il</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {assegnazioni.map(function (assegnazione) {
              return (
                <tr key={assegnazione.assegnazione_id}>
                  <td>{assegnazione.titolo}</td>
                  <td>{assegnazione.categoria}</td>
                  <td>{assegnazione.durata_ore} ore</td>
                  <td>{formattaData(assegnazione.data_assegnazione)}</td>
                  <td>{formattaData(assegnazione.data_scadenza)}</td>
                  <td><span className={'stato stato-' + assegnazione.stato}>{assegnazione.stato}</span></td>
                  <td>{formattaData(assegnazione.data_completamento)}</td>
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
