import { Link } from 'react-router-dom';
import { leggiUtente } from '../../sessione.js';

export default function DashboardReferente() {
  const utente = leggiUtente();

  return (
    <div>
      <h1>Ciao {utente.nome}</h1>
      <p>Da qui gestisci i percorsi formativi dell'Academy.</p>

      <div className="riepilogo">
        <Link className="casella" to="/referente/corsi">
          <span className="titolo-casella">Catalogo corsi</span>
          <span>Crea, modifica e disattiva i corsi</span>
        </Link>
        <Link className="casella" to="/referente/assegnazioni">
          <span className="titolo-casella">Assegnazioni</span>
          <span>Assegna i corsi ai dipendenti</span>
        </Link>
        <Link className="casella" to="/referente/dipendenti">
          <span className="titolo-casella">Dipendenti</span>
          <span>Elenco dei dipendenti</span>
        </Link>
        <Link className="casella" to="/referente/statistiche">
          <span className="titolo-casella">Statistiche</span>
          <span>Completamenti per mese e categoria</span>
        </Link>
      </div>
    </div>
  );
}
