import { Router } from 'express';
import * as statisticheController from '../controllers/statisticheController.js';
import { autentica, soloReferenti } from '../middlewares/autenticazione.js';

const router = Router();

router.get('/academy', autentica, soloReferenti, statisticheController.riepilogoAcademy);

export default router;
