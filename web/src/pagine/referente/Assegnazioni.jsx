import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { chiamaApi } from '../../api.js';
import { formattaData, isAperta, leggiConferma } from '../../formato.js';

export default function Assegnazioni() {
  const posizione = useLocation();
  const navigate = useNavigate();
  const [assegnazioni, setAssegnazioni] = useState(null);
  const [dipendenti, setDipendenti] = useState([]);
  const [corsi, setCorsi] = useState([]);
  const [categorie, setCategorie] = useState([]);
  const [dipendente, setDipendente] = useState('');
  const [corso, setCorso] = useState('');
  const [categoria, setCategoria] = useState('');
  const [stato, setStato] = useState('');
  const [errore, setErrore] = useState('');
  const [conferma, setConferma] = useState(leggiConferma(posizione));

  useEffect(function () {
    if (conferma === '') {
      return;
    }
    const timer = setTimeout(function () {
      setConferma('');
      navigate(posizione.pathname, { replace: true });
    }, 3000);
    return function () {
      clearTimeout(timer);
    };
  }, [conferma]);

  useEffect(function () {
    caricaElenchiFiltri();
  }, []);

  useEffect(function () {
    caricaAssegnazioni();
  }, [dipendente, corso, categoria, stato]);

  async function caricaElenchiFiltri() {
    try {
      const datiDipendenti = await chiamaApi('GET', '/utenti/dipendenti');
      const datiCorsi = await chiamaApi('GET', '/corsi');
      const datiCategorie = await chiamaApi('GET', '/categorie');
      setDipendenti(datiDipendenti);
      setCorsi(datiCorsi);
      setCategorie(datiCategorie);
    } catch (err) {
      setErrore(err.message);
    }
  }

  async function caricaAssegnazioni() {
    try {
      const percorso = '/assegnazioni-corsi?dipendente=' + dipendente + '&corso=' + corso + '&categoria=' + categoria + '&stato=' + stato;
      const dati = await chiamaApi('GET', percorso);
      setAssegnazioni(dati);
    } catch (err) {
      setErrore(err.message);
    }
  }

  async function annulla(assegnazione) {
    if (!window.confirm('Annullare il corso "' + assegnazione.titolo + '" di ' + assegnazione.nome + ' ' + assegnazione.cognome + '?')) {
      return;
    }
    setErrore('');
    setConferma('');
    try {
      await chiamaApi('PUT', '/assegnazioni-corsi/' + assegnazione.assegnazione_id + '/annulla');
      setConferma('Assegnazione annullata');
      caricaAssegnazioni();
    } catch (err) {
      setErrore(err.message);
    }
    window.scrollTo(0, 0);
  }

  async function elimina(assegnazione) {
    if (!window.confirm('Eliminare definitivamente questa assegnazione?')) {
      return;
    }
    setErrore('');
    setConferma('');
    try {
      await chiamaApi('DELETE', '/assegnazioni-corsi/' + assegnazione.assegnazione_id);
      setConferma('Assegnazione eliminata');
      caricaAssegnazioni();
    } catch (err) {
      setErrore(err.message);
    }
    window.scrollTo(0, 0);
  }

  return (
    <div>
      <div className="titolo-pagina">
        <h1>Assegnazioni</h1>
        <Link className="bottone" to="/referente/assegnazioni/nuova">Nuova assegnazione</Link>
      </div>

      <div className="filtri">
        <label>
          Dipendente
          <select value={dipendente} onChange={function (evento) { setDipendente(evento.target.value); }}>
            <option value="">Tutti</option>
            {dipendenti.map(function (d) {
              return <option key={d.utente_id} value={d.utente_id}>{d.cognome} {d.nome}</option>;
            })}
          </select>
        </label>

        <label>
          Corso
          <select value={corso} onChange={function (evento) { setCorso(evento.target.value); }}>
            <option value="">Tutti</option>
            {corsi.map(function (c) {
              return <option key={c.corso_id} value={c.corso_id}>{c.titolo}</option>;
            })}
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
          Stato
          <select value={stato} onChange={function (evento) { setStato(evento.target.value); }}>
            <option value="">Tutti</option>
            <option value="Assegnato">Assegnato</option>
            <option value="Scaduto">Scaduto</option>
            <option value="Completato">Completato</option>
            <option value="Annullato">Annullato</option>
          </select>
        </label>
      </div>

      {errore !== '' && <p className="messaggio errore">{errore}</p>}
      {conferma !== '' && <p className="messaggio conferma">{conferma}</p>}

      {assegnazioni === null && <p>Caricamento...</p>}

      {assegnazioni !== null && assegnazioni.length === 0 && <p>Nessuna assegnazione trovata.</p>}

      {assegnazioni !== null && assegnazioni.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Dipendente</th>
              <th>Corso</th>
              <th>Categoria</th>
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
                  <td>{assegnazione.cognome} {assegnazione.nome}</td>
                  <td>{assegnazione.titolo}</td>
                  <td>{assegnazione.categoria}</td>
                  <td>{formattaData(assegnazione.data_assegnazione)}</td>
                  <td>{formattaData(assegnazione.data_scadenza)}</td>
                  <td><span className={'stato stato-' + assegnazione.stato}>{assegnazione.stato}</span></td>
                  <td>{formattaData(assegnazione.data_completamento)}</td>
                  <td className="azioni">
                    {isAperta(assegnazione) && (
                      <Link to={'/referente/assegnazioni/' + assegnazione.assegnazione_id + '/modifica'}>Modifica</Link>
                    )}
                    {isAperta(assegnazione) && (
                      <button className="link" onClick={function () { annulla(assegnazione); }}>Annulla</button>
                    )}
                    <button className="link pericolo" onClick={function () { elimina(assegnazione); }}>Elimina</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
