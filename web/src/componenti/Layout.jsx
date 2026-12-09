import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { leggiUtente, cancellaSessione } from '../sessione.js';

const VOCI_DIPENDENTE = [
  { etichetta: 'Dashboard', percorso: '/dipendente', esatto: true },
  { etichetta: 'I miei corsi', percorso: '/dipendente/corsi', esatto: false },
];

const VOCI_REFERENTE = [
  { etichetta: 'Dashboard', percorso: '/referente', esatto: true },
  { etichetta: 'Catalogo corsi', percorso: '/referente/corsi', esatto: false },
  { etichetta: 'Assegnazioni', percorso: '/referente/assegnazioni', esatto: false },
  { etichetta: 'Dipendenti', percorso: '/referente/dipendenti', esatto: false },
  { etichetta: 'Statistiche', percorso: '/referente/statistiche', esatto: false },
];

export default function Layout() {
  const navigate = useNavigate();
  const utente = leggiUtente();

  let voci = VOCI_DIPENDENTE;
  if (utente.ruolo === 'Referente') {
    voci = VOCI_REFERENTE;
  }

  function esci() {
    cancellaSessione();
    navigate('/login');
  }

  return (
    <div>
      <header className="intestazione">
        <span className="marchio">Academy aziendale</span>

        <nav className="menu">
          {voci.map(function (voce) {
            return (
              <NavLink key={voce.percorso} to={voce.percorso} end={voce.esatto}>
                {voce.etichetta}
              </NavLink>
            );
          })}
        </nav>

        <div className="utente">
          <span>{utente.nome} {utente.cognome} ({utente.ruolo})</span>
          <button className="bottone secondario" onClick={esci}>Esci</button>
        </div>
      </header>

      <main className="contenuto">
        <Outlet />
      </main>
    </div>
  );
}
