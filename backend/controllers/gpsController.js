const cobanParser = require('../services/cobanParser');
const gpsModel = require('../models/gpsModel');
const compactadorModel = require('../models/compactadorModel');

const RESP_OK = 'OK\n';
const RESP_BAD = 'BAD\n';

const ingest = (req, res) => {
  const secret = req.params.secret || '';
  const expected = process.env.GPS_INGEST_SECRET;

  if (!expected) {
    console.error('GPS_INGEST_SECRET no configurado, rechazando ingesta');
    return res.status(503).type('text/plain').send(RESP_BAD);
  }
  if (secret !== expected) {
    return res.status(401).type('text/plain').send(RESP_BAD);
  }

  const raw = typeof req.body === 'string' ? req.body : (req.body?.toString?.() || '');
  if (!raw) {
    return res.status(400).type('text/plain').send(RESP_BAD);
  }

  const parsed = cobanParser.parse(raw);
  if (!parsed) {
    console.warn('Trama GPS no reconocida:', raw.slice(0, 200));
    return res.status(400).type('text/plain').send(RESP_BAD);
  }

  compactadorModel.findByImei(parsed.imei, (lookupErr, compactador) => {
    if (lookupErr) {
      console.error('Error buscando compactador por IMEI:', lookupErr.message);
      return res.status(500).type('text/plain').send(RESP_BAD);
    }

    gpsModel.insertPosition(
      {
        compactador_id: compactador?.id || null,
        imei: parsed.imei,
        lat: parsed.lat,
        lng: parsed.lng,
        velocidad_kmh: parsed.speedKmh,
        rumbo: parsed.heading,
        fix_at: parsed.fixAt,
        tipo: parsed.type,
        raw_payload: parsed.raw,
      },
      (insertErr) => {
        if (insertErr) {
          console.error('Error insertando posición GPS:', insertErr.message);
          return res.status(500).type('text/plain').send(RESP_BAD);
        }
        return res.status(200).type('text/plain').send(RESP_OK);
      }
    );
  });
};

const ultimas = (req, res) => {
  gpsModel.latestPerCompactador((err, data) => {
    if (err) {
      console.error('Error consultando últimas posiciones:', err.message);
      return res.status(500).json({ message: 'Error consultando posiciones', code: 'DB_ERROR' });
    }
    return res.json({ data });
  });
};

const recientesPorCompactador = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });
  const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 1000);

  gpsModel.recientesPorCompactador(id, limit, (err, data) => {
    if (err) return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
    return res.json({ data });
  });
};

module.exports = { ingest, ultimas, recientesPorCompactador };
