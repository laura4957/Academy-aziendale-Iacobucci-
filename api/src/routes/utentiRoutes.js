import { Router } from 'express';
import * as utentiController from '../controllers/utentiController.js';
import { autentica, soloReferenti } from '../middlewares/autenticazione.js';

const router = Router();

router.post('/register', utentiController.registra);
router.post('/login', utentiController.login);
router.get('/dipendenti', autentica, soloReferenti, utentiController.elencoDipendenti);

export default router;
