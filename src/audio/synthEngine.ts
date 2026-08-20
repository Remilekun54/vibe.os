import { Genre, InstrumentId, DrumStep, BeatPattern } from '../types';

let globalAudioCtx: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!globalAudioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    globalAudioCtx = new AudioContextClass();
  }
  if (globalAudioCtx.state === 'suspended') {
    globalAudioCtx.resume();
  }
  return globalAudioCtx;
}

// Map note names to base frequencies (Hz)
export const NOTE_FREQUENCIES: Record<string, number> = {
  'C2': 65.41, 'C#2': 69.30, 'D2': 73.42, 'D#2': 77.78, 'E2': 82.41, 'F2': 87.31, 'F#2': 92.50, 'G2': 98.00, 'G#2': 103.83, 'A2': 110.00, 'A#2': 116.54, 'B2': 123.47,
  'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'B3': 246.94,
  'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
  'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00
};

// Scale chords dictionary
export const SCALE_CHORDS: Record<string, number[][]> = {
  'C Minor': [
    [130.81, 155.56, 196.00], // Cm (C, Eb, G)
    [116.54, 146.83, 174.61], // Bb (Bb, D, F)
    [103.83, 130.81, 155.56], // Ab (Ab, C, Eb)
    [98.00, 123.47, 146.83],  // G (G, B, D)
  ],
  'D Minor': [
    [146.83, 174.61, 220.00], // Dm (D, F, A)
    [116.54, 146.83, 174.61], // Bb (Bb, D, F)
    [130.81, 164.81, 196.00], // C (C, E, G)
    [220.00, 261.63, 329.63], // Am (A, C, E)
  ],
  'F# Minor': [
    [92.50, 110.00, 138.59],  // F#m
    [146.83, 185.00, 220.00], // D
    [164.81, 207.65, 246.94], // E
    [123.47, 146.83, 185.00], // Bm
  ],
  'G Major': [
    [196.00, 246.94, 293.66], // G
    [164.81, 220.00, 261.63], // Em
    [130.81, 164.81, 196.00], // C
    [146.83, 185.00, 220.00], // D
  ],
  'A Minor': [
    [220.00, 261.63, 329.63], // Am
    [174.61, 220.00, 261.63], // F
    [130.81, 164.81, 196.00], // C
    [196.00, 246.94, 293.66], // G
  ]
};

// Create distortion curve for 808s and rock/metal overdrive
function makeDistortionCurve(amount: number): Float32Array {
  const k = typeof amount === 'number' ? amount : 50;
  const n_samples = 44100;
  const curve = new Float32Array(n_samples);
  const deg = Math.PI / 180;
  for (let i = 0; i < n_samples; ++i) {
    const x = (i * 2) / n_samples - 1;
    curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
  }
  return curve;
}

// High-fidelity instrument synthesis functions
export class SoundSynthesizer {
  private ctx: AudioContext | OfflineAudioContext;

  constructor(ctx: AudioContext | OfflineAudioContext) {
    this.ctx = ctx;
  }

  // 1. Kick Drum (Punchy + Sub)
  playKick(time: number, velocity = 0.9, genre: Genre = 'UK Drill', destination?: AudioNode) {
    const ctx = this.ctx;
    const dest = destination || ctx.destination;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const isDrill = genre === 'UK Drill' || genre === 'UK Grime';
    const isMetal = genre === 'Metal' || genre === 'Rock';
    const startFreq = isMetal ? 180 : (isDrill ? 140 : 120);
    const endFreq = isDrill ? 42 : 48;
    const decayTime = isDrill ? 0.22 : 0.35;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.08);

    gain.gain.setValueAtTime(velocity * 1.1, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + decayTime);

    // Click transient
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(800, time);
    clickOsc.frequency.exponentialRampToValueAtTime(100, time + 0.02);
    clickGain.gain.setValueAtTime(velocity * 0.4, time);
    clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.025);

    osc.connect(gain);
    clickOsc.connect(clickGain);
    gain.connect(dest);
    clickGain.connect(dest);

    osc.start(time);
    clickOsc.start(time);
    osc.stop(time + decayTime + 0.05);
    clickOsc.stop(time + 0.03);
  }

  // 2. Snare / Clap (Tone + Filtered Noise Burst)
  playSnare(time: number, velocity = 0.8, genre: Genre = 'UK Drill', destination?: AudioNode) {
    const ctx = this.ctx;
    const dest = destination || ctx.destination;

    // Noise component
    const bufferSize = ctx.sampleRate * 0.2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    const isGrime = genre === 'UK Grime' || genre === 'UK Drill';
    filter.type = isGrime ? 'bandpass' : 'highpass';
    filter.frequency.setValueAtTime(isGrime ? 2400 : 1200, time);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(velocity * 0.9, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    whiteNoise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(dest);

    // Body tone
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, time);
    osc.frequency.exponentialRampToValueAtTime(90, time + 0.07);

    oscGain.gain.setValueAtTime(velocity * 0.7, time);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);

    osc.connect(oscGain);
    oscGain.connect(dest);

    whiteNoise.start(time);
    osc.start(time);
    whiteNoise.stop(time + 0.2);
    osc.stop(time + 0.12);
  }

  // 3. Hi-Hat (Closed / Open / Triplet Roll)
  playHiHat(time: number, velocity = 0.6, isOpen = false, isTriplet = false, destination?: AudioNode) {
    const ctx = this.ctx;
    const dest = destination || ctx.destination;

    const bufferSize = ctx.sampleRate * (isOpen ? 0.35 : 0.06);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7500, time);

    const gain = ctx.createGain();
    const dur = isOpen ? 0.28 : (isTriplet ? 0.04 : 0.05);
    gain.gain.setValueAtTime(velocity * (isTriplet ? 0.75 : 0.6), time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    source.start(time);
    source.stop(time + dur + 0.01);
  }

  // 4. Percussion (Woodblock / Rimshot / Shaker / Amapiano Log Sub)
  playPerc(time: number, velocity = 0.7, genre: Genre = 'UK Drill', destination?: AudioNode) {
    const ctx = this.ctx;
    const dest = destination || ctx.destination;

    if (genre === 'Afropop' || genre === 'Afrosoul') {
      // Amapiano Log Drum Sub Knock
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, time);
      osc.frequency.exponentialRampToValueAtTime(45, time + 0.18);
      gain.gain.setValueAtTime(velocity * 1.0, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + 0.28);
    } else {
      // UK Drill Woodblock / Rim Knock
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, time);
      osc.frequency.exponentialRampToValueAtTime(320, time + 0.04);
      gain.gain.setValueAtTime(velocity * 0.8, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + 0.06);
    }
  }

  // 5. 808 Sliding Sub Bass (Famous UK Drill 808 glide & US Trap Sub)
  play808Bass(
    time: number,
    velocity = 0.9,
    pitchSemitones = 0,
    glide = false,
    genre: Genre = 'UK Drill',
    destination?: AudioNode
  ) {
    const ctx = this.ctx;
    const dest = destination || ctx.destination;

    const osc = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const gain = ctx.createGain();
    const waveShaper = ctx.createWaveShaper();
    const filter = ctx.createBiquadFilter();

    // Base root frequency for D2 (~73.42 Hz) or modified by semitones
    const baseFreq = 55 * Math.pow(2, pitchSemitones / 12);
    
    osc.type = 'sine';
    subOsc.type = 'triangle';

    if (glide && (genre === 'UK Drill' || genre === 'UK Grime')) {
      // Sliding glide up or down 7 to 12 semitones
      const targetFreq = baseFreq * 1.5; // Perfect 5th or Octave glide
      osc.frequency.setValueAtTime(baseFreq, time);
      osc.frequency.exponentialRampToValueAtTime(targetFreq, time + 0.15);
      subOsc.frequency.setValueAtTime(baseFreq, time);
      subOsc.frequency.exponentialRampToValueAtTime(targetFreq, time + 0.15);
    } else {
      osc.frequency.setValueAtTime(baseFreq * 1.05, time);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, time + 0.05);
      subOsc.frequency.setValueAtTime(baseFreq, time);
    }

    // Warm tube saturation
    waveShaper.curve = makeDistortionCurve(18) as any;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(genre === 'UK Drill' ? 320 : 250, time);

    const decay = 0.55;
    gain.gain.setValueAtTime(velocity * 0.95, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + decay);

    osc.connect(waveShaper);
    subOsc.connect(waveShaper);
    waveShaper.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(time);
    subOsc.start(time);
    osc.stop(time + decay + 0.05);
    subOsc.stop(time + decay + 0.05);
  }

  // 6. Melodic Chords & Rhodes Keys
  playChords(
    time: number,
    velocity = 0.7,
    key = 'D Minor',
    chordIndex = 0,
    genre: Genre = 'UK Drill',
    destination?: AudioNode
  ) {
    const ctx = this.ctx;
    const dest = destination || ctx.destination;

    const chordList = SCALE_CHORDS[key] || SCALE_CHORDS['D Minor'];
    const chordFrequencies = chordList[chordIndex % chordList.length];

    chordFrequencies.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      if (genre === 'Jazz' || genre === 'R&B' || genre === 'Soul') {
        // Mellow Rhodes electric piano (sine + gentle 2nd harmonic)
        osc.type = 'sine';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, time);
      } else if (genre === 'Metal' || genre === 'Rock') {
        // Power chord overdrive
        osc.type = 'sawtooth';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2800, time);
      } else {
        // Dark Drill/Trap piano
        osc.type = 'triangle';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1100, time);
      }

      osc.frequency.setValueAtTime(freq, time);

      const duration = 0.75;
      gain.gain.setValueAtTime(velocity * 0.25, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(time);
      osc.stop(time + duration + 0.05);
    });
  }

  // 7. Lead Melody / Pluck
  playMelody(
    time: number,
    velocity = 0.7,
    key = 'D Minor',
    stepIndex = 0,
    genre: Genre = 'UK Drill',
    destination?: AudioNode
  ) {
    const ctx = this.ctx;
    const dest = destination || ctx.destination;

    const chordList = SCALE_CHORDS[key] || SCALE_CHORDS['D Minor'];
    const chordNotes = chordList[Math.floor(stepIndex / 4) % chordList.length];
    const rootFreq = chordNotes[stepIndex % chordNotes.length] * 2; // Octave up

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    if (genre === 'UK Grime') {
      osc.type = 'square'; // Classic Eskibeat square wave
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3200, time);
    } else if (genre === 'Afropop' || genre === 'Afrosoul') {
      osc.type = 'sine'; // Kalimba / Marimba bell
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(rootFreq, time);
    } else {
      osc.type = 'sawtooth';
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, time);
    }

    osc.frequency.setValueAtTime(rootFreq, time);

    gain.gain.setValueAtTime(velocity * 0.35, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(time);
    osc.stop(time + 0.25);
  }
}

// Sequencer Playback Engine
export class BeatSequencer {
  private synth: SoundSynthesizer;
  private isPlaying = false;
  private currentStep = 0;
  private timerId: number | null = null;
  private pattern: BeatPattern;
  private onStepChange?: (step: number) => void;
  private masterGain: GainNode;

  constructor(pattern: BeatPattern, onStepChange?: (step: number) => void) {
    const ctx = getAudioContext();
    this.synth = new SoundSynthesizer(ctx);
    this.pattern = pattern;
    this.onStepChange = onStepChange;
    this.masterGain = ctx.createGain();
    this.masterGain.connect(ctx.destination);
  }

  setPattern(pattern: BeatPattern) {
    this.pattern = pattern;
  }

  setMasterVolume(vol: number) {
    this.masterGain.gain.setValueAtTime(vol, getAudioContext().currentTime);
  }

  start() {
    if (this.isPlaying) return;
    const ctx = getAudioContext();
    this.isPlaying = true;
    this.currentStep = 0;

    const totalSteps = this.pattern.bars * 16;
    const stepDuration = 60 / this.pattern.bpm / 4; // 16th note in seconds

    const schedule = () => {
      if (!this.isPlaying) return;

      const now = ctx.currentTime;
      this.playStep(this.currentStep, now);

      if (this.onStepChange) {
        this.onStepChange(this.currentStep);
      }

      this.currentStep = (this.currentStep + 1) % totalSteps;
      this.timerId = window.setTimeout(schedule, stepDuration * 1000);
    };

    schedule();
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.currentStep = 0;
    if (this.onStepChange) {
      this.onStepChange(0);
    }
  }

  private playStep(step: number, time: number) {
    const p = this.pattern;
    const genre = p.genre;

    // Check solo tracks
    const hasSolo = p.tracks.some((t) => t.solo);

    p.tracks.forEach((track) => {
      if (track.muted) return;
      if (hasSolo && !track.solo) return;

      const stepData: DrumStep = track.steps[step] || { active: false, velocity: 0.8 };
      if (!stepData.active) return;

      const trackGain = getAudioContext().createGain();
      trackGain.gain.setValueAtTime(track.volume, time);
      trackGain.connect(this.masterGain);

      switch (track.id) {
        case 'kick':
          this.synth.playKick(time, stepData.velocity, genre, trackGain);
          break;
        case 'snare':
          this.synth.playSnare(time, stepData.velocity, genre, trackGain);
          break;
        case 'hihat':
          this.synth.playHiHat(time, stepData.velocity, false, stepData.triplet, trackGain);
          break;
        case 'openhat':
          this.synth.playHiHat(time, stepData.velocity, true, false, trackGain);
          break;
        case 'perc':
          this.synth.playPerc(time, stepData.velocity, genre, trackGain);
          break;
        case 'bass808':
          this.synth.play808Bass(
            time,
            stepData.velocity,
            stepData.pitch || 0,
            stepData.glide || false,
            genre,
            trackGain
          );
          break;
        case 'chords':
          this.synth.playChords(
            time,
            stepData.velocity,
            p.key,
            Math.floor(step / 4),
            genre,
            trackGain
          );
          break;
        case 'melody':
          this.synth.playMelody(
            time,
            stepData.velocity,
            p.key,
            step,
            genre,
            trackGain
          );
          break;
      }
    });
  }
}
