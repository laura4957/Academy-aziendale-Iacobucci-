import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { chiamaApi } from '../../api.js';
import { formattaData, isAperta } from '../../formato.js';

export default function DettaglioCorso() {
  const parametri = useParams();
  const id = parametri.id;
  const [assegnazione, setAssegnazione] = useState(null);
  const [errore, setErrore] = useState('');
  const [conferma, setConferma] = useState('');

  useEffect(function () {
    if (conferma === '') {
      return;
    }
    const timer = setTimeout(function () {
      setConferma('');
    }, 3000);
    return function () {
      clearTimeout(timer);
    };
  }, [conferma]);

  useEffect(function () {
    carica();
  }, []);

  async function carica() {
    try {
      const dati = await chiamaApi('GET', '/assegnazioni-corsi/' + id);
      setAssegnazione(dati);
    } catch (err) {
      setErrore(err.message);
    }
  }

  async function completa() {
    if (!window.confirm('Confermi di aver completato il corso "' + assegnazione.titolo + '"?')) {
      return;
    }
    setErrore('');
    try {
      const dati = await chiamaApi('PUT', '/assegnazioni-corsi/' + id + '/completa');
      setAssegnazione(dati);
      setConferma('Corso segnato come completato');
    } catch (err) {
      setErrore(err.message);
    }
  }

  return (
    <div>
      <Link to="/dipendente/corsi">← Torna ai miei corsi</Link>

      {errore !== '' && <p className="messaggio errore">{errore}</p>}
      {conferma !== '' && <p className="messaggio conferma">{conferma}</p>}

      {assegnazione === null && errore === '' && <p>Caricamento...</p>}

      {assegnazione !== null && (
        <div className="scheda">
          <h1>{assegnazione.titolo}</h1>
          <p>{assegnazione.descrizione}</p>

          <dl>
            <dt>Categoria</dt>
            <dd>{assegnazione.categoria}</dd>
            <dt>Durata prevista</dt>
            <dd>{assegnazione.durata_ore} ore</dd>
            <dt>Obbligatorio</dt>
            <dd>{assegnazione.obbligatorio ? 'Sì' : 'No'}</dd>
            <dt>Assegnato il</dt>
            <dd>{formattaData(assegnazione.data_assegnazione)}</dd>
            <dt>Scadenza</dt>
            <dd>{formattaData(assegnazione.data_scadenza)}</dd>
            <dt>Stato</dt>
            <dd><span className={'stato stato-' + assegnazione.stato}>{assegnazione.stato}</span></dd>
            <dt>Completato il</dt>
            <dd>{formattaData(assegnazione.data_completamento)}</dd>
          </dl>

          {isAperta(assegnazione) && (
            <button className="bottone" onClick={completa}>Segna come completato</button>
          )}
        </div>
      )}
    </div>
  );
}
