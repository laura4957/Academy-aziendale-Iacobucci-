import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { chiamaApi } from '../../api.js';

export default function NuovaAssegnazione() {
  const navigate = useNavigate();
  const [dipendenti, setDipendenti] = useState([]);
  const [corsiAttivi, setCorsiAttivi] = useState([]);
  const [dipendente, setDipendente] = useState('');
  const [corso, setCorso] = useState('');
  const [dataScadenza, setDataScadenza] = useState('');
  const [errore, setErrore] = useState('');

  useEffect(function () {
    caricaElenchi();
  }, []);

  async function caricaElenchi() {
    try {
      const datiDipendenti = await chiamaApi('GET', '/utenti/dipendenti');
      const datiCorsi = await chiamaApi('GET', '/corsi?attivo=true');
      setDipendenti(datiDipendenti);
      setCorsiAttivi(datiCorsi);
    } catch (err) {
      setErrore(err.message);
    }
  }

  async function salva(evento) {
    evento.preventDefault();
    setErrore('');

    if (dipendente === '' || corso === '' || dataScadenza === '') {
      setErrore('Scegli dipendente, corso e data di scadenza');
      return;
    }

    try {
      await chiamaApi('POST', '/assegnazioni-corsi', {
        dipendente_id: Number(dipendente),
        corso_id: Number(corso),
        data_scadenza: dataScadenza,
      });
      navigate('/referente/assegnazioni', { state: { conferma: 'Corso assegnato' } });
    } catch (err) {
      setErrore(err.message);
    }
  }

  return (
    <div>
      <Link to="/referente/assegnazioni">← Torna alle assegnazioni</Link>
      <h1>Nuova assegnazione</h1>

      <form className="modulo" onSubmit={salva}>
        <label>
          Dipendente
          <select value={dipendente} onChange={function (evento) { setDipendente(evento.target.value); }}>
            <option value="">Scegli un dipendente</option>
            {dipendenti.map(function (d) {
              return <option key={d.utente_id} value={d.utente_id}>{d.cognome} {d.nome}</option>;
            })}
          </select>
        </label>

        <label>
          Corso (solo corsi attivi)
          <select value={corso} onChange={function (evento) { setCorso(evento.target.value); }}>
            <option value="">Scegli un corso</option>
            {corsiAttivi.map(function (c) {
              return <option key={c.corso_id} value={c.corso_id}>{c.titolo}</option>;
            })}
          </select>
        </label>

        <label>
          Data di scadenza
          <input type="date" value={dataScadenza} onChange={function (evento) { setDataScadenza(evento.target.value); }} />
        </label>

        {errore !== '' && <p className="messaggio errore">{errore}</p>}

        <button className="bottone" type="submit">Assegna corso</button>
      </form>
    </div>
  );
}
