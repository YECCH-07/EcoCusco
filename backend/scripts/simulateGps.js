/**
 * Simulador GPS — envía tramas tipo Coban 303G al endpoint /gps/coban/<secret>.
 *
 * Uso:
 *   node scripts/simulateGps.js                  # corre la simulación con los IMEIs del seed
 *   node scripts/simulateGps.js --once           # una sola trama por IMEI y termina
 *   node scripts/simulateGps.js --imei=NNN...    # solo el IMEI indicado
 *
 * Variables de entorno (toma del .env del backend):
 *   GPS_INGEST_SECRET   (obligatorio)
 *   GPS_BASE            (opcional, default http://localhost:5000)
 */

require('dotenv').config();

const args = process.argv.slice(2);
const once = args.includes('--once');
const imeiArg = args.find((a) => a.startsWith('--imei='));
const selectedImei = imeiArg ? imeiArg.split('=')[1] : null;

const SECRET = process.env.GPS_INGEST_SECRET;
const BASE = process.env.GPS_BASE || `http://localhost:${process.env.PORT || 5000}`;
const INTERVAL_MS = 5000;

if (!SECRET) {
  console.error('ERROR: GPS_INGEST_SECRET no está configurado en .env');
  process.exit(1);
}

const SEEDS = [
  { imei: '123456789012345', name: 'X1A-001', lat: -13.5320, lng: -71.9675 },
  { imei: '123456789012346', name: 'X1A-002', lat: -13.5180, lng: -71.9750 },
  { imei: '123456789012347', name: 'X1A-003', lat: -13.5400, lng: -71.9520 },
];

const targets = selectedImei
  ? SEEDS.filter((s) => s.imei === selectedImei)
  : SEEDS;

if (targets.length === 0) {
  console.error(`ERROR: IMEI ${selectedImei} no está en la lista de prueba`);
  process.exit(1);
}

const decimalToDdmm = (decimal) => {
  const abs = Math.abs(decimal);
  const degrees = Math.floor(abs);
  const minutes = (abs - degrees) * 60;
  return `${degrees.toString().padStart(2, '0')}${minutes.toFixed(4).padStart(7, '0')}`;
};

const pad2 = (n) => n.toString().padStart(2, '0');

const buildFrame = (state) => {
  const now = new Date();
  const yymmdd = `${pad2(now.getUTCFullYear() % 100)}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}`;
  const hhmmss = `${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}${pad2(now.getUTCSeconds())}`;
  const utcTime = `${hhmmss}.000`;

  const latDdmm = decimalToDdmm(state.lat);
  const lngDdmm = decimalToDdmm(state.lng);
  const latHemi = state.lat < 0 ? 'S' : 'N';
  const lngHemi = state.lng < 0 ? 'W' : 'E';

  const speedKnots = (state.speed || 0).toFixed(2);
  const heading = (state.heading || 0).toString();

  return `imei:${state.imei},tracker,${yymmdd}${hhmmss},,F,${utcTime},A,${latDdmm},${latHemi},${lngDdmm},${lngHemi},${speedKnots},${heading};`;
};

const sendFrame = async (state) => {
  const frame = buildFrame(state);
  try {
    const resp = await fetch(`${BASE}/gps/coban/${SECRET}`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: frame,
    });
    const text = await resp.text();
    console.log(`[${state.name}] ${resp.status} ${text.trim()} :: ${frame}`);
  } catch (err) {
    console.error(`[${state.name}] FAIL: ${err.message}`);
  }
};

const advance = (state) => {
  // Movimiento aleatorio ~30-50 metros (1° lat ≈ 111 km en Cusco)
  state.lat += (Math.random() - 0.5) * 0.0006;
  state.lng += (Math.random() - 0.5) * 0.0006;
  state.speed = Math.random() * 25;
  state.heading = Math.floor(Math.random() * 360);
};

const states = targets.map((s) => ({ ...s, speed: 0, heading: 0 }));

console.log(`Simulador GPS → ${BASE}/gps/coban/...`);
console.log(`Compactadores: ${states.map((s) => s.name).join(', ')}`);
(async () => {
  if (once) {
    for (const s of states) {
      advance(s);
      await sendFrame(s);
    }
    return;
  }
  console.log(`Enviando trama cada ${INTERVAL_MS / 1000}s. Ctrl+C para detener.`);
  const tick = async () => {
    for (const s of states) {
      advance(s);
      await sendFrame(s);
    }
  };
  await tick();
  setInterval(tick, INTERVAL_MS);
})();
