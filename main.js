import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ============================================================================
 *  1. VERIFIED FREE ONLINE RADIO STATIONS (HTTPS)
 * ========================================================================== */
const DEFAULT_STATIONS = [
  {
    id: 'era',
    name: 'ERA FM',
    freq: '103.3',
    genre: 'Hits Melayu & Pop',
    url: 'https://stream.rcs.revma.com/gs7xxfmbv4uvv',
  },
  {
    id: 'hitz',
    name: 'HITZ FM',
    freq: '92.9',
    genre: 'Top Hits Inggeris',
    url: 'https://stream.rcs.revma.com/488kt4sbv4uvv',
  },
  {
    id: 'lite',
    name: 'LITE FM',
    freq: '105.7',
    genre: 'Santai & Easy Listening',
    url: 'https://stream.rcs.revma.com/bn4ex8sbv4uvv',
  },
  {
    id: 'sinar',
    name: 'SINAR FM',
    freq: '96.7',
    genre: 'Retro & Klasik',
    url: 'https://stream.rcs.revma.com/azatk0tbv4uvv',
  },
  {
    id: 'hot',
    name: 'HOT FM',
    freq: '97.6',
    genre: 'Muzik Paling Hangat',
    url: 'https://stream.rcs.revma.com/drakdf8mtd3vv',
  },
  {
    id: 'suria',
    name: 'SURIA FM',
    freq: '105.3',
    genre: 'Pop Melayu & Balada',
    url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/SURIA_FM.mp3',
  },
  {
    id: 'mix',
    name: 'MIX FM',
    freq: '94.5',
    genre: 'Kontemporari & R&B',
    url: 'https://stream.rcs.revma.com/v5pq3htbv4uvv',
  },
  {
    id: 'fly',
    name: 'FLY FM',
    freq: '95.8',
    genre: 'Pop Antarabangsa',
    url: 'https://stream.rcs.revma.com/q17aka9mtd3vv',
  },
  {
    id: 'gegar',
    name: 'THR Gegar',
    freq: '99.9',
    genre: 'Pantai Timur',
    url: 'https://stream.rcs.revma.com/5k0z5ssbv4uvv',
  },
  {
    id: 'paradise',
    name: 'Radio Paradise',
    freq: 'WEB',
    genre: 'Chill & Indie Cafe',
    url: 'https://stream.radioparadise.com/aac-128',
  },
];

/* ============================================================================
 *  2. GAME CONSTANTS & RECIPES
 * ========================================================================== */
const STORAGE_KEY = 'cozy_cafe_3d_state_v1';

const RECIPES = [
  {
    id: 'espresso',
    name: 'Espresso',
    icon: '☕',
    price: 7.0,
    needsMilk: false,
    liquidColor: 0x2a1409,
    foamStyle: 'espresso',
    steps: ['grind', 'brew', 'serve'],
  },
  {
    id: 'americano',
    name: 'Americano',
    icon: '🫗',
    price: 9.0,
    needsMilk: false,
    liquidColor: 0x3b1f10,
    foamStyle: 'americano',
    steps: ['grind', 'brew', 'serve'],
  },
  {
    id: 'latte',
    name: 'Latte',
    icon: '🥛',
    price: 12.0,
    needsMilk: true,
    liquidColor: 0x9b6b43,
    foamStyle: 'latte',
    steps: ['grind', 'brew', 'steam', 'serve'],
  },
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    icon: '🍵',
    price: 13.0,
    needsMilk: true,
    liquidColor: 0xb7895c,
    foamStyle: 'cappuccino',
    steps: ['grind', 'brew', 'steam', 'serve'],
  },
];

const STEP_LABELS = {
  grind: {
    badge: 'LANGKAH 1',
    short: 'Kisar biji kopi',
    prompt: 'Klik Mesin Grinder untuk mengisar biji kopi segar.',
  },
  brew: {
    badge: 'LANGKAH 2',
    short: 'Ekstrak espreso',
    prompt: 'Klik Mesin Espresso untuk mengekstrak kopi panas.',
  },
  steam: {
    badge: 'LANGKAH 3',
    short: 'Stim susu',
    prompt: 'Klik Pitcher Susu untuk membuat buih susu gebu.',
  },
  serve: {
    badge: 'HANTAR',
    short: 'Hantar ke pelanggan',
    prompt: 'Klik Cawan Kopi atau Pelanggan untuk menghantar pesanan!',
  },
};

const CUSTOMER_NAMES = [
  'Aina', 'Haziq', 'Sofia', 'Danish', 'Farah',
  'Amir', 'Nadia', 'Irfan', 'Laila', 'Zaki',
  'Hannah', 'Adam', 'Syafiq', 'Maya', 'Rizal',
];

const CAMERA_PRESETS = {
  counter: {
    pos: new THREE.Vector3(0.45, 2.35, 3.85),
    target: new THREE.Vector3(-0.35, 1.32, -0.55),
  },
  machine: {
    pos: new THREE.Vector3(-1.35, 1.88, 1.48),
    target: new THREE.Vector3(-1.35, 1.28, -0.78),
  },
  cafe: {
    pos: new THREE.Vector3(3.85, 3.25, 4.95),
    target: new THREE.Vector3(-0.4, 1.15, -0.25),
  },
};

/* ============================================================================
 *  3. STATE PERSISTENCE
 * ========================================================================== */
function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

function saveState(partial) {
  try {
    const prev = loadSavedState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...prev, ...partial }));
  } catch {
    // Ignore storage errors (private browsing)
  }
}

/* ============================================================================
 *  4. PROCEDURAL WEB AUDIO SFX ENGINE (No external MP3 files)
 * ========================================================================== */
class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  createNoiseBuffer(duration = 1.0) {
    const ctx = this.ensureContext();
    const len = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  playClick(pitch = 420) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.45, t + 0.065);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.075);
  }

  playSoftBump() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, t);
    osc.frequency.exponentialRampToValueAtTime(92, t + 0.11);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.13);
  }

  playGrind(duration = 1.65) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(duration);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(760, t);
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.12);
    gain.gain.setValueAtTime(0.15, t + duration - 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    const motor = ctx.createOscillator();
    motor.type = 'sawtooth';
    motor.frequency.setValueAtTime(108, t);
    const motorFilter = ctx.createBiquadFilter();
    motorFilter.type = 'lowpass';
    motorFilter.frequency.value = 260;
    const motorGain = ctx.createGain();
    motorGain.gain.setValueAtTime(0.001, t);
    motorGain.gain.linearRampToValueAtTime(0.08, t + 0.1);
    motorGain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    src.connect(filter).connect(gain).connect(ctx.destination);
    motor.connect(motorFilter).connect(motorGain).connect(ctx.destination);
    src.start(t);
    motor.start(t);
    src.stop(t + duration);
    motor.stop(t + duration);
  }

  playBrew(duration = 2.1) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(duration);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, t);
    filter.frequency.exponentialRampToValueAtTime(3200, t + duration * 0.7);
    filter.Q.value = 2.2;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, t);
    nGain.gain.linearRampToValueAtTime(0.11, t + 0.25);
    nGain.gain.setValueAtTime(0.1, t + duration - 0.35);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    const pump = ctx.createOscillator();
    pump.type = 'sine';
    pump.frequency.setValueAtTime(58, t);
    const pGain = ctx.createGain();
    pGain.gain.setValueAtTime(0.001, t);
    pGain.gain.linearRampToValueAtTime(0.09, t + 0.2);
    pGain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    noise.connect(filter).connect(nGain).connect(ctx.destination);
    pump.connect(pGain).connect(ctx.destination);
    noise.start(t);
    pump.start(t);
    noise.stop(t + duration);
    pump.stop(t + duration);
  }

  playSteam(duration = 1.7) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(duration);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2400, t);
    filter.frequency.exponentialRampToValueAtTime(4800, t + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.13, t + 0.16);
    gain.gain.setValueAtTime(0.12, t + duration - 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(t);
    noise.stop(t + duration);
  }

  playBell() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const partials = [
      { f: 1174.66, a: 0.16, d: 1.25 },
      { f: 2349.32, a: 0.08, d: 0.85 },
      { f: 3520.0, a: 0.035, d: 0.5 },
    ];
    for (const p of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(p.a, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + p.d);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + p.d + 0.02);
    }
  }

  playCoin() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    [987.77, 1318.51].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = t + idx * 0.085;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }
}

/* ============================================================================
 *  5. FREE ONLINE RADIO PLAYER (Native HTML5 Audio for CORS-free Live Streams)
 * ========================================================================== */
class CafeRadio {
  constructor(stations, { onStateChange, onStationChange, sfx }) {
    this.stations = [...stations];
    this.sfx = sfx;
    this.onStateChange = onStateChange;
    this.onStationChange = onStationChange;

    const saved = loadSavedState();
    this.currentIndex = Math.max(
      0,
      this.stations.findIndex((s) => s.id === saved.radioStationId)
    );
    if (saved.customRadioUrl) {
      this.stations.push({
        id: 'custom',
        name: 'Stesen Custom',
        freq: 'URL',
        genre: 'Strim Pilihan',
        url: saved.customRadioUrl,
      });
      if (saved.radioStationId === 'custom') {
        this.currentIndex = this.stations.length - 1;
      }
    }

    this.volume = typeof saved.radioVolume === 'number' ? saved.radioVolume : 0.6;
    this.muted = false;
    this.isPlaying = false;
    this.status = 'idle'; // idle | connecting | live | error

    this.audio = new Audio();
    this.audio.preload = 'none';
    this.audio.volume = this.volume;

    this.bindAudioEvents();
    this.bindUI();
    this.populateSelect();
    this.renderUI();
  }

  get currentStation() {
    return this.stations[this.currentIndex] || this.stations[0];
  }

  bindAudioEvents() {
    this.audio.addEventListener('playing', () => {
      this.isPlaying = true;
      this.setStatus('live', 'Siaran langsung • ' + this.currentStation.genre);
    });

    this.audio.addEventListener('waiting', () => {
      if (this.isPlaying) {
        this.setStatus('connecting', 'Menimbal strim audio...');
      }
    });

    this.audio.addEventListener('stalled', () => {
      if (this.isPlaying) {
        this.setStatus('connecting', 'Menyambung semula...');
      }
    });

    this.audio.addEventListener('pause', () => {
      if (!this.isPlaying) {
        this.setStatus('idle', 'Radio dihentikan');
      }
    });

    this.audio.addEventListener('error', () => {
      this.isPlaying = false;
      this.setStatus('error', 'Ralat strim — cuba tekan ▶ atau tukar stesen');
    });
  }

  bindUI() {
    this.els = {
      playBtn: document.getElementById('radio-play-btn'),
      playIcon: document.getElementById('radio-play-icon'),
      stationName: document.getElementById('radio-station-name'),
      freq: document.getElementById('radio-freq'),
      status: document.getElementById('radio-status'),
      eq: document.getElementById('radio-eq'),
      prevBtn: document.getElementById('radio-prev-btn'),
      nextBtn: document.getElementById('radio-next-btn'),
      expandBtn: document.getElementById('radio-expand-btn'),
      drawer: document.getElementById('radio-drawer'),
      select: document.getElementById('radio-station-select'),
      volume: document.getElementById('radio-volume'),
      volVal: document.getElementById('radio-vol-val'),
      muteBtn: document.getElementById('radio-mute-btn'),
      customInput: document.getElementById('radio-custom-url'),
      customBtn: document.getElementById('radio-custom-btn'),
      toast: document.getElementById('audio-toast'),
    };

    this.els.playBtn.addEventListener('click', () => this.toggle());
    this.els.prevBtn.addEventListener('click', () => this.stepStation(-1));
    this.els.nextBtn.addEventListener('click', () => this.stepStation(1));

    this.els.expandBtn.addEventListener('click', () => {
      this.sfx.playClick(520);
      const isHidden = this.els.drawer.classList.toggle('hidden');
      this.els.expandBtn.setAttribute('aria-expanded', String(!isHidden));
    });

    this.els.select.addEventListener('change', (e) => {
      const idx = this.stations.findIndex((s) => s.id === e.target.value);
      if (idx !== -1) {
        this.selectStation(idx, true);
      }
    });

    this.els.volume.value = String(this.volume);
    this.els.volVal.textContent = Math.round(this.volume * 100) + '%';
    this.els.volume.addEventListener('input', (e) => {
      this.volume = parseFloat(e.target.value);
      this.muted = this.volume === 0;
      this.audio.volume = this.volume;
      this.audio.muted = this.muted;
      this.els.volVal.textContent = Math.round(this.volume * 100) + '%';
      this.els.muteBtn.textContent = this.muted ? '🔇' : '🔊';
      saveState({ radioVolume: this.volume });
    });

    this.els.muteBtn.addEventListener('click', () => {
      this.muted = !this.muted;
      this.audio.muted = this.muted;
      this.els.muteBtn.textContent = this.muted ? '🔇' : '🔊';
      this.sfx.playClick(460);
    });

    this.els.customBtn.addEventListener('click', () => this.applyCustomUrl());
    this.els.customInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.applyCustomUrl();
    });
  }

  populateSelect() {
    this.els.select.innerHTML = '';
    for (const s of this.stations) {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = `${s.name} (${s.freq}) — ${s.genre}`;
      this.els.select.appendChild(opt);
    }
    this.els.select.value = this.currentStation.id;
  }

  applyCustomUrl() {
    const raw = this.els.customInput.value.trim();
    if (!raw || !/^https?:\/\//i.test(raw)) {
      this.setStatus('error', 'Masukkan URL strim https:// yang sah');
      return;
    }
    const existingIdx = this.stations.findIndex((s) => s.id === 'custom');
    const customStation = {
      id: 'custom',
      name: 'Stesen Custom',
      freq: 'URL',
      genre: 'Strim Pilihan',
      url: raw,
    };
    if (existingIdx !== -1) {
      this.stations[existingIdx] = customStation;
      this.populateSelect();
      this.selectStation(existingIdx, true);
    } else {
      this.stations.push(customStation);
      this.populateSelect();
      this.selectStation(this.stations.length - 1, true);
    }
    saveState({ customRadioUrl: raw });
    this.els.customInput.value = '';
  }

  hideToast() {
    if (this.els.toast) {
      this.els.toast.classList.add('hidden');
    }
  }

  setStatus(status, text) {
    this.status = status;
    this.els.status.textContent = text;
    this.els.status.className = 'radio-status';
    if (status === 'live') this.els.status.classList.add('live');
    if (status === 'error') this.els.status.classList.add('error');
    if (status === 'connecting') this.els.status.classList.add('connecting');
    this.els.eq.classList.toggle('playing', status === 'live');
    this.els.playIcon.textContent = this.isPlaying || status === 'connecting' ? '⏸' : '▶';
    if (this.onStateChange) this.onStateChange(status, this.currentStation);
  }

  renderUI() {
    const st = this.currentStation;
    this.els.stationName.textContent = st.name;
    this.els.freq.textContent = st.freq;
    if (this.els.select) this.els.select.value = st.id;
    this.els.playIcon.textContent = this.isPlaying ? '⏸' : '▶';
    this.els.eq.classList.toggle('playing', this.status === 'live');
  }

  async play() {
    this.hideToast();
    const st = this.currentStation;
    this.isPlaying = true;
    this.setStatus('connecting', `Menyambung ke ${st.name}...`);

    // Always re-assign src so live edge is fresh (and Revma issues a fresh token)
    try {
      this.audio.pause();
      this.audio.src = st.url;
      this.audio.load();
      this.audio.volume = this.volume;
      this.audio.muted = this.muted;
      await this.audio.play();
    } catch (err) {
      this.isPlaying = false;
      if (err && err.name === 'NotAllowedError') {
        this.setStatus('idle', 'Tekan ▶ untuk membenarkan audio');
      } else {
        this.setStatus('error', `Gagal menyambung ${st.name} — cuba stesen lain`);
      }
    }
  }

  stop() {
    this.isPlaying = false;
    this.audio.pause();
    this.audio.removeAttribute('src');
    this.audio.load();
    this.setStatus('idle', 'Radio dihentikan');
  }

  toggle() {
    this.sfx.playClick(490);
    if (this.isPlaying || this.status === 'connecting') {
      this.stop();
    } else {
      this.play();
    }
  }

  selectStation(index, autoPlay = true) {
    this.currentIndex = (index + this.stations.length) % this.stations.length;
    saveState({ radioStationId: this.currentStation.id });
    this.renderUI();
    if (this.onStationChange) this.onStationChange(this.currentStation);
    this.sfx.playClick(540);
    if (autoPlay || this.isPlaying) {
      this.play();
    }
  }

  stepStation(delta) {
    this.selectStation(this.currentIndex + delta, true);
  }
}

/* ============================================================================
 *  6. PROCEDURAL PBR TEXTURE GENERATORS (HTML5 Canvas)
 * ========================================================================== */
function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { color = false, repeat = [1, 1] } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 8;
  if (color) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createWoodPBR({
  base = '#6f482b',
  grain = '#4a2c17',
  highlight = '#8f623d',
  repeat = [1, 1],
  vertical = false,
} = {}) {
  const size = 512;
  const diff = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const rough = makeCanvas(size, size);

  diff.ctx.fillStyle = base;
  diff.ctx.fillRect(0, 0, size, size);
  bump.ctx.fillStyle = '#808080';
  bump.ctx.fillRect(0, 0, size, size);
  rough.ctx.fillStyle = '#929292';
  rough.ctx.fillRect(0, 0, size, size);

  // Subtle planks
  const plankCount = 6;
  const plankSize = size / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const shade = (Math.random() - 0.5) * 18;
    diff.ctx.fillStyle = `rgba(${shade > 0 ? 255 : 0},${shade > 0 ? 225 : 0},${shade > 0 ? 190 : 0},${Math.abs(shade) / 255})`;
    if (vertical) {
      diff.ctx.fillRect(p * plankSize, 0, plankSize, size);
    } else {
      diff.ctx.fillRect(0, p * plankSize, size, plankSize);
    }
    // Seam line
    diff.ctx.fillStyle = 'rgba(26,14,7,0.42)';
    bump.ctx.fillStyle = '#303030';
    if (vertical) {
      diff.ctx.fillRect(p * plankSize, 0, 2, size);
      bump.ctx.fillRect(p * plankSize, 0, 2, size);
    } else {
      diff.ctx.fillRect(0, p * plankSize, size, 2);
      bump.ctx.fillRect(0, p * plankSize, size, 2);
    }
  }

  // Flowing grain fibers
  for (let i = 0; i < 420; i++) {
    const pos = Math.random() * size;
    const isLight = Math.random() > 0.65;
    diff.ctx.strokeStyle = isLight ? highlight : grain;
    diff.ctx.globalAlpha = isLight ? 0.16 : 0.24;
    diff.ctx.lineWidth = 0.7 + Math.random() * 2.1;

    bump.ctx.strokeStyle = isLight ? '#9d9d9d' : '#585858';
    bump.ctx.globalAlpha = 0.35;
    bump.ctx.lineWidth = diff.ctx.lineWidth;

    rough.ctx.strokeStyle = isLight ? '#727272' : '#ababab';
    rough.ctx.globalAlpha = 0.3;
    rough.ctx.lineWidth = diff.ctx.lineWidth;

    const amp = 2 + Math.random() * 6;
    const freq = 0.008 + Math.random() * 0.015;
    const phase = Math.random() * Math.PI * 2;

    for (const c of [diff.ctx, bump.ctx, rough.ctx]) {
      c.beginPath();
      for (let s = 0; s <= size; s += 16) {
        const offset = Math.sin(s * freq + phase) * amp;
        if (vertical) {
          if (s === 0) c.moveTo(pos + offset, s);
          else c.lineTo(pos + offset, s);
        } else {
          if (s === 0) c.moveTo(s, pos + offset);
          else c.lineTo(s, pos + offset);
        }
      }
      c.stroke();
    }
  }
  diff.ctx.globalAlpha = 1;
  bump.ctx.globalAlpha = 1;
  rough.ctx.globalAlpha = 1;

  return {
    map: finalizeTexture(diff.canvas, { color: true, repeat }),
    bumpMap: finalizeTexture(bump.canvas, { repeat }),
    roughnessMap: finalizeTexture(rough.canvas, { repeat }),
  };
}

function createTilePBR(repeat = [6, 6]) {
  const size = 512;
  const diff = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const rough = makeCanvas(size, size);

  diff.ctx.fillStyle = '#3c2b1e';
  diff.ctx.fillRect(0, 0, size, size);
  bump.ctx.fillStyle = '#2c2c2c';
  bump.ctx.fillRect(0, 0, size, size);
  rough.ctx.fillStyle = '#c8c8c8';
  rough.ctx.fillRect(0, 0, size, size);

  const tiles = 4;
  const step = size / tiles;
  const grout = 5;

  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const alt = (x + y) % 2 === 0;
      const tone = alt ? [226, 208, 182] : [182, 134, 96];
      const jitter = (Math.random() - 0.5) * 14;
      diff.ctx.fillStyle = `rgb(${tone[0] + jitter}, ${tone[1] + jitter}, ${tone[2] + jitter})`;
      diff.ctx.fillRect(x * step + grout, y * step + grout, step - grout * 2, step - grout * 2);

      // Subtle ceramic speckle
      for (let s = 0; s < 55; s++) {
        diff.ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,250,240,0.12)' : 'rgba(60,35,18,0.08)';
        const rx = x * step + grout + Math.random() * (step - grout * 2);
        const ry = y * step + grout + Math.random() * (step - grout * 2);
        diff.ctx.fillRect(rx, ry, 4 + Math.random() * 6, 4 + Math.random() * 6);
      }

      // Soft inner bevel on bump
      bump.ctx.fillStyle = '#c2c2c2';
      bump.ctx.fillRect(x * step + grout + 2, y * step + grout + 2, step - grout * 2 - 4, step - grout * 2 - 4);
      rough.ctx.fillStyle = alt ? '#565656' : '#686868';
      rough.ctx.fillRect(x * step + grout, y * step + grout, step - grout * 2, step - grout * 2);
    }
  }

  return {
    map: finalizeTexture(diff.canvas, { color: true, repeat }),
    bumpMap: finalizeTexture(bump.canvas, { repeat }),
    roughnessMap: finalizeTexture(rough.canvas, { repeat }),
  };
}

function createBrickPBR(repeat = [4, 2]) {
  const size = 512;
  const diff = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const rough = makeCanvas(size, size);

  // Mortar
  diff.ctx.fillStyle = '#cfc2b0';
  diff.ctx.fillRect(0, 0, size, size);
  bump.ctx.fillStyle = '#303030';
  bump.ctx.fillRect(0, 0, size, size);
  rough.ctx.fillStyle = '#dcdcdc';
  rough.ctx.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const bh = size / rows;
  const bw = size / cols;
  const mortar = 6;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 1 ? bw * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      const bx = c * bw + offset + mortar * 0.5;
      const by = r * bh + mortar * 0.5;
      const w = bw - mortar;
      const h = bh - mortar;
      const cr = 138 + Math.floor(Math.random() * 34);
      const cg = 74 + Math.floor(Math.random() * 24);
      const cb = 52 + Math.floor(Math.random() * 20);
      diff.ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      diff.ctx.fillRect(bx, by, w, h);

      // Grit variation
      for (let g = 0; g < 35; g++) {
        diff.ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,230,200,0.08)' : 'rgba(35,16,8,0.14)';
        diff.ctx.fillRect(bx + Math.random() * w, by + Math.random() * h, 5, 4);
      }

      bump.ctx.fillStyle = `rgb(${180 + Math.floor(Math.random() * 35)},${180},${180})`;
      bump.ctx.fillRect(bx, by, w, h);
      rough.ctx.fillStyle = '#c4c4c4';
      rough.ctx.fillRect(bx, by, w, h);
    }
  }

  return {
    map: finalizeTexture(diff.canvas, { color: true, repeat }),
    bumpMap: finalizeTexture(bump.canvas, { repeat }),
    roughnessMap: finalizeTexture(rough.canvas, { repeat }),
  };
}

function createMarblePBR(repeat = [2, 1]) {
  const size = 512;
  const diff = makeCanvas(size, size);
  const rough = makeCanvas(size, size);

  diff.ctx.fillStyle = '#efe5d8';
  diff.ctx.fillRect(0, 0, size, size);
  rough.ctx.fillStyle = '#363636';
  rough.ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 24; i++) {
    diff.ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    diff.ctx.moveTo(x, y);
    diff.ctx.strokeStyle = i % 3 === 0 ? 'rgba(130, 108, 86, 0.28)' : 'rgba(176, 156, 134, 0.2)';
    diff.ctx.lineWidth = 0.8 + Math.random() * 2.5;
    for (let s = 0; s < 14; s++) {
      x += 24 + Math.random() * 28;
      y += (Math.random() - 0.5) * 44;
      diff.ctx.lineTo(x, y);
    }
    diff.ctx.stroke();
  }

  return {
    map: finalizeTexture(diff.canvas, { color: true, repeat }),
    roughnessMap: finalizeTexture(rough.canvas, { repeat }),
  };
}

function createBrushedMetalPBR() {
  const size = 256;
  const diff = makeCanvas(size, size);
  const bump = makeCanvas(size, size);

  const grad = diff.ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#cfd4d8');
  grad.addColorStop(0.5, '#e8ecef');
  grad.addColorStop(1, '#bcc2c7');
  diff.ctx.fillStyle = grad;
  diff.ctx.fillRect(0, 0, size, size);

  bump.ctx.fillStyle = '#808080';
  bump.ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const a = 0.04 + Math.random() * 0.08;
    diff.ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(80,86,92,${a})`;
    diff.ctx.fillRect(0, y, size, 1);
    bump.ctx.fillStyle = Math.random() > 0.5 ? '#969696' : '#6c6c6c';
    bump.ctx.fillRect(0, y, size, 1);
  }

  return {
    map: finalizeTexture(diff.canvas, { color: true }),
    bumpMap: finalizeTexture(bump.canvas),
  };
}

function createLatteArtTexture(style = 'latte') {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  if (style === 'espresso' || style === 'americano') {
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 128);
    g.addColorStop(0, style === 'espresso' ? '#6d3e1e' : '#3d2010');
    g.addColorStop(0.68, style === 'espresso' ? '#4a2612' : '#261207');
    g.addColorStop(1, '#9c6637');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  } else {
    const g = ctx.createRadialGradient(cx, cy, 18, cx, cy, 128);
    g.addColorStop(0, style === 'cappuccino' ? '#f6ecdf' : '#d5a373');
    g.addColorStop(0.75, style === 'cappuccino' ? '#d4a374' : '#9f6b41');
    g.addColorStop(1, '#7c4c27');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Cozy cream heart latte art
    ctx.save();
    ctx.translate(cx, cy + 4);
    ctx.fillStyle = '#fbf3e7';
    ctx.beginPath();
    ctx.moveTo(0, 48);
    ctx.bezierCurveTo(-68, 4, -76, -54, -26, -54);
    ctx.bezierCurveTo(-6, -54, 0, -34, 0, -28);
    ctx.bezierCurveTo(0, -34, 6, -54, 26, -54);
    ctx.bezierCurveTo(76, -54, 68, 4, 0, 48);
    ctx.fill();

    // Inner tulip dot
    ctx.beginPath();
    ctx.arc(0, -6, 17, 0, Math.PI * 2);
    ctx.fillStyle = style === 'cappuccino' ? '#d29e6d' : '#a97347';
    ctx.fill();
    ctx.restore();
  }

  return finalizeTexture(canvas, { color: true });
}

function createMenuBoardTexture() {
  const { canvas, ctx } = makeCanvas(512, 320);
  ctx.fillStyle = '#242925';
  ctx.fillRect(0, 0, 512, 320);

  // Subtle chalk smudge
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.02)';
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 320, 18 + Math.random() * 40, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(244, 224, 192, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 476, 284);

  ctx.fillStyle = '#f6e1b8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KOPI SANTAI', 256, 66);

  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#d8b58f';
  ctx.fillText('MENU HARIAN  •  FRESHLY ROASTED', 256, 92);

  ctx.strokeStyle = 'rgba(246, 225, 184, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 108);
  ctx.lineTo(448, 108);
  ctx.stroke();

  const items = [
    ['Espresso', 'RM 7'],
    ['Americano', 'RM 9'],
    ['Cafe Latte', 'RM 12'],
    ['Cappuccino', 'RM 13'],
  ];
  ctx.font = '600 22px Georgia, serif';
  items.forEach(([name, price], i) => {
    const y = 148 + i * 36;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#faf0e1';
    ctx.fillText(name, 70, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#e7b575';
    ctx.fillText(price, 442, y);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#9dd29f';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('♪ ON AIR: ERA FM 103.3 LIVE', 256, 284);

  return finalizeTexture(canvas, { color: true });
}

function createRadioDialTexture(stationName = 'ERA FM', freq = '103.3') {
  const { canvas, ctx } = makeCanvas(512, 160);
  const bg = ctx.createLinearGradient(0, 0, 0, 160);
  bg.addColorStop(0, '#3a220d');
  bg.addColorStop(1, '#583313');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);

  // Warm backlit frequency ticks
  ctx.strokeStyle = '#ffd59a';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 28; i++) {
    const x = 36 + i * 15.7;
    const h = i % 4 === 0 ? 28 : 14;
    ctx.beginPath();
    ctx.moveTo(x, 128);
    ctx.lineTo(x, 128 - h);
    ctx.stroke();
  }

  // Red tuning needle
  ctx.strokeStyle = '#ff6b42';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(270, 20);
  ctx.lineTo(270, 138);
  ctx.stroke();

  ctx.fillStyle = '#ffe9c6';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(freq, 36, 72);

  ctx.fillStyle = '#ffcf86';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(stationName, 474, 70);

  ctx.fillStyle = 'rgba(255,233,198,0.68)';
  ctx.font = '600 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('FM  88  92  96  100  104  108 MHz', 36, 148);

  return finalizeTexture(canvas, { color: true });
}

function createGaugeTexture() {
  const size = 128;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = '#f8f1e5';
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3b2b1f';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Pressure ticks
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * 0.75 + (i / 12) * Math.PI * 1.5;
    ctx.strokeStyle = i >= 9 ? '#c84b31' : '#3b2b1f';
    ctx.lineWidth = i % 3 === 0 ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(64 + Math.cos(a) * 38, 64 + Math.sin(a) * 38);
    ctx.lineTo(64 + Math.cos(a) * 49, 64 + Math.sin(a) * 49);
    ctx.stroke();
  }
  // Needle at 9 bar sweet spot
  ctx.strokeStyle = '#c84b31';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(64 + Math.cos(-0.45) * 40, 64 + Math.sin(-0.45) * 40);
  ctx.stroke();
  ctx.fillStyle = '#2b1e14';
  ctx.beginPath();
  ctx.arc(64, 64, 6, 0, Math.PI * 2);
  ctx.fill();

  return finalizeTexture(canvas, { color: true });
}

function createWindowBackdropTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, '#ffdca8');
  sky.addColorStop(0.52, '#f9c287');
  sky.addColorStop(0.75, '#e8a26d');
  sky.addColorStop(1, '#9f704e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);

  // Soft golden sun glow
  const sun = ctx.createRadialGradient(360, 140, 10, 360, 140, 180);
  sun.addColorStop(0, 'rgba(255, 252, 232, 0.95)');
  sun.addColorStop(1, 'rgba(255, 220, 160, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 512, 512);

  // Distant buildings silhouette
  ctx.fillStyle = '#997055';
  ctx.fillRect(20, 290, 95, 222);
  ctx.fillRect(130, 250, 110, 262);
  ctx.fillRect(390, 275, 115, 237);

  // Soft cafe street trees
  ctx.fillStyle = '#5c6e44';
  for (const [cx, cy, r] of [
    [95, 360, 62],
    [160, 380, 50],
    [310, 365, 72],
    [435, 375, 58],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas, { color: true });
}

function createSteamSpriteTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
  g.addColorStop(0, 'rgba(255, 248, 238, 0.72)');
  g.addColorStop(0.55, 'rgba(250, 238, 222, 0.25)');
  g.addColorStop(1, 'rgba(250, 238, 222, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return finalizeTexture(canvas, { color: true });
}

/* ============================================================================
 *  7. MAIN COZY CAFE 3D APPLICATION
 * ========================================================================== */
class CozyCafeApp {
  constructor() {
    this.container = document.getElementById('scene-container');
    this.loadingOverlay = document.getElementById('loading-overlay');
    this.loadingBar = document.getElementById('loading-bar-fill');

    const saved = loadSavedState();
    this.coins = Number.isFinite(saved.coins) ? saved.coins : 0;
    this.ordersCompleted = Number.isFinite(saved.ordersCompleted) ? saved.ordersCompleted : 0;
    this.starsTotal = Number.isFinite(saved.starsTotal) ? saved.starsTotal : 0;

    this.sfx = new SoundFX();
    this.interactables = [];
    this.hoveredKey = null;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(-99, -99);
    this.pointerScreen = { x: 0, y: 0 };

    this.clock = new THREE.Clock();
    this.elapsed = 0;

    // Camera transition state
    this.camLerp = null;

    // Active game state
    this.currentCustomer = null;
    this.currentOrder = null;
    this.stepIndex = 0;
    this.busyAction = null; // { key, duration, elapsed, onDone }
    this.nextCustomerTimer = 0.8;

    // Particles
    this.steamParticles = [];
    this.dustPoints = null;

    // Animated refs
    this.candleFlames = [];
    this.pendantLights = [];
    this.brewStreamMesh = null;
    this.grinderShake = 0;
    this.pitcherTilt = 0;
    this.cupLiquidMesh = null;
    this.cupLiquidMat = null;
    this.cupGroup = null;
    this.radioLedMat = null;
    this.radioDialMat = null;
    this.guideRing = null;

    // HUD refs
    this.hud = {
      coins: document.getElementById('stat-coins'),
      orders: document.getElementById('stat-orders'),
      stars: document.getElementById('stat-stars'),
      sfxBtn: document.getElementById('btn-sfx-toggle'),
      sfxIcon: document.getElementById('sfx-icon'),
      stepBadge: document.getElementById('step-badge'),
      stepText: document.getElementById('step-text'),
      actionProgress: document.getElementById('action-progress'),
      actionFill: document.getElementById('action-progress-fill'),
      actionLabel: document.getElementById('action-progress-label'),
      orderCard: document.getElementById('order-card'),
      orderPrice: document.getElementById('order-price'),
      orderIcon: document.getElementById('order-icon'),
      orderName: document.getElementById('order-name'),
      orderCustomer: document.getElementById('order-customer-name'),
      orderChecklist: document.getElementById('order-checklist'),
      bubble: document.getElementById('customer-bubble'),
      bubbleIcon: document.getElementById('bubble-drink-icon'),
      bubbleName: document.getElementById('bubble-drink-name'),
      bubbleSteps: document.getElementById('bubble-steps'),
      tooltip: document.getElementById('hover-tooltip'),
      popups: document.getElementById('popups-layer'),
    };

    this.init().catch((err) => {
      console.error('CozyCafeApp failed:', err);
      this.loadingOverlay.classList.add('fade-out');
    });
  }

  async init() {
    this.setLoading(35);
    this.initRendererAndScene();
    this.setLoading(55);
    this.buildEnvironment();
    this.buildCounterAndAppliances();
    this.buildSeatingAndDecor();
    this.buildParticles();
    this.buildGuideRing();
    this.setLoading(82);

    this.radio = new CafeRadio(DEFAULT_STATIONS, {
      sfx: this.sfx,
      onStateChange: (status) => this.updateRadio3DIndicator(status),
      onStationChange: (station) => this.updateRadio3DDial(station),
    });
    this.updateRadio3DDial(this.radio.currentStation);

    this.bindEvents();
    this.updateStatsUI();
    this.setStepPrompt('SELAMAT DATANG', 'Pelanggan pertama sedang menuju ke kaunter...');

    this.setLoading(100);
    setTimeout(() => {
      this.loadingOverlay.classList.add('fade-out');
      const toast = document.getElementById('audio-toast');
      if (toast) {
        toast.classList.remove('hidden');
        setTimeout(() => toast.classList.add('hidden'), 6500);
      }
    }, 350);

    this.animate();
  }

  setLoading(pct) {
    if (this.loadingBar) this.loadingBar.style.width = `${pct}%`;
  }

  initRendererAndScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x281911);
    this.scene.fog = new THREE.FogExp2(0x3a2618, 0.048);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 60);
    this.camera.position.copy(CAMERA_PRESETS.counter.pos);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.appendChild(this.renderer.domElement);

    // Subtle procedural studio/room environment for metallic chrome reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.42;
    pmrem.dispose();

    // Smooth OrbitControls constrained inside the cafe
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.target.copy(CAMERA_PRESETS.counter.target);
    this.controls.minDistance = 1.35;
    this.controls.maxDistance = 8.4;
    this.controls.minPolarAngle = 0.42;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minAzimuthAngle = -1.25;
    this.controls.maxAzimuthAngle = 1.28;
    this.controls.addEventListener('start', () => {
      this.camLerp = null;
    });

    // Cinematic warm lighting rig
    const hemi = new THREE.HemisphereLight(0xffe7c4, 0x4b301f, 0.78);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffdfb0, 2.35);
    sun.position.set(5.6, 5.4, 2.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 22;
    sun.shadow.camera.left = -7.5;
    sun.shadow.camera.right = 7.5;
    sun.shadow.camera.top = 6.5;
    sun.shadow.camera.bottom = -6.5;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight(0x9fb8d4, 0.35);
    fill.position.set(-4.5, 3.2, 4.5);
    this.scene.add(fill);
  }

  buildEnvironment() {
    this.textures = {
      walnut: createWoodPBR({ base: '#6e4527', grain: '#422612', highlight: '#93633c', repeat: [2, 1] }),
      darkWood: createWoodPBR({ base: '#4a2e1a', grain: '#2b190d', highlight: '#6c472c', repeat: [2, 1] }),
      tile: createTilePBR([7, 6]),
      brick: createBrickPBR([4.5, 2.2]),
      marble: createMarblePBR([2.4, 1]),
      steel: createBrushedMetalPBR(),
      steam: createSteamSpriteTexture(),
    };

    // Tiled cafe floor
    const floorMat = new THREE.MeshStandardMaterial({
      map: this.textures.tile.map,
      bumpMap: this.textures.tile.bumpMap,
      bumpScale: 0.018,
      roughnessMap: this.textures.tile.roughnessMap,
      roughness: 0.45,
      metalness: 0.06,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Back exposed brick wall
    const brickMat = new THREE.MeshStandardMaterial({
      map: this.textures.brick.map,
      bumpMap: this.textures.brick.bumpMap,
      bumpScale: 0.04,
      roughnessMap: this.textures.brick.roughnessMap,
      roughness: 0.9,
    });
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 5.2), brickMat);
    backWall.position.set(0, 2.6, -2.55);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    // Left warm cream plaster wall
    const plasterMat = new THREE.MeshStandardMaterial({
      color: 0xe6d4bc,
      roughness: 0.88,
      metalness: 0.02,
    });
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 5.2), plasterMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-5.8, 2.6, 2.2);
    leftWall.receiveShadow = true;
    this.scene.add(leftWall);

    // Right wall with big sunlit window cutout (built from surround panels)
    const rightGroup = new THREE.Group();
    rightGroup.position.set(5.4, 0, 1.5);
    rightGroup.rotation.y = -Math.PI / 2;

    const rwBot = new THREE.Mesh(new THREE.BoxGeometry(11, 0.95, 0.24), plasterMat);
    rwBot.position.set(0, 0.475, 0);
    rwBot.receiveShadow = true;
    const rwTop = new THREE.Mesh(new THREE.BoxGeometry(11, 1.0, 0.24), plasterMat);
    rwTop.position.set(0, 4.7, 0);
    const rwLeft = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.3, 0.24), plasterMat);
    rwLeft.position.set(-4.2, 2.6, 0);
    const rwRight = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.3, 0.24), plasterMat);
    rwRight.position.set(4.1, 2.6, 0);
    rightGroup.add(rwBot, rwTop, rwLeft, rwRight);

    // Window mullions + warm golden backdrop outside
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x3b2415,
      roughness: 0.55,
      metalness: 0.12,
    });
    const backdropMat = new THREE.MeshBasicMaterial({
      map: createWindowBackdropTexture(),
    });
    const windowBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 3.4), backdropMat);
    windowBackdrop.position.set(-0.08, 2.6, -0.35);
    rightGroup.add(windowBackdrop);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff0d4,
      transparent: true,
      opacity: 0.12,
      roughness: 0.08,
      metalness: 0.0,
      reflectivity: 0.9,
    });
    const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.25), glassMat);
    glassPane.position.set(-0.08, 2.6, 0.02);
    rightGroup.add(glassPane);

    for (const mx of [-2.88, -1.0, 0.85, 2.72]) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.3, 0.22), frameMat);
      mullion.position.set(mx, 2.6, 0.06);
      rightGroup.add(mullion);
    }
    const trans = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.1, 0.22), frameMat);
    trans.position.set(-0.08, 2.65, 0.06);
    rightGroup.add(trans);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.09, 0.42), frameMat);
    sill.position.set(-0.08, 0.96, 0.1);
    sill.receiveShadow = true;
    rightGroup.add(sill);

    this.scene.add(rightGroup);

    // Subtle sunlit shafts pouring diagonally through the window
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffd79e,
      transparent: true,
      opacity: 0.045,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 2; i++) {
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.6), beamMat);
      beam.position.set(2.55, 1.95, 0.4 + i * 1.45);
      beam.rotation.y = -Math.PI / 2 + 0.18;
      beam.rotation.z = 0.62;
      this.scene.add(beam);
    }

    // Dark wood wainscoting along back wall + ceiling beams
    const wainscotMat = new THREE.MeshStandardMaterial({
      map: this.textures.darkWood.map,
      bumpMap: this.textures.darkWood.bumpMap,
      bumpScale: 0.02,
      roughness: 0.68,
    });
    const wainscot = new THREE.Mesh(new THREE.BoxGeometry(14, 1.15, 0.08), wainscotMat);
    wainscot.position.set(0, 0.575, -2.51);
    wainscot.receiveShadow = true;
    this.scene.add(wainscot);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(14, 0.08, 0.14), wainscotMat);
    trim.position.set(0, 1.16, -2.48);
    this.scene.add(trim);

    // Ceiling & exposed wooden beams
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 12),
      new THREE.MeshStandardMaterial({ color: 0x2c1b11, roughness: 0.92 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 4.95, 2.2);
    this.scene.add(ceiling);

    for (const bz of [-1.4, 0.8, 3.0]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(14, 0.24, 0.28), wainscotMat);
      beam.position.set(0, 4.83, bz);
      this.scene.add(beam);
    }

    // Hanging Cafe Menu Chalkboard
    const boardGroup = new THREE.Group();
    boardGroup.position.set(-0.25, 2.95, -2.43);
    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.55, 1.62, 0.08),
      wainscotMat
    );
    boardFrame.castShadow = true;
    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.38, 1.46),
      new THREE.MeshStandardMaterial({
        map: createMenuBoardTexture(),
        roughness: 0.85,
      })
    );
    boardFace.position.z = 0.045;
    boardGroup.add(boardFrame, boardFace);
    this.scene.add(boardGroup);

    // Back shelves with jars, mugs, syrup bottles & potted trailing plant
    for (const sy of [1.72, 2.38]) {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.07, 0.36), wainscotMat);
      shelf.position.set(-3.15, sy, -2.35);
      shelf.castShadow = true;
      shelf.receiveShadow = true;
      this.scene.add(shelf);
    }
    this.populateShelves();

    // Warm pendant lamps over the espresso bar
    this.buildPendantLamp(-2.1, -0.78);
    this.buildPendantLamp(-0.35, -0.78);
    this.buildPendantLamp(1.4, -0.78);
  }

  populateShelves() {
    const jarGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff5e6,
      transparent: true,
      opacity: 0.38,
      roughness: 0.1,
      metalness: 0.05,
    });
    const beanMat = new THREE.MeshStandardMaterial({ color: 0x3b2213, roughness: 0.85 });
    const lidMat = new THREE.MeshStandardMaterial({ color: 0xc28f4e, roughness: 0.35, metalness: 0.78 });

    // Coffee bean jars on upper shelf
    for (let i = 0; i < 4; i++) {
      const jx = -4.2 + i * 0.36;
      const fillH = 0.14 + (i % 2) * 0.06;
      const beans = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, fillH, 16), beanMat);
      beans.position.set(jx, 2.415 + fillH / 2, -2.32);
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.28, 18), jarGlassMat);
      glass.position.set(jx, 2.555, -2.32);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.04, 18), lidMat);
      lid.position.set(jx, 2.71, -2.32);
      this.scene.add(beans, glass, lid);
    }

    // Stacked ceramic mugs
    const mugColors = [0xf4e8d8, 0x9b6b43, 0x627c68, 0xf2d9c2];
    for (let i = 0; i < 4; i++) {
      const mMat = new THREE.MeshStandardMaterial({ color: mugColors[i], roughness: 0.28 });
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.056, 0.11, 20), mMat);
      mug.position.set(-2.35 + (i % 2) * 0.18, 2.47 + Math.floor(i / 2) * 0.11, -2.32);
      mug.castShadow = true;
      this.scene.add(mug);
    }

    // Syrup bottles on lower shelf
    const syrupPalette = [0xa65322, 0xd4a45a, 0x6f3c21, 0x768952];
    syrupPalette.forEach((col, i) => {
      const bMat = new THREE.MeshPhysicalMaterial({
        color: col,
        roughness: 0.15,
        metalness: 0.04,
        transmission: 0.35,
        transparent: true,
        opacity: 0.9,
      });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.058, 0.28, 16), bMat);
      body.position.set(-4.15 + i * 0.2, 1.895, -2.34);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.05, 0.1, 14), bMat);
      neck.position.set(-4.15 + i * 0.2, 2.08, -2.34);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.06, 12), lidMat);
      cap.position.set(-4.15 + i * 0.2, 2.15, -2.34);
      this.scene.add(body, neck, cap);
    });

    // Small shelf plant
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.08, 0.17, 18),
      new THREE.MeshStandardMaterial({ color: 0xb76a43, roughness: 0.72 })
    );
    pot.position.set(-2.9, 1.84, -2.32);
    this.scene.add(pot);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x4b7444, roughness: 0.62 });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), leafMat);
      leaf.scale.set(1.25, 0.45, 0.85);
      leaf.position.set(-2.9 + Math.cos(ang) * 0.1, 1.98 + (i % 3) * 0.04, -2.32 + Math.sin(ang) * 0.1);
      leaf.rotation.set(Math.sin(ang) * 0.4, ang, Math.cos(ang) * 0.35);
      this.scene.add(leaf);
    }
  }

  buildPendantLamp(x, z) {
    const cordMat = new THREE.MeshStandardMaterial({ color: 0x1b130e, roughness: 0.6 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc99652, roughness: 0.28, metalness: 0.86 });
    const shadeMat = new THREE.MeshStandardMaterial({
      color: 0x2f2119,
      roughness: 0.38,
      metalness: 0.45,
      side: THREE.DoubleSide,
    });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe5b4 });

    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.85, 8), cordMat);
    cord.position.set(x, 4.02, z);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.068, 0.1, 16), brassMat);
    cap.position.set(x, 3.12, z);

    const shadePts = [
      new THREE.Vector2(0.045, 0.18),
      new THREE.Vector2(0.11, 0.15),
      new THREE.Vector2(0.24, 0.02),
      new THREE.Vector2(0.28, -0.05),
    ];
    const shade = new THREE.Mesh(new THREE.LatheGeometry(shadePts, 28), shadeMat);
    shade.position.set(x, 2.94, z);
    shade.castShadow = true;

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), bulbMat);
    bulb.position.set(x, 2.93, z);

    const light = new THREE.PointLight(0xffcb80, 2.1, 6.2, 1.5);
    light.position.set(x, 2.75, z);
    this.pendantLights.push(light);

    this.scene.add(cord, cap, shade, bulb, light);
  }

  buildCounterAndAppliances() {
    const woodMat = new THREE.MeshStandardMaterial({
      map: this.textures.walnut.map,
      bumpMap: this.textures.walnut.bumpMap,
      bumpScale: 0.025,
      roughnessMap: this.textures.walnut.roughnessMap,
      roughness: 0.62,
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
      map: this.textures.darkWood.map,
      bumpMap: this.textures.darkWood.bumpMap,
      bumpScale: 0.02,
      roughness: 0.66,
    });
    const marbleMat = new THREE.MeshStandardMaterial({
      map: this.textures.marble.map,
      roughnessMap: this.textures.marble.roughnessMap,
      roughness: 0.25,
      metalness: 0.05,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      map: this.textures.steel.map,
      bumpMap: this.textures.steel.bumpMap,
      bumpScale: 0.006,
      metalness: 0.92,
      roughness: 0.22,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xcf9b53,
      metalness: 0.88,
      roughness: 0.28,
    });

    // Main Espresso Counter Body
    const counterGroup = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.0, 1.05), woodMat);
    base.position.set(-0.55, 0.5, -0.78);
    base.castShadow = true;
    base.receiveShadow = true;
    counterGroup.add(base);

    // Decorative front vertical slats (PS3 architectural polish)
    for (let i = 0; i < 24; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.84, 0.04), darkWoodMat);
      slat.position.set(-2.98 + i * 0.21, 0.5, -0.24);
      slat.receiveShadow = true;
      counterGroup.add(slat);
    }

    // Beveled warm marble countertop
    const top = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.09, 1.24), marbleMat);
    top.position.set(-0.55, 1.045, -0.76);
    top.castShadow = true;
    top.receiveShadow = true;
    counterGroup.add(top);

    // Brass footrail along front
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 4.9, 16), brassMat);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(-0.55, 0.2, -0.1);
    counterGroup.add(rail);

    this.scene.add(counterGroup);

    // Counter surface height reference
    this.counterTopY = 1.09;

    // 1. INTERACTIVE COFFEE GRINDER
    this.grinderGroup = this.buildGrinder(steelMat, darkWoodMat);
    this.grinderGroup.position.set(-2.25, this.counterTopY, -0.82);
    this.scene.add(this.grinderGroup);
    this.registerInteractable(this.grinderGroup, 'grind', 'Mesin Grinder — Kisar biji kopi');

    // 2. INTERACTIVE ESPRESSO MACHINE
    this.espressoGroup = this.buildEspressoMachine(steelMat, brassMat, darkWoodMat);
    this.espressoGroup.position.set(-1.25, this.counterTopY, -0.84);
    this.scene.add(this.espressoGroup);
    this.registerInteractable(this.espressoGroup, 'brew', 'Mesin Espresso — Ekstrak kopi panas');

    // 3. INTERACTIVE MILK PITCHER
    this.pitcherGroup = this.buildMilkPitcher(steelMat);
    this.pitcherGroup.position.set(-0.32, this.counterTopY, -0.74);
    this.scene.add(this.pitcherGroup);
    this.registerInteractable(this.pitcherGroup, 'steam', 'Pitcher Susu — Stim buih susu');

    // 4. INTERACTIVE SERVING CUP & SAUCER
    this.cupGroup = this.buildServingCup();
    this.cupGroup.position.set(0.32, this.counterTopY, -0.62);
    this.scene.add(this.cupGroup);
    this.registerInteractable(this.cupGroup, 'serve', 'Cawan Kopi — Hantar kepada pelanggan');

    // Brass service bell near register edge
    const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.085, 0.025, 24), darkWoodMat);
    bellBase.position.set(0.95, this.counterTopY + 0.012, -0.52);
    const bellDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      brassMat
    );
    bellDome.position.set(0.95, this.counterTopY + 0.022, -0.52);
    const bellPin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 12), brassMat);
    bellPin.position.set(0.95, this.counterTopY + 0.095, -0.52);
    this.scene.add(bellBase, bellDome, bellPin);

    // 5. INTERACTIVE VINTAGE 3D RADIO (on counter right side)
    this.radioGroup = this.buildVintageRadio(woodMat, brassMat);
    this.radioGroup.position.set(1.58, this.counterTopY, -0.82);
    this.radioGroup.rotation.y = -0.34;
    this.scene.add(this.radioGroup);
    this.registerInteractable(this.radioGroup, 'radio', 'Radio Kafe 3D — Main / Henti siaran langsung');

    // Pastry glass cloche on left front corner
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.025, 28), woodMat);
    tray.position.set(-2.82, this.counterTopY + 0.012, -0.58);
    const croissantMat = new THREE.MeshStandardMaterial({ color: 0xc9833a, roughness: 0.72 });
    for (const [cx, cz, ry] of [
      [-0.07, 0.04, 0.3],
      [0.08, -0.04, -0.6],
    ]) {
      const cr = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.026, 12, 18, Math.PI * 1.15), croissantMat);
      cr.position.set(-2.82 + cx, this.counterTopY + 0.05, -0.58 + cz);
      cr.rotation.set(Math.PI / 2, 0, ry);
      cr.castShadow = true;
      this.scene.add(cr);
    }
    const domeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.22,
      roughness: 0.06,
      metalness: 0.02,
      reflectivity: 0.9,
    });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5),
      domeMat
    );
    dome.position.set(-2.82, this.counterTopY + 0.025, -0.58);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), domeMat);
    knob.position.set(-2.82, this.counterTopY + 0.26, -0.58);
    this.scene.add(tray, dome, knob);
  }

  buildGrinder(steelMat, darkWoodMat) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.175, 0.38, 28), steelMat);
    body.position.y = 0.19;
    body.castShadow = true;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.38), darkWoodMat);
    base.position.set(0, 0.03, 0.04);
    base.castShadow = true;

    const chute = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.14), steelMat);
    chute.position.set(0, 0.26, 0.16);
    chute.rotation.x = 0.3;

    // Clear bean hopper with roasted coffee beans
    const beansMat = new THREE.MeshStandardMaterial({ color: 0x3b2011, roughness: 0.88 });
    const hopperBeans = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.072, 0.17, 24), beansMat);
    hopperBeans.position.y = 0.48;

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf9e5c6,
      transparent: true,
      opacity: 0.34,
      roughness: 0.09,
    });
    const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.075, 0.24, 24), glassMat);
    hopper.position.y = 0.51;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.03, 24), darkWoodMat);
    lid.position.y = 0.64;

    g.add(body, base, chute, hopperBeans, hopper, lid);
    return g;
  }

  buildEspressoMachine(steelMat, brassMat, darkWoodMat) {
    const g = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x5c2319, // Classic deep Italian espresso red-brown accent
      metalness: 0.48,
      roughness: 0.26,
    });

    // Main polished chassis
    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.52, 0.52), steelMat);
    mainBody.position.set(0, 0.32, -0.06);
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;

    const sideLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 0.54), bodyMat);
    sideLeft.position.set(-0.42, 0.32, -0.06);
    sideLeft.castShadow = true;
    const sideRight = sideLeft.clone();
    sideRight.position.x = 0.42;

    // Drip tray
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.66), steelMat);
    tray.position.set(0, 0.04, 0.03);
    tray.castShadow = true;
    tray.receiveShadow = true;

    const grilleMat = new THREE.MeshStandardMaterial({ color: 0x262626, metalness: 0.85, roughness: 0.35 });
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.015, 0.2), grilleMat);
    grille.position.set(0, 0.086, 0.22);

    // Top cup warmer rail
    const railBack = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.78, 12), brassMat);
    railBack.rotation.z = Math.PI / 2;
    railBack.position.set(0, 0.63, -0.28);

    // Pressure gauge dial
    const gauge = new THREE.Mesh(
      new THREE.CircleGeometry(0.062, 24),
      new THREE.MeshBasicMaterial({ map: createGaugeTexture() })
    );
    gauge.position.set(0, 0.43, 0.205);

    const gaugeRim = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.008, 10, 24), brassMat);
    gaugeRim.position.set(0, 0.43, 0.206);

    // Brew group heads + portafilter handles
    for (const gx of [-0.21, 0.21]) {
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.09, 24), steelMat);
      head.position.set(gx, 0.3, 0.21);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.2, 16), darkWoodMat);
      handle.rotation.x = Math.PI / 2;
      handle.position.set(gx, 0.27, 0.32);
      g.add(head, handle);

      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.014, 12, 12),
        new THREE.MeshBasicMaterial({ color: gx < 0 ? 0xffae42 : 0x76e088 })
      );
      led.position.set(gx, 0.48, 0.206);
      g.add(led);
    }

    // Steam wand
    const wandPts = [
      new THREE.Vector3(0.32, 0.34, 0.19),
      new THREE.Vector3(0.37, 0.24, 0.26),
      new THREE.Vector3(0.39, 0.13, 0.3),
    ];
    const wandCurve = new THREE.CatmullRomCurve3(wandPts);
    const wand = new THREE.Mesh(new THREE.TubeGeometry(wandCurve, 14, 0.01, 10, false), steelMat);
    g.add(wand);

    // Animated brewing stream
    this.brewStreamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.007, 0.18, 12),
      new THREE.MeshBasicMaterial({ color: 0x3b1b0a })
    );
    this.brewStreamMesh.position.set(-0.21, 0.18, 0.21);
    this.brewStreamMesh.visible = false;

    // Spare porcelain cups warming on top
    const cupMat = new THREE.MeshStandardMaterial({ color: 0xf6eee2, roughness: 0.22 });
    for (const cx of [-0.22, -0.06, 0.12, 0.26]) {
      const mini = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.038, 0.08, 18), cupMat);
      mini.position.set(cx, 0.62, -0.06);
      mini.castShadow = true;
      g.add(mini);
    }

    g.add(mainBody, sideLeft, sideRight, tray, grille, railBack, gauge, gaugeRim, this.brewStreamMesh);
    return g;
  }

  buildMilkPitcher(steelMat) {
    const g = new THREE.Group();
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.082, 0.0),
      new THREE.Vector2(0.09, 0.05),
      new THREE.Vector2(0.072, 0.18),
      new THREE.Vector2(0.08, 0.21),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), steelMat);
    body.castShadow = true;

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.07, 0.18, 0),
      new THREE.Vector3(0.145, 0.15, 0),
      new THREE.Vector3(0.145, 0.06, 0),
      new THREE.Vector3(0.08, 0.035, 0),
    ]);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 16, 0.011, 8, false), steelMat);

    const milkSurface = new THREE.Mesh(
      new THREE.CircleGeometry(0.07, 24),
      new THREE.MeshStandardMaterial({ color: 0xfdf8ef, roughness: 0.2 })
    );
    milkSurface.rotation.x = -Math.PI / 2;
    milkSurface.position.y = 0.18;

    g.add(body, handle, milkSurface);
    return g;
  }

  buildServingCup() {
    const g = new THREE.Group();
    const porcelainMat = new THREE.MeshStandardMaterial({
      color: 0xfaf2e6,
      roughness: 0.18,
      metalness: 0.04,
    });

    // Saucer
    const saucerPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.085, 0.0),
      new THREE.Vector2(0.145, 0.024),
      new THREE.Vector2(0.152, 0.032),
      new THREE.Vector2(0.14, 0.034),
      new THREE.Vector2(0.08, 0.012),
      new THREE.Vector2(0.0, 0.012),
    ];
    const saucer = new THREE.Mesh(new THREE.LatheGeometry(saucerPts, 32), porcelainMat);
    saucer.castShadow = true;
    saucer.receiveShadow = true;

    // Smooth ultra-poly ceramic cup
    const cupPts = [
      new THREE.Vector2(0.0, 0.012),
      new THREE.Vector2(0.058, 0.012),
      new THREE.Vector2(0.088, 0.07),
      new THREE.Vector2(0.095, 0.145),
      new THREE.Vector2(0.087, 0.145),
      new THREE.Vector2(0.079, 0.072),
      new THREE.Vector2(0.052, 0.024),
      new THREE.Vector2(0.0, 0.024),
    ];
    const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 32), porcelainMat);
    cup.castShadow = true;

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.088, 0.125, 0),
      new THREE.Vector3(0.138, 0.115, 0),
      new THREE.Vector3(0.135, 0.068, 0),
      new THREE.Vector3(0.078, 0.052, 0),
    ]);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 18, 0.011, 10, false), porcelainMat);

    // Coffee liquid surface (hidden until brewed)
    this.cupLiquidMat = new THREE.MeshStandardMaterial({
      color: 0x3b1f10,
      roughness: 0.25,
    });
    this.cupLiquidMesh = new THREE.Mesh(new THREE.CircleGeometry(0.083, 28), this.cupLiquidMat);
    this.cupLiquidMesh.rotation.x = -Math.PI / 2;
    this.cupLiquidMesh.position.y = 0.04;
    this.cupLiquidMesh.visible = false;

    g.add(saucer, cup, handle, this.cupLiquidMesh);
    return g;
  }

  buildVintageRadio(woodMat, brassMat) {
    const g = new THREE.Group();

    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.29, 0.24), woodMat);
    cabinet.position.y = 0.155;
    cabinet.castShadow = true;
    cabinet.receiveShadow = true;

    // Brass feet
    for (const fx of [-0.21, 0.21]) {
      for (const fz of [-0.08, 0.08]) {
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.02, 12), brassMat);
        foot.position.set(fx, 0.01, fz);
        g.add(foot);
      }
    }

    // Speaker cloth grille left side
    const grilleBg = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.92 })
    );
    grilleBg.position.set(-0.125, 0.16, 0.122);
    g.add(grilleBg);

    for (let i = 0; i < 6; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.009, 0.008), brassMat);
      bar.position.set(-0.125, 0.09 + i * 0.028, 0.124);
      g.add(bar);
    }

    // Glowing warm amber tuning dial
    this.radioDialMat = new THREE.MeshBasicMaterial({
      map: createRadioDialTexture('ERA FM', '103.3'),
    });
    const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.075), this.radioDialMat);
    dial.position.set(0.13, 0.205, 0.123);

    // Tuning knobs
    for (const kx of [0.07, 0.19]) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.03, 20), brassMat);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(kx, 0.105, 0.132);
      g.add(knob);
    }

    // Status LED
    this.radioLedMat = new THREE.MeshBasicMaterial({ color: 0x6e5440 });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.01, 12, 12), this.radioLedMat);
    led.position.set(0.225, 0.258, 0.123);

    // Telescopic antenna
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.48, 8), brassMat);
    ant.position.set(0.22, 0.51, -0.07);
    ant.rotation.z = -0.18;

    g.add(cabinet, dial, led, ant);
    return g;
  }

  updateRadio3DDial(station) {
    if (!this.radioDialMat) return;
    if (this.radioDialMat.map) this.radioDialMat.map.dispose();
    this.radioDialMat.map = createRadioDialTexture(station.name, station.freq);
    this.radioDialMat.needsUpdate = true;
  }

  updateRadio3DIndicator(status) {
    if (!this.radioLedMat) return;
    if (status === 'live') this.radioLedMat.color.setHex(0x65eb7a);
    else if (status === 'connecting') this.radioLedMat.color.setHex(0xf7c55f);
    else if (status === 'error') this.radioLedMat.color.setHex(0xe86b5e);
    else this.radioLedMat.color.setHex(0x6e5440);
  }

  buildSeatingAndDecor() {
    const woodMat = new THREE.MeshStandardMaterial({
      map: this.textures.walnut.map,
      roughness: 0.58,
    });
    const marbleMat = new THREE.MeshStandardMaterial({
      map: this.textures.marble.map,
      roughness: 0.28,
    });
    const ironMat = new THREE.MeshStandardMaterial({
      color: 0x221b17,
      metalness: 0.72,
      roughness: 0.42,
    });

    // Cozy rug near seating zone
    const rug = new THREE.Mesh(
      new THREE.CircleGeometry(1.75, 40),
      new THREE.MeshStandardMaterial({ color: 0x8f5539, roughness: 0.96 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(2.3, 0.008, 2.2);
    rug.receiveShadow = true;
    this.scene.add(rug);

    // Two round bistro tables + bentwood chairs
    this.buildBistroSet(2.25, 1.95, marbleMat, woodMat, ironMat);
    this.buildBistroSet(-3.15, 2.35, marbleMat, woodMat, ironMat);

    // Potted Fiddle-Leaf Fig Plant in corner
    this.buildFloorPlant(4.35, -1.65);
    this.buildFloorPlant(-4.85, -1.45);
  }

  buildBistroSet(x, z, marbleMat, woodMat, ironMat) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.04, 24), ironMat);
    foot.position.y = 0.02;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.72, 18), ironMat);
    stem.position.y = 0.38;
    stem.castShadow = true;
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.045, 32), marbleMat);
    tableTop.position.y = 0.74;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    g.add(foot, stem, tableTop);

    // Small warm flickering candle on table
    const holder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.038, 0.08, 16),
      new THREE.MeshPhysicalMaterial({ color: 0xffd2a1, transparent: true, opacity: 0.55, roughness: 0.15 })
    );
    holder.position.y = 0.805;
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffdc7e })
    );
    flame.scale.set(0.75, 1.45, 0.75);
    flame.position.y = 0.855;
    this.candleFlames.push(flame);
    g.add(holder, flame);

    // Two chairs facing each other
    for (const [cx, cz, ry] of [
      [-0.86, 0, Math.PI / 2],
      [0.86, 0, -Math.PI / 2],
    ]) {
      const ch = new THREE.Group();
      ch.position.set(cx, 0, cz);
      ch.rotation.y = ry;

      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.05, 22), woodMat);
      seat.position.y = 0.46;
      seat.castShadow = true;
      ch.add(seat);

      for (const [lx, lz] of [
        [-0.14, -0.14],
        [0.14, -0.14],
        [-0.14, 0.14],
        [0.14, 0.14],
      ]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.45, 10), ironMat);
        leg.position.set(lx, 0.225, lz);
        leg.castShadow = true;
        ch.add(leg);
      }

      const back = new THREE.Mesh(
        new THREE.TorusGeometry(0.19, 0.022, 10, 22, Math.PI),
        woodMat
      );
      back.position.set(0, 0.69, -0.2);
      back.castShadow = true;
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 10), woodMat);
      postL.position.set(-0.185, 0.57, -0.2);
      const postR = postL.clone();
      postR.position.x = 0.185;
      ch.add(back, postL, postR);
      g.add(ch);
    }

    this.scene.add(g);
  }

  buildFloorPlant(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.24, 0.48, 22),
      new THREE.MeshStandardMaterial({ color: 0xb97149, roughness: 0.72 })
    );
    pot.position.y = 0.24;
    pot.castShadow = true;
    pot.receiveShadow = true;

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.04, 18),
      new THREE.MeshStandardMaterial({ color: 0x3b2617, roughness: 0.95 })
    );
    soil.position.y = 0.47;

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.042, 1.35, 12),
      new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.9 })
    );
    trunk.position.y = 1.08;
    trunk.castShadow = true;

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x416b3b, roughness: 0.55 });
    for (let i = 0; i < 12; i++) {
      const h = 1.05 + (i / 12) * 0.92;
      const ang = i * 2.15;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), leafMat);
      leaf.scale.set(1.3, 0.18, 0.78);
      leaf.position.set(Math.cos(ang) * 0.24, h, Math.sin(ang) * 0.24);
      leaf.rotation.set(0.35, ang, 0.25);
      leaf.castShadow = true;
      g.add(leaf);
    }

    g.add(pot, soil, trunk);
    this.scene.add(g);
  }

  buildParticles() {
    // Floating golden dust motes in the cafe sunlight
    const count = 90;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 9.5;
      pos[i * 3 + 1] = 0.8 + Math.random() * 3.4;
      pos[i * 3 + 2] = -2 + Math.random() * 6.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffe8bd,
      size: 0.045,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.dustPoints);

    // Pre-allocate steam sprite pool for coffee cup / milk pitcher / espresso wand
    for (let i = 0; i < 24; i++) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.textures.steam,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      sprite.userData = { active: false, age: 0, maxAge: 1.6, vel: new THREE.Vector3(), scaleBase: 0.14 };
      this.scene.add(sprite);
      this.steamParticles.push(sprite);
    }
  }

  emitSteam(origin, count = 1, scaleBase = 0.14, speed = 0.34) {
    let emitted = 0;
    for (const sp of this.steamParticles) {
      if (sp.userData.active) continue;
      sp.userData.active = true;
      sp.userData.age = 0;
      sp.userData.maxAge = 1.1 + Math.random() * 0.7;
      sp.userData.scaleBase = scaleBase;
      sp.userData.vel.set((Math.random() - 0.5) * 0.09, speed + Math.random() * 0.18, (Math.random() - 0.5) * 0.09);
      sp.position.copy(origin);
      sp.scale.setScalar(scaleBase);
      sp.material.opacity = 0.0;
      emitted++;
      if (emitted >= count) break;
    }
  }

  buildGuideRing() {
    const geo = new THREE.TorusGeometry(0.28, 0.018, 12, 36);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffc66e,
      transparent: true,
      opacity: 0.85,
    });
    this.guideRing = new THREE.Mesh(geo, mat);
    this.guideRing.rotation.x = Math.PI / 2;
    this.guideRing.visible = false;
    this.scene.add(this.guideRing);
  }

  registerInteractable(group, key, tooltip) {
    group.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.interactKey = key;
        obj.userData.interactTooltip = tooltip;
        this.interactables.push(obj);
      }
    });
  }

  /* ============================================================================
   *  8. STYLIZED REALISTIC 3D CUSTOMERS
   * ========================================================================== */
  spawnCustomer() {
    const recipe = RECIPES[Math.floor(Math.random() * RECIPES.length)];
    const name = CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)];

    const shirtColors = [0x4c6e78, 0xb55d4c, 0x6a7d52, 0x7c5a4f, 0xd19453, 0x58627a];
    const skinColors = [0xf2cbb0, 0xdeb08c, 0xc7926b, 0xebc2a0];
    const hairColors = [0x261a14, 0x4b3121, 0x1a1412, 0x6b452c];

    const shirtMat = new THREE.MeshStandardMaterial({
      color: shirtColors[Math.floor(Math.random() * shirtColors.length)],
      roughness: 0.82,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: skinColors[Math.floor(Math.random() * skinColors.length)],
      roughness: 0.65,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: hairColors[Math.floor(Math.random() * hairColors.length)],
      roughness: 0.72,
    });
    const pantMat = new THREE.MeshStandardMaterial({ color: 0x2c2827, roughness: 0.88 });

    const g = new THREE.Group();

    // Legs
    for (const lx of [-0.1, 0.1]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.48, 8, 14), pantMat);
      leg.position.set(lx, 0.34, 0);
      leg.castShadow = true;
      g.add(leg);
    }

    // Torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.42, 10, 18), shirtMat);
    torso.position.y = 0.96;
    torso.castShadow = true;
    g.add(torso);

    // Arms
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.38, 8, 12), shirtMat);
    armL.position.set(-0.27, 0.98, 0);
    armL.rotation.z = 0.14;
    armL.castShadow = true;
    const armR = armL.clone();
    armR.position.x = 0.27;
    armR.rotation.z = -0.14;
    g.add(armL, armR);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 20), skinMat);
    head.position.y = 1.48;
    head.castShadow = true;
    g.add(head);

    // Hair cap + optional bun
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.222, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairMat
    );
    hair.position.set(0, 1.5, -0.02);
    g.add(hair);

    if (Math.random() > 0.5) {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), hairMat);
      bun.position.set(0, 1.66, -0.16);
      g.add(bun);
    }

    // Eyes & rosy cheeks facing the counter (-Z)
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1b120e });
    for (const ex of [-0.072, 0.072]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), eyeMat);
      eye.position.set(ex, 1.49, -0.19);
      g.add(eye);
    }
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xe68b80, transparent: true, opacity: 0.45 });
    for (const cx of [-0.115, 0.115]) {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), cheekMat);
      cheek.scale.set(1.2, 0.7, 0.4);
      cheek.position.set(cx, 1.43, -0.18);
      g.add(cheek);
    }

    g.position.set(-4.6, 0, 1.8);
    g.rotation.y = Math.PI; // will lerp toward facing counter
    this.registerInteractable(g, 'serve', `Hantar ${recipe.name} kepada ${name}`);
    this.scene.add(g);

    this.currentCustomer = {
      group: g,
      armR,
      name,
      state: 'entering', // entering | waiting | happy | leaving
      targetPos: new THREE.Vector3(0.32, 0, 0.55),
      exitPos: new THREE.Vector3(4.5, 0, 2.2),
      happyTimer: 0,
    };
    this.currentOrder = recipe;
    this.stepIndex = 0;

    // Reset serving cup
    if (this.cupLiquidMesh) {
      this.cupLiquidMesh.visible = false;
      this.cupLiquidMesh.position.y = 0.04;
    }

    this.updateOrderUI();
  }

  /* ============================================================================
   *  9. GAMEPLAY LOOP & INTERACTIONS
   * ========================================================================== */
  getCurrentStepKey() {
    if (!this.currentCustomer || !this.currentOrder) return null;
    if (this.currentCustomer.state !== 'waiting') return null;
    return this.currentOrder.steps[this.stepIndex] || null;
  }

  handleInteract(key) {
    this.sfx.ensureContext();

    if (key === 'radio') {
      this.radio.toggle();
      return;
    }

    if (this.busyAction) return;

    const expected = this.getCurrentStepKey();
    if (!expected) {
      this.sfx.playSoftBump();
      return;
    }

    if (key !== expected) {
      this.sfx.playSoftBump();
      this.setStepPrompt(
        STEP_LABELS[expected].badge,
        `Belum lagi — ${STEP_LABELS[expected].prompt}`
      );
      return;
    }

    if (key === 'grind') {
      this.sfx.playGrind(1.65);
      this.grinderShake = 1.65;
      this.startAction('grind', 1.65, 'Mengisar biji kopi...', () => {
        this.advanceStep();
      });
    } else if (key === 'brew') {
      this.sfx.playBrew(2.1);
      if (this.brewStreamMesh) this.brewStreamMesh.visible = true;
      if (this.cupLiquidMesh) {
        this.cupLiquidMesh.visible = true;
        this.cupLiquidMat.map = createLatteArtTexture(
          this.currentOrder.needsMilk ? 'espresso' : this.currentOrder.foamStyle
        );
        this.cupLiquidMat.color.setHex(0xffffff);
        this.cupLiquidMat.needsUpdate = true;
      }
      this.startAction('brew', 2.1, 'Mengekstrak espreso panas...', () => {
        if (this.brewStreamMesh) this.brewStreamMesh.visible = false;
        this.advanceStep();
      });
    } else if (key === 'steam') {
      this.sfx.playSteam(1.7);
      this.pitcherTilt = 1.7;
      this.startAction('steam', 1.7, 'Memanaskan & menggebukan susu...', () => {
        if (this.cupLiquidMesh) {
          this.cupLiquidMat.map = createLatteArtTexture(this.currentOrder.foamStyle);
          this.cupLiquidMat.needsUpdate = true;
          this.cupLiquidMesh.position.y = 0.128;
        }
        this.advanceStep();
      });
    } else if (key === 'serve') {
      this.deliverOrder();
    }
  }

  startAction(key, duration, label, onDone) {
    this.busyAction = { key, duration, elapsed: 0, onDone };
    this.hud.actionProgress.classList.remove('hidden');
    this.hud.actionFill.style.width = '0%';
    this.hud.actionLabel.textContent = '0%';
    this.setStepPrompt('MEMBANCUH', label);
  }

  advanceStep() {
    this.sfx.playClick(620);
    this.stepIndex++;
    const next = this.getCurrentStepKey();
    if (next === 'serve') {
      this.sfx.playBell();
    }
    this.updateOrderUI();
  }

  deliverOrder() {
    if (!this.currentCustomer || !this.currentOrder) return;
    const price = this.currentOrder.price;
    const starsEarned = 5.0;

    this.coins += price;
    this.ordersCompleted += 1;
    this.starsTotal += starsEarned;
    saveState({
      coins: this.coins,
      ordersCompleted: this.ordersCompleted,
      starsTotal: this.starsTotal,
    });
    this.updateStatsUI();

    this.sfx.playBell();
    this.sfx.playCoin();

    const popupAnchor = this.currentCustomer.group.position.clone().add(new THREE.Vector3(0, 1.95, 0));
    this.spawnWorldPopup(popupAnchor, `+RM ${price.toFixed(2)}  ⭐`);

    if (this.cupLiquidMesh) this.cupLiquidMesh.visible = false;
    this.currentCustomer.state = 'happy';
    this.currentCustomer.happyTimer = 1.65;
    this.hud.orderCard.classList.add('hidden');
    this.hud.bubble.classList.add('hidden');
    this.setStepPrompt('SYABAS!', `${this.currentCustomer.name} sangat suka ${this.currentOrder.name} anda!`);
  }

  spawnWorldPopup(worldPos, text) {
    const projected = worldPos.clone().project(this.camera);
    const x = (projected.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-projected.y * 0.5 + 0.5) * window.innerHeight;
    const el = document.createElement('div');
    el.className = 'reward-popup';
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    this.hud.popups.appendChild(el);
    setTimeout(() => el.remove(), 1550);
  }

  updateStatsUI() {
    this.hud.coins.textContent = `RM ${this.coins.toFixed(2)}`;
    this.hud.orders.textContent = String(this.ordersCompleted);
    const avg = this.ordersCompleted > 0 ? (this.starsTotal / this.ordersCompleted).toFixed(1) : '0.0';
    this.hud.stars.textContent = avg;
  }

  setStepPrompt(badge, text) {
    this.hud.stepBadge.textContent = badge;
    this.hud.stepText.textContent = text;
  }

  updateOrderUI() {
    if (!this.currentCustomer || !this.currentOrder || this.currentCustomer.state !== 'waiting') {
      this.hud.orderCard.classList.add('hidden');
      this.hud.bubble.classList.add('hidden');
      return;
    }

    const order = this.currentOrder;
    this.hud.orderCard.classList.remove('hidden');
    this.hud.orderPrice.textContent = `RM ${order.price.toFixed(2)}`;
    this.hud.orderIcon.textContent = order.icon;
    this.hud.orderName.textContent = order.name;
    this.hud.orderCustomer.textContent = `Pelanggan: ${this.currentCustomer.name}`;

    this.hud.orderChecklist.innerHTML = '';
    order.steps.forEach((sKey, idx) => {
      const li = document.createElement('li');
      li.className = 'order-step-item';
      if (idx < this.stepIndex) li.classList.add('done');
      else if (idx === this.stepIndex) li.classList.add('active');
      const dot = document.createElement('span');
      dot.className = 'step-dot';
      dot.textContent = idx < this.stepIndex ? '✓' : '';
      const label = document.createElement('span');
      label.textContent = STEP_LABELS[sKey].short;
      li.append(dot, label);
      this.hud.orderChecklist.appendChild(li);
    });

    // Bubble above customer head
    this.hud.bubble.classList.remove('hidden');
    this.hud.bubbleIcon.textContent = order.icon;
    this.hud.bubbleName.textContent = order.name;
    this.hud.bubbleSteps.innerHTML = '';
    order.steps.forEach((_, idx) => {
      const d = document.createElement('span');
      d.className = 'bubble-dot';
      if (idx < this.stepIndex) d.classList.add('done');
      else if (idx === this.stepIndex) d.classList.add('current');
      this.hud.bubbleSteps.appendChild(d);
    });

    const curKey = this.getCurrentStepKey();
    if (curKey && STEP_LABELS[curKey]) {
      this.setStepPrompt(STEP_LABELS[curKey].badge, STEP_LABELS[curKey].prompt);
    }
  }

  /* ============================================================================
   *  10. INPUT EVENTS & CAMERA PRESETS
   * ========================================================================== */
  bindEvents() {
    window.addEventListener('resize', () => this.onResize());

    this.renderer.domElement.addEventListener('pointermove', (e) => {
      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.pointerScreen.x = e.clientX;
      this.pointerScreen.y = e.clientY;
    });

    let downPos = { x: 0, y: 0 };
    this.renderer.domElement.addEventListener('pointerdown', (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    });

    this.renderer.domElement.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 6) return; // Ignore camera orbit drags
      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      const hit = this.pickInteractable();
      if (hit) {
        this.handleInteract(hit.userData.interactKey);
      }
    });

    this.hud.sfxBtn.addEventListener('click', () => {
      const muted = this.sfx.toggleMute();
      this.hud.sfxIcon.textContent = muted ? '🔇' : '🔊';
      this.hud.sfxBtn.classList.toggle('muted', muted);
      if (!muted) this.sfx.playClick(500);
    });

    document.querySelectorAll('.cam-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.cam;
        const preset = CAMERA_PRESETS[key];
        if (!preset) return;
        this.sfx.playClick(430);
        document.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.camLerp = {
          pos: preset.pos.clone(),
          target: preset.target.clone(),
        };
      });
    });
  }

  pickInteractable() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, false);
    if (!hits.length) return null;
    for (const h of hits) {
      if (h.object.visible && h.object.userData.interactKey) {
        return h.object;
      }
    }
    return null;
  }

  onResize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  /* ============================================================================
   *  11. ANIMATION LOOP
   * ========================================================================== */
  animate() {
    requestAnimationFrame(() => this.animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;

    // Smooth camera preset transition
    if (this.camLerp) {
      this.camera.position.lerp(this.camLerp.pos, 0.065);
      this.controls.target.lerp(this.camLerp.target, 0.065);
      if (this.camera.position.distanceTo(this.camLerp.pos) < 0.03) {
        this.camLerp = null;
      }
    }
    this.controls.update();

    // Active brewing / grinding / steaming progress
    if (this.busyAction) {
      this.busyAction.elapsed += dt;
      const pct = Math.min(1, this.busyAction.elapsed / this.busyAction.duration);
      this.hud.actionFill.style.width = `${Math.round(pct * 100)}%`;
      this.hud.actionLabel.textContent = `${Math.round(pct * 100)}%`;

      if (this.busyAction.key === 'brew' && this.cupLiquidMesh) {
        this.cupLiquidMesh.position.y = 0.045 + pct * 0.075;
        if (Math.random() < 0.25) {
          this.emitSteam(new THREE.Vector3(-1.25, this.counterTopY + 0.19, -0.63), 1, 0.12, 0.42);
        }
      }
      if (this.busyAction.key === 'steam' && Math.random() < 0.35) {
        this.emitSteam(new THREE.Vector3(-0.32, this.counterTopY + 0.26, -0.74), 1, 0.16, 0.52);
      }

      if (pct >= 1) {
        const done = this.busyAction.onDone;
        this.busyAction = null;
        this.hud.actionProgress.classList.add('hidden');
        done();
      }
    }

    // Subtle grinder vibration during grind
    if (this.grinderShake > 0) {
      this.grinderShake -= dt;
      this.grinderGroup.position.x = -2.25 + Math.sin(this.elapsed * 58) * 0.008;
      this.grinderGroup.position.z = -0.82 + Math.cos(this.elapsed * 52) * 0.006;
    } else {
      this.grinderGroup.position.set(-2.25, this.counterTopY, -0.82);
    }

    // Milk pitcher subtle tilt while steaming
    if (this.pitcherTilt > 0) {
      this.pitcherTilt -= dt;
      this.pitcherGroup.rotation.z = Math.sin(this.elapsed * 8) * 0.14;
      this.pitcherGroup.position.y = this.counterTopY + 0.05;
    } else {
      this.pitcherGroup.rotation.z *= 0.85;
      this.pitcherGroup.position.y += (this.counterTopY - this.pitcherGroup.position.y) * 0.15;
    }

    // Ambient gentle steam from brewed coffee cup
    if (this.cupLiquidMesh && this.cupLiquidMesh.visible && Math.random() < 0.065) {
      this.emitSteam(new THREE.Vector3(0.32, this.counterTopY + 0.17, -0.62), 1, 0.11, 0.24);
    }

    // Update steam particle pool
    for (const sp of this.steamParticles) {
      if (!sp.userData.active) continue;
      sp.userData.age += dt;
      const t = sp.userData.age / sp.userData.maxAge;
      if (t >= 1) {
        sp.userData.active = false;
        sp.material.opacity = 0;
        continue;
      }
      sp.position.addScaledVector(sp.userData.vel, dt);
      sp.position.x += Math.sin(this.elapsed * 2 + sp.userData.age * 4) * 0.0012;
      const scale = sp.userData.scaleBase * (0.8 + t * 1.9);
      sp.scale.setScalar(scale);
      sp.material.opacity = t < 0.25 ? (t / 0.25) * 0.34 : (1 - (t - 0.25) / 0.75) * 0.34;
    }

    // Subtle floating dust drift
    if (this.dustPoints) {
      this.dustPoints.rotation.y = Math.sin(this.elapsed * 0.08) * 0.04;
      this.dustPoints.position.y = Math.sin(this.elapsed * 0.25) * 0.08;
    }

    // Cozy pendant + candle flicker
    this.candleFlames.forEach((f, i) => {
      f.scale.y = 1.38 + Math.sin(this.elapsed * 11 + i * 2) * 0.16;
    });
    this.pendantLights.forEach((l, i) => {
      l.intensity = 2.05 + Math.sin(this.elapsed * 1.6 + i * 1.4) * 0.08;
    });

    // Update customer lifecycle
    this.updateCustomer(dt);

    // Update floating golden guide ring on next required object
    this.updateGuideRing();

    // Update hover tooltip
    this.updateHover();

    // Project customer speech bubble
    this.updateCustomerBubblePos();

    this.renderer.render(this.scene, this.camera);
  }

  updateCustomer(dt) {
    if (!this.currentCustomer) {
      this.nextCustomerTimer -= dt;
      if (this.nextCustomerTimer <= 0) {
        this.spawnCustomer();
      }
      return;
    }

    const c = this.currentCustomer;
    if (c.state === 'entering') {
      c.group.position.lerp(c.targetPos, dt * 1.75);
      c.group.position.y = Math.abs(Math.sin(this.elapsed * 7.5)) * 0.04;
      c.group.rotation.y = THREE.MathUtils.lerp(c.group.rotation.y, 0.62, dt * 3);
      if (c.group.position.distanceTo(c.targetPos) < 0.09) {
        c.group.position.copy(c.targetPos);
        c.state = 'waiting';
        this.sfx.playBell();
        this.updateOrderUI();
      }
    } else if (c.state === 'waiting') {
      c.group.position.y = Math.sin(this.elapsed * 2.1) * 0.014;
      c.group.rotation.y = 0.62 + Math.sin(this.elapsed * 0.9) * 0.08;
    } else if (c.state === 'happy') {
      c.happyTimer -= dt;
      c.group.position.y = Math.abs(Math.sin(this.elapsed * 8.5)) * 0.1;
      c.armR.rotation.z = -2.4 + Math.sin(this.elapsed * 12) * 0.25;
      if (c.happyTimer <= 0) {
        c.armR.rotation.z = -0.14;
        c.state = 'leaving';
      }
    } else if (c.state === 'leaving') {
      c.group.position.lerp(c.exitPos, dt * 1.55);
      c.group.position.y = Math.abs(Math.sin(this.elapsed * 7.5)) * 0.04;
      c.group.rotation.y = THREE.MathUtils.lerp(c.group.rotation.y, -Math.PI * 0.65, dt * 3);
      if (c.group.position.distanceTo(c.exitPos) < 0.2) {
        // Remove customer meshes from interactables
        this.interactables = this.interactables.filter((m) => !c.group.children.includes(m));
        this.scene.remove(c.group);
        this.currentCustomer = null;
        this.currentOrder = null;
        this.nextCustomerTimer = 1.6;
        this.setStepPrompt('SANTAI', 'Menunggu pelanggan seterusnya...');
      }
    }
  }

  updateGuideRing() {
    const key = this.getCurrentStepKey();
    if (!key || this.busyAction) {
      this.guideRing.visible = false;
      return;
    }
    const map = {
      grind: new THREE.Vector3(-2.25, this.counterTopY + 0.025, -0.82),
      brew: new THREE.Vector3(-1.25, this.counterTopY + 0.025, -0.78),
      steam: new THREE.Vector3(-0.32, this.counterTopY + 0.025, -0.74),
      serve: new THREE.Vector3(0.32, this.counterTopY + 0.025, -0.62),
    };
    const pos = map[key];
    if (!pos) {
      this.guideRing.visible = false;
      return;
    }
    this.guideRing.visible = true;
    this.guideRing.position.copy(pos);
    const pulse = 1 + Math.sin(this.elapsed * 4.5) * 0.14;
    this.guideRing.scale.set(pulse, pulse, 1);
    this.guideRing.material.opacity = 0.52 + Math.sin(this.elapsed * 4.5) * 0.28;
  }

  updateHover() {
    const hit = this.pickInteractable();
    if (hit) {
      document.body.style.cursor = 'pointer';
      this.hud.tooltip.classList.remove('hidden');
      this.hud.tooltip.textContent = hit.userData.interactTooltip;
      this.hud.tooltip.style.left = `${this.pointerScreen.x}px`;
      this.hud.tooltip.style.top = `${this.pointerScreen.y}px`;
    } else {
      document.body.style.cursor = 'grab';
      this.hud.tooltip.classList.add('hidden');
    }
  }

  updateCustomerBubblePos() {
    if (!this.currentCustomer || this.currentCustomer.state !== 'waiting') {
      this.hud.bubble.classList.add('hidden');
      return;
    }
    const anchor = this.currentCustomer.group.position.clone().add(new THREE.Vector3(0, 1.98, 0));
    anchor.project(this.camera);
    if (anchor.z > 1) {
      this.hud.bubble.classList.add('hidden');
      return;
    }
    const x = (anchor.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-anchor.y * 0.5 + 0.5) * window.innerHeight;
    this.hud.bubble.classList.remove('hidden');
    this.hud.bubble.style.left = `${x}px`;
    this.hud.bubble.style.top = `${y}px`;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new CozyCafeApp();
});
