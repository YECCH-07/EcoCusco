const IMEI_REGEX = /imei:(\d{15})/i;
const TRAMA_REGEX = /^imei:(\d{15}),([^,]+),(\d{12}),[^,]*,F,(\d{6}\.\d{3}),A,(\d+\.\d+),([NS]),(\d+\.\d+),([EW]),([\d.]+),([\d.]+);?/i;

const HEARTBEAT_REGEX = /^imei:(\d{15})(?:,handshake)?\s*;?\s*$/i;
const KNOTS_TO_KMH = 1.852;

const ddmmToDecimal = (raw, hemi) => {
  if (!raw) return null;
  const dotIdx = raw.indexOf('.');
  const minsLen = dotIdx >= 0 ? dotIdx : raw.length;
  const degLen = minsLen > 2 ? minsLen - 2 : 0;
  if (degLen <= 0) return null;
  const degrees = parseInt(raw.slice(0, degLen), 10);
  const minutes = parseFloat(raw.slice(degLen));
  if (Number.isNaN(degrees) || Number.isNaN(minutes)) return null;
  let dec = degrees + (minutes / 60);
  if (hemi === 'S' || hemi === 'W') dec = -dec;
  return Math.round(dec * 1e7) / 1e7;
};

const parseFixDate = (yymmddhhmmss) => {
  if (!/^\d{12}$/.test(yymmddhhmmss)) return null;
  const yy = Number(yymmddhhmmss.slice(0, 2));
  const year = yy >= 70 ? 1900 + yy : 2000 + yy;
  const mo = Number(yymmddhhmmss.slice(2, 4));
  const dd = Number(yymmddhhmmss.slice(4, 6));
  const hh = Number(yymmddhhmmss.slice(6, 8));
  const mi = Number(yymmddhhmmss.slice(8, 10));
  const ss = Number(yymmddhhmmss.slice(10, 12));
  const date = new Date(Date.UTC(year, mo - 1, dd, hh, mi, ss));
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 19).replace('T', ' ');
};

const parse = (rawText) => {
  if (typeof rawText !== 'string') return null;
  const text = rawText.trim();
  if (!text) return null;

  const tramaMatch = text.match(TRAMA_REGEX);
  if (tramaMatch) {
    const [, imei, _kind, dateRaw, _utcTime, latRaw, latHemi, lngRaw, lngHemi, speedKnots, heading] = tramaMatch;
    const lat = ddmmToDecimal(latRaw, latHemi);
    const lng = ddmmToDecimal(lngRaw, lngHemi);
    const fixAt = parseFixDate(dateRaw);
    if (lat === null || lng === null || fixAt === null) return null;
    const speedKmh = Math.round(parseFloat(speedKnots) * KNOTS_TO_KMH * 100) / 100;
    return {
      imei,
      type: 'location',
      lat,
      lng,
      fixAt,
      speedKmh,
      heading: Math.round(parseFloat(heading)) || 0,
      raw: text,
    };
  }

  const hbMatch = text.match(HEARTBEAT_REGEX);
  if (hbMatch) {
    return {
      imei: hbMatch[1],
      type: 'heartbeat',
      lat: null,
      lng: null,
      fixAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      speedKmh: null,
      heading: null,
      raw: text,
    };
  }

  const imeiOnly = text.match(IMEI_REGEX);
  if (imeiOnly) {
    return {
      imei: imeiOnly[1],
      type: 'heartbeat',
      lat: null,
      lng: null,
      fixAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      speedKmh: null,
      heading: null,
      raw: text,
    };
  }

  return null;
};

module.exports = { parse, ddmmToDecimal, parseFixDate };
