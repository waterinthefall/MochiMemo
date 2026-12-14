import { MUSIC_TRACKS } from '../constants/themes';
import type {
  AnimeWorldId,
  BuiltinTrackId,
  MusicAudioMode,
  MusicTrackId,
} from '../types/memo';

// Tiny valid silent 8kHz mono PCM WAV data URI to switch iOS Safari into "playback" media channel
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

let audioCtx: AudioContext | null = null;
let masterBus: GainNode | null = null;
let htmlUnlockerAudio: HTMLAudioElement | null = null;
let studioTrackAudio: HTMLAudioElement | null = null;
let htmlSessionPauseTimer: number | null = null;
let unlockedOnce = false;

export interface MusicProgressSnapshot {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  trackId: MusicTrackId | null;
  mode: MusicAudioMode;
}

type ProgressListener = (snap: MusicProgressSnapshot) => void;
const progressListeners = new Set<ProgressListener>();
let currentAudioMode: MusicAudioMode = 'original';

function emitProgress(): void {
  const isHtmlMode =
    currentAudioMode === 'original' || currentPlayingTrack === 'custom-audio';
  const snap: MusicProgressSnapshot = {
    currentTime:
      isHtmlMode && studioTrackAudio ? studioTrackAudio.currentTime || 0 : 0,
    duration:
      isHtmlMode &&
      studioTrackAudio &&
      Number.isFinite(studioTrackAudio.duration)
        ? studioTrackAudio.duration
        : 0,
    isPlaying: musicPlaying,
    trackId: currentPlayingTrack,
    mode: currentAudioMode,
  };
  progressListeners.forEach((fn) => fn(snap));
}

export function subscribeMusicProgress(fn: ProgressListener): () => void {
  progressListeners.add(fn);
  emitProgress();
  return () => {
    progressListeners.delete(fn);
  };
}

export function seekMusicTo(timeSec: number): void {
  if (
    studioTrackAudio &&
    (currentAudioMode === 'original' || currentPlayingTrack === 'custom-audio')
  ) {
    try {
      studioTrackAudio.currentTime = Math.max(0, timeSec);
      emitProgress();
    } catch {
      // Ignore
    }
  }
}

function configureIosAudioSession(): void {
  try {
    const nav = navigator as Navigator & {
      audioSession?: { type: string };
    };
    if (nav.audioSession && nav.audioSession.type !== 'playback') {
      nav.audioSession.type = 'playback';
    }
  } catch {
    // Ignore on unsupported browsers
  }
}

function keepHtmlAudioSessionAlive(durationMs = 1400): void {
  try {
    if (typeof Audio === 'undefined') return;
    if (!htmlUnlockerAudio) {
      htmlUnlockerAudio = new Audio(SILENT_WAV_DATA_URI);
      htmlUnlockerAudio.setAttribute('playsinline', 'true');
      htmlUnlockerAudio.setAttribute('webkit-playsinline', 'true');
      htmlUnlockerAudio.loop = true;
      htmlUnlockerAudio.volume = 0.01;
    }
    if (htmlUnlockerAudio.paused) {
      const playPromise = htmlUnlockerAudio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => undefined);
      }
    }
    if (htmlSessionPauseTimer !== null) {
      window.clearTimeout(htmlSessionPauseTimer);
    }
    htmlSessionPauseTimer = window.setTimeout(() => {
      if (!musicPlaying && htmlUnlockerAudio && !htmlUnlockerAudio.paused) {
        htmlUnlockerAudio.pause();
      }
      htmlSessionPauseTimer = null;
    }, durationMs);
  } catch {
    // Ignore in test/jsdom environments
  }
}

function getOrCreateContext(): {
  ctx: AudioContext;
  output: AudioNode;
} | null {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return null;

    configureIosAudioSession();

    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new AudioContextClass();
      masterBus = null;
    }

    if (!masterBus) {
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.92, audioCtx.currentTime);

      if (typeof audioCtx.createDynamicsCompressor === 'function') {
        const comp = audioCtx.createDynamicsCompressor();
        comp.threshold.setValueAtTime(-14, audioCtx.currentTime);
        comp.knee.setValueAtTime(18, audioCtx.currentTime);
        comp.ratio.setValueAtTime(4, audioCtx.currentTime);
        comp.attack.setValueAtTime(0.003, audioCtx.currentTime);
        comp.release.setValueAtTime(0.18, audioCtx.currentTime);
        gain.connect(comp);
        comp.connect(audioCtx.destination);
      } else {
        gain.connect(audioCtx.destination);
      }
      masterBus = gain;
    }

    if ((audioCtx.state as string) !== 'running') {
      void audioCtx.resume().catch(() => undefined);
    }

    return { ctx: audioCtx, output: masterBus };
  } catch {
    return null;
  }
}

export function unlockMobileAudio(holdMs = 1400): void {
  configureIosAudioSession();
  keepHtmlAudioSessionAlive(holdMs);

  const bundle = getOrCreateContext();
  if (!bundle) return;
  const { ctx, output } = bundle;

  try {
    if ((ctx.state as string) !== 'running') {
      void ctx.resume().catch(() => undefined);
    }
    if (!unlockedOnce || (ctx.state as string) !== 'running') {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(output);
      source.start(0);
      unlockedOnce = true;
    }
  } catch {
    // Ignore
  }
}

type TimbreKind = 'musicbox' | 'warm-piano' | 'epiano' | 'rock-lead';

interface ScheduledVoice {
  oscs: OscillatorNode[];
  gains: GainNode[];
}

let activeSongVoices: ScheduledVoice[] = [];
let musicEndTimer: number | null = null;
let musicPlaying = false;
let currentPlayingTrack: MusicTrackId | null = null;

function scheduleVoice(
  bundle: { ctx: AudioContext; output: AudioNode },
  partials: {
    freq: number;
    type: OscillatorType;
    vol: number;
    dur: number;
    endFreq?: number;
  }[],
  delaySec: number,
  trackForStop = false
): void {
  const { ctx, output } = bundle;
  try {
    const start = Math.max(ctx.currentTime + delaySec, ctx.currentTime + 0.005);
    const voice: ScheduledVoice = { oscs: [], gains: [] };

    for (const p of partials) {
      if (p.freq <= 0) continue;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(p.freq, start);
      if (p.endFreq) {
        osc.frequency.exponentialRampToValueAtTime(p.endFreq, start + p.dur);
      }

      gain.gain.setValueAtTime(0.0008, start);
      gain.gain.linearRampToValueAtTime(p.vol, start + 0.011);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + p.dur);

      osc.connect(gain);
      gain.connect(output);
      osc.start(start);
      osc.stop(start + p.dur + 0.03);

      if (trackForStop) {
        voice.oscs.push(osc);
        voice.gains.push(gain);
      }
    }

    if (trackForStop && voice.oscs.length > 0) {
      activeSongVoices.push(voice);
    }
  } catch {
    // Ignore
  }
}

function playTimbreNote(
  timbre: TimbreKind,
  freq: number,
  durationSec: number,
  delaySec = 0,
  volume = 0.28,
  trackForStop = false
): void {
  const bundle = getOrCreateContext();
  if (!bundle || freq <= 0) return;

  switch (timbre) {
    case 'musicbox':
      scheduleVoice(
        bundle,
        [
          { freq, type: 'triangle', vol: volume, dur: durationSec },
          {
            freq: freq * 2,
            type: 'sine',
            vol: volume * 0.38,
            dur: Math.min(durationSec * 0.65, 0.55),
          },
          {
            freq: freq * 3,
            type: 'sine',
            vol: volume * 0.14,
            dur: Math.min(durationSec * 0.35, 0.25),
          },
        ],
        delaySec,
        trackForStop
      );
      break;

    case 'warm-piano':
      scheduleVoice(
        bundle,
        [
          { freq, type: 'triangle', vol: volume, dur: durationSec * 1.15 },
          {
            freq: freq * 2,
            type: 'sine',
            vol: volume * 0.28,
            dur: durationSec * 0.75,
          },
          {
            freq: freq * 0.5,
            type: 'sine',
            vol: volume * 0.14,
            dur: durationSec * 0.9,
          },
        ],
        delaySec,
        trackForStop
      );
      break;

    case 'rock-lead':
      // Energetic Mio/HTT synthesizer + bass/guitar harmonic bite (softened so it stays pleasant!)
      scheduleVoice(
        bundle,
        [
          { freq, type: 'triangle', vol: volume * 0.85, dur: durationSec },
          {
            freq,
            type: 'sawtooth',
            vol: volume * 0.22,
            dur: durationSec * 0.85,
          },
          {
            freq: freq * 2,
            type: 'triangle',
            vol: volume * 0.25,
            dur: Math.min(durationSec * 0.6, 0.35),
          },
        ],
        delaySec,
        trackForStop
      );
      break;

    case 'epiano':
    default:
      scheduleVoice(
        bundle,
        [
          { freq, type: 'triangle', vol: volume, dur: durationSec },
          {
            freq: freq * 2,
            type: 'triangle',
            vol: volume * 0.32,
            dur: Math.min(durationSec * 0.7, 0.45),
          },
          {
            freq: freq * 4,
            type: 'sine',
            vol: volume * 0.11,
            dur: Math.min(durationSec * 0.3, 0.18),
          },
        ],
        delaySec,
        trackForStop
      );
      break;
  }
}

function playSweepTone(
  freq: number,
  duration: number,
  volume = 0.22,
  endFreq?: number
) {
  const bundle = getOrCreateContext();
  if (!bundle) return;
  scheduleVoice(
    bundle,
    [{ freq, type: 'triangle', vol: volume, dur: duration, endFreq }],
    0,
    false
  );
}

// Comprehensive chromatic pitch table (Octaves 3 - 6)
const N = {
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  Ab3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,

  C4: 261.63,
  Cs4: 277.18,
  Db4: 277.18,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Gs4: 415.3,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,

  C5: 523.25,
  Cs5: 554.37,
  Db5: 554.37,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  Gs5: 830.61,
  Ab5: 830.61,
  A5: 880.0,
  Bb5: 932.33,
  B5: 987.77,
};

interface ScoreEvent {
  beat: number;
  freq: number;
  durBeats: number;
  vol?: number;
}

interface SongArrangement {
  bpm: number;
  totalBeats: number;
  timbre: TimbreKind;
  tapNotes: number[];
  events: ScoreEvent[];
}

const SONG_ARRANGEMENTS: Record<BuiltinTrackId, SongArrangement> = {
  // 1. CLANNAD — 《だんご大家族》 (Ab Major, 96 BPM)
  'clannad-dango': {
    bpm: 96,
    totalBeats: 32,
    timbre: 'musicbox',
    tapNotes: [
      N.C5, N.Bb4, N.C5, N.G5, N.Ab5, N.G5, N.Ab5, N.Eb5,
      N.F5, N.Eb5, N.Db5, N.C5, N.Bb4, N.Eb5,
    ],
    events: [
      { beat: 0, freq: N.C5, durBeats: 1.0 },
      { beat: 0, freq: N.Db4, durBeats: 2.0, vol: 0.14 },
      { beat: 0.5, freq: N.Ab4, durBeats: 1.5, vol: 0.11 },
      { beat: 1, freq: N.Bb4, durBeats: 1.0 },
      { beat: 2, freq: N.C5, durBeats: 1.0 },
      { beat: 2, freq: N.Eb4, durBeats: 2.0, vol: 0.14 },
      { beat: 3, freq: N.G5, durBeats: 1.0 },

      { beat: 4, freq: N.Ab5, durBeats: 1.0 },
      { beat: 4, freq: N.F4, durBeats: 2.0, vol: 0.14 },
      { beat: 4.5, freq: N.C5, durBeats: 1.5, vol: 0.1 },
      { beat: 5, freq: N.G5, durBeats: 1.0 },
      { beat: 6, freq: N.Ab5, durBeats: 1.0 },
      { beat: 6, freq: N.C4, durBeats: 2.0, vol: 0.14 },
      { beat: 7, freq: N.Eb5, durBeats: 1.0 },

      { beat: 8, freq: N.F5, durBeats: 1.0 },
      { beat: 8, freq: N.Db4, durBeats: 2.0, vol: 0.14 },
      { beat: 9, freq: N.Eb5, durBeats: 1.0 },
      { beat: 10, freq: N.Db5, durBeats: 0.55 },
      { beat: 10, freq: N.Bb3, durBeats: 2.0, vol: 0.14 },
      { beat: 10.5, freq: N.C5, durBeats: 0.55 },
      { beat: 11, freq: N.Bb4, durBeats: 0.55 },
      { beat: 11.5, freq: N.Eb5, durBeats: 3.2 },
      { beat: 12, freq: N.Eb4, durBeats: 3.0, vol: 0.14 },
      { beat: 12.5, freq: N.Bb4, durBeats: 2.5, vol: 0.11 },

      { beat: 16, freq: N.C5, durBeats: 1.0 },
      { beat: 16, freq: N.Db4, durBeats: 2.0, vol: 0.14 },
      { beat: 16.5, freq: N.Ab4, durBeats: 1.5, vol: 0.11 },
      { beat: 17, freq: N.Bb4, durBeats: 1.0 },
      { beat: 18, freq: N.C5, durBeats: 1.0 },
      { beat: 18, freq: N.Eb4, durBeats: 2.0, vol: 0.14 },
      { beat: 19, freq: N.G5, durBeats: 1.0 },

      { beat: 20, freq: N.Ab5, durBeats: 1.0 },
      { beat: 20, freq: N.F4, durBeats: 2.0, vol: 0.14 },
      { beat: 21, freq: N.G5, durBeats: 1.0 },
      { beat: 22, freq: N.Ab5, durBeats: 1.0 },
      { beat: 22, freq: N.C4, durBeats: 2.0, vol: 0.14 },
      { beat: 23, freq: N.Eb5, durBeats: 1.0 },

      { beat: 24, freq: N.F5, durBeats: 1.0 },
      { beat: 24, freq: N.Db4, durBeats: 2.0, vol: 0.14 },
      { beat: 25, freq: N.Eb5, durBeats: 1.0 },
      { beat: 26, freq: N.Db5, durBeats: 0.55 },
      { beat: 26, freq: N.Eb4, durBeats: 2.0, vol: 0.14 },
      { beat: 26.5, freq: N.Eb5, durBeats: 0.55 },
      { beat: 27, freq: N.C5, durBeats: 0.55 },
      { beat: 27.5, freq: N.Bb4, durBeats: 0.6 },
      { beat: 28, freq: N.Ab4, durBeats: 3.6 },
      { beat: 28, freq: N.Ab3, durBeats: 3.6, vol: 0.15 },
      { beat: 28.4, freq: N.C4, durBeats: 3.2, vol: 0.12 },
      { beat: 28.8, freq: N.Eb4, durBeats: 2.8, vol: 0.12 },
    ],
  },

  // 2. CLANNAD — 《渚 / 小さな手のひら》 (C Major, 88 BPM)
  'clannad-nagisa': {
    bpm: 88,
    totalBeats: 26,
    timbre: 'warm-piano',
    tapNotes: [
      N.E5, N.F5, N.G5, N.C5, N.G5, N.F5, N.E5,
      N.E5, N.F5, N.G5, N.C5, N.A5, N.G5, N.D5,
    ],
    events: [
      // "季節は巡り" (ki-se-tsu wa me-gu-ri)
      { beat: 0, freq: N.E5, durBeats: 0.5 },
      { beat: 0.5, freq: N.F5, durBeats: 0.5 },
      { beat: 1.0, freq: N.G5, durBeats: 1.5 },
      { beat: 1.0, freq: N.C4, durBeats: 3.0, vol: 0.14 },
      { beat: 1.5, freq: N.G4, durBeats: 2.5, vol: 0.11 },
      { beat: 2.5, freq: N.C5, durBeats: 0.5 },
      { beat: 3.0, freq: N.G5, durBeats: 1.0 },
      { beat: 4.0, freq: N.F5, durBeats: 0.75 },
      { beat: 4.0, freq: N.B3, durBeats: 3.0, vol: 0.13 },
      { beat: 4.75, freq: N.E5, durBeats: 2.0 },

      // "森は染められ" (mo-ri wa so-me-ra-re)
      { beat: 7.0, freq: N.E5, durBeats: 0.5 },
      { beat: 7.5, freq: N.F5, durBeats: 0.5 },
      { beat: 8.0, freq: N.G5, durBeats: 1.5 },
      { beat: 8.0, freq: N.A3, durBeats: 3.0, vol: 0.14 },
      { beat: 8.5, freq: N.E4, durBeats: 2.5, vol: 0.11 },
      { beat: 9.5, freq: N.C5, durBeats: 0.5 },
      { beat: 10.0, freq: N.A5, durBeats: 1.0 },
      { beat: 11.0, freq: N.G5, durBeats: 1.0 },
      { beat: 11.0, freq: N.G3, durBeats: 3.0, vol: 0.13 },
      { beat: 12.0, freq: N.D5, durBeats: 1.8 },

      // "風は奏でて" (ka-ze wa ka-na-de-te)
      { beat: 14.0, freq: N.C5, durBeats: 0.5 },
      { beat: 14.5, freq: N.D5, durBeats: 0.5 },
      { beat: 15.0, freq: N.E5, durBeats: 1.5 },
      { beat: 15.0, freq: N.F3, durBeats: 3.0, vol: 0.14 },
      { beat: 15.5, freq: N.C4, durBeats: 2.5, vol: 0.11 },
      { beat: 16.5, freq: N.A4, durBeats: 0.5 },
      { beat: 17.0, freq: N.E5, durBeats: 1.0 },
      { beat: 18.0, freq: N.D5, durBeats: 0.75 },
      { beat: 18.0, freq: N.E3, durBeats: 2.5, vol: 0.13 },
      { beat: 18.75, freq: N.C5, durBeats: 1.8 },

      // "想い溢れて" (o-mo-i a-fu-re-te -> resolving warmly to C)
      { beat: 20.5, freq: N.A4, durBeats: 0.5 },
      { beat: 21.0, freq: N.B4, durBeats: 0.5 },
      { beat: 21.5, freq: N.C5, durBeats: 0.75 },
      { beat: 21.5, freq: N.F3, durBeats: 1.5, vol: 0.14 },
      { beat: 22.25, freq: N.D5, durBeats: 0.75 },
      { beat: 23.0, freq: N.E5, durBeats: 0.75 },
      { beat: 23.0, freq: N.G3, durBeats: 1.2, vol: 0.14 },
      { beat: 23.75, freq: N.D5, durBeats: 0.6 },
      { beat: 24.35, freq: N.C5, durBeats: 2.6 },
      { beat: 24.35, freq: N.C4, durBeats: 2.6, vol: 0.15 },
      { beat: 24.6, freq: N.E4, durBeats: 2.3, vol: 0.12 },
      { beat: 24.85, freq: N.G4, durBeats: 2.0, vol: 0.12 },
    ],
  },

  // 3. CLANNAD After Story OP — 《時を刻む唄》(Toki wo Kizamu Uta, G Major/E Minor, 106 BPM)
  'clannad-toki': {
    bpm: 106,
    totalBeats: 26,
    timbre: 'warm-piano',
    tapNotes: [
      N.G5, N.A5, N.B5, N.A5, N.G5, N.Fs5, N.G5, N.A5, N.D5,
      N.Fs5, N.G5, N.A5, N.B4, N.E5, N.D5,
    ],
    events: [
      // "君だけが" (ki-mi da-ke ga)
      { beat: 0, freq: N.G5, durBeats: 0.5 },
      { beat: 0.5, freq: N.A5, durBeats: 0.5 },
      { beat: 1.0, freq: N.B5, durBeats: 1.0 },
      { beat: 1.0, freq: N.C4, durBeats: 3.0, vol: 0.15 },
      { beat: 1.5, freq: N.G4, durBeats: 2.5, vol: 0.11 },
      { beat: 2.0, freq: N.A5, durBeats: 1.0 },
      { beat: 3.0, freq: N.G5, durBeats: 1.0 },

      // "過ぎ去った" (su-gi-sa-tta)
      { beat: 4.0, freq: N.Fs5, durBeats: 0.75 },
      { beat: 4.0, freq: N.D4, durBeats: 3.0, vol: 0.15 },
      { beat: 4.75, freq: N.G5, durBeats: 0.75 },
      { beat: 5.5, freq: N.A5, durBeats: 1.0 },
      { beat: 6.5, freq: N.D5, durBeats: 1.5 },

      // "坂の途中は" (sa-ka no to-chuu wa)
      { beat: 8.0, freq: N.Fs5, durBeats: 0.75 },
      { beat: 8.0, freq: N.B3, durBeats: 2.5, vol: 0.14 },
      { beat: 8.75, freq: N.G5, durBeats: 0.75 },
      { beat: 9.5, freq: N.A5, durBeats: 1.0 },
      { beat: 10.5, freq: N.B4, durBeats: 0.5 },
      { beat: 11.0, freq: N.E5, durBeats: 1.2 },
      { beat: 11.0, freq: N.E4, durBeats: 2.5, vol: 0.15 },
      { beat: 12.2, freq: N.D5, durBeats: 1.3 },

      // "暖かな 日だまりが いくつもできてた"
      { beat: 13.5, freq: N.E5, durBeats: 0.5 },
      { beat: 14.0, freq: N.Fs5, durBeats: 0.5 },
      { beat: 14.5, freq: N.G5, durBeats: 1.0 },
      { beat: 14.5, freq: N.C4, durBeats: 3.0, vol: 0.15 },
      { beat: 15.5, freq: N.A5, durBeats: 0.75 },
      { beat: 16.25, freq: N.B5, durBeats: 1.0 },
      { beat: 17.25, freq: N.A5, durBeats: 0.75 },
      { beat: 18.0, freq: N.G5, durBeats: 0.75 },
      { beat: 18.0, freq: N.D4, durBeats: 3.0, vol: 0.15 },
      { beat: 18.75, freq: N.E5, durBeats: 0.75 },
      { beat: 19.5, freq: N.Fs5, durBeats: 1.0 },
      { beat: 20.5, freq: N.A5, durBeats: 1.0 },
      { beat: 21.5, freq: N.G5, durBeats: 3.2 },
      { beat: 21.5, freq: N.G3, durBeats: 3.2, vol: 0.15 },
      { beat: 21.8, freq: N.B3, durBeats: 2.8, vol: 0.12 },
      { beat: 22.1, freq: N.D4, durBeats: 2.5, vol: 0.12 },
    ],
  },

  // 4. CLANNAD OST — 《潮鳴り》(Shionari, E Minor / G Major, 92 BPM)
  'clannad-shionari': {
    bpm: 92,
    totalBeats: 26,
    timbre: 'musicbox',
    tapNotes: [
      N.B4, N.E5, N.Fs5, N.G5, N.Fs5, N.E5, N.D5,
      N.E5, N.B4, N.D5, N.B4, N.C5, N.B4, N.A4, N.G4,
    ],
    events: [
      { beat: 0, freq: N.B4, durBeats: 0.5 },
      { beat: 0.5, freq: N.E5, durBeats: 0.5 },
      { beat: 1.0, freq: N.Fs5, durBeats: 0.5 },
      { beat: 1.5, freq: N.G5, durBeats: 1.5 },
      { beat: 1.5, freq: N.C4, durBeats: 3.5, vol: 0.14 },
      { beat: 2.0, freq: N.G4, durBeats: 3.0, vol: 0.1 },
      { beat: 3.0, freq: N.Fs5, durBeats: 0.5 },
      { beat: 3.5, freq: N.E5, durBeats: 1.0 },
      { beat: 4.5, freq: N.D5, durBeats: 1.0 },

      { beat: 5.5, freq: N.E5, durBeats: 1.5 },
      { beat: 5.5, freq: N.B3, durBeats: 4.0, vol: 0.14 },
      { beat: 6.0, freq: N.Fs4, durBeats: 3.5, vol: 0.1 },
      { beat: 7.0, freq: N.B4, durBeats: 0.5 },
      { beat: 7.5, freq: N.D5, durBeats: 1.0 },
      { beat: 8.5, freq: N.B4, durBeats: 1.0 },

      { beat: 9.5, freq: N.C5, durBeats: 1.5 },
      { beat: 9.5, freq: N.A3, durBeats: 4.0, vol: 0.14 },
      { beat: 10.0, freq: N.E4, durBeats: 3.5, vol: 0.1 },
      { beat: 11.0, freq: N.B4, durBeats: 0.5 },
      { beat: 11.5, freq: N.A4, durBeats: 1.0 },
      { beat: 12.5, freq: N.G4, durBeats: 1.0 },

      { beat: 13.5, freq: N.A4, durBeats: 2.0 },
      { beat: 13.5, freq: N.D4, durBeats: 3.5, vol: 0.14 },
      { beat: 15.5, freq: N.B4, durBeats: 1.0 },
      { beat: 16.5, freq: N.E5, durBeats: 0.5 },
      { beat: 17.0, freq: N.Fs5, durBeats: 0.5 },

      { beat: 17.5, freq: N.G5, durBeats: 1.5 },
      { beat: 17.5, freq: N.C4, durBeats: 3.5, vol: 0.14 },
      { beat: 19.0, freq: N.Fs5, durBeats: 0.5 },
      { beat: 19.5, freq: N.E5, durBeats: 1.0 },
      { beat: 20.5, freq: N.A5, durBeats: 1.0 },
      { beat: 21.5, freq: N.Fs5, durBeats: 1.0 },
      { beat: 21.5, freq: N.D4, durBeats: 1.5, vol: 0.14 },
      { beat: 22.5, freq: N.E5, durBeats: 2.8 },
      { beat: 22.5, freq: N.E3, durBeats: 2.8, vol: 0.15 },
      { beat: 22.8, freq: N.B3, durBeats: 2.5, vol: 0.12 },
      { beat: 23.1, freq: N.G4, durBeats: 2.2, vol: 0.11 },
    ],
  },

  // 5. K-ON! — 《ふわふわ時間》(Fuwa Fuwa Time, E Major, 142 BPM)
  'kon-fuwa': {
    bpm: 142,
    totalBeats: 26,
    timbre: 'epiano',
    tapNotes: [
      N.Gs5, N.Gs5, N.Fs5, N.E5, N.Fs5, N.Gs5,
      N.Gs5, N.Gs5, N.Fs5, N.E5, N.Fs5, N.Fs5, N.E5, N.E5,
    ],
    events: [
      { beat: 0, freq: N.Gs5, durBeats: 0.5 },
      { beat: 0, freq: N.E4, durBeats: 2.0, vol: 0.14 },
      { beat: 0.5, freq: N.Gs5, durBeats: 0.5 },
      { beat: 1.0, freq: N.Fs5, durBeats: 0.5 },
      { beat: 1.5, freq: N.E5, durBeats: 0.5 },
      { beat: 2.0, freq: N.Fs5, durBeats: 0.75 },
      { beat: 2.0, freq: N.B3, durBeats: 2.0, vol: 0.14 },
      { beat: 2.75, freq: N.Gs5, durBeats: 1.1 },

      { beat: 4.0, freq: N.Gs5, durBeats: 0.5 },
      { beat: 4.0, freq: N.Cs4, durBeats: 2.0, vol: 0.14 },
      { beat: 4.5, freq: N.Gs5, durBeats: 0.5 },
      { beat: 5.0, freq: N.Fs5, durBeats: 0.5 },
      { beat: 5.5, freq: N.E5, durBeats: 0.5 },
      { beat: 6.0, freq: N.Fs5, durBeats: 0.45 },
      { beat: 6.0, freq: N.A3, durBeats: 2.0, vol: 0.14 },
      { beat: 6.5, freq: N.Fs5, durBeats: 0.45 },
      { beat: 7.0, freq: N.E5, durBeats: 0.45 },
      { beat: 7.5, freq: N.E5, durBeats: 0.5 },

      { beat: 8.0, freq: N.Gs5, durBeats: 0.5 },
      { beat: 8.0, freq: N.E4, durBeats: 2.0, vol: 0.14 },
      { beat: 8.5, freq: N.Gs5, durBeats: 0.5 },
      { beat: 9.0, freq: N.Fs5, durBeats: 0.5 },
      { beat: 9.5, freq: N.E5, durBeats: 0.5 },
      { beat: 10.0, freq: N.Fs5, durBeats: 0.75 },
      { beat: 10.0, freq: N.B3, durBeats: 2.0, vol: 0.14 },
      { beat: 10.75, freq: N.Gs5, durBeats: 1.1 },

      { beat: 12.0, freq: N.A5, durBeats: 0.5 },
      { beat: 12.0, freq: N.A3, durBeats: 2.0, vol: 0.14 },
      { beat: 12.5, freq: N.Gs5, durBeats: 0.5 },
      { beat: 13.0, freq: N.Fs5, durBeats: 0.5 },
      { beat: 13.5, freq: N.E5, durBeats: 0.5 },
      { beat: 14.0, freq: N.Fs5, durBeats: 0.5 },
      { beat: 14.0, freq: N.B3, durBeats: 2.0, vol: 0.14 },
      { beat: 14.5, freq: N.Gs5, durBeats: 0.5 },
      { beat: 15.0, freq: N.E5, durBeats: 0.5 },
      { beat: 15.5, freq: N.B5, durBeats: 0.5 },

      { beat: 16.0, freq: N.Gs5, durBeats: 0.5 },
      { beat: 16.0, freq: N.A3, durBeats: 2.0, vol: 0.15 },
      { beat: 16.5, freq: N.Fs5, durBeats: 0.5 },
      { beat: 17.0, freq: N.E5, durBeats: 0.5 },
      { beat: 17.5, freq: N.Cs5, durBeats: 0.5 },
      { beat: 18.0, freq: N.Fs5, durBeats: 0.75 },
      { beat: 18.0, freq: N.B3, durBeats: 2.0, vol: 0.15 },
      { beat: 18.75, freq: N.Gs5, durBeats: 1.2 },

      { beat: 20.0, freq: N.Gs5, durBeats: 0.5 },
      { beat: 20.0, freq: N.A3, durBeats: 2.0, vol: 0.15 },
      { beat: 20.5, freq: N.Fs5, durBeats: 0.5 },
      { beat: 21.0, freq: N.E5, durBeats: 0.5 },
      { beat: 21.5, freq: N.Cs5, durBeats: 0.5 },
      { beat: 22.0, freq: N.Fs5, durBeats: 0.75 },
      { beat: 22.0, freq: N.B3, durBeats: 1.0, vol: 0.15 },
      { beat: 22.75, freq: N.E5, durBeats: 2.4 },
      { beat: 23.0, freq: N.E4, durBeats: 2.2, vol: 0.15 },
      { beat: 23.2, freq: N.Gs4, durBeats: 2.0, vol: 0.12 },
      { beat: 23.4, freq: N.B4, durBeats: 1.8, vol: 0.12 },
    ],
  },

  // 6. K-ON! ED1 — 《Don't say "lazy"》 (E Minor, 162 BPM energetic Mio rock lead!)
  'kon-dontsaylazy': {
    bpm: 162,
    totalBeats: 32,
    timbre: 'rock-lead',
    tapNotes: [
      N.E5, N.Fs5, N.G5, N.Fs5, N.E5, N.D5, N.B4,
      N.E5, N.E5, N.Fs5, N.G5, N.A5, N.B5, N.G5,
    ],
    events: [
      // "Please don't say 'You are lazy'"
      { beat: 0, freq: N.E5, durBeats: 0.75 },
      { beat: 0, freq: N.E3, durBeats: 2.0, vol: 0.16 },
      { beat: 0.75, freq: N.Fs5, durBeats: 0.75 },
      { beat: 1.5, freq: N.G5, durBeats: 1.0 },
      { beat: 2.0, freq: N.D4, durBeats: 2.0, vol: 0.15 },
      { beat: 2.5, freq: N.Fs5, durBeats: 0.75 },
      { beat: 3.25, freq: N.E5, durBeats: 0.75 },
      { beat: 4.0, freq: N.D5, durBeats: 1.0 },
      { beat: 4.0, freq: N.C4, durBeats: 2.0, vol: 0.16 },
      { beat: 5.0, freq: N.B4, durBeats: 2.5 },
      { beat: 6.0, freq: N.B3, durBeats: 2.0, vol: 0.15 },

      // "だって本当は crazy!"
      { beat: 8.0, freq: N.E5, durBeats: 0.5 },
      { beat: 8.0, freq: N.A3, durBeats: 2.0, vol: 0.16 },
      { beat: 8.5, freq: N.E5, durBeats: 0.5 },
      { beat: 9.0, freq: N.Fs5, durBeats: 1.0 },
      { beat: 10.0, freq: N.G5, durBeats: 1.0 },
      { beat: 10.0, freq: N.B3, durBeats: 2.0, vol: 0.16 },
      { beat: 11.0, freq: N.A5, durBeats: 1.0 },
      { beat: 12.0, freq: N.B5, durBeats: 1.5 },
      { beat: 12.0, freq: N.E3, durBeats: 3.5, vol: 0.16 },
      { beat: 13.5, freq: N.G5, durBeats: 2.2 },

      // "白鳥たちはそう" (hakuchou-tachi wa sou)
      { beat: 16.0, freq: N.E5, durBeats: 0.75 },
      { beat: 16.0, freq: N.E3, durBeats: 2.0, vol: 0.16 },
      { beat: 16.75, freq: N.Fs5, durBeats: 0.75 },
      { beat: 17.5, freq: N.G5, durBeats: 1.0 },
      { beat: 18.0, freq: N.D4, durBeats: 2.0, vol: 0.15 },
      { beat: 18.5, freq: N.Fs5, durBeats: 0.75 },
      { beat: 19.25, freq: N.E5, durBeats: 0.75 },
      { beat: 20.0, freq: N.D5, durBeats: 1.0 },
      { beat: 20.0, freq: N.C4, durBeats: 2.0, vol: 0.16 },
      { beat: 21.0, freq: N.B4, durBeats: 2.5 },
      { beat: 22.0, freq: N.B3, durBeats: 2.0, vol: 0.15 },

      // "見えないところで バタ足するんです!"
      { beat: 24.0, freq: N.C5, durBeats: 0.5 },
      { beat: 24.0, freq: N.A3, durBeats: 2.0, vol: 0.16 },
      { beat: 24.5, freq: N.C5, durBeats: 0.5 },
      { beat: 25.0, freq: N.D5, durBeats: 0.5 },
      { beat: 25.5, freq: N.E5, durBeats: 0.5 },
      { beat: 26.0, freq: N.D5, durBeats: 0.5 },
      { beat: 26.0, freq: N.B3, durBeats: 2.0, vol: 0.16 },
      { beat: 26.5, freq: N.B4, durBeats: 0.5 },
      { beat: 27.0, freq: N.D5, durBeats: 0.5 },
      { beat: 27.5, freq: N.E5, durBeats: 0.5 },
      { beat: 28.0, freq: N.Fs5, durBeats: 0.75 },
      { beat: 28.0, freq: N.D4, durBeats: 1.5, vol: 0.15 },
      { beat: 28.75, freq: N.G5, durBeats: 0.75 },
      { beat: 29.5, freq: N.Fs5, durBeats: 0.5 },
      { beat: 30.0, freq: N.E5, durBeats: 2.4 },
      { beat: 30.0, freq: N.E3, durBeats: 2.4, vol: 0.17 },
      { beat: 30.15, freq: N.B3, durBeats: 2.2, vol: 0.14 },
    ],
  },

  // 7. K-ON! OP1 — 《Cagayake! GIRLS》 (F Major, 158 BPM bouncy OP!)
  'kon-cagayake': {
    bpm: 158,
    totalBeats: 24,
    timbre: 'epiano',
    tapNotes: [
      N.A5, N.G5, N.F5, N.D5, N.E5, N.F5, N.G5, N.A5, N.F5, N.C5,
      N.A5, N.G5, N.F5, N.E5, N.F5,
    ],
    events: [
      // "Chatting Now!"
      { beat: 0, freq: N.A5, durBeats: 0.75 },
      { beat: 0, freq: N.F4, durBeats: 2.0, vol: 0.15 },
      { beat: 0.75, freq: N.G5, durBeats: 0.75 },
      { beat: 1.5, freq: N.F5, durBeats: 1.5 },
      { beat: 2.0, freq: N.C4, durBeats: 2.0, vol: 0.15 },

      // "ガチでカシマシ!" (gachi de kashimashi)
      { beat: 3.5, freq: N.D5, durBeats: 0.5 },
      { beat: 4.0, freq: N.E5, durBeats: 0.5 },
      { beat: 4.0, freq: N.D4, durBeats: 2.0, vol: 0.14 },
      { beat: 4.5, freq: N.F5, durBeats: 0.5 },
      { beat: 5.0, freq: N.G5, durBeats: 0.5 },
      { beat: 5.5, freq: N.A5, durBeats: 0.75 },
      { beat: 6.0, freq: N.Bb3, durBeats: 2.0, vol: 0.15 },
      { beat: 6.25, freq: N.F5, durBeats: 0.75 },
      { beat: 7.0, freq: N.C5, durBeats: 1.5 },

      // "決して終わらない Girls' Talk!"
      { beat: 9.0, freq: N.D5, durBeats: 0.5 },
      { beat: 9.5, freq: N.E5, durBeats: 0.5 },
      { beat: 10.0, freq: N.F5, durBeats: 0.5 },
      { beat: 10.0, freq: N.Bb3, durBeats: 2.0, vol: 0.15 },
      { beat: 10.5, freq: N.G5, durBeats: 0.5 },
      { beat: 11.0, freq: N.A5, durBeats: 0.75 },
      { beat: 11.75, freq: N.Bb5, durBeats: 0.75 },
      { beat: 12.0, freq: N.C4, durBeats: 2.0, vol: 0.15 },
      { beat: 12.5, freq: N.A5, durBeats: 0.75 },
      { beat: 13.25, freq: N.G5, durBeats: 1.25 },

      // "Jumping Now! 輝くよ Girls!"
      { beat: 15.0, freq: N.A5, durBeats: 0.75 },
      { beat: 15.0, freq: N.D4, durBeats: 2.0, vol: 0.14 },
      { beat: 15.75, freq: N.F5, durBeats: 0.75 },
      { beat: 16.5, freq: N.G5, durBeats: 0.75 },
      { beat: 17.0, freq: N.Bb3, durBeats: 2.0, vol: 0.15 },
      { beat: 17.25, freq: N.A5, durBeats: 0.75 },
      { beat: 18.0, freq: N.Bb5, durBeats: 1.0 },
      { beat: 19.0, freq: N.A5, durBeats: 0.75 },
      { beat: 19.0, freq: N.C4, durBeats: 1.5, vol: 0.15 },
      { beat: 19.75, freq: N.G5, durBeats: 0.75 },
      { beat: 20.5, freq: N.F5, durBeats: 2.8 },
      { beat: 20.5, freq: N.F3, durBeats: 2.8, vol: 0.16 },
      { beat: 20.75, freq: N.A3, durBeats: 2.5, vol: 0.13 },
      { beat: 21.0, freq: N.C4, durBeats: 2.2, vol: 0.13 },
    ],
  },

  // 8. K-ON! Ep.24 — 《天使にふれたよ!》(Tenshi ni Furetayo!, F Major, 102 BPM)
  'kon-tenshi': {
    bpm: 102,
    totalBeats: 28,
    timbre: 'warm-piano',
    tapNotes: [
      N.C5, N.F5, N.G5, N.A5, N.G5, N.F5, N.C5,
      N.D5, N.E5, N.F5, N.C5, N.D5, N.F5, N.G5,
    ],
    events: [
      // "でもね、会えたよ！" (de-mo ne, a-e-ta yo!)
      { beat: 0, freq: N.C5, durBeats: 0.5 },
      { beat: 0.5, freq: N.F5, durBeats: 0.5 },
      { beat: 1.0, freq: N.G5, durBeats: 0.75 },
      { beat: 2.0, freq: N.A5, durBeats: 1.0 },
      { beat: 2.0, freq: N.F3, durBeats: 2.5, vol: 0.15 },
      { beat: 2.5, freq: N.C4, durBeats: 2.0, vol: 0.11 },
      { beat: 3.0, freq: N.G5, durBeats: 0.5 },
      { beat: 3.5, freq: N.F5, durBeats: 0.5 },
      { beat: 4.0, freq: N.C5, durBeats: 1.8 },
      { beat: 4.0, freq: N.E3, durBeats: 2.0, vol: 0.14 },

      // "すてきな天使に" (su-te-ki na te-n-shi ni)
      { beat: 6.0, freq: N.D5, durBeats: 0.5 },
      { beat: 6.0, freq: N.D4, durBeats: 2.5, vol: 0.14 },
      { beat: 6.5, freq: N.E5, durBeats: 0.5 },
      { beat: 7.0, freq: N.F5, durBeats: 1.0 },
      { beat: 8.0, freq: N.C5, durBeats: 1.0 },
      { beat: 9.0, freq: N.D5, durBeats: 1.0 },
      { beat: 9.0, freq: N.Bb3, durBeats: 2.0, vol: 0.14 },
      { beat: 10.0, freq: N.F5, durBeats: 1.0 },
      { beat: 11.0, freq: N.G5, durBeats: 2.5 },
      { beat: 11.0, freq: N.C4, durBeats: 2.5, vol: 0.15 },

      // "卒業は終わりじゃない" (so-tsu-gyo-u wa o-wa-ri ja na-i)
      { beat: 14.0, freq: N.A5, durBeats: 0.75 },
      { beat: 14.0, freq: N.F3, durBeats: 2.5, vol: 0.15 },
      { beat: 14.75, freq: N.G5, durBeats: 0.75 },
      { beat: 15.5, freq: N.F5, durBeats: 1.0 },
      { beat: 16.5, freq: N.C5, durBeats: 1.0 },
      { beat: 16.5, freq: N.E3, durBeats: 2.0, vol: 0.14 },
      { beat: 17.5, freq: N.D5, durBeats: 0.5 },
      { beat: 18.0, freq: N.E5, durBeats: 0.5 },
      { beat: 18.0, freq: N.D4, durBeats: 2.5, vol: 0.14 },
      { beat: 18.5, freq: N.F5, durBeats: 0.75 },
      { beat: 19.25, freq: N.G5, durBeats: 0.75 },
      { beat: 20.0, freq: N.A5, durBeats: 1.5 },

      // "これからも仲間だから" (ko-re ka-ra mo na-ka-ma da-ka-ra)
      { beat: 21.5, freq: N.Bb5, durBeats: 0.5 },
      { beat: 21.5, freq: N.Bb3, durBeats: 2.0, vol: 0.15 },
      { beat: 22.0, freq: N.A5, durBeats: 0.5 },
      { beat: 22.5, freq: N.G5, durBeats: 0.5 },
      { beat: 23.0, freq: N.F5, durBeats: 0.5 },
      { beat: 23.5, freq: N.D5, durBeats: 0.5 },
      { beat: 24.0, freq: N.G5, durBeats: 0.75 },
      { beat: 24.0, freq: N.C4, durBeats: 1.5, vol: 0.15 },
      { beat: 24.75, freq: N.A5, durBeats: 0.5 },
      { beat: 25.25, freq: N.G5, durBeats: 0.5 },
      { beat: 25.75, freq: N.F5, durBeats: 2.8 },
      { beat: 25.75, freq: N.F3, durBeats: 2.8, vol: 0.16 },
      { beat: 26.0, freq: N.A3, durBeats: 2.5, vol: 0.13 },
      { beat: 26.25, freq: N.C4, durBeats: 2.2, vol: 0.13 },
    ],
  },
};

const tapCursors: Partial<Record<BuiltinTrackId, number>> = {};

export function playTrackTapNote(
  trackId: MusicTrackId,
  world: AnimeWorldId,
  enabled: boolean
): void {
  if (!enabled) return;
  unlockMobileAudio();
  const effectiveId: BuiltinTrackId =
    trackId === 'custom-audio'
      ? world === 'k-on'
        ? 'kon-fuwa'
        : 'clannad-dango'
      : trackId;
  const arr = SONG_ARRANGEMENTS[effectiveId] ?? SONG_ARRANGEMENTS['clannad-dango'];
  const cur = tapCursors[effectiveId] ?? 0;
  const freq = arr.tapNotes[cur % arr.tapNotes.length];
  tapCursors[effectiveId] = (cur + 1) % arr.tapNotes.length;
  playTimbreNote(arr.timbre, freq, 0.58, 0.01, 0.30, false);
}

export function stopDangoMusicBox(resetPosition = true): void {
  if (musicEndTimer !== null) {
    window.clearTimeout(musicEndTimer);
    musicEndTimer = null;
  }
  const now = audioCtx?.currentTime ?? 0;
  for (const voice of activeSongVoices) {
    for (const g of voice.gains) {
      try {
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(0.0001, now);
      } catch {
        // Ignore
      }
    }
    for (const o of voice.oscs) {
      try {
        o.stop(now + 0.01);
        o.disconnect();
      } catch {
        // Ignore
      }
    }
  }
  activeSongVoices = [];

  if (studioTrackAudio) {
    try {
      studioTrackAudio.pause();
      if (resetPosition) {
        studioTrackAudio.currentTime = 0;
      }
    } catch {
      // Ignore
    }
  }

  musicPlaying = false;
  if (resetPosition) {
    currentPlayingTrack = null;
  }

  if (htmlUnlockerAudio && !htmlUnlockerAudio.paused) {
    try {
      htmlUnlockerAudio.pause();
    } catch {
      // Ignore
    }
  }
  emitProgress();
}

export function playSelectedMusicTrack(
  trackId: MusicTrackId,
  options?: {
    mode?: MusicAudioMode;
    customAudioDataUrl?: string;
    onEnded?: () => void;
    forceRestart?: boolean;
  }
): boolean {
  const mode: MusicAudioMode = options?.mode ?? 'original';
  const forceRestart = Boolean(options?.forceRestart);
  const onEnded = options?.onEnded;

  // Toggle Pause if the exact same track & mode is currently playing!
  if (
    musicPlaying &&
    currentPlayingTrack === trackId &&
    currentAudioMode === mode &&
    !forceRestart
  ) {
    // In original/custom HTML5 Audio mode, pause in place so next tap resumes!
    stopDangoMusicBox(mode === 'musicbox');
    return false;
  }

  // Resume paused HTML5 studio track smoothly if same track & mode!
  if (
    !musicPlaying &&
    !forceRestart &&
    (mode === 'original' || trackId === 'custom-audio') &&
    currentPlayingTrack === trackId &&
    currentAudioMode === mode &&
    studioTrackAudio &&
    studioTrackAudio.src &&
    studioTrackAudio.currentTime > 0
  ) {
    configureIosAudioSession();
    musicPlaying = true;
    emitProgress();
    const p = studioTrackAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        musicPlaying = false;
        emitProgress();
      });
    }
    return true;
  }

  stopDangoMusicBox(true);
  currentAudioMode = mode;

  // MODE A: Full Original Studio Recording (HTML5 Audio: /music/*.mp3 or custom MP3)
  if (mode === 'original' || trackId === 'custom-audio') {
    const srcUrl =
      trackId === 'custom-audio'
        ? options?.customAudioDataUrl
        : MUSIC_TRACKS[trackId]?.audioUrl;

    if (srcUrl) {
      configureIosAudioSession();
      try {
        if (!studioTrackAudio) {
          studioTrackAudio = new Audio();
          studioTrackAudio.setAttribute('playsinline', 'true');
          studioTrackAudio.setAttribute('webkit-playsinline', 'true');
          studioTrackAudio.preload = 'auto';
          studioTrackAudio.addEventListener('timeupdate', () => emitProgress());
          studioTrackAudio.addEventListener('loadedmetadata', () =>
            emitProgress()
          );
        }

        let triedOnlineFallback = false;
        studioTrackAudio.src = srcUrl;
        studioTrackAudio.volume = 0.9;
        studioTrackAudio.currentTime = 0;

        studioTrackAudio.onended = () => {
          musicPlaying = false;
          emitProgress();
          onEnded?.();
        };

        studioTrackAudio.onerror = () => {
          if (!triedOnlineFallback && trackId !== 'custom-audio') {
            triedOnlineFallback = true;
            const neteaseId = MUSIC_TRACKS[trackId]?.fallbackNeteaseId;
            if (neteaseId && studioTrackAudio) {
              studioTrackAudio.setAttribute('referrerpolicy', 'no-referrer');
              studioTrackAudio.src = `https://music.163.com/song/media/outer/url?id=${neteaseId}.mp3`;
              void studioTrackAudio.play().catch(() => undefined);
              return;
            }
          }
          musicPlaying = false;
          emitProgress();
          onEnded?.();
        };

        musicPlaying = true;
        currentPlayingTrack = trackId;
        emitProgress();

        const p = studioTrackAudio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            musicPlaying = false;
            emitProgress();
          });
        }
        return true;
      } catch {
        // Fall through to music-box synthesizer if Audio fails
      }
    }
  }

  // MODE B: Gentle Synthesized Music-Box / Electric Piano Version
  const builtinId: BuiltinTrackId =
    trackId === 'custom-audio' ? 'clannad-dango' : trackId;
  const arr = SONG_ARRANGEMENTS[builtinId] ?? SONG_ARRANGEMENTS['clannad-dango'];
  const beatSec = 60 / arr.bpm;
  const totalDurationMs = Math.round(arr.totalBeats * beatSec * 1000) + 280;

  unlockMobileAudio(totalDurationMs + 500);

  const bundle = getOrCreateContext();
  if (!bundle) return false;
  const { ctx } = bundle;

  musicPlaying = true;
  currentPlayingTrack = builtinId;
  currentAudioMode = 'musicbox';
  activeSongVoices = [];
  emitProgress();

  const scheduleAllNotes = () => {
    if (!musicPlaying) return;
    for (const ev of arr.events) {
      const delaySec = 0.03 + ev.beat * beatSec;
      const dur = Math.max(ev.durBeats * beatSec * 1.18, 0.3);
      playTimbreNote(
        arr.timbre,
        ev.freq,
        dur,
        delaySec,
        ev.vol ?? 0.28,
        true
      );
    }
  };

  if ((ctx.state as string) !== 'running') {
    ctx
      .resume()
      .then(() => scheduleAllNotes())
      .catch(() => scheduleAllNotes());
  } else {
    scheduleAllNotes();
  }

  musicEndTimer = window.setTimeout(() => {
    musicPlaying = false;
    currentPlayingTrack = null;
    activeSongVoices = [];
    musicEndTimer = null;
    if (htmlUnlockerAudio && !htmlUnlockerAudio.paused) {
      try {
        htmlUnlockerAudio.pause();
      } catch {
        // Ignore
      }
    }
    emitProgress();
    onEnded?.();
  }, totalDurationMs);

  return true;
}

export function playCuteSound(
  kind: 'pop' | 'check' | 'celebrate' | 'squish' | 'delete' | 'save',
  enabled: boolean,
  world: AnimeWorldId = 'clannad',
  selectedTrack?: MusicTrackId
): void {
  if (!enabled) return;
  unlockMobileAudio();
  switch (kind) {
    case 'pop':
      playSweepTone(540, 0.09, 0.18, 660);
      break;
    case 'check':
      if (world === 'k-on') {
        playTimbreNote('epiano', N.E5, 0.24, 0, 0.24);
        playTimbreNote('epiano', N.Gs5, 0.32, 0.06, 0.26);
      } else {
        playTimbreNote('musicbox', N.Eb5, 0.26, 0, 0.24);
        playTimbreNote('musicbox', N.Ab5, 0.36, 0.07, 0.26);
      }
      break;
    case 'celebrate':
      if (world === 'k-on') {
        playTimbreNote('epiano', N.E5, 0.26, 0, 0.26);
        playTimbreNote('epiano', N.Gs5, 0.26, 0.07, 0.26);
        playTimbreNote('epiano', N.B5, 0.4, 0.14, 0.28);
      } else {
        playTimbreNote('musicbox', N.C5, 0.3, 0, 0.26);
        playTimbreNote('musicbox', N.Eb5, 0.3, 0.08, 0.26);
        playTimbreNote('musicbox', N.Ab5, 0.48, 0.16, 0.28);
      }
      break;
    case 'squish':
      playTrackTapNote(
        selectedTrack ?? (world === 'k-on' ? 'kon-fuwa' : 'clannad-dango'),
        world,
        true
      );
      break;
    case 'save':
      playTimbreNote('musicbox', N.F5, 0.26, 0, 0.22);
      playTimbreNote('musicbox', N.Ab5, 0.42, 0.08, 0.24);
      break;
    case 'delete':
      playSweepTone(415.3, 0.14, 0.18, 261.63);
      break;
  }
}
