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
const STORAGE_KEY = 'cozy_cafe_3d_state_v2';
const STARTING_COINS = 60.0;
const TABLE_UPGRADE_COST = 45.0;

const STOCK_CONFIG = {
  beans: { label: 'Biji Kopi', icon: '🫘', max: 1000, starter: 260, unit: 'g', refill: 500, cost: 12.0 },
  water: { label: 'Air Mineral', icon: '💧', max: 1000, starter: 520, unit: 'ml', refill: 500, cost: 6.0 },
  milk: { label: 'Susu Segar', icon: '🥛', max: 1000, starter: 380, unit: 'ml', refill: 500, cost: 10.0 },
  vanilla: { label: 'Sirap Vanilla', icon: '🍯', max: 500, starter: 120, unit: 'ml', refill: 250, cost: 9.0 },
};

const RECIPES = [
  {
    id: 'espresso_hot',
    name: 'Espresso',
    icon: '☕',
    price: 7.0,
    temp: 'hot',
    needsMilk: false,
    needsVanilla: false,
    isIced: false,
    liquidColor: 0x2a1409,
    foamStyle: 'espresso',
    cost: { beans: 20, water: 60 },
    steps: ['grind', 'brew', 'serve'],
  },
  {
    id: 'americano_hot',
    name: 'Americano',
    icon: '☕',
    price: 9.0,
    temp: 'hot',
    needsMilk: false,
    needsVanilla: false,
    isIced: false,
    liquidColor: 0x3b1f10,
    foamStyle: 'americano',
    cost: { beans: 20, water: 160 },
    steps: ['grind', 'brew', 'serve'],
  },
  {
    id: 'americano_iced',
    name: 'Iced Americano',
    icon: '🧊',
    price: 10.5,
    temp: 'iced',
    needsMilk: false,
    needsVanilla: false,
    isIced: true,
    liquidColor: 0x45220e,
    foamStyle: 'americano',
    cost: { beans: 20, water: 150 },
    steps: ['grind', 'brew', 'ice', 'serve'],
  },
  {
    id: 'latte_hot',
    name: 'Latte',
    icon: '🥛',
    price: 12.0,
    temp: 'hot',
    needsMilk: true,
    needsVanilla: false,
    isIced: false,
    liquidColor: 0x9b6b43,
    foamStyle: 'latte',
    cost: { beans: 20, water: 60, milk: 160 },
    steps: ['grind', 'brew', 'steam', 'serve'],
  },
  {
    id: 'latte_iced',
    name: 'Iced Latte',
    icon: '🧋',
    price: 13.5,
    temp: 'iced',
    needsMilk: true,
    needsVanilla: false,
    isIced: true,
    liquidColor: 0xb18359,
    foamStyle: 'latte',
    cost: { beans: 20, water: 60, milk: 150 },
    steps: ['grind', 'brew', 'steam', 'ice', 'serve'],
  },
  {
    id: 'cappuccino_hot',
    name: 'Cappuccino',
    icon: '🍵',
    price: 13.0,
    temp: 'hot',
    needsMilk: true,
    needsVanilla: false,
    isIced: false,
    liquidColor: 0xb7895c,
    foamStyle: 'cappuccino',
    cost: { beans: 20, water: 60, milk: 150 },
    steps: ['grind', 'brew', 'steam', 'serve'],
  },
  {
    id: 'vanilla_hot',
    name: 'Vanilla Latte',
    icon: '🍯',
    price: 14.5,
    temp: 'hot',
    needsMilk: true,
    needsVanilla: true,
    isIced: false,
    liquidColor: 0xc29362,
    foamStyle: 'latte',
    cost: { beans: 20, water: 60, milk: 150, vanilla: 30 },
    steps: ['grind', 'brew', 'steam', 'syrup', 'serve'],
  },
  {
    id: 'vanilla_iced',
    name: 'Iced Vanilla Latte',
    icon: '🥤',
    price: 16.0,
    temp: 'iced',
    needsMilk: true,
    needsVanilla: true,
    isIced: true,
    liquidColor: 0xc89a6b,
    foamStyle: 'latte',
    cost: { beans: 20, water: 60, milk: 140, vanilla: 30 },
    steps: ['grind', 'brew', 'steam', 'syrup', 'ice', 'serve'],
  },
];

const STEP_LABELS = {
  grind: {
    badge: 'KISAR',
    short: 'Kisar biji kopi',
    prompt: 'Klik Mesin Grinder untuk mengisar biji kopi.',
  },
  brew: {
    badge: 'EKSTRAK',
    short: 'Ekstrak kopi',
    prompt: 'Klik Mesin Espresso (guna air mineral).',
  },
  steam: {
    badge: 'SUSU',
    short: 'Tambah susu',
    prompt: 'Klik Pitcher Susu untuk susu segar.',
  },
  syrup: {
    badge: 'SIRAP',
    short: 'Pam sirap vanilla',
    prompt: 'Klik Botol Sirap Vanilla untuk perisa vanilla.',
  },
  ice: {
    badge: 'AIS',
    short: 'Tambah kiub ais',
    prompt: 'Klik Bekas Ais untuk minuman sejuk!',
  },
  serve: {
    badge: 'HANTAR',
    short: 'Hantar pesanan',
    prompt: 'Klik Cawan Kopi atau Pelanggan untuk menghantar!',
  },
};

const CUSTOMER_NAMES = [
  'Aina', 'Haziq', 'Sofia', 'Danish', 'Farah',
  'Amir', 'Nadia', 'Irfan', 'Laila', 'Zaki',
  'Hannah', 'Adam', 'Syafiq', 'Maya', 'Rizal',
];

const CAMERA_PRESETS = {
  counter: {
    pos: new THREE.Vector3(-0.04, 2.08, -2.88),
    target: new THREE.Vector3(-0.02, 1.24, 0.45),
  },
  machine: {
    pos: new THREE.Vector3(1.08, 1.72, -1.58),
    target: new THREE.Vector3(1.04, 1.28, 0.02),
  },
  cafe: {
    pos: new THREE.Vector3(-2.65, 2.75, -2.85),
    target: new THREE.Vector3(0.35, 1.12, 2.2),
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
  tex.anisotropy = 2;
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
  const size = 256;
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
  const size = 256;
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
  const size = 256;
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
  const size = 256;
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

function createFabricTexture() {
  const size = 64;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = '#efefef';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(0, y, size, 1);
  }
  for (let x = 0; x < size; x += 2) {
    ctx.fillStyle = x % 4 === 0 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(x, 0, 1, size);
  }
  return finalizeTexture(canvas, { color: true, repeat: [3, 3] });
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
    this.coins = Number.isFinite(saved.coins) ? saved.coins : STARTING_COINS;
    this.ordersCompleted = Number.isFinite(saved.ordersCompleted) ? saved.ordersCompleted : 0;
    this.starsTotal = Number.isFinite(saved.starsTotal) ? saved.starsTotal : 0;
    this.hasExtraTable = Boolean(saved.hasExtraTable);

    // Inventory stock (beans, mineral water, milk, vanilla syrup)
    this.stock = {
      beans: Number.isFinite(saved.stock?.beans) ? saved.stock.beans : STOCK_CONFIG.beans.starter,
      water: Number.isFinite(saved.stock?.water) ? saved.stock.water : STOCK_CONFIG.water.starter,
      milk: Number.isFinite(saved.stock?.milk) ? saved.stock.milk : STOCK_CONFIG.milk.starter,
      vanilla: Number.isFinite(saved.stock?.vanilla) ? saved.stock.vanilla : STOCK_CONFIG.vanilla.starter,
    };

    // Daily Sales Ledger
    this.ledger = saved.ledger && typeof saved.ledger === 'object'
      ? {
          day: Number.isFinite(saved.ledger.day) ? saved.ledger.day : 1,
          entries: Array.isArray(saved.ledger.entries) ? saved.ledger.entries : [],
          history: Array.isArray(saved.ledger.history) ? saved.ledger.history : [],
        }
      : { day: 1, entries: [], history: [] };

    this.lowStockNotified = new Set();
    this.toastTimer = null;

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

    // Multi-customer & seating state
    this.customers = [];
    this.seats = [];
    this.maxQueue = 3;
    this.currentCustomer = null; // Front customer currently ordering at counter
    this.currentOrder = null;
    this.stepIndex = 0;
    this.busyAction = null;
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
    this.syrupPump = 0;
    this.iceBounce = 0;
    this.cupLiquidMesh = null;
    this.cupLiquidMat = null;
    this.cupGroup = null;
    this.icedCupGroup = null;
    this.icedLiquidMat = null;
    this.icedIceGroup = null;
    this.radioLedMat = null;
    this.radioDialMat = null;
    this.guideRing = null;
    this.tableMats = null;

    // HUD refs
    this.hud = {
      day: document.getElementById('stat-day'),
      coins: document.getElementById('stat-coins'),
      orders: document.getElementById('stat-orders'),
      stars: document.getElementById('stat-stars'),
      seats: document.getElementById('stat-seats'),
      seatsWrap: document.getElementById('stat-seats-wrap'),
      stockBtn: document.getElementById('btn-stock-open'),
      stockDot: document.getElementById('stock-alert-dot'),
      stockModal: document.getElementById('stock-modal'),
      stockClose: document.getElementById('btn-stock-close'),
      stockList: document.getElementById('stock-list'),
      buyTableBtn: document.getElementById('btn-buy-table'),
      upgradeSeatDesc: document.getElementById('upgrade-seat-desc'),
      emergencyBox: document.getElementById('emergency-box'),
      emergencyBtn: document.getElementById('btn-emergency-loan'),
      ledgerBtn: document.getElementById('btn-ledger-open'),
      ledgerModal: document.getElementById('ledger-modal'),
      ledgerClose: document.getElementById('btn-ledger-close'),
      ledgerDayLabel: document.getElementById('ledger-day-label'),
      ledgerRevenue: document.getElementById('ledger-revenue'),
      ledgerExpense: document.getElementById('ledger-expense'),
      ledgerProfit: document.getElementById('ledger-profit'),
      ledgerBreakdown: document.getElementById('ledger-breakdown'),
      ledgerTbody: document.getElementById('ledger-tbody'),
      ledgerHistoryWrap: document.getElementById('ledger-history-wrap'),
      ledgerHistoryList: document.getElementById('ledger-history-list'),
      newDayBtn: document.getElementById('btn-new-day'),
      toast: document.getElementById('game-toast'),
      sfxBtn: document.getElementById('btn-sfx-toggle'),
      sfxIcon: document.getElementById('sfx-icon'),
      stepBadge: document.getElementById('step-badge'),
      stepText: document.getElementById('step-text'),
      actionProgress: document.getElementById('action-progress'),
      actionFill: document.getElementById('action-progress-fill'),
      actionLabel: document.getElementById('action-progress-label'),
      orderCard: document.getElementById('order-card'),
      orderPrice: document.getElementById('order-price'),
      orderTempTag: document.getElementById('order-temp-tag'),
      orderServiceTag: document.getElementById('order-service-tag'),
      orderQueueTag: document.getElementById('order-queue-tag'),
      orderIcon: document.getElementById('order-icon'),
      orderName: document.getElementById('order-name'),
      orderCustomer: document.getElementById('order-customer-name'),
      orderChecklist: document.getElementById('order-checklist'),
      bubble: document.getElementById('customer-bubble'),
      bubbleTempTag: document.getElementById('bubble-temp-tag'),
      bubbleServiceTag: document.getElementById('bubble-service-tag'),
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
    this.updateStockAlertUI();
    this.updateSeatsUI();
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
    this.scene.fog = new THREE.FogExp2(0x3a2618, 0.042);
    this._tmpVec = new THREE.Vector3();

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 45);
    this.camera.position.copy(CAMERA_PRESETS.counter.pos);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.container.appendChild(this.renderer.domElement);

    // Lightweight one-time environment map for crisp metallic espresso reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.38;
    pmrem.dispose();

    // Smooth OrbitControls (no azimuth lock so barista POV at -Z works freely; clamped in animate())
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.copy(CAMERA_PRESETS.counter.target);
    this.controls.minDistance = 1.1;
    this.controls.maxDistance = 6.2;
    this.controls.minPolarAngle = 0.45;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.addEventListener('start', () => {
      this.camLerp = null;
    });

    // Warm sunlit lighting rig (1 shadow-casting sun + hemi + 2 compact pendant lights)
    const hemi = new THREE.HemisphereLight(0xffe7c4, 0x4b301f, 0.85);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffdfb0, 2.2);
    sun.position.set(2.8, 5.2, 5.8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 18;
    sun.shadow.camera.left = -6.5;
    sun.shadow.camera.right = 6.5;
    sun.shadow.camera.top = 5.5;
    sun.shadow.camera.bottom = -5.5;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.025;
    this.scene.add(sun);

    const backFill = new THREE.DirectionalLight(0xb8c8dc, 0.32);
    backFill.position.set(-2.5, 3.0, -4.5);
    this.scene.add(backFill);
  }

  buildEnvironment() {
    this.textures = {
      walnut: createWoodPBR({ base: '#6e4527', grain: '#422612', highlight: '#93633c', repeat: [2, 1] }),
      darkWood: createWoodPBR({ base: '#4a2e1a', grain: '#2b190d', highlight: '#6c472c', repeat: [2, 1] }),
      tile: createTilePBR([6, 5]),
      brick: createBrickPBR([4, 2]),
      marble: createMarblePBR([2, 1]),
      steel: createBrushedMetalPBR(),
      steam: createSteamSpriteTexture(),
      fabric: createFabricTexture(),
    };

    // Floor spanning barista zone (-Z) and cafe seating room (+Z)
    const floorMat = new THREE.MeshStandardMaterial({
      map: this.textures.tile.map,
      bumpMap: this.textures.tile.bumpMap,
      bumpScale: 0.015,
      roughnessMap: this.textures.tile.roughnessMap,
      roughness: 0.48,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 9.2), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 1.1);
    floor.receiveShadow = true;
    this.scene.add(floor);

    const brickMat = new THREE.MeshStandardMaterial({
      map: this.textures.brick.map,
      bumpMap: this.textures.brick.bumpMap,
      bumpScale: 0.03,
      roughness: 0.9,
    });
    const plasterMat = new THREE.MeshStandardMaterial({
      color: 0xe6d4bc,
      roughness: 0.88,
    });
    const wainscotMat = new THREE.MeshStandardMaterial({
      map: this.textures.darkWood.map,
      roughness: 0.68,
    });

    // Back wall behind barista (z = -3.4, facing +Z)
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 4.8), brickMat);
    backWall.position.set(0, 2.4, -3.4);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.08, 0.08), wainscotMat);
    backTrim.position.set(0, 0.54, -3.36);
    this.scene.add(backTrim);

    // Side walls (x = +5.6 is barista's LEFT, x = -5.6 is barista's RIGHT)
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 4.8), plasterMat);
    leftWall.rotation.y = -Math.PI / 2;
    leftWall.position.set(5.6, 2.4, 1.1);
    leftWall.receiveShadow = true;
    this.scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 4.8), plasterMat);
    rightWall.rotation.y = Math.PI / 2;
    rightWall.position.set(-5.6, 2.4, 1.1);
    rightWall.receiveShadow = true;
    this.scene.add(rightWall);

    // Front wall across the cafe (z = +5.6, facing -Z toward barista) with sunlit window!
    const frontGroup = new THREE.Group();
    frontGroup.position.set(0, 0, 5.6);
    frontGroup.rotation.y = Math.PI; // local +Z faces -Z (toward barista)

    const fwBot = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.95, 0.2), plasterMat);
    fwBot.position.set(0, 0.475, 0);
    const fwTop = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.95, 0.2), plasterMat);
    fwTop.position.set(0, 4.35, 0);
    const fwLeft = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.95, 0.2), plasterMat);
    fwLeft.position.set(-3.95, 2.42, 0);
    const fwRight = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.95, 0.2), plasterMat);
    fwRight.position.set(4.4, 2.42, 0);
    frontGroup.add(fwBot, fwTop, fwLeft, fwRight);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x3b2415, roughness: 0.58 });
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5, 3.05),
      new THREE.MeshBasicMaterial({ map: createWindowBackdropTexture() })
    );
    backdrop.position.set(0.45, 2.42, -0.28);
    frontGroup.add(backdrop);

    // Lightweight tinted window glass (no transmission pass!)
    const glassPane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.35, 2.92),
      new THREE.MeshBasicMaterial({ color: 0xfff0d4, transparent: true, opacity: 0.08, depthWrite: false })
    );
    glassPane.position.set(0.45, 2.42, 0.02);
    frontGroup.add(glassPane);

    for (const mx of [-2.22, -0.45, 1.35, 3.12]) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.96, 0.22), frameMat);
      mullion.position.set(mx, 2.42, 0.04);
      frontGroup.add(mullion);
    }
    const trans = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.09, 0.22), frameMat);
    trans.position.set(0.45, 2.42, 0.04);
    frontGroup.add(trans);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.08, 0.36), frameMat);
    sill.position.set(0.45, 0.96, 0.08);
    frontGroup.add(sill);

    this.scene.add(frontGroup);

    // Soft golden sunbeam shaft across the cafe room
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffd79e,
      transparent: true,
      opacity: 0.04,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 5.2), beamMat);
    beam.position.set(-0.35, 1.85, 3.35);
    beam.rotation.x = 0.58;
    this.scene.add(beam);

    // Ceiling & 3 exposed timber beams
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(11.4, 9.2),
      new THREE.MeshStandardMaterial({ color: 0x2c1b11, roughness: 0.92 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 4.78, 1.1);
    this.scene.add(ceiling);

    for (const bz of [-1.2, 1.2, 3.6]) {
      const bm = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.2, 0.24), wainscotMat);
      bm.position.set(0, 4.68, bz);
      this.scene.add(bm);
    }

    // Cafe Menu Chalkboard on the FRONT wall (visible directly from barista POV!)
    const boardGroup = new THREE.Group();
    boardGroup.position.set(3.9, 2.55, 5.46);
    boardGroup.rotation.y = Math.PI;
    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.48, 0.07), wainscotMat);
    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.18, 1.32),
      new THREE.MeshStandardMaterial({ map: createMenuBoardTexture(), roughness: 0.85 })
    );
    boardFace.position.z = 0.04;
    boardGroup.add(boardFrame, boardFace);
    this.scene.add(boardGroup);

    // Shelves on the LEFT wall (+X, facing -X inward, visible from barista POV)
    for (const sy of [1.72, 2.34]) {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 2.4), wainscotMat);
      shelf.position.set(5.42, sy, 1.9);
      this.scene.add(shelf);
    }
    this.populateShelves();

    // Pendant lamps over counter (2 PointLights for crisp warm lighting & low GPU cost)
    this.buildPendantLamp(-1.45, 0.0, true);
    this.buildPendantLamp(0.0, 0.0, false);
    this.buildPendantLamp(1.45, 0.0, true);
  }

  populateShelves() {
    const jarGlassMat = new THREE.MeshStandardMaterial({
      color: 0xfff5e6,
      transparent: true,
      opacity: 0.34,
      roughness: 0.12,
    });
    const beanMat = new THREE.MeshStandardMaterial({ color: 0x3b2213, roughness: 0.85 });
    const lidMat = new THREE.MeshStandardMaterial({ color: 0xc28f4e, roughness: 0.35, metalness: 0.72 });

    // Coffee bean jars on upper shelf (along Z on left wall x=5.42)
    for (let i = 0; i < 3; i++) {
      const jz = 1.05 + i * 0.42;
      const beans = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.15, 10), beanMat);
      beans.position.set(5.4, 2.45, jz);
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.25, 10), jarGlassMat);
      glass.position.set(5.4, 2.5, jz);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.035, 10), lidMat);
      lid.position.set(5.4, 2.64, jz);
      this.scene.add(beans, glass, lid);
    }

    // Stacked mugs
    const mugColors = [0xf4e8d8, 0x9b6b43, 0x627c68];
    mugColors.forEach((col, i) => {
      const mug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.052, 0.1, 10),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
      );
      mug.position.set(5.4, 2.42 + (i === 2 ? 0.1 : 0), 2.45 + (i % 2) * 0.18);
      this.scene.add(mug);
    });

    // Syrup bottles on lower shelf (no transmission!)
    const syrupPalette = [0xa65322, 0xd4a45a, 0x6f3c21, 0x768952];
    syrupPalette.forEach((col, i) => {
      const bMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.22, metalness: 0.08 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.052, 0.26, 8), bMat);
      body.position.set(5.4, 1.88, 1.0 + i * 0.24);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.08, 6), lidMat);
      cap.position.set(5.4, 2.04, 1.0 + i * 0.24);
      this.scene.add(body, cap);
    });

    // Small shelf plant
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.075, 0.16, 10),
      new THREE.MeshStandardMaterial({ color: 0xb76a43, roughness: 0.72 })
    );
    pot.position.set(5.4, 1.83, 2.38);
    this.scene.add(pot);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x4b7444, roughness: 0.65 });
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 5), leafMat);
      leaf.scale.set(1.2, 0.45, 0.85);
      leaf.position.set(5.4 + Math.cos(ang) * 0.08, 1.96 + (i % 2) * 0.04, 2.38 + Math.sin(ang) * 0.08);
      this.scene.add(leaf);
    }
  }

  buildPendantLamp(x, z, withLight = true) {
    const cordMat = new THREE.MeshStandardMaterial({ color: 0x1b130e, roughness: 0.6 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc99652, roughness: 0.3, metalness: 0.82 });
    const shadeMat = new THREE.MeshStandardMaterial({
      color: 0x2f2119,
      roughness: 0.4,
      metalness: 0.4,
      side: THREE.DoubleSide,
    });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe5b4 });

    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1.75, 6), cordMat);
    cord.position.set(x, 3.85, z);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.09, 10), brassMat);
    cap.position.set(x, 2.98, z);

    const shadePts = [
      new THREE.Vector2(0.045, 0.16),
      new THREE.Vector2(0.14, 0.1),
      new THREE.Vector2(0.26, -0.04),
    ];
    const shade = new THREE.Mesh(new THREE.LatheGeometry(shadePts, 14), shadeMat);
    shade.position.set(x, 2.82, z);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), bulbMat);
    bulb.position.set(x, 2.8, z);

    if (withLight) {
      const light = new THREE.PointLight(0xffcb80, 2.0, 6.4, 1.5);
      light.position.set(x, 2.6, z);
      this.pendantLights.push(light);
      this.scene.add(light);
    }

    this.scene.add(cord, cap, shade, bulb);
  }

  buildCounterAndAppliances() {
    const woodMat = new THREE.MeshStandardMaterial({
      map: this.textures.walnut.map,
      bumpMap: this.textures.walnut.bumpMap,
      bumpScale: 0.02,
      roughness: 0.64,
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
      map: this.textures.darkWood.map,
      roughness: 0.68,
    });
    const marbleMat = new THREE.MeshStandardMaterial({
      map: this.textures.marble.map,
      roughness: 0.28,
      metalness: 0.05,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      map: this.textures.steel.map,
      metalness: 0.88,
      roughness: 0.24,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xcf9b53,
      metalness: 0.84,
      roughness: 0.28,
    });

    // Espresso Bar Counter centered at (0, y, 0): barista side = -Z, customer side = +Z
    const counterGroup = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.0, 1.02), woodMat);
    base.position.set(0, 0.5, 0);
    base.castShadow = true;
    base.receiveShadow = true;
    counterGroup.add(base);

    // Lightweight wood trim pilasters on customer-facing outer edge (+Z)
    for (let i = 0; i < 6; i++) {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.04), darkWoodMat);
      pilaster.position.set(-2.35 + i * 0.94, 0.5, 0.52);
      counterGroup.add(pilaster);
    }

    // Beveled warm marble countertop
    const top = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.09, 1.2), marbleMat);
    top.position.set(0, 1.045, 0);
    top.castShadow = true;
    top.receiveShadow = true;
    counterGroup.add(top);

    // Brass footrail on customer side (+Z)
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 4.9, 8), brassMat);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, 0.2, 0.64);
    counterGroup.add(rail);

    this.scene.add(counterGroup);
    this.counterTopY = 1.09;

    // Barista POV left-to-right (+X is LEFT on screen, -X is RIGHT on screen).
    // All appliances rotated Math.PI so their front faces -Z (toward the barista!).

    // 1. INTERACTIVE COFFEE GRINDER (far left of barista)
    this.grinderBasePos = new THREE.Vector3(1.62, this.counterTopY, -0.04);
    this.grinderGroup = this.buildGrinder(steelMat, darkWoodMat);
    this.grinderGroup.position.copy(this.grinderBasePos);
    this.grinderGroup.rotation.y = Math.PI;
    this.scene.add(this.grinderGroup);
    this.registerInteractable(this.grinderGroup, 'grind', 'Mesin Grinder — Kisar biji kopi');

    // 2. INTERACTIVE ESPRESSO MACHINE (mid-left, gauge & portafilters facing barista!)
    this.espressoGroup = this.buildEspressoMachine(steelMat, brassMat, darkWoodMat);
    this.espressoGroup.position.set(0.74, this.counterTopY, -0.06);
    this.espressoGroup.rotation.y = Math.PI;
    this.scene.add(this.espressoGroup);
    this.registerInteractable(this.espressoGroup, 'brew', 'Mesin Espresso — Ekstrak kopi (air mineral)');

    // 3. INTERACTIVE MILK PITCHER (center)
    this.pitcherBasePos = new THREE.Vector3(-0.04, this.counterTopY, -0.06);
    this.pitcherGroup = this.buildMilkPitcher(steelMat);
    this.pitcherGroup.position.copy(this.pitcherBasePos);
    this.pitcherGroup.rotation.y = Math.PI;
    this.scene.add(this.pitcherGroup);
    this.registerInteractable(this.pitcherGroup, 'steam', 'Pitcher Susu — Tambah susu segar');

    // 4. INTERACTIVE VANILLA SYRUP BOTTLE
    this.syrupBasePos = new THREE.Vector3(-0.42, this.counterTopY, -0.09);
    this.syrupGroup = this.buildVanillaSyrupBottle(brassMat);
    this.syrupGroup.position.copy(this.syrupBasePos);
    this.syrupGroup.rotation.y = Math.PI;
    this.scene.add(this.syrupGroup);
    this.registerInteractable(this.syrupGroup, 'syrup', 'Sirap Vanilla — Pam perisa vanilla');

    // 5. INTERACTIVE ICE BUCKET
    this.iceBasePos = new THREE.Vector3(-0.38, this.counterTopY, 0.25);
    this.iceGroup = this.buildIceBucket(steelMat);
    this.iceGroup.position.copy(this.iceBasePos);
    this.scene.add(this.iceGroup);
    this.registerInteractable(this.iceGroup, 'ice', 'Bekas Ais — Tambah kiub ais');

    // 6. INTERACTIVE SERVING SPOT (Hot porcelain cup OR Iced tumbler!)
    this.cupBasePos = new THREE.Vector3(-0.88, this.counterTopY, 0.08);
    this.cupGroup = this.buildServingCup();
    this.cupGroup.position.copy(this.cupBasePos);
    this.cupGroup.rotation.y = Math.PI;
    this.scene.add(this.cupGroup);
    this.registerInteractable(this.cupGroup, 'serve', 'Cawan Kopi — Hantar kepada pelanggan');

    this.icedCupGroup = this.buildIcedTumbler();
    this.icedCupGroup.position.copy(this.cupBasePos);
    this.icedCupGroup.visible = false;
    this.scene.add(this.icedCupGroup);
    this.registerInteractable(this.icedCupGroup, 'serve', 'Cawan Ais — Hantar kepada pelanggan');

    // Brass service bell
    const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.082, 0.024, 12), darkWoodMat);
    bellBase.position.set(-1.3, this.counterTopY + 0.012, 0.16);
    const bellDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      brassMat
    );
    bellDome.position.set(-1.3, this.counterTopY + 0.022, 0.16);
    const bellPin = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.028, 6), brassMat);
    bellPin.position.set(-1.3, this.counterTopY + 0.09, 0.16);
    this.scene.add(bellBase, bellDome, bellPin);

    // 7. INTERACTIVE VINTAGE 3D RADIO (barista's right side, angled inward toward barista!)
    this.radioGroup = this.buildVintageRadio(woodMat, brassMat);
    this.radioGroup.position.set(-1.76, this.counterTopY, -0.06);
    this.radioGroup.rotation.y = Math.PI - 0.36;
    this.scene.add(this.radioGroup);
    this.registerInteractable(this.radioGroup, 'radio', 'Radio Kafe 3D — Main / Henti siaran langsung');

    // Pastry cloche (far left corner of bar, lightweight glass)
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.024, 14), woodMat);
    tray.position.set(2.32, this.counterTopY + 0.012, 0.12);
    const croissantMat = new THREE.MeshStandardMaterial({ color: 0xc9833a, roughness: 0.72 });
    for (const [cx, cz, ry] of [
      [-0.06, 0.04, 0.3],
      [0.07, -0.04, -0.6],
    ]) {
      const cr = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.024, 6, 10, Math.PI * 1.15), croissantMat);
      cr.position.set(2.32 + cx, this.counterTopY + 0.048, 0.12 + cz);
      cr.rotation.set(Math.PI / 2, 0, ry);
      this.scene.add(cr);
    }
    const domeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.2,
      roughness: 0.1,
    });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.5),
      domeMat
    );
    dome.position.set(2.32, this.counterTopY + 0.024, 0.12);
    this.scene.add(tray, dome);
  }

  buildGrinder(steelMat, darkWoodMat) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.38, 12), steelMat);
    body.position.y = 0.19;
    body.castShadow = true;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.38), darkWoodMat);
    base.position.set(0, 0.03, 0.04);

    const chute = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.14), steelMat);
    chute.position.set(0, 0.26, 0.16);
    chute.rotation.x = 0.3;

    const beansMat = new THREE.MeshStandardMaterial({ color: 0x3b2011, roughness: 0.88 });
    const hopperBeans = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.072, 0.17, 12), beansMat);
    hopperBeans.position.y = 0.48;

    const hopper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.138, 0.075, 0.24, 12),
      new THREE.MeshStandardMaterial({ color: 0xf9e5c6, transparent: true, opacity: 0.32, roughness: 0.12 })
    );
    hopper.position.y = 0.51;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.142, 0.03, 12), darkWoodMat);
    lid.position.y = 0.64;

    g.add(body, base, chute, hopperBeans, hopper, lid);
    return g;
  }

  buildEspressoMachine(steelMat, brassMat, darkWoodMat) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x5c2319, metalness: 0.45, roughness: 0.28 });

    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.52, 0.52), steelMat);
    mainBody.position.set(0, 0.32, -0.06);
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;

    const sideLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 0.54), bodyMat);
    sideLeft.position.set(-0.42, 0.32, -0.06);
    const sideRight = sideLeft.clone();
    sideRight.position.x = 0.42;

    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.66), steelMat);
    tray.position.set(0, 0.04, 0.03);
    tray.receiveShadow = true;

    const grille = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.015, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x262626, metalness: 0.8, roughness: 0.38 })
    );
    grille.position.set(0, 0.086, 0.22);

    const railBack = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.78, 8), brassMat);
    railBack.rotation.z = Math.PI / 2;
    railBack.position.set(0, 0.63, -0.28);

    const gauge = new THREE.Mesh(
      new THREE.CircleGeometry(0.062, 14),
      new THREE.MeshBasicMaterial({ map: createGaugeTexture() })
    );
    gauge.position.set(0, 0.43, 0.205);

    const gaugeRim = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.008, 6, 14), brassMat);
    gaugeRim.position.set(0, 0.43, 0.206);

    for (const gx of [-0.21, 0.21]) {
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.09, 12), steelMat);
      head.position.set(gx, 0.3, 0.21);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.2, 8), darkWoodMat);
      handle.rotation.x = Math.PI / 2;
      handle.position.set(gx, 0.27, 0.32);
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.014, 6, 6),
        new THREE.MeshBasicMaterial({ color: gx < 0 ? 0xffae42 : 0x76e088 })
      );
      led.position.set(gx, 0.48, 0.206);
      g.add(head, handle, led);
    }

    const wandCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.32, 0.34, 0.19),
      new THREE.Vector3(0.37, 0.24, 0.26),
      new THREE.Vector3(0.39, 0.13, 0.3),
    ]);
    const wand = new THREE.Mesh(new THREE.TubeGeometry(wandCurve, 8, 0.01, 6, false), steelMat);
    g.add(wand);

    this.brewStreamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.007, 0.18, 6),
      new THREE.MeshBasicMaterial({ color: 0x3b1b0a })
    );
    this.brewStreamMesh.position.set(-0.21, 0.18, 0.21);
    this.brewStreamMesh.visible = false;

    const cupMat = new THREE.MeshStandardMaterial({ color: 0xf6eee2, roughness: 0.25 });
    for (const cx of [-0.22, -0.06, 0.14]) {
      const mini = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.038, 0.08, 10), cupMat);
      mini.position.set(cx, 0.62, -0.06);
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
      new THREE.Vector2(0.088, 0.06),
      new THREE.Vector2(0.072, 0.18),
      new THREE.Vector2(0.08, 0.21),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), steelMat);
    body.castShadow = true;

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.07, 0.18, 0),
      new THREE.Vector3(0.142, 0.14, 0),
      new THREE.Vector3(0.142, 0.06, 0),
      new THREE.Vector3(0.08, 0.035, 0),
    ]);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 8, 0.011, 6, false), steelMat);

    const milkSurface = new THREE.Mesh(
      new THREE.CircleGeometry(0.07, 12),
      new THREE.MeshStandardMaterial({ color: 0xfdf8ef, roughness: 0.2 })
    );
    milkSurface.rotation.x = -Math.PI / 2;
    milkSurface.position.y = 0.18;

    g.add(body, handle, milkSurface);
    return g;
  }

  buildServingCup() {
    const g = new THREE.Group();
    const porcelainMat = new THREE.MeshStandardMaterial({ color: 0xfaf2e6, roughness: 0.2, metalness: 0.04 });

    const saucerPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.085, 0.0),
      new THREE.Vector2(0.15, 0.028),
      new THREE.Vector2(0.08, 0.012),
      new THREE.Vector2(0.0, 0.012),
    ];
    const saucer = new THREE.Mesh(new THREE.LatheGeometry(saucerPts, 16), porcelainMat);
    saucer.receiveShadow = true;

    const cupPts = [
      new THREE.Vector2(0.0, 0.012),
      new THREE.Vector2(0.058, 0.012),
      new THREE.Vector2(0.09, 0.08),
      new THREE.Vector2(0.095, 0.145),
      new THREE.Vector2(0.086, 0.145),
      new THREE.Vector2(0.052, 0.024),
      new THREE.Vector2(0.0, 0.024),
    ];
    const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 16), porcelainMat);
    cup.castShadow = true;

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.088, 0.125, 0),
      new THREE.Vector3(0.136, 0.11, 0),
      new THREE.Vector3(0.132, 0.068, 0),
      new THREE.Vector3(0.078, 0.052, 0),
    ]);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 8, 0.011, 6, false), porcelainMat);

    this.cupLiquidMat = new THREE.MeshStandardMaterial({ color: 0x3b1f10, roughness: 0.25 });
    this.cupLiquidMesh = new THREE.Mesh(new THREE.CircleGeometry(0.083, 14), this.cupLiquidMat);
    this.cupLiquidMesh.rotation.x = -Math.PI / 2;
    this.cupLiquidMesh.position.y = 0.04;
    this.cupLiquidMesh.visible = false;

    g.add(saucer, cup, handle, this.cupLiquidMesh);
    return g;
  }

  buildVanillaSyrupBottle(brassMat) {
    const g = new THREE.Group();
    const amberMat = new THREE.MeshStandardMaterial({ color: 0xb9742a, roughness: 0.24, metalness: 0.08 });
    const labelMat = new THREE.MeshStandardMaterial({ color: 0xf7ebd6, roughness: 0.85 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.058, 0.24, 10), amberMat);
    body.position.y = 0.12;
    body.castShadow = true;

    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.059, 0.059, 0.1, 10, 1, true), labelMat);
    label.position.y = 0.115;

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.052, 0.075, 8), amberMat);
    neck.position.y = 0.275;

    const pumpStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.06, 8), brassMat);
    pumpStem.position.y = 0.34;
    const pumpHead = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.018, 0.075), brassMat);
    pumpHead.position.set(0, 0.375, 0.02);

    g.add(body, label, neck, pumpStem, pumpHead);
    return g;
  }

  buildIceBucket(steelMat) {
    const g = new THREE.Group();
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.088, 0.15, 12), steelMat);
    bucket.position.y = 0.075;
    bucket.castShadow = true;

    const iceMat = new THREE.MeshStandardMaterial({ color: 0xdff2ff, roughness: 0.18, metalness: 0.05 });
    for (const [ix, iy, iz, ry] of [
      [-0.032, 0.155, -0.02, 0.3],
      [0.032, 0.16, -0.015, -0.4],
      [0.0, 0.158, 0.035, 0.6],
      [-0.015, 0.18, 0.005, 0.9],
      [0.025, 0.178, 0.025, -0.7],
    ]) {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.042, 0.046), iceMat);
      cube.position.set(ix, iy, iz);
      cube.rotation.set(0.25, ry, 0.18);
      g.add(cube);
    }

    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.012, 0.1), steelMat);
    scoop.position.set(0.048, 0.185, 0.01);
    scoop.rotation.set(0.55, 0.25, 0);
    g.add(bucket, scoop);
    return g;
  }

  buildIcedTumbler() {
    const g = new THREE.Group();
    const cupMat = new THREE.MeshStandardMaterial({
      color: 0xeff8ff,
      transparent: true,
      opacity: 0.42,
      roughness: 0.12,
    });
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.055, 0.21, 12), cupMat);
    glass.position.y = 0.105;
    glass.castShadow = true;

    this.icedLiquidMat = new THREE.MeshStandardMaterial({ color: 0x5c3018, roughness: 0.25 });
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.05, 0.145, 10), this.icedLiquidMat);
    liquid.position.y = 0.08;
    liquid.visible = false;
    this.icedLiquidMesh = liquid;

    // Floating ice cubes (shown after ice step)
    const iceGroup = new THREE.Group();
    const iceMat = new THREE.MeshStandardMaterial({ color: 0xe9f7ff, roughness: 0.18 });
    for (const [ix, iz, ry] of [
      [-0.022, -0.015, 0.3],
      [0.024, -0.012, -0.5],
      [0.0, 0.024, 0.8],
    ]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.032, 0.036), iceMat);
      c.position.set(ix, 0.145, iz);
      c.rotation.set(0.2, ry, 0.15);
      iceGroup.add(c);
    }
    iceGroup.visible = false;
    this.icedIceGroup = iceGroup;

    // Caramel straw
    const straw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.28, 6),
      new THREE.MeshStandardMaterial({ color: 0xd99b52, roughness: 0.5 })
    );
    straw.position.set(0.018, 0.165, 0);
    straw.rotation.z = -0.14;

    g.add(liquid, iceGroup, glass, straw);
    return g;
  }

  buildVintageRadio(woodMat, brassMat) {
    const g = new THREE.Group();

    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.29, 0.24), woodMat);
    cabinet.position.y = 0.155;
    cabinet.castShadow = true;

    const grilleBg = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.92 })
    );
    grilleBg.position.set(-0.125, 0.16, 0.122);
    g.add(grilleBg);

    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.01, 0.008), brassMat);
      bar.position.set(-0.125, 0.1 + i * 0.038, 0.124);
      g.add(bar);
    }

    this.radioDialMat = new THREE.MeshBasicMaterial({
      map: createRadioDialTexture('ERA FM', '103.3'),
    });
    const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.078), this.radioDialMat);
    dial.position.set(0.13, 0.205, 0.123);

    for (const kx of [0.07, 0.19]) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.028, 10), brassMat);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(kx, 0.105, 0.132);
      g.add(knob);
    }

    this.radioLedMat = new THREE.MeshBasicMaterial({ color: 0x6e5440 });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), this.radioLedMat);
    led.position.set(0.225, 0.258, 0.123);

    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.45, 5), brassMat);
    ant.position.set(0.22, 0.5, -0.07);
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
    this.tableMats = {
      wood: new THREE.MeshStandardMaterial({ map: this.textures.walnut.map, roughness: 0.6 }),
      marble: new THREE.MeshStandardMaterial({ map: this.textures.marble.map, roughness: 0.3 }),
      iron: new THREE.MeshStandardMaterial({ color: 0x221b17, metalness: 0.7, roughness: 0.45 }),
    };

    // Woven rug in cafe seating room (+Z, visible beyond counter)
    const rug = new THREE.Mesh(
      new THREE.CircleGeometry(1.65, 18),
      new THREE.MeshStandardMaterial({ color: 0x8f5539, roughness: 0.96 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(2.3, 0.008, 3.05);
    rug.receiveShadow = true;
    this.scene.add(rug);

    this.buildBistroSet(2.3, 3.05, this.tableMats.marble, this.tableMats.wood, this.tableMats.iron);
    this.buildBistroSet(-2.65, 3.15, this.tableMats.marble, this.tableMats.wood, this.tableMats.iron);

    if (this.hasExtraTable) {
      this.buildBistroSet(-0.15, 4.18, this.tableMats.marble, this.tableMats.wood, this.tableMats.iron);
    }

    this.buildFloorPlant(4.45, 4.45);
    this.buildFloorPlant(-4.55, 4.45);
  }

  buildBistroSet(x, z, marbleMat, woodMat, ironMat) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.04, 12), ironMat);
    foot.position.y = 0.02;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.72, 8), ironMat);
    stem.position.y = 0.38;
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.045, 14), marbleMat);
    tableTop.position.y = 0.74;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    g.add(foot, stem, tableTop);

    // Small warm flickering candle
    const holder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.038, 0.08, 8),
      new THREE.MeshStandardMaterial({ color: 0xffd2a1, transparent: true, opacity: 0.65, roughness: 0.2 })
    );
    holder.position.y = 0.805;
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffdc7e })
    );
    flame.scale.set(0.75, 1.45, 0.75);
    flame.position.y = 0.855;
    this.candleFlames.push(flame);
    g.add(holder, flame);

    // Two lightweight bentwood chairs registered as Dine-In seats
    for (const [cx, cz, ry, cupDx] of [
      [-0.86, 0, Math.PI / 2, -0.32],
      [0.86, 0, -Math.PI / 2, 0.32],
    ]) {
      const ch = new THREE.Group();
      ch.position.set(cx, 0, cz);
      ch.rotation.y = ry;

      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.05, 12), woodMat);
      seat.position.y = 0.46;
      seat.castShadow = true;
      ch.add(seat);

      for (const [lx, lz] of [
        [-0.14, -0.14],
        [0.14, -0.14],
        [-0.14, 0.14],
        [0.14, 0.14],
      ]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.45, 6), ironMat);
        leg.position.set(lx, 0.225, lz);
        ch.add(leg);
      }

      const back = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 6, 12, Math.PI), woodMat);
      back.position.set(0, 0.69, -0.2);
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 6), woodMat);
      postL.position.set(-0.185, 0.57, -0.2);
      const postR = postL.clone();
      postR.position.x = 0.185;
      ch.add(back, postL, postR);
      g.add(ch);

      // Register world-space seat facing table center (face is on local -Z)
      const worldSeatPos = new THREE.Vector3(x + cx, 0, z + cz);
      const faceAngle = cx < 0 ? -Math.PI / 2 : Math.PI / 2;
      this.seats.push({
        id: this.seats.length + 1,
        pos: worldSeatPos,
        rotY: faceAngle,
        tableCupPos: new THREE.Vector3(x + cupDx, 0.765, z),
        occupiedBy: null,
        tableCupMesh: null,
      });
    }

    this.scene.add(g);
  }

  buildFloorPlant(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.24, 0.48, 10),
      new THREE.MeshStandardMaterial({ color: 0xb97149, roughness: 0.72 })
    );
    pot.position.y = 0.24;
    pot.castShadow = true;

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.04, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b2617, roughness: 0.95 })
    );
    soil.position.y = 0.47;

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.042, 1.3, 6),
      new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.9 })
    );
    trunk.position.y = 1.06;

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x416b3b, roughness: 0.58 });
    for (let i = 0; i < 7; i++) {
      const h = 1.12 + (i / 7) * 0.85;
      const ang = i * 2.2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), leafMat);
      leaf.scale.set(1.3, 0.2, 0.8);
      leaf.position.set(Math.cos(ang) * 0.24, h, Math.sin(ang) * 0.24);
      leaf.rotation.set(0.32, ang, 0.22);
      g.add(leaf);
    }

    g.add(pot, soil, trunk);
    this.scene.add(g);
  }

  buildParticles() {
    const count = 36;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 9.2;
      pos[i * 3 + 1] = 0.9 + Math.random() * 3.2;
      pos[i * 3 + 2] = -0.5 + Math.random() * 5.6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffe8bd,
      size: 0.05,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.dustPoints);

    // Compact steam sprite pool (12 sprites)
    for (let i = 0; i < 12; i++) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.textures.steam,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      sprite.userData = { active: false, age: 0, maxAge: 1.4, vel: new THREE.Vector3(), scaleBase: 0.14 };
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
      sp.userData.maxAge = 1.0 + Math.random() * 0.6;
      sp.userData.scaleBase = scaleBase;
      sp.userData.vel.set((Math.random() - 0.5) * 0.08, speed + Math.random() * 0.16, (Math.random() - 0.5) * 0.08);
      sp.position.copy(origin);
      sp.scale.setScalar(scaleBase);
      sp.material.opacity = 0.0;
      emitted++;
      if (emitted >= count) break;
    }
  }

  buildGuideRing() {
    const geo = new THREE.TorusGeometry(0.28, 0.018, 6, 20);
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
   *  8. LIGHTWEIGHT SEMI-REALISTIC HUMAN CUSTOMERS (ReadyPlayerMe-style rig, ~0 KB extra assets)
   * ========================================================================== */
  spawnCustomer() {
    const recipe = RECIPES[Math.floor(Math.random() * RECIPES.length)];
    const name = CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)];

    const shirtColors = [0x4c6e78, 0xb55d4c, 0x6a7d52, 0x7c5a4f, 0xd19453, 0x4f5f7a, 0x8d5b6c];
    const outerColors = [0x2d3238, 0x5c4636, 0x3b4d3f, 0x6b5a4d, 0x364152];
    const pantColors = [0x2a2c33, 0x3b3531, 0x26323f, 0x4a433d];
    const skinColors = [0xf0c7a8, 0xddb08b, 0xc7926b, 0xe8bc99];
    const hairColors = [0x231712, 0x432b1c, 0x181311, 0x5f3d26];
    const shoeColors = [0x2c2420, 0x5e4231, 0xdad5cd, 0x313840];

    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const fabricMap = this.textures.fabric;
    const isLongSleeve = Math.random() > 0.35;
    const hasJacket = Math.random() > 0.4;
    const hairStyle = Math.floor(Math.random() * 4); // 0: crop, 1: bob, 2: low bun, 3: side quiff

    const shirtMat = new THREE.MeshStandardMaterial({ color: pick(shirtColors), map: fabricMap, roughness: 0.88 });
    const outerMat = new THREE.MeshStandardMaterial({ color: hasJacket ? pick(outerColors) : shirtMat.color.getHex(), map: fabricMap, roughness: 0.85 });
    const pantMat = new THREE.MeshStandardMaterial({ color: pick(pantColors), map: fabricMap, roughness: 0.9 });
    const skinMat = new THREE.MeshStandardMaterial({ color: pick(skinColors), roughness: 0.72, metalness: 0.0 });
    const hairMat = new THREE.MeshStandardMaterial({ color: pick(hairColors), roughness: 0.76 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: pick(shoeColors), roughness: 0.65 });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0xe9e2d8, roughness: 0.85 });
    const lipMat = new THREE.MeshBasicMaterial({ color: 0x9c5548 });
    const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xfaf7f2 });
    const irisMat = new THREE.MeshBasicMaterial({ color: 0x2a1b14 });
    const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const browMat = new THREE.MeshBasicMaterial({ color: hairMat.color.getHex() });

    const g = new THREE.Group();
    const scaleH = 0.96 + Math.random() * 0.07; // Subtle natural height variation
    g.scale.setScalar(scaleH);

    // ── Hips / Pelvis ────────────────────────────────────────────────────────
    const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.162, 0.16, 10), pantMat);
    hips.position.y = 0.87;
    hips.scale.set(1.06, 1.0, 0.72);
    g.add(hips);

    // ── Articulated Legs (Left = -X, Right = +X) ─────────────────────────────
    const buildLeg = (sx) => {
      const hipPivot = new THREE.Group();
      hipPivot.position.set(sx * 0.092, 0.84, 0);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.056, 0.42, 8), pantMat);
      thigh.position.y = -0.21;
      thigh.scale.set(1.0, 1.0, 0.94);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.042, 0.37, 8), pantMat);
      shin.position.y = -0.59;

      // Clean sneaker/loafer facing -Z
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.068, 0.21), shoeMat);
      shoe.position.set(0, -0.79, -0.042);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.022, 0.22), soleMat);
      sole.position.set(0, -0.825, -0.042);

      hipPivot.add(thigh, shin, shoe, sole);
      return hipPivot;
    };
    const legL = buildLeg(-1);
    const legR = buildLeg(1);
    g.add(legL, legR);

    // ── Sculpted Torso (realistic waist → ribcage → broad shoulders) ─────────
    const torsoPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.145, 0.0),
      new THREE.Vector2(0.132, 0.14), // natural waist taper
      new THREE.Vector2(0.168, 0.31), // chest/ribcage
      new THREE.Vector2(0.195, 0.43), // shoulder width
      new THREE.Vector2(0.115, 0.49), // trapezius slope
      new THREE.Vector2(0.058, 0.5),  // neck base
    ];
    const torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 10), outerMat);
    torsoMesh.position.y = 0.9;
    torsoMesh.scale.set(1.02, 1.0, 0.65);
    torsoMesh.castShadow = true;
    g.add(torsoMesh);

    // Neckline collar ring
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.013, 5, 10), shirtMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.385;
    g.add(collar);

    // ── Neck ─────────────────────────────────────────────────────────────────
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.125, 8), skinMat);
    neck.position.set(0, 1.435, -0.005);
    g.add(neck);

    // ── Articulated Arms (Seamless shoulder cap + upper + elbow + forearm + hand) ──
    const buildArm = (sx) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(sx * 0.186, 1.32, 0);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 6), outerMat);
      cap.scale.set(0.95, 0.9, 0.85);
      shoulder.add(cap);

      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.042, 0.25, 8), outerMat);
      upper.position.y = -0.125;
      shoulder.add(upper);

      const elbow = new THREE.Group();
      elbow.position.y = -0.25;
      shoulder.add(elbow);

      const elbowCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.04, 6, 5),
        isLongSleeve ? outerMat : skinMat
      );
      elbow.add(elbowCap);

      const fore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.031, 0.23, 8),
        isLongSleeve ? outerMat : skinMat
      );
      fore.position.y = -0.115;
      elbow.add(fore);

      if (isLongSleeve) {
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.033, 0.025, 8), shirtMat);
        cuff.position.y = -0.22;
        elbow.add(cuff);
      }

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 6), skinMat);
      hand.scale.set(0.75, 1.22, 1.0);
      hand.position.set(0, -0.265, -0.005);
      elbow.add(hand);

      const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.022, 2, 5), skinMat);
      thumb.position.set(-sx * 0.022, -0.255, -0.02);
      thumb.rotation.x = 0.5;
      elbow.add(thumb);

      shoulder.rotation.z = sx * 0.06;
      elbow.rotation.x = -0.22;
      return { shoulder, elbow };
    };
    const armL = buildArm(-1);
    const armR = buildArm(1);
    g.add(armL.shoulder, armR.shoulder);

    // ── Semi-Realistic Sculpted Head (Jaw → Cheek → Forehead → Crown) ────────
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.465, -0.008);
    g.add(headGroup);

    const headPts = [
      new THREE.Vector2(0.0, 0.0),       // chin tip
      new THREE.Vector2(0.056, 0.018),   // jaw bottom
      new THREE.Vector2(0.089, 0.072),   // jaw angle / cheek
      new THREE.Vector2(0.099, 0.135),   // cheekbone / temple
      new THREE.Vector2(0.096, 0.195),   // forehead
      new THREE.Vector2(0.07, 0.238),    // upper skull
      new THREE.Vector2(0.0, 0.252),     // crown
    ];
    const headMesh = new THREE.Mesh(new THREE.LatheGeometry(headPts, 12), skinMat);
    headMesh.scale.set(0.95, 1.0, 1.06);
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    // Subtle ears
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 5), skinMat);
      ear.scale.set(0.45, 1.22, 0.8);
      ear.position.set(sx * 0.095, 0.114, 0.012);
      headGroup.add(ear);
    }

    // Small sculpted nose facing -Z
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.042, 5), skinMat);
    nose.position.set(0, 0.094, -0.106);
    nose.rotation.x = -Math.PI * 0.42;
    headGroup.add(nose);

    // Layered human eyes (clean natural size, sclera + dark iris + catchlight)
    const eyeNodes = [];
    for (const sx of [-1, 1]) {
      const eWrap = new THREE.Group();
      eWrap.position.set(sx * 0.036, 0.122, -0.102);
      eWrap.rotation.y = -sx * 0.24;

      const sclera = new THREE.Mesh(new THREE.CircleGeometry(0.014, 8), eyeWhiteMat);
      sclera.scale.set(1.25, 0.8, 1);
      sclera.rotation.y = Math.PI;

      const iris = new THREE.Mesh(new THREE.CircleGeometry(0.0088, 8), irisMat);
      iris.position.z = -0.001;
      iris.rotation.y = Math.PI;

      const catchlight = new THREE.Mesh(new THREE.CircleGeometry(0.003, 6), catchMat);
      catchlight.position.set(sx * 0.0025, 0.0028, -0.002);
      catchlight.rotation.y = Math.PI;

      eWrap.add(sclera, iris, catchlight);
      headGroup.add(eWrap);
      eyeNodes.push(eWrap);

      // Soft thin eyebrow right above eye, clear of hairline
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.029, 0.0045, 0.008), browMat);
      brow.position.set(sx * 0.036, 0.146, -0.102);
      brow.rotation.z = sx * -0.08;
      brow.rotation.y = -sx * 0.18;
      headGroup.add(brow);
    }

    // Subtle soft cheek warmth
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xe28d82, transparent: true, opacity: 0.18 });
    for (const sx of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.022, 6), cheekMat);
      cheek.position.set(sx * 0.056, 0.086, -0.092);
      cheek.rotation.y = Math.PI - sx * 0.42;
      headGroup.add(cheek);
    }

    // Natural gentle smile below nose
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.004, 4, 8, Math.PI), lipMat);
    smile.position.set(0, 0.056, -0.094);
    smile.rotation.z = Math.PI;
    smile.rotation.x = 0.18;
    headGroup.add(smile);

    // ── Solid Seamless Low-Poly Hair (zero forehead gap, zero headband rim) ──
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.112, 12, 9), hairMat);
    hairCrown.scale.set(0.96, 0.72, 1.08);
    hairCrown.position.set(0, 0.2, 0.012);
    headGroup.add(hairCrown);

    // Rounded back skull hair covering down to nape behind the ears
    const hairNape = new THREE.Mesh(new THREE.SphereGeometry(0.102, 10, 7), hairMat);
    hairNape.scale.set(0.94, 0.96, 0.85);
    hairNape.position.set(0, 0.132, 0.048);
    headGroup.add(hairNape);

    if (hairStyle === 1) {
      // Layered bob — smooth curved locks tucked behind temples
      for (const sx of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.11, 4, 7), hairMat);
        side.scale.set(0.75, 1.0, 1.15);
        side.position.set(sx * 0.092, 0.102, 0.034);
        side.rotation.z = sx * 0.12;
        headGroup.add(side);
      }
    } else if (hairStyle === 2) {
      // Low bun at back nape
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.054, 8, 7), hairMat);
      bun.position.set(0, 0.132, 0.135);
      headGroup.add(bun);
    } else if (hairStyle === 3) {
      // Subtle modern top wave / quiff blended right into crown
      const quiff = new THREE.Mesh(new THREE.SphereGeometry(0.078, 9, 6), hairMat);
      quiff.scale.set(1.18, 0.44, 0.82);
      quiff.position.set(0.014, 0.252, -0.025);
      quiff.rotation.z = -0.14;
      headGroup.add(quiff);
    }

    // Spawn randomly from cafe room entrance side (+Z)
    g.position.set(3.2 + Math.random() * 1.1, 0, 3.8 + Math.random() * 0.7);
    g.rotation.y = 0.85;

    const serviceType = Math.random() < 0.62 ? 'dinein' : 'takeaway';

    g.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.interactKey = 'serve';
        obj.userData.interactTooltip = `Hantar ${recipe.name} kepada ${name}`;
        obj.userData.ownerCustomer = g;
        this.interactables.push(obj);
      }
    });
    this.scene.add(g);

    const customer = {
      group: g,
      headGroup,
      armL,
      armR,
      legL,
      legR,
      eyeNodes,
      torsoMesh,
      name,
      order: recipe,
      serviceType, // 'dinein' | 'takeaway'
      state: 'queued', // queued | waiting | happy | to_seat | sitting | waiting_seat | leaving
      targetPos: new THREE.Vector3(-0.22, 0, 1.24),
      exitPos: new THREE.Vector3(-4.2, 0, 4.0),
      seat: null,
      sipTimer: 0,
      seatWaitTimer: 0,
      happyTimer: 0,
      blinkTimer: 2.0 + Math.random() * 2.5,
      blinkPhase: 0,
      handCup: null,
    };

    this.customers.push(customer);
    this.assignQueuePositions();

    // Activate immediately if nobody is at the front
    if (!this.currentCustomer) {
      this.activateNextCustomer();
    } else {
      this.updateOrderUI();
    }
  }

  getQueueCustomers() {
    return this.customers.filter((c) => c.state === 'queued' || c.state === 'waiting');
  }

  assignQueuePositions() {
    const queue = this.getQueueCustomers();
    const spots = [
      new THREE.Vector3(-0.22, 0, 1.24),
      new THREE.Vector3(0.42, 0, 2.05),
      new THREE.Vector3(1.05, 0, 2.75),
    ];
    queue.forEach((c, idx) => {
      const spot = spots[Math.min(idx, spots.length - 1)];
      c.targetPos.copy(spot);
      if (idx === 0 && !this.currentCustomer) {
        this.currentCustomer = c;
        this.currentOrder = c.order;
        this.stepIndex = 0;
        this.prepareServingVessel(c.order);
      }
    });
  }

  activateNextCustomer() {
    const queue = this.getQueueCustomers();
    if (queue.length === 0) {
      this.currentCustomer = null;
      this.currentOrder = null;
      this.stepIndex = 0;
      this.hideServingLiquids();
      this.updateOrderUI();
      this.setStepPrompt('SANTAI', 'Menunggu pelanggan seterusnya...');
      return;
    }
    this.assignQueuePositions();
    const front = queue[0];
    this.currentCustomer = front;
    this.currentOrder = front.order;
    this.stepIndex = 0;
    this.prepareServingVessel(front.order);
    this.updateOrderUI();
  }

  hideServingLiquids() {
    if (this.cupLiquidMesh) {
      this.cupLiquidMesh.visible = false;
      this.cupLiquidMesh.position.y = 0.04;
    }
    if (this.icedLiquidMesh) {
      this.icedLiquidMesh.visible = false;
    }
    if (this.icedIceGroup) {
      this.icedIceGroup.visible = false;
    }
  }

  prepareServingVessel(order) {
    this.hideServingLiquids();
    if (!this.cupGroup || !this.icedCupGroup) return;
    const isIced = Boolean(order && order.isIced);
    this.cupGroup.visible = !isIced;
    this.icedCupGroup.visible = isIced;
  }

  /* ============================================================================
   *  9. STOCK, LEDGER & GAMEPLAY LOOP
   * ========================================================================== */
  saveGame() {
    saveState({
      coins: this.coins,
      ordersCompleted: this.ordersCompleted,
      starsTotal: this.starsTotal,
      hasExtraTable: this.hasExtraTable,
      stock: this.stock,
      ledger: this.ledger,
    });
  }

  showToast(message, isInfo = false, duration = 4200) {
    if (!this.hud.toast) return;
    this.hud.toast.textContent = message;
    this.hud.toast.classList.toggle('info', isInfo);
    this.hud.toast.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.hud.toast.classList.add('hidden');
    }, duration);
  }

  getStockRatio(key) {
    const cfg = STOCK_CONFIG[key];
    return cfg ? Math.max(0, Math.min(1, this.stock[key] / cfg.max)) : 0;
  }

  hasLowStock() {
    return Object.keys(STOCK_CONFIG).some((k) => this.getStockRatio(k) <= 0.1);
  }

  updateStockAlertUI() {
    const anyLow = this.hasLowStock();
    if (this.hud.stockDot) {
      this.hud.stockDot.classList.toggle('hidden', !anyLow);
    }
    // Check newly low items and emit toast alert at <= 10%
    for (const key of Object.keys(STOCK_CONFIG)) {
      const pct = this.getStockRatio(key);
      if (pct <= 0.1) {
        if (!this.lowStockNotified.has(key)) {
          this.lowStockNotified.add(key);
          this.showToast(`⚠️ Stok ${STOCK_CONFIG[key].label} tinggal ${Math.round(pct * 100)}%! Sila beli stok.`);
        }
      } else {
        this.lowStockNotified.delete(key);
      }
    }
  }

  consumeStock(key, amount) {
    if (!STOCK_CONFIG[key]) return true;
    if (this.stock[key] < amount) {
      this.sfx.playSoftBump();
      this.showToast(`❌ Stok ${STOCK_CONFIG[key].label} tidak mencukupi! Buka panel Stok untuk beli.`);
      this.openStockModal();
      return false;
    }
    this.stock[key] = Math.max(0, this.stock[key] - amount);
    this.updateStockAlertUI();
    this.saveGame();
    if (!this.hud.stockModal.classList.contains('hidden')) {
      this.renderStockModal();
    }
    return true;
  }

  recordLedger(label, type, amount, meta = {}) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    this.ledger.entries.unshift({
      time: `${hh}:${mm}`,
      label,
      type, // 'Jualan' | 'Stok' | 'Naik Taraf' | 'Bantuan'
      amount,
      temp: meta.temp || null,
      service: meta.service || null,
    });
    if (this.ledger.entries.length > 80) {
      this.ledger.entries.length = 80;
    }
    this.saveGame();
    if (!this.hud.ledgerModal.classList.contains('hidden')) {
      this.renderLedgerModal();
    }
  }

  computeLedgerTotals(entries = this.ledger.entries) {
    let revenue = 0;
    let expense = 0;
    let orders = 0;
    let hot = 0;
    let iced = 0;
    let dineIn = 0;
    let takeaway = 0;
    for (const e of entries) {
      if (e.amount >= 0 && e.type === 'Jualan') {
        revenue += e.amount;
        orders += 1;
        if (e.temp === 'iced') iced++;
        else hot++;
        if (e.service === 'dinein') dineIn++;
        else takeaway++;
      } else if (e.amount < 0) {
        expense += Math.abs(e.amount);
      }
    }
    return { revenue, expense, profit: revenue - expense, orders, hot, iced, dineIn, takeaway };
  }

  buyStock(key) {
    const cfg = STOCK_CONFIG[key];
    if (!cfg) return;
    if (this.stock[key] >= cfg.max) {
      this.showToast(`${cfg.label} sudah penuh!`, true);
      return;
    }
    if (this.coins < cfg.cost) {
      this.sfx.playSoftBump();
      this.showToast(`Wang tidak cukup untuk beli ${cfg.label} (RM ${cfg.cost.toFixed(2)}).`);
      return;
    }
    this.coins -= cfg.cost;
    this.stock[key] = Math.min(cfg.max, this.stock[key] + cfg.refill);
    this.sfx.playCoin();
    this.recordLedger(`Beli ${cfg.label} (+${cfg.refill}${cfg.unit})`, 'Stok', -cfg.cost);
    this.updateStatsUI();
    this.updateStockAlertUI();
    this.renderStockModal();
    this.showToast(`✅ ${cfg.label} ditambah (+${cfg.refill}${cfg.unit}).`, true, 2600);
  }

  buyExtraTable() {
    if (this.hasExtraTable) return;
    if (this.coins < TABLE_UPGRADE_COST) {
      this.sfx.playSoftBump();
      this.showToast(`Perlukan RM ${TABLE_UPGRADE_COST.toFixed(2)} untuk tambah meja bistro.`);
      return;
    }
    this.coins -= TABLE_UPGRADE_COST;
    this.hasExtraTable = true;
    this.buildBistroSet(-0.15, 4.18, this.tableMats.marble, this.tableMats.wood, this.tableMats.iron);
    this.recordLedger('Meja Bistro #3 (+2 Kerusi)', 'Naik Taraf', -TABLE_UPGRADE_COST);
    this.sfx.playBell();
    this.updateStatsUI();
    this.updateSeatsUI();
    this.renderStockModal();
    this.showToast('🪑 Meja Bistro baharu dipasang! Kapasiti kini 6 kerusi.', true, 4000);
  }

  takeEmergencyLoan() {
    if (this.coins >= 6) return;
    this.coins += 30;
    this.recordLedger('Bantuan Modal Kecemasan', 'Bantuan', 30);
    this.sfx.playCoin();
    this.updateStatsUI();
    this.renderStockModal();
    this.showToast('💵 Bantuan modal RM 30.00 ditambah.', true, 3200);
  }

  closeCurrentDay() {
    const totals = this.computeLedgerTotals();
    this.ledger.history.unshift({
      day: this.ledger.day,
      ...totals,
    });
    if (this.ledger.history.length > 14) this.ledger.history.length = 14;
    this.ledger.day += 1;
    this.ledger.entries = [];
    this.saveGame();
    this.updateStatsUI();
    this.renderLedgerModal();
    this.sfx.playBell();
    this.showToast(`📒 Hari ${this.ledger.day - 1} ditutup! Untung bersih: RM ${totals.profit.toFixed(2)}. Selamat datang Hari ${this.ledger.day}!`, true, 4500);
  }

  openStockModal() {
    this.hud.ledgerModal.classList.add('hidden');
    this.renderStockModal();
    this.hud.stockModal.classList.remove('hidden');
  }

  openLedgerModal() {
    this.hud.stockModal.classList.add('hidden');
    this.renderLedgerModal();
    this.hud.ledgerModal.classList.remove('hidden');
  }

  renderStockModal() {
    this.hud.stockList.innerHTML = '';
    for (const [key, cfg] of Object.entries(STOCK_CONFIG)) {
      const val = Math.round(this.stock[key]);
      const pct = Math.round(this.getStockRatio(key) * 100);
      const isLow = pct <= 10;

      const row = document.createElement('div');
      row.className = 'stock-row' + (isLow ? ' low' : '');

      const info = document.createElement('div');
      const top = document.createElement('div');
      top.className = 'stock-row-top';
      top.innerHTML = `<span>${cfg.icon} ${cfg.label}${isLow ? '<span class="stock-badge-low">≤10% HAMPIR HABIS</span>' : ''}</span><span>${val}/${cfg.max}${cfg.unit} (${pct}%)</span>`;

      const track = document.createElement('div');
      track.className = 'stock-bar-track';
      const fill = document.createElement('div');
      fill.className = 'stock-bar-fill';
      fill.style.width = `${pct}%`;
      track.appendChild(fill);
      info.append(top, track);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'modal-action-btn';
      btn.textContent = val >= cfg.max ? 'Penuh' : `+${cfg.refill}${cfg.unit} • RM ${cfg.cost.toFixed(2)}`;
      btn.disabled = val >= cfg.max || this.coins < cfg.cost;
      btn.addEventListener('click', () => this.buyStock(key));

      row.append(info, btn);
      this.hud.stockList.appendChild(row);
    }

    const totalSeats = this.seats.length;
    this.hud.upgradeSeatDesc.textContent = this.hasExtraTable
      ? `Semua meja dipasang (${totalSeats} kerusi / 3 meja).`
      : `Kapasiti semasa: ${totalSeats} kerusi (2 meja).`;
    this.hud.buyTableBtn.disabled = this.hasExtraTable || this.coins < TABLE_UPGRADE_COST;
    this.hud.buyTableBtn.textContent = this.hasExtraTable ? 'Sudah Dipasang' : `Beli • RM ${TABLE_UPGRADE_COST.toFixed(2)}`;

    const canAffordAny = this.coins >= 6;
    this.hud.emergencyBox.classList.toggle('hidden', canAffordAny);
  }

  renderLedgerModal() {
    const totals = this.computeLedgerTotals();
    this.hud.ledgerDayLabel.textContent = `Hari ${this.ledger.day} • Rekod jualan & perbelanjaan stok`;
    this.hud.ledgerRevenue.textContent = `RM ${totals.revenue.toFixed(2)}`;
    this.hud.ledgerExpense.textContent = `RM ${totals.expense.toFixed(2)}`;
    this.hud.ledgerProfit.textContent = `${totals.profit >= 0 ? '' : '-'}RM ${Math.abs(totals.profit).toFixed(2)}`;
    this.hud.ledgerProfit.className = 'kpi-value ' + (totals.profit >= 0 ? 'positive' : 'negative');
    this.hud.ledgerBreakdown.innerHTML = `${totals.hot} Panas • ${totals.iced} Ais<br/>${totals.dineIn} Dine-In • ${totals.takeaway} Bungkus`;

    this.hud.ledgerTbody.innerHTML = '';
    if (this.ledger.entries.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="4" style="text-align:center;color:rgba(248,239,228,0.55);padding:14px;">Belum ada transaksi untuk Hari ${this.ledger.day}.</td>`;
      this.hud.ledgerTbody.appendChild(tr);
    } else {
      for (const e of this.ledger.entries) {
        const tr = document.createElement('tr');
        const cls = e.amount >= 0 ? 'pos' : 'neg';
        const sign = e.amount >= 0 ? '+' : '-';
        tr.innerHTML = `<td>${e.time}</td><td>${e.label}</td><td>${e.type}</td><td class="num ${cls}">${sign}RM ${Math.abs(e.amount).toFixed(2)}</td>`;
        this.hud.ledgerTbody.appendChild(tr);
      }
    }

    if (this.ledger.history.length > 0) {
      this.hud.ledgerHistoryWrap.classList.remove('hidden');
      this.hud.ledgerHistoryList.innerHTML = '';
      for (const h of this.ledger.history) {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `<span><strong>Hari ${h.day}</strong> (${h.orders} cawan: ${h.dineIn} Dine-In / ${h.takeaway} Bungkus)</span><span style="font-family:var(--font-mono);color:${h.profit >= 0 ? 'var(--success)' : 'var(--danger)'}">RM ${h.profit.toFixed(2)}</span>`;
        this.hud.ledgerHistoryList.appendChild(div);
      }
    } else {
      this.hud.ledgerHistoryWrap.classList.add('hidden');
    }
  }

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

    const order = this.currentOrder;
    if (key === 'grind') {
      if (!this.consumeStock('beans', order.cost.beans || 20)) return;
      this.sfx.playGrind(1.5);
      this.grinderShake = 1.5;
      this.startAction('grind', 1.5, 'Mengisar biji kopi...', () => {
        this.advanceStep();
      });
    } else if (key === 'brew') {
      if (!this.consumeStock('water', order.cost.water || 60)) return;
      this.sfx.playBrew(1.85);
      if (this.brewStreamMesh) this.brewStreamMesh.visible = true;
      if (order.isIced && this.icedLiquidMesh) {
        this.icedLiquidMesh.visible = true;
        this.icedLiquidMat.color.setHex(order.needsMilk ? 0x5c3018 : order.liquidColor);
      } else if (this.cupLiquidMesh) {
        this.cupLiquidMesh.visible = true;
        this.cupLiquidMat.map = createLatteArtTexture(
          order.needsMilk ? 'espresso' : order.foamStyle
        );
        this.cupLiquidMat.color.setHex(0xffffff);
        this.cupLiquidMat.needsUpdate = true;
      }
      this.startAction('brew', 1.85, 'Mengekstrak kopi (air mineral)...', () => {
        if (this.brewStreamMesh) this.brewStreamMesh.visible = false;
        this.advanceStep();
      });
    } else if (key === 'steam') {
      if (!this.consumeStock('milk', order.cost.milk || 150)) return;
      this.sfx.playSteam(1.45);
      this.pitcherTilt = 1.45;
      this.startAction('steam', 1.45, order.isIced ? 'Menuang susu sejuk...' : 'Menstim susu segar...', () => {
        if (order.isIced && this.icedLiquidMat) {
          this.icedLiquidMat.color.setHex(order.liquidColor);
        } else if (this.cupLiquidMesh) {
          this.cupLiquidMat.map = createLatteArtTexture(order.foamStyle);
          this.cupLiquidMat.needsUpdate = true;
          this.cupLiquidMesh.position.y = 0.128;
        }
        this.advanceStep();
      });
    } else if (key === 'syrup') {
      if (!this.consumeStock('vanilla', order.cost.vanilla || 30)) return;
      this.sfx.playClick(740);
      this.syrupPump = 0.9;
      this.startAction('syrup', 0.9, 'Mengepam sirap vanilla...', () => {
        this.advanceStep();
      });
    } else if (key === 'ice') {
      this.sfx.playClick(980);
      this.iceBounce = 0.9;
      this.startAction('ice', 0.9, 'Menambah kiub ais sejuk...', () => {
        if (this.icedIceGroup) this.icedIceGroup.visible = true;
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

  createMiniCup(isIced = false) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: isIced ? 0xe7f5ff : 0xfaf2e6,
      transparent: isIced,
      opacity: isIced ? 0.65 : 1,
      roughness: 0.25,
    });
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.04, isIced ? 0.14 : 0.095, 8), mat);
    cup.position.y = isIced ? 0.07 : 0.048;
    g.add(cup);
    if (isIced) {
      const straw = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005, 0.005, 0.19, 5),
        new THREE.MeshStandardMaterial({ color: 0xd99b52 })
      );
      straw.position.set(0.012, 0.11, 0);
      straw.rotation.z = -0.15;
      g.add(straw);
    }
    return g;
  }

  deliverOrder() {
    const c = this.currentCustomer;
    const order = this.currentOrder;
    if (!c || !order) return;

    const price = order.price;
    this.coins += price;
    this.ordersCompleted += 1;
    this.starsTotal += 5.0;

    const tagText = `${order.name} (${c.serviceType === 'dinein' ? 'Dine-In' : 'Bungkus'})`;
    this.recordLedger(tagText, 'Jualan', price, { temp: order.temp, service: c.serviceType });
    this.updateStatsUI();

    this.sfx.playBell();
    this.sfx.playCoin();

    const popupAnchor = c.group.position.clone().add(new THREE.Vector3(0, 1.95, 0));
    this.spawnWorldPopup(popupAnchor, `+RM ${price.toFixed(2)}  ${order.isIced ? '🧊' : '🔥'}`);

    this.hideServingLiquids();
    this.prepareServingVessel(null);

    // Attach small cup to customer hand when takeaway
    if (c.serviceType === 'takeaway') {
      const handCup = this.createMiniCup(order.isIced);
      handCup.position.set(0, -0.26, -0.05);
      c.armL.elbow.add(handCup);
      c.handCup = handCup;
    }

    c.state = 'happy';
    c.happyTimer = 1.25;
    this.hud.orderCard.classList.add('hidden');
    this.hud.bubble.classList.add('hidden');
    this.setStepPrompt(
      'SYABAS!',
      c.serviceType === 'dinein'
        ? `${c.name} menuju ke kerusi untuk menikmati ${order.name}.`
        : `${c.name} gembira membawa pulang ${order.name}!`
    );

    // Advance next waiting customer right away
    this.currentCustomer = null;
    this.currentOrder = null;
    this.stepIndex = 0;
    setTimeout(() => this.activateNextCustomer(), 350);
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
    if (this.hud.day) this.hud.day.textContent = `Hari ${this.ledger.day}`;
    this.hud.coins.textContent = `RM ${this.coins.toFixed(2)}`;
    this.hud.orders.textContent = String(this.ordersCompleted);
    const avg = this.ordersCompleted > 0 ? (this.starsTotal / this.ordersCompleted).toFixed(1) : '0.0';
    this.hud.stars.textContent = avg;
  }

  updateSeatsUI() {
    const used = this.seats.filter((s) => s.occupiedBy).length;
    const total = this.seats.length;
    if (this.hud.seats) this.hud.seats.textContent = `${used}/${total}`;
    if (this.hud.seatsWrap) this.hud.seatsWrap.classList.toggle('warn', used >= total && total > 0);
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
    const c = this.currentCustomer;
    const waitingMore = Math.max(0, this.getQueueCustomers().length - 1);

    this.hud.orderCard.classList.remove('hidden');
    this.hud.orderPrice.textContent = `RM ${order.price.toFixed(2)}`;
    this.hud.orderIcon.textContent = order.icon;
    this.hud.orderName.textContent = order.name;
    this.hud.orderCustomer.textContent = `Pelanggan: ${c.name}`;

    this.hud.orderTempTag.textContent = order.isIced ? '🧊 AIS' : '🔥 PANAS';
    this.hud.orderTempTag.className = 'mini-tag ' + (order.isIced ? 'iced' : 'hot');

    this.hud.orderServiceTag.textContent = c.serviceType === 'dinein' ? '🪑 DINE-IN' : '🛍️ BUNGKUS';
    this.hud.orderServiceTag.className = 'mini-tag ' + (c.serviceType === 'dinein' ? 'dinein' : 'takeaway');

    if (waitingMore > 0) {
      this.hud.orderQueueTag.textContent = `+${waitingMore} beratur`;
      this.hud.orderQueueTag.classList.remove('hidden');
    } else {
      this.hud.orderQueueTag.classList.add('hidden');
    }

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

    this.hud.bubble.classList.remove('hidden');
    this.hud.bubbleTempTag.textContent = order.isIced ? 'AIS' : 'PANAS';
    this.hud.bubbleTempTag.className = 'mini-tag ' + (order.isIced ? 'iced' : 'hot');
    this.hud.bubbleServiceTag.textContent = c.serviceType === 'dinein' ? 'DINE-IN' : 'BUNGKUS';
    this.hud.bubbleServiceTag.className = 'mini-tag ' + (c.serviceType === 'dinein' ? 'dinein' : 'takeaway');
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
      if (dist > 6) return;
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

    // Modals: Stock & Ledger
    this.hud.stockBtn.addEventListener('click', () => {
      this.sfx.playClick(480);
      this.openStockModal();
    });
    this.hud.stockClose.addEventListener('click', () => this.hud.stockModal.classList.add('hidden'));
    this.hud.stockModal.addEventListener('click', (e) => {
      if (e.target === this.hud.stockModal) this.hud.stockModal.classList.add('hidden');
    });
    this.hud.buyTableBtn.addEventListener('click', () => this.buyExtraTable());
    this.hud.emergencyBtn.addEventListener('click', () => this.takeEmergencyLoan());

    this.hud.ledgerBtn.addEventListener('click', () => {
      this.sfx.playClick(480);
      this.openLedgerModal();
    });
    this.hud.ledgerClose.addEventListener('click', () => this.hud.ledgerModal.classList.add('hidden'));
    this.hud.ledgerModal.addEventListener('click', (e) => {
      if (e.target === this.hud.ledgerModal) this.hud.ledgerModal.classList.add('hidden');
    });
    this.hud.newDayBtn.addEventListener('click', () => this.closeCurrentDay());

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
      if (h.object.visible && h.object.parent?.visible !== false && h.object.userData.interactKey) {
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

    if (this.camLerp) {
      this.camera.position.lerp(this.camLerp.pos, 0.075);
      this.controls.target.lerp(this.camLerp.target, 0.075);
      if (this.camera.position.distanceTo(this.camLerp.pos) < 0.03) {
        this.camLerp = null;
      }
    }
    this.controls.update();

    this.camera.position.x = THREE.MathUtils.clamp(this.camera.position.x, -4.9, 4.9);
    this.camera.position.y = THREE.MathUtils.clamp(this.camera.position.y, 0.9, 4.3);
    this.camera.position.z = THREE.MathUtils.clamp(this.camera.position.z, -2.95, 4.95);

    if (this.busyAction) {
      this.busyAction.elapsed += dt;
      const pct = Math.min(1, this.busyAction.elapsed / this.busyAction.duration);
      this.hud.actionFill.style.width = `${Math.round(pct * 100)}%`;
      this.hud.actionLabel.textContent = `${Math.round(pct * 100)}%`;

      if (this.busyAction.key === 'brew' && this.cupLiquidMesh && this.currentOrder && !this.currentOrder.isIced) {
        this.cupLiquidMesh.position.y = 0.045 + pct * 0.075;
        if (this.brewStreamMesh && Math.random() < 0.22) {
          this.brewStreamMesh.getWorldPosition(this._tmpVec);
          this.emitSteam(this._tmpVec, 1, 0.12, 0.4);
        }
      }
      if (this.busyAction.key === 'steam' && this.currentOrder && !this.currentOrder.isIced && Math.random() < 0.28) {
        this._tmpVec.copy(this.pitcherBasePos).setY(this.counterTopY + 0.25);
        this.emitSteam(this._tmpVec, 1, 0.15, 0.48);
      }

      if (pct >= 1) {
        const done = this.busyAction.onDone;
        this.busyAction = null;
        this.hud.actionProgress.classList.add('hidden');
        done();
      }
    }

    if (this.grinderShake > 0) {
      this.grinderShake -= dt;
      this.grinderGroup.position.x = this.grinderBasePos.x + Math.sin(this.elapsed * 58) * 0.008;
      this.grinderGroup.position.z = this.grinderBasePos.z + Math.cos(this.elapsed * 52) * 0.006;
    } else {
      this.grinderGroup.position.copy(this.grinderBasePos);
    }

    if (this.pitcherTilt > 0) {
      this.pitcherTilt -= dt;
      this.pitcherGroup.rotation.z = Math.sin(this.elapsed * 8) * 0.14;
      this.pitcherGroup.position.y = this.counterTopY + 0.05;
    } else {
      this.pitcherGroup.rotation.z *= 0.85;
      this.pitcherGroup.position.y += (this.counterTopY - this.pitcherGroup.position.y) * 0.15;
    }

    if (this.syrupPump > 0) {
      this.syrupPump -= dt;
      this.syrupGroup.position.y = this.counterTopY + Math.abs(Math.sin(this.elapsed * 14)) * 0.028;
    } else {
      this.syrupGroup.position.y = this.counterTopY;
    }

    if (this.iceBounce > 0) {
      this.iceBounce -= dt;
      this.iceGroup.position.y = this.counterTopY + Math.abs(Math.sin(this.elapsed * 12)) * 0.025;
    } else {
      this.iceGroup.position.y = this.counterTopY;
    }

    // Gentle steam only for HOT cups
    if (this.cupGroup.visible && this.cupLiquidMesh && this.cupLiquidMesh.visible && Math.random() < 0.055) {
      this._tmpVec.copy(this.cupBasePos).setY(this.counterTopY + 0.17);
      this.emitSteam(this._tmpVec, 1, 0.11, 0.24);
    }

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
      sp.scale.setScalar(sp.userData.scaleBase * (0.8 + t * 1.8));
      sp.material.opacity = t < 0.25 ? (t / 0.25) * 0.34 : (1 - (t - 0.25) / 0.75) * 0.34;
    }

    if (this.dustPoints) {
      this.dustPoints.rotation.y = Math.sin(this.elapsed * 0.08) * 0.03;
    }

    this.candleFlames.forEach((f, i) => {
      f.scale.y = 1.38 + Math.sin(this.elapsed * 11 + i * 2) * 0.16;
    });
    this.pendantLights.forEach((l, i) => {
      l.intensity = 1.95 + Math.sin(this.elapsed * 1.6 + i * 1.4) * 0.08;
    });

    this.updateCustomers(dt);
    this.updateGuideRing();
    this.updateHover();
    this.updateCustomerBubblePos();

    this.renderer.render(this.scene, this.camera);
  }

  updateCustomers(dt) {
    // Random customer arrival timer
    const queueCount = this.getQueueCustomers().length;
    if (queueCount < this.maxQueue) {
      this.nextCustomerTimer -= dt;
      if (this.nextCustomerTimer <= 0) {
        this.spawnCustomer();
        // Random arrival between 5.5s and 10.5s
        this.nextCustomerTimer = 5.5 + Math.random() * 5.0;
      }
    }

    const applyWalkCycle = (c) => {
      const swing = Math.sin(this.elapsed * 7.2);
      c.legL.rotation.x = swing * 0.42;
      c.legR.rotation.x = -swing * 0.42;
      c.armL.shoulder.rotation.x = -swing * 0.28;
      c.armR.shoulder.rotation.x = swing * 0.28;
      c.armL.shoulder.rotation.z = -0.06;
      c.armR.shoulder.rotation.z = 0.06;
      c.armL.elbow.rotation.x = -0.25;
      c.armR.elbow.rotation.x = -0.25;
      c.group.position.y = Math.abs(swing) * 0.03;
    };

    const removeList = [];

    for (const c of this.customers) {
      // Natural eye blinking
      c.blinkTimer -= dt;
      if (c.blinkTimer <= 0 && c.blinkPhase <= 0) {
        c.blinkPhase = 0.16;
        c.blinkTimer = 2.6 + Math.random() * 2.8;
      }
      let eyeScaleY = 1;
      if (c.blinkPhase > 0) {
        c.blinkPhase = Math.max(0, c.blinkPhase - dt);
        eyeScaleY = c.blinkPhase > 0.08 ? 0.15 : 0.6;
      }
      for (const e of c.eyeNodes) e.scale.y = eyeScaleY;

      if (c.state === 'queued' || c.state === 'waiting') {
        const dist = c.group.position.distanceTo(c.targetPos);
        if (dist > 0.08) {
          c.group.position.lerp(c.targetPos, dt * 1.85);
          applyWalkCycle(c);
          c.group.rotation.y = THREE.MathUtils.lerp(c.group.rotation.y, 0.06, dt * 3);
        } else {
          c.group.position.copy(c.targetPos);
          c.group.position.y = 0;
          c.legL.rotation.x = 0;
          c.legR.rotation.x = 0;
          if (c === this.currentCustomer && c.state !== 'waiting') {
            c.state = 'waiting';
            this.sfx.playBell();
            this.updateOrderUI();
          }
          const breath = Math.sin(this.elapsed * 2.1);
          c.torsoMesh.scale.y = 1.0 + breath * 0.014;
          c.headGroup.rotation.y = Math.sin(this.elapsed * 0.85) * 0.1;
          c.armL.shoulder.rotation.x = -0.1;
          c.armR.shoulder.rotation.x = -0.1;
          c.armL.elbow.rotation.x = -0.34;
          c.armR.elbow.rotation.x = -0.34;
        }
      } else if (c.state === 'happy') {
        c.happyTimer -= dt;
        c.group.position.y = Math.abs(Math.sin(this.elapsed * 7.5)) * 0.05;
        c.armR.shoulder.rotation.z = THREE.MathUtils.lerp(c.armR.shoulder.rotation.z, 2.35, dt * 9);
        c.armR.shoulder.rotation.x = THREE.MathUtils.lerp(c.armR.shoulder.rotation.x, -0.22, dt * 9);
        c.armR.elbow.rotation.z = 0.28 + Math.sin(this.elapsed * 12) * 0.28;
        if (c.happyTimer <= 0) {
          c.armR.shoulder.rotation.z = 0.06;
          c.armR.shoulder.rotation.x = 0;
          c.armR.elbow.rotation.z = 0;
          if (c.serviceType === 'dinein') {
            const freeSeat = this.seats.find((s) => !s.occupiedBy);
            if (freeSeat) {
              freeSeat.occupiedBy = c;
              c.seat = freeSeat;
              c.state = 'to_seat';
              this.updateSeatsUI();
            } else {
              c.state = 'waiting_seat';
              c.seatWaitTimer = 26;
              this.showToast('🪑 Semua kerusi penuh! Tambah meja di panel Stok atau tunggu pelanggan selesai.');
            }
          } else {
            c.state = 'leaving';
          }
        }
      } else if (c.state === 'waiting_seat') {
        const freeSeat = this.seats.find((s) => !s.occupiedBy);
        if (freeSeat) {
          freeSeat.occupiedBy = c;
          c.seat = freeSeat;
          c.state = 'to_seat';
          this.updateSeatsUI();
        } else {
          // Wait near aisle
          const waitSpot = new THREE.Vector3(-0.3, 0, 2.35);
          c.group.position.lerp(waitSpot, dt * 1.4);
          c.seatWaitTimer -= dt;
          if (c.seatWaitTimer <= 0) {
            this.showToast(`😔 ${c.name} pulang kerana tiada kerusi kosong.`);
            c.state = 'leaving';
          }
        }
      } else if (c.state === 'to_seat' && c.seat) {
        c.group.position.lerp(c.seat.pos, dt * 1.5);
        applyWalkCycle(c);
        const dirAngle = Math.atan2(-(c.seat.pos.x - c.group.position.x), -(c.seat.pos.z - c.group.position.z));
        c.group.rotation.y = THREE.MathUtils.lerp(c.group.rotation.y, dirAngle, dt * 4);
        if (c.group.position.distanceTo(c.seat.pos) < 0.14) {
          c.group.position.copy(c.seat.pos);
          c.group.position.y = -0.36; // Seated hip height
          c.group.rotation.y = c.seat.rotY;
          c.legL.rotation.x = 1.38;
          c.legR.rotation.x = 1.38;
          c.armL.shoulder.rotation.x = -0.5;
          c.armR.shoulder.rotation.x = -0.5;
          c.armL.elbow.rotation.x = -0.65;
          c.armR.elbow.rotation.x = -0.65;
          // Place customer's cup on table
          const tableCup = this.createMiniCup(c.order.isIced);
          tableCup.position.copy(c.seat.tableCupPos);
          this.scene.add(tableCup);
          c.seat.tableCupMesh = tableCup;
          c.sipTimer = 14 + Math.random() * 10;
          c.state = 'sitting';
        }
      } else if (c.state === 'sitting') {
        c.sipTimer -= dt;
        const sip = Math.sin(this.elapsed * 0.9);
        c.headGroup.rotation.x = sip > 0.85 ? -0.18 : 0;
        c.armR.shoulder.rotation.x = sip > 0.85 ? -0.95 : -0.5;
        if (c.sipTimer <= 0) {
          c.headGroup.rotation.x = 0;
          c.group.position.y = 0;
          c.legL.rotation.x = 0;
          c.legR.rotation.x = 0;
          if (c.seat) {
            if (c.seat.tableCupMesh) {
              this.scene.remove(c.seat.tableCupMesh);
              c.seat.tableCupMesh = null;
            }
            c.seat.occupiedBy = null;
            c.seat = null;
            this.updateSeatsUI();
          }
          c.state = 'leaving';
        }
      } else if (c.state === 'leaving') {
        c.group.position.lerp(c.exitPos, dt * 1.5);
        applyWalkCycle(c);
        c.group.rotation.y = THREE.MathUtils.lerp(c.group.rotation.y, 1.9, dt * 3);
        if (c.group.position.distanceTo(c.exitPos) < 0.28) {
          removeList.push(c);
        }
      }
    }

    if (removeList.length > 0) {
      for (const c of removeList) {
        this.interactables = this.interactables.filter((m) => m.userData.ownerCustomer !== c.group);
        this.scene.remove(c.group);
      }
      this.customers = this.customers.filter((c) => !removeList.includes(c));
    }
  }

  updateGuideRing() {
    const key = this.getCurrentStepKey();
    if (!key || this.busyAction) {
      this.guideRing.visible = false;
      return;
    }
    const map = {
      grind: new THREE.Vector3(this.grinderBasePos.x, this.counterTopY + 0.025, this.grinderBasePos.z),
      brew: new THREE.Vector3(this.espressoGroup.position.x, this.counterTopY + 0.025, this.espressoGroup.position.z - 0.04),
      steam: new THREE.Vector3(this.pitcherBasePos.x, this.counterTopY + 0.025, this.pitcherBasePos.z),
      syrup: new THREE.Vector3(this.syrupBasePos.x, this.counterTopY + 0.025, this.syrupBasePos.z),
      ice: new THREE.Vector3(this.iceBasePos.x, this.counterTopY + 0.025, this.iceBasePos.z),
      serve: new THREE.Vector3(this.cupBasePos.x, this.counterTopY + 0.025, this.cupBasePos.z),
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
    const anchor = this.currentCustomer.group.position.clone().add(new THREE.Vector3(0, 1.88, 0));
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
