import express from 'express';
import cors from 'cors';
import utentiRoutes from './src/routes/utentiRoutes.js';
import categorieRoutes from './src/routes/categorieRoutes.js';
import corsiRoutes from './src/routes/corsiRoutes.js';
import assegnazioniRoutes from './src/routes/assegnazioniRoutes.js';
import statisticheRoutes from './src/routes/statisticheRoutes.js';
import { rottaNonTrovata, gestioneErrori } from './src/middlewares/gestioneErrori.js';

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/utenti', utentiRoutes);
app.use('/api/categorie', categorieRoutes);
app.use('/api/corsi', corsiRoutes);
app.use('/api/assegnazioni-corsi', assegnazioniRoutes);
app.use('/api/statistiche', statisticheRoutes);

app.use(rottaNonTrovata);
app.use(gestioneErrori);

const porta = process.env.PORT;

app.listen(porta, function () {
  console.log('API avviata su http://localhost:' + porta);
});
