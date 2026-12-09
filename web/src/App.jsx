import { Routes, Route, Navigate } from 'react-router-dom';
import { leggiUtente } from './sessione.js';
import Layout from './componenti/Layout.jsx';
import Login from './pagine/Login.jsx';
import DashboardDipendente from './pagine/dipendente/DashboardDipendente.jsx';
import MieiCorsi from './pagine/dipendente/MieiCorsi.jsx';
import DettaglioCorso from './pagine/dipendente/DettaglioCorso.jsx';
import DashboardReferente from './pagine/referente/DashboardReferente.jsx';
import Catalogo from './pagine/referente/Catalogo.jsx';
import FormCorso from './pagine/referente/FormCorso.jsx';
import Assegnazioni from './pagine/referente/Assegnazioni.jsx';
import NuovaAssegnazione from './pagine/referente/NuovaAssegnazione.jsx';
import ModificaAssegnazione from './pagine/referente/ModificaAssegnazione.jsx';
import Dipendenti from './pagine/referente/Dipendenti.jsx';
import Statistiche from './pagine/referente/Statistiche.jsx';

function Protetta(props) {
  const utente = leggiUtente();
  if (utente === null || utente.ruolo !== props.ruolo) {
    return <Navigate to="/login" />;
  }
  return props.children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/dipendente" element={<Protetta ruolo="Dipendente"><Layout /></Protetta>}>
        <Route index element={<DashboardDipendente />} />
        <Route path="corsi" element={<MieiCorsi />} />
        <Route path="corsi/:id" element={<DettaglioCorso />} />
      </Route>

      <Route path="/referente" element={<Protetta ruolo="Referente"><Layout /></Protetta>}>
        <Route index element={<DashboardReferente />} />
        <Route path="corsi" element={<Catalogo />} />
        <Route path="corsi/nuovo" element={<FormCorso />} />
        <Route path="corsi/:id/modifica" element={<FormCorso />} />
        <Route path="assegnazioni" element={<Assegnazioni />} />
        <Route path="assegnazioni/nuova" element={<NuovaAssegnazione />} />
        <Route path="assegnazioni/:id/modifica" element={<ModificaAssegnazione />} />
        <Route path="dipendenti" element={<Dipendenti />} />
        <Route path="statistiche" element={<Statistiche />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}
