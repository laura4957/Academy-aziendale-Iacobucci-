import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { chiamaApi } from '../api.js';
import { salvaSessione } from '../sessione.js';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errore, setErrore] = useState('');
  const [caricamento, setCaricamento] = useState(false);
  const navigate = useNavigate();

  async function accedi(evento) {
    evento.preventDefault();
    setErrore('');

    if (email.trim() === '' || password === '') {
      setErrore('Inserisci email e password');
      return;
    }

    setCaricamento(true);
    try {
      const dati = await chiamaApi('POST', '/utenti/login', { email: email, password: password });
      salvaSessione(dati.token, dati.utente);
      if (dati.utente.ruolo === 'Referente') {
        navigate('/referente');
      } else {
        navigate('/dipendente');
      }
    } catch (err) {
      setErrore(err.message);
      setCaricamento(false);
    }
  }

  return (
    <div className="pagina-login">
      <form className="riquadro" onSubmit={accedi}>
        <h1>Academy aziendale</h1>
        <p>Accedi con le credenziali del tuo account.</p>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={function (evento) { setEmail(evento.target.value); }}
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={function (evento) { setPassword(evento.target.value); }}
          />
        </label>

        {errore !== '' && <p className="messaggio errore">{errore}</p>}

        <button className="bottone" type="submit" disabled={caricamento}>
          {caricamento ? 'Accesso in corso...' : 'Accedi'}
        </button>
      </form>
    </div>
  );
}
