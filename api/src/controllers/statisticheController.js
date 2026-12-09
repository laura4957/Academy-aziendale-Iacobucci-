import * as statisticheService from '../services/statisticheService.js';

export async function riepilogoAcademy(req, res) {
  const riepilogo = await statisticheService.riepilogoAcademy(req.query);
  res.json(riepilogo);
}
