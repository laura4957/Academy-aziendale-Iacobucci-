import jwt from 'jsonwebtoken';

export function autentica(req, res, next) {
  const intestazione = req.headers.authorization;

  if (!intestazione || !intestazione.startsWith('Bearer ')) {
    res.status(401).json({ errore: 'Token mancante' });
    return;
  }

  const token = intestazione.substring(7);

  try {
    const contenuto = jwt.verify(token, process.env.JWT_SECRET);
    req.utente = { id: contenuto.id, ruolo: contenuto.ruolo };
    next();
  } catch (err) {
    res.status(401).json({ errore: 'Token non valido o scaduto' });
  }
}

export function soloReferenti(req, res, next) {
  if (req.utente.ruolo !== 'Referente') {
    res.status(403).json({ errore: 'Operazione riservata ai referenti Academy' });
    return;
  }
  next();
}

export function soloDipendenti(req, res, next) {
  if (req.utente.ruolo !== 'Dipendente') {
    res.status(403).json({ errore: 'Operazione riservata ai dipendenti' });
    return;
  }
  next();
}
