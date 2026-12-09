import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { chiamaApi } from '../../api.js';
import { leggiConferma } from '../../formato.js';

export default function Catalogo() {
  const posizione = useLocation();
  const navigate = useNavigate();
  const [corsi, setCorsi] = useState(null);
  const [categorie, setCategorie] = useState([]);
  const [categoria, setCategoria] = useState('');
  const [attivo, setAttivo] = useState('');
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
    caricaCategorie();
  }, []);

  useEffect(function () {
    caricaCorsi();
  }, [categoria, attivo]);

  async function caricaCategorie() {
    try {
      const dati = await chiamaApi('GET', '/categorie');
      setCategorie(dati);
    } catch (err) {
      setErrore(err.message);
    }
  }

  async function caricaCorsi() {
    try {
      const dati = await chiamaApi('GET', '/corsi?categoria=' + categoria + '&attivo=' + attivo);
      setCorsi(dati);
    } catch (err) {
      setErrore(err.message);
    }
  }

  async function disattiva(corso) {
    if (!window.confirm('Disattivare il corso "' + corso.titolo + '"?')) {
      return;
    }
    setErrore('');
    setConferma('');
    try {
      await chiamaApi('PUT', '/corsi/' + corso.corso_id + '/disattiva');
      setConferma('Corso disattivato');
      caricaCorsi();
    } catch (err) {
      setErrore(err.message);
    }
    window.scrollTo(0, 0);
  }

  async function elimina(corso) {
    if (!window.confirm('Eliminare definitivamente il corso "' + corso.titolo + '"?')) {
      return;
    }
    setErrore('');
    setConferma('');
    try {
      await chiamaApi('DELETE', '/corsi/' + corso.corso_id);
      setConferma('Corso eliminato');
      caricaCorsi();
    } catch (err) {
      setErrore(err.message);
    }
    window.scrollTo(0, 0);
  }

  return (
    <div>
      <div className="titolo-pagina">
        <h1>Catalogo corsi</h1>
        <Link className="bottone" to="/referente/corsi/nuovo">Nuovo corso</Link>
      </div>

      <div className="filtri">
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
          <select value={attivo} onChange={function (evento) { setAttivo(evento.target.value); }}>
            <option value="">Tutti</option>
            <option value="true">Attivi</option>
            <option value="false">Non attivi</option>
          </select>
        </label>
      </div>

      {errore !== '' && <p className="messaggio errore">{errore}</p>}
      {conferma !== '' && <p className="messaggio conferma">{conferma}</p>}

      {corsi === null && <p>Caricamento...</p>}

      {corsi !== null && corsi.length === 0 && <p>Nessun corso trovato.</p>}

      {corsi !== null && corsi.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Titolo</th>
              <th>Descrizione</th>
              <th>Categoria</th>
              <th>Durata</th>
              <th>Obbligatorio</th>
              <th>Stato</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {corsi.map(function (corso) {
              return (
                <tr key={corso.corso_id}>
                  <td>{corso.titolo}</td>
                  <td>{corso.descrizione}</td>
                  <td>{corso.categoria}</td>
                  <td>{corso.durata_ore} ore</td>
                  <td>{corso.obbligatorio ? 'Sì' : 'No'}</td>
                  <td>{corso.attivo ? 'Attivo' : 'Non attivo'}</td>
                  <td className="azioni">
                    <Link to={'/referente/corsi/' + corso.corso_id + '/modifica'}>Modifica</Link>
                    {corso.attivo && (
                      <button className="link" onClick={function () { disattiva(corso); }}>Disattiva</button>
                    )}
                    <button className="link pericolo" onClick={function () { elimina(corso); }}>Elimina</button>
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
