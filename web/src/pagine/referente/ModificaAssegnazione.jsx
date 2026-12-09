import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { chiamaApi } from '../../api.js';
import { formattaData, isAperta } from '../../formato.js';

export default function ModificaAssegnazione() {
  const parametri = useParams();
  const id = parametri.id;
  const navigate = useNavigate();
  const [assegnazione, setAssegnazione] = useState(null);
  const [dataScadenza, setDataScadenza] = useState('');
  const [errore, setErrore] = useState('');

  useEffect(function () {
    carica();
  }, []);

  async function carica() {
    try {
      const dati = await chiamaApi('GET', '/assegnazioni-corsi/' + id);
      setAssegnazione(dati);
      setDataScadenza(dati.data_scadenza);
    } catch (err) {
      setErrore(err.message);
    }
  }

  async function salva(evento) {
    evento.preventDefault();
    setErrore('');

    if (dataScadenza === '') {
      setErrore('Inserisci la data di scadenza');
      return;
    }
    if (dataScadenza < assegnazione.data_assegnazione) {
      setErrore('La scadenza non può essere precedente alla data di assegnazione');
      return;
    }

    try {
      await chiamaApi('PUT', '/assegnazioni-corsi/' + id, { data_scadenza: dataScadenza });
      navigate('/referente/assegnazioni', { state: { conferma: 'Scadenza modificata' } });
    } catch (err) {
      setErrore(err.message);
    }
  }

  return (
    <div>
      <Link to="/referente/assegnazioni">← Torna alle assegnazioni</Link>
      <h1>Modifica assegnazione</h1>

      {errore !== '' && <p className="messaggio errore">{errore}</p>}

      {assegnazione === null && errore === '' && <p>Caricamento...</p>}

      {assegnazione !== null && !isAperta(assegnazione) && (
        <p className="messaggio errore">Questa assegnazione è {assegnazione.stato.toLowerCase()}: non si può più modificare.</p>
      )}

      {assegnazione !== null && isAperta(assegnazione) && (
        <form className="modulo" onSubmit={salva}>
          <p>
            <strong>{assegnazione.titolo}</strong> assegnato a {assegnazione.nome} {assegnazione.cognome} il {formattaData(assegnazione.data_assegnazione)}
          </p>

          <label>
            Nuova data di scadenza
            <input type="date" value={dataScadenza} onChange={function (evento) { setDataScadenza(evento.target.value); }} />
          </label>

          <button className="bottone" type="submit">Salva</button>
        </form>
      )}
    </div>
  );
}
