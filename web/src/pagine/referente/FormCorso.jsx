import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { chiamaApi } from '../../api.js';

export default function FormCorso() {
  const parametri = useParams();
  const id = parametri.id;
  const modifica = id !== undefined;
  const navigate = useNavigate();

  const [categorie, setCategorie] = useState([]);
  const [titolo, setTitolo] = useState('');
  const [descrizione, setDescrizione] = useState('');
  const [categoria, setCategoria] = useState('');
  const [durata, setDurata] = useState('');
  const [obbligatorio, setObbligatorio] = useState(false);
  const [errore, setErrore] = useState('');

  useEffect(function () {
    caricaCategorie();
    if (modifica) {
      caricaCorso();
    }
  }, []);

  async function caricaCategorie() {
    try {
      const dati = await chiamaApi('GET', '/categorie');
      setCategorie(dati);
    } catch (err) {
      setErrore(err.message);
    }
  }

  async function caricaCorso() {
    try {
      const corso = await chiamaApi('GET', '/corsi/' + id);
      setTitolo(corso.titolo);
      if (corso.descrizione !== null) {
        setDescrizione(corso.descrizione);
      }
      setCategoria(String(corso.categoria_id));
      setDurata(String(corso.durata_ore));
      setObbligatorio(corso.obbligatorio);
    } catch (err) {
      setErrore(err.message);
    }
  }

  async function salva(evento) {
    evento.preventDefault();
    setErrore('');

    if (titolo.trim() === '') {
      setErrore('Il titolo è obbligatorio');
      return;
    }
    if (categoria === '') {
      setErrore('Scegli una categoria');
      return;
    }
    if (Number(durata) <= 0 || !Number.isInteger(Number(durata))) {
      setErrore('La durata deve essere un numero intero di ore maggiore di zero');
      return;
    }

    const corso = {
      titolo: titolo,
      descrizione: descrizione,
      categoria_id: Number(categoria),
      durata_ore: Number(durata),
      obbligatorio: obbligatorio,
    };

    try {
      if (modifica) {
        await chiamaApi('PUT', '/corsi/' + id, corso);
        navigate('/referente/corsi', { state: { conferma: 'Corso modificato' } });
      } else {
        await chiamaApi('POST', '/corsi', corso);
        navigate('/referente/corsi', { state: { conferma: 'Corso creato' } });
      }
    } catch (err) {
      setErrore(err.message);
    }
  }

  return (
    <div>
      <Link to="/referente/corsi">← Torna al catalogo</Link>
      <h1>{modifica ? 'Modifica corso' : 'Nuovo corso'}</h1>

      <form className="modulo" onSubmit={salva}>
        <label>
          Titolo
          <input type="text" value={titolo} onChange={function (evento) { setTitolo(evento.target.value); }} />
        </label>

        <label>
          Descrizione
          <textarea rows="3" value={descrizione} onChange={function (evento) { setDescrizione(evento.target.value); }} />
        </label>

        <label>
          Categoria
          <select value={categoria} onChange={function (evento) { setCategoria(evento.target.value); }}>
            <option value="">Scegli una categoria</option>
            {categorie.map(function (c) {
              return <option key={c.categoria_id} value={c.categoria_id}>{c.nome}</option>;
            })}
          </select>
        </label>

        <label>
          Durata prevista (ore)
          <input type="number" min="1" value={durata} onChange={function (evento) { setDurata(evento.target.value); }} />
        </label>

        <label className="casella-spunta">
          <input type="checkbox" checked={obbligatorio} onChange={function (evento) { setObbligatorio(evento.target.checked); }} />
          Corso obbligatorio
        </label>

        {errore !== '' && <p className="messaggio errore">{errore}</p>}

        <button className="bottone" type="submit">{modifica ? 'Salva modifiche' : 'Crea corso'}</button>
      </form>
    </div>
  );
}
