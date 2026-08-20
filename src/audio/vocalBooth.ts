import { getAudioContext } from './synthEngine';
import { audioBufferToWav } from './audioExport';
import { VocalTrack } from '../types';

// Convert frequency (Hz) to musical note name and cents offset
export function frequencyToNote(freq: number): { note: string; octave: number; cents: number; inTune: boolean } {
  if (freq < 20 || freq > 5000 || isNaN(freq)) {
    return { note: '--', octave: 0, cents: 0, inTune: false };
  }
  const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  // A4 = 440 Hz = MIDI 69
  const midiNumber = 12 * (Math.log2(freq / 440)) + 69;
  const roundedMidi = Math.round(midiNumber);
  const noteIndex = (roundedMidi % 12 + 12) % 12;
  const octave = Math.floor(roundedMidi / 12) - 1;
  const cents = Math.round((midiNumber - roundedMidi) * 100);

  return {
    note: noteNames[noteIndex],
    octave,
    cents,
    inTune: Math.abs(cents) <= 15,
  };
}

// Autocorrelation pitch detector
export function autoCorrelate(buffer: Float32Array, sampleRate: number): number {
  let size = buffer.length;
  let rms = 0;
  for (let i = 0; i < size; i++) {
    const val = buffer[i];
    rms += val * val;
  }
  rms = Math.sqrt(rms / size);
  if (rms < 0.01) return -1; // Too quiet / silence

  let r1 = 0, r2 = size - 1, threshold = 0.2;
  for (let i = 0; i < size / 2; i++) {
    if (Math.abs(buffer[i]) < threshold) {
      r1 = i;
      break;
    }
  }
  for (let i = 1; i < size / 2; i++) {
    if (Math.abs(buffer[size - i]) < threshold) {
      r2 = size - i;
      break;
    }
  }

  const trimmed = buffer.slice(r1, r2);
  size = trimmed.length;

  const c = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size - i; j++) {
      c[i] = c[i] + trimmed[j] * trimmed[j + i];
    }
  }

  let d = 0;
  while (c[d] > c[d + 1]) d++;
  let maxval = -1, maxpos = -1;
  for (let i = d; i < size; i++) {
    if (c[i] > maxval) {
      maxval = c[i];
      maxpos = i;
    }
  }
  let T0 = maxpos;

  if (T0 === -1 || T0 === 0) return -1;
  return sampleRate / T0;
}

// Multi-track Vocal Studio Recording Engine
export class VocalBoothRecorder {
  private mediaStream: MediaStream | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private analyserNode: AnalyserNode | null = null;
  private animFrameId: number | null = null;
  private isRecording = false;

  async startRecording(onPitchUpdate?: (pitchInfo: { note: string; octave: number; cents: number; freq: number; inTune: boolean }) => void): Promise<boolean> {
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      const ctx = getAudioContext();
      const source = ctx.createMediaStreamSource(this.mediaStream);
      this.analyserNode = ctx.createAnalyser();
      this.analyserNode.fftSize = 2048;
      source.connect(this.analyserNode);

      this.recordedChunks = [];
      this.mediaRecorder = new MediaRecorder(this.mediaStream, { mimeType: 'audio/webm' });
      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          this.recordedChunks.push(e.data);
        }
      };

      this.mediaRecorder.start(100);
      this.isRecording = true;

      // Realtime Pitch Detection loop
      const buffer = new Float32Array(this.analyserNode.fftSize);
      const checkPitch = () => {
        if (!this.isRecording || !this.analyserNode) return;
        this.analyserNode.getFloatTimeDomainData(buffer);
        const freq = autoCorrelate(buffer, ctx.sampleRate);
        if (freq > 0 && onPitchUpdate) {
          const noteData = frequencyToNote(freq);
          onPitchUpdate({ ...noteData, freq });
        }
        this.animFrameId = requestAnimationFrame(checkPitch);
      };
      checkPitch();

      return true;
    } catch (err) {
      console.error('Microphone access error:', err);
      return false;
    }
  }

  async stopRecording(): Promise<{ blob: Blob; audioBuffer: AudioBuffer; duration: number } | null> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || !this.isRecording) {
        resolve(null);
        return;
      }

      this.isRecording = false;
      if (this.animFrameId) {
        cancelAnimationFrame(this.animFrameId);
        this.animFrameId = null;
      }

      this.mediaRecorder.onstop = async () => {
        const finalBlob = new Blob(this.recordedChunks, { type: 'audio/webm' });
        const arrayBuffer = await finalBlob.arrayBuffer();
        const ctx = getAudioContext();
        try {
          const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
          if (this.mediaStream) {
            this.mediaStream.getTracks().forEach((t) => t.stop());
            this.mediaStream = null;
          }
          resolve({
            blob: finalBlob,
            audioBuffer,
            duration: audioBuffer.duration,
          });
        } catch (e) {
          console.error('Audio decode error:', e);
          resolve(null);
        }
      };

      this.mediaRecorder.stop();
    });
  }

  getAnalyser(): AnalyserNode | null {
    return this.analyserNode;
  }
}

// Generates an impulse response for studio reverb
function createReverbBuffer(ctx: AudioContext | OfflineAudioContext, duration = 2.0, decay = 2.0): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * duration;
  const impulse = ctx.createBuffer(2, length, sampleRate);
  const left = impulse.getChannelData(0);
  const right = impulse.getChannelData(1);

  for (let i = 0; i < length; i++) {
    const n = length - i;
    const factor = Math.pow(n / length, decay);
    left[i] = (Math.random() * 2 - 1) * factor;
    right[i] = (Math.random() * 2 - 1) * factor;
  }
  return impulse;
}

// Mix Vocal Track + Beat AudioBuffer into single mastered WAV
export async function mixVocalAndBeatToWav(
  vocalTrack: VocalTrack,
  beatBuffer: AudioBuffer
): Promise<Blob> {
  const sampleRate = 44100;
  const maxDuration = Math.max(
    vocalTrack.audioBuffer ? vocalTrack.audioBuffer.duration : 0,
    beatBuffer.duration
  );
  const totalLength = Math.ceil(sampleRate * (maxDuration + 1.0));

  const offlineCtx = new OfflineAudioContext(2, totalLength, sampleRate);

  // Play beat buffer
  const beatSource = offlineCtx.createBufferSource();
  beatSource.buffer = beatBuffer;
  const beatGain = offlineCtx.createGain();
  beatGain.gain.setValueAtTime(0.85, 0);
  beatSource.connect(beatGain);
  beatGain.connect(offlineCtx.destination);
  beatSource.start(0);

  // Process and play vocal track if exists
  if (vocalTrack.audioBuffer && !vocalTrack.mute) {
    const vocalSource = offlineCtx.createBufferSource();
    vocalSource.buffer = vocalTrack.audioBuffer;

    const vocalGain = offlineCtx.createGain();
    vocalGain.gain.setValueAtTime(vocalTrack.volume, 0);

    // 3-Band Parametric EQ
    const lowShelf = offlineCtx.createBiquadFilter();
    lowShelf.type = 'lowshelf';
    lowShelf.frequency.setValueAtTime(200, 0);
    lowShelf.gain.setValueAtTime(vocalTrack.eqLow || 0, 0);

    const peaking = offlineCtx.createBiquadFilter();
    peaking.type = 'peaking';
    peaking.frequency.setValueAtTime(2500, 0);
    peaking.gain.setValueAtTime(vocalTrack.eqMid || 0, 0);

    const highShelf = offlineCtx.createBiquadFilter();
    highShelf.type = 'highshelf';
    highShelf.frequency.setValueAtTime(8000, 0);
    highShelf.gain.setValueAtTime(vocalTrack.eqHigh || 0, 0);

    // Reverb node
    const reverbNode = offlineCtx.createConvolver();
    reverbNode.buffer = createReverbBuffer(offlineCtx, 1.8, 2.2);
    const reverbGain = offlineCtx.createGain();
    reverbGain.gain.setValueAtTime(vocalTrack.reverb * 0.4, 0);

    // Delay node
    const delayNode = offlineCtx.createDelay();
    delayNode.delayTime.setValueAtTime(0.25, 0);
    const delayFeedback = offlineCtx.createGain();
    delayFeedback.gain.setValueAtTime(0.3, 0);
    const delayWet = offlineCtx.createGain();
    delayWet.gain.setValueAtTime(vocalTrack.delay * 0.35, 0);

    // Connect FX chain
    vocalSource.connect(lowShelf);
    lowShelf.connect(peaking);
    peaking.connect(highShelf);
    highShelf.connect(vocalGain);

    // Direct vocal to master
    vocalGain.connect(offlineCtx.destination);

    // Send to Reverb
    vocalGain.connect(reverbNode);
    reverbNode.connect(reverbGain);
    reverbGain.connect(offlineCtx.destination);

    // Send to Delay
    vocalGain.connect(delayNode);
    delayNode.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayNode.connect(delayWet);
    delayWet.connect(offlineCtx.destination);

    vocalSource.start(0);
  }

  const renderedBuffer = await offlineCtx.startRendering();
  return audioBufferToWav(renderedBuffer);
}
