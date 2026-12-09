import { ErroreHttp } from '../utils/ErroreHttp.js';

export function rottaNonTrovata(req, res) {
  res.status(404).json({ errore: 'Rotta non trovata' });
}

export function gestioneErrori(err, req, res, next) {
  if (err instanceof ErroreHttp) {
    res.status(err.stato).json({ errore: err.message });
    return;
  }

  if (err.type === 'entity.parse.failed') {
    res.status(400).json({ errore: 'JSON non valido' });
    return;
  }

  console.error(err);
  res.status(500).json({ errore: 'Errore interno del server' });
}
