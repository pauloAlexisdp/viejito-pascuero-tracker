// Public page: shows Santa's live position on the map.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getDatabase,
  ref,
  query,
  limitToLast,
  onValue,
  onChildAdded,
  onChildRemoved,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';
import { firebaseConfig, isConfigured } from './firebase-config.js?v=4';
import { startSnow, startFrost } from './effects.js?v=4';
import { createHoHoHo } from './sound.js?v=4';
import { distanceMeters } from './geo.js?v=4';
import { SANTA_SVG } from './santa-art.js?v=4';

const DEFAULT_CENTER = [-33.4489, -70.6693]; // Santiago, Chile
const STALE_AFTER_MS = 2 * 60 * 1000;
const HOHOHO_EVERY_MS = 60 * 1000;
const MAX_PATH_POINTS = 2000;
const MOVE_ANIMATION_MS = 1500;
const DEMO = new URLSearchParams(location.search).has('demo');

const statusEl = document.getElementById('status');
const soundBtn = document.getElementById('sound-btn');
const followBtn = document.getElementById('follow-btn');
const splash = document.getElementById('splash');
document.getElementById('splash-santa').innerHTML = SANTA_SVG;

startSnow(document.getElementById('snow'));
startFrost(document.getElementById('frost'));

// --- Map ---
const map = L.map('map', { zoomControl: false }).setView(DEFAULT_CENTER, 12);
L.control.zoom({ position: 'bottomright' }).addTo(map);
// Light gray "Positron" style from OpenFreeMap (free, no API key), rendered with MapLibre.
L.maplibreGL({
  style: 'https://tiles.openfreemap.org/styles/positron',
  attribution:
    '<a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(map);

const santaIcon = L.divIcon({
  className: 'santa-marker',
  html: `
    <div class="santa">
      <div class="santa-bubble">¡Jo jo jo! ¡Feliz Navidad!</div>
      <div class="santa-flip">${SANTA_SVG}</div>
    </div>`,
  iconSize: [150, 86],
  iconAnchor: [75, 80],
});

const pathPoints = new Map();
const pathLine = L.polyline([], {
  color: '#d62828',
  weight: 4,
  opacity: 0.85,
  dashArray: '8 8',
}).addTo(map);

// --- Sound ---
const sound = createHoHoHo();
let lastHoHoHoAt = 0;
let santaMarker = null;

function hoHoHo() {
  lastHoHoHoAt = Date.now();
  sound.play();
  const el = santaMarker?.getElement()?.querySelector('.santa');
  if (!el) return;
  el.classList.remove('speaking');
  void el.offsetWidth; // restart the CSS animation
  el.classList.add('speaking');
}

function renderSoundButton() {
  soundBtn.textContent = sound.enabled ? '🔔 Sonido activado' : '🔕 Sonido apagado';
  soundBtn.classList.toggle('active', sound.enabled);
}

document.getElementById('enter-with-sound').addEventListener('click', () => {
  sound.enable();
  splash.hidden = true;
  renderSoundButton();
  hoHoHo();
});
document.getElementById('enter-muted').addEventListener('click', () => {
  splash.hidden = true;
  renderSoundButton();
});
soundBtn.addEventListener('click', () => {
  if (sound.enabled) {
    sound.disable();
  } else {
    sound.enable();
    hoHoHo();
  }
  renderSoundButton();
});

// --- Follow mode ---
let following = true;
function setFollowing(value) {
  following = value;
  followBtn.classList.toggle('active', following);
  if (following && santaMarker) map.panTo(santaMarker.getLatLng());
}
followBtn.addEventListener('click', () => setFollowing(!following));
map.on('dragstart', () => setFollowing(false));

// --- Marker animation ---
let animationFrame = null;
function animateSantaTo(target) {
  const from = santaMarker.getLatLng();
  const start = performance.now();
  cancelAnimationFrame(animationFrame);
  const step = (now) => {
    const t = Math.min(1, (now - start) / MOVE_ANIMATION_MS);
    const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    santaMarker.setLatLng([
      from.lat + (target.lat - from.lat) * eased,
      from.lng + (target.lng - from.lng) * eased,
    ]);
    if (t < 1) animationFrame = requestAnimationFrame(step);
  };
  animationFrame = requestAnimationFrame(step);
}

// --- Status ---
const state = { active: false, lastUpdate: 0 };

function routeKm() {
  const pts = [...pathPoints.values()];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += distanceMeters(
      { lat: pts[i - 1][0], lng: pts[i - 1][1] },
      { lat: pts[i][0], lng: pts[i][1] },
    );
  }
  return (total / 1000).toLocaleString('es-CL', { maximumFractionDigits: 1 });
}

function formatAge(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s} s`;
  return `${Math.round(s / 60)} min`;
}

function renderStatus() {
  if (!isConfigured() && !DEMO) {
    statusEl.textContent = '⚙️ Falta configurar Firebase en js/firebase-config.js';
    return;
  }
  const age = Date.now() - state.lastUpdate;
  let text;
  if (!santaMarker && !state.active) {
    text = '❄️ El Viejito Pascuero todavía no sale del Polo Norte';
  } else if (!state.active) {
    text = '😴 El Viejito está descansando. ¡Vuelve pronto!';
  } else if (!santaMarker) {
    text = '🛷 El trineo está despegando...';
  } else if (age > STALE_AFTER_MS) {
    text = `📡 Buscando la señal del trineo... (última hace ${formatAge(age)})`;
  } else {
    text = `🛷 ¡Viene en camino! Actualizado hace ${formatAge(age)}`;
  }
  if (pathPoints.size > 1) text += ` · Recorrido: ${routeKm()} km`;
  statusEl.textContent = text;
}
setInterval(renderStatus, 1000);
renderStatus();

// --- Data handlers (fed by Firebase or by the demo) ---
function handleActive(active) {
  const wasActive = state.active;
  state.active = active === true;
  if (state.active && !wasActive && santaMarker) hoHoHo();
  renderStatus();
}

function handleCurrent(current) {
  if (!current) return;
  state.lastUpdate = typeof current.ts === 'number' ? current.ts : Date.now();
  const target = L.latLng(current.lat, current.lng);

  if (!santaMarker) {
    map.setView(target, 15, { animate: false });
    santaMarker = L.marker(target, { icon: santaIcon, zIndexOffset: 1000 }).addTo(map);
    santaMarker.on('click', hoHoHo);
    hoHoHo();
  } else {
    const dLng = target.lng - santaMarker.getLatLng().lng;
    if (Math.abs(dLng) > 1e-6) {
      santaMarker.getElement()?.querySelector('.santa')?.classList.toggle('facing-left', dLng < 0);
    }
    animateSantaTo(target);
    if (following) map.panTo(target, { animate: true, duration: MOVE_ANIMATION_MS / 1000 });
    if (state.active && Date.now() - lastHoHoHoAt > HOHOHO_EVERY_MS) hoHoHo();
  }
  renderStatus();
}

function handlePathAdded(key, p) {
  pathPoints.set(key, [p.lat, p.lng]);
  pathLine.addLatLng([p.lat, p.lng]);
}

function handlePathRemoved(key) {
  pathPoints.delete(key);
  pathLine.setLatLngs([...pathPoints.values()]);
}

// Demo mode (open the page with ?demo): Santa flies around Plaza de Armas without Firebase.
function startDemo() {
  const center = { lat: -33.4378, lng: -70.6505 };
  let step = 0;
  handleActive(true);
  const move = () => {
    const angle = step / 8;
    const radius = 0.004 + 0.002 * Math.sin(step / 5);
    const point = {
      lat: center.lat + radius * Math.sin(angle),
      lng: center.lng + radius * Math.cos(angle) * 1.2,
    };
    handleCurrent({ ...point, ts: Date.now() });
    handlePathAdded(`demo-${step}`, point);
    step += 1;
  };
  move();
  setInterval(move, 3000);
}

if (DEMO) {
  startDemo();
  if (new URLSearchParams(location.search).has('nosplash')) splash.hidden = true;
} else if (isConfigured()) {
  const db = getDatabase(initializeApp(firebaseConfig));
  onValue(ref(db, 'santa/active'), (snap) => handleActive(snap.val()));
  onValue(ref(db, 'santa/current'), (snap) => handleCurrent(snap.val()));
  const pathQuery = query(ref(db, 'santa/path'), limitToLast(MAX_PATH_POINTS));
  onChildAdded(pathQuery, (snap) => handlePathAdded(snap.key, snap.val()));
  onChildRemoved(pathQuery, (snap) => handlePathRemoved(snap.key));
}
