// Santa's page: sends the phone's GPS position to Firebase.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getDatabase,
  ref,
  set,
  update,
  push,
  remove,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';
import { firebaseConfig, isConfigured } from './firebase-config.js?v=7';
import { startSnow } from './effects.js?v=7';
import { distanceMeters } from './geo.js?v=7';

const MIN_SEND_INTERVAL_MS = 3000;
const FORCE_SEND_DISTANCE_M = 15;
const PATH_MIN_DISTANCE_M = 20;
const MAX_ACCURACY_FOR_PATH_M = 50;
const MAX_ACCURACY_M = 150;

const $ = (id) => document.getElementById(id);
const ui = {
  loginView: $('login-view'),
  trackView: $('track-view'),
  loginForm: $('login-form'),
  loginError: $('login-error'),
  userLabel: $('user-label'),
  startBtn: $('start-btn'),
  stopBtn: $('stop-btn'),
  clearBtn: $('clear-btn'),
  logoutBtn: $('logout-btn'),
  status: $('stat-status'),
  accuracy: $('stat-accuracy'),
  sent: $('stat-sent'),
  lastSent: $('stat-last'),
};

startSnow($('snow'));

if (!isConfigured()) {
  ui.loginError.textContent = 'Falta configurar Firebase en js/firebase-config.js';
  throw new Error('Firebase is not configured');
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

let watchId = null;
let wakeLock = null;
let lastSentAt = 0;
let lastSent = null;
let lastPathPoint = null;
let sentCount = 0;

const setStatus = (text) => (ui.status.textContent = text);

// --- Auth ---
onAuthStateChanged(auth, (user) => {
  ui.loginView.hidden = Boolean(user);
  ui.trackView.hidden = !user;
  ui.userLabel.textContent = user?.email ?? '';
});

ui.loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  ui.loginError.textContent = '';
  const form = new FormData(ui.loginForm);
  const messages = {
    'auth/invalid-credential': 'Correo o contraseña incorrectos',
    'auth/invalid-email': 'El correo no es válido',
    'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos y vuelve a probar',
    'auth/network-request-failed': 'Sin conexión a internet',
  };
  try {
    const email = String(form.get('email')).trim().toLowerCase();
    await signInWithEmailAndPassword(auth, email, String(form.get('password')).trim());
  } catch (error) {
    ui.loginError.textContent = messages[error.code] ?? `No se pudo entrar (${error.code ?? error.message})`;
  }
});

ui.logoutBtn.addEventListener('click', async () => {
  if (watchId !== null) await stopTracking();
  await signOut(auth);
});

// --- Screen wake lock (the browser stops GPS when the screen turns off) ---
async function requestWakeLock() {
  if (!('wakeLock' in navigator)) return;
  try {
    wakeLock = await navigator.wakeLock.request('screen');
  } catch {
    wakeLock = null;
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && watchId !== null) requestWakeLock();
});

window.addEventListener('beforeunload', (event) => {
  if (watchId !== null) event.preventDefault();
});

// --- Tracking ---
function onPosition(position) {
  const { latitude: lat, longitude: lng, accuracy, heading, speed } = position.coords;
  ui.accuracy.textContent = `${Math.round(accuracy)} m`;

  if (accuracy > MAX_ACCURACY_M) {
    setStatus('Señal GPS débil, esperando una mejor...');
    return;
  }

  const point = { lat, lng };
  const now = Date.now();
  const moved = lastSent ? distanceMeters(lastSent, point) : Infinity;
  if (now - lastSentAt < MIN_SEND_INTERVAL_MS && moved < FORCE_SEND_DISTANCE_M) return;
  lastSentAt = now;
  lastSent = point;

  const writes = {
    current: {
      lat,
      lng,
      accuracy: Math.round(accuracy),
      heading: Number.isFinite(heading) ? heading : null,
      speed: Number.isFinite(speed) ? speed : null,
      ts: serverTimestamp(),
    },
  };

  const farEnough = !lastPathPoint || distanceMeters(lastPathPoint, point) >= PATH_MIN_DISTANCE_M;
  if (accuracy <= MAX_ACCURACY_FOR_PATH_M && farEnough) {
    const key = push(ref(db, 'santa/path')).key;
    writes[`path/${key}`] = { lat, lng, ts: serverTimestamp() };
    lastPathPoint = point;
  }

  update(ref(db, 'santa'), writes)
    .then(() => {
      sentCount += 1;
      ui.sent.textContent = String(sentCount);
      ui.lastSent.textContent = new Date().toLocaleTimeString('es-CL');
      setStatus('🛷 Transmitiendo ubicación');
    })
    .catch((error) => setStatus(`Error al enviar: ${error.message}`));
}

function onPositionError(error) {
  const messages = {
    1: 'Permiso de ubicación denegado. Actívalo en la configuración del navegador.',
    2: 'No se pudo obtener la ubicación. ¿Está activado el GPS?',
    3: 'El GPS está tardando, sigo intentando...',
  };
  setStatus(messages[error.code] ?? error.message);
}

async function startTracking() {
  if (!('geolocation' in navigator)) {
    setStatus('Este navegador no soporta GPS');
    return;
  }
  watchId = navigator.geolocation.watchPosition(onPosition, onPositionError, {
    enableHighAccuracy: true,
    maximumAge: 0,
    timeout: 20000,
  });
  await requestWakeLock();
  await set(ref(db, 'santa/active'), true);
  ui.startBtn.hidden = true;
  ui.stopBtn.hidden = false;
  setStatus(wakeLock ? 'Buscando señal GPS...' : 'Buscando señal GPS... (no dejes que la pantalla se apague)');
}

async function stopTracking() {
  if (watchId !== null) navigator.geolocation.clearWatch(watchId);
  watchId = null;
  await wakeLock?.release().catch(() => {});
  wakeLock = null;
  await set(ref(db, 'santa/active'), false);
  ui.startBtn.hidden = false;
  ui.stopBtn.hidden = true;
  setStatus('Recorrido terminado');
}

ui.startBtn.addEventListener('click', () => startTracking().catch((e) => setStatus(e.message)));
ui.stopBtn.addEventListener('click', () => stopTracking().catch((e) => setStatus(e.message)));

ui.clearBtn.addEventListener('click', async () => {
  if (!confirm('¿Borrar la ruta dibujada en el mapa?')) return;
  await remove(ref(db, 'santa/path'));
  lastPathPoint = null;
  setStatus('Ruta borrada');
});
