import { BeatPattern, DrumStep, Genre } from '../types';
import { SoundSynthesizer } from './synthEngine';

// Converts an AudioBuffer to a standard 16-bit PCM WAV Blob
export function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;

  const numSamples = buffer.length * numChannels;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;

  const dataByteCount = numSamples * bytesPerSample;
  const headerByteCount = 44;
  const totalByteCount = headerByteCount + dataByteCount;

  const arrayBuffer = new ArrayBuffer(totalByteCount);
  const view = new DataView(arrayBuffer);

  // Helper for writing ASCII characters
  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // RIFF chunk descriptor
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataByteCount, true);
  writeString(8, 'WAVE');

  // "fmt " sub-chunk
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // 16 for PCM
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true); // byte rate
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);

  // "data" sub-chunk
  writeString(36, 'data');
  view.setUint32(40, dataByteCount, true);

  // Interleave channels and write 16-bit PCM samples
  const channelData: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channelData.push(buffer.getChannelData(c));
  }

  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let c = 0; c < numChannels; c++) {
      let sample = channelData[c][i];
      // Clamp between -1.0 and 1.0
      sample = Math.max(-1, Math.min(1, sample));
      // Scale to 16-bit signed integer (-32768 to 32767)
      const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
      view.setInt16(offset, intSample, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

// Render the BeatPattern offline (e.g. 4 loops or custom bars for full producer quality)
export async function renderBeatToAudioBuffer(
  pattern: BeatPattern,
  loops = 4,
  isolatedTrackId?: string
): Promise<AudioBuffer> {
  const sampleRate = 44100;
  const totalSteps = pattern.bars * 16;
  const stepDuration = 60 / pattern.bpm / 4;
  const loopDuration = totalSteps * stepDuration;
  const totalDuration = loopDuration * loops + 0.5; // +0.5s tail for reverb/delays

  const offlineCtx = new OfflineAudioContext(2, Math.ceil(sampleRate * totalDuration), sampleRate);
  const synth = new SoundSynthesizer(offlineCtx);

  const masterGain = offlineCtx.createGain();
  masterGain.connect(offlineCtx.destination);

  for (let l = 0; l < loops; l++) {
    const loopOffset = l * loopDuration;

    pattern.tracks.forEach((track) => {
      if (isolatedTrackId && track.id !== isolatedTrackId) return;
      if (!isolatedTrackId && track.muted) return;

      const trackGain = offlineCtx.createGain();
      trackGain.gain.setValueAtTime(track.volume, 0);
      trackGain.connect(masterGain);

      for (let s = 0; s < totalSteps; s++) {
        const stepData: DrumStep = track.steps[s] || { active: false, velocity: 0.8 };
        if (!stepData.active) continue;

        const time = loopOffset + s * stepDuration;

        switch (track.id) {
          case 'kick':
            synth.playKick(time, stepData.velocity, pattern.genre, trackGain);
            break;
          case 'snare':
            synth.playSnare(time, stepData.velocity, pattern.genre, trackGain);
            break;
          case 'hihat':
            synth.playHiHat(time, stepData.velocity, false, stepData.triplet, trackGain);
            break;
          case 'openhat':
            synth.playHiHat(time, stepData.velocity, true, false, trackGain);
            break;
          case 'perc':
            synth.playPerc(time, stepData.velocity, pattern.genre, trackGain);
            break;
          case 'bass808':
            synth.play808Bass(
              time,
              stepData.velocity,
              stepData.pitch || 0,
              stepData.glide || false,
              pattern.genre,
              trackGain
            );
            break;
          case 'chords':
            synth.playChords(
              time,
              stepData.velocity,
              pattern.key,
              Math.floor(s / 4),
              pattern.genre,
              trackGain
            );
            break;
          case 'melody':
            synth.playMelody(
              time,
              stepData.velocity,
              pattern.key,
              s,
              pattern.genre,
              trackGain
            );
            break;
        }
      }
    });
  }

  return await offlineCtx.startRendering();
}

// Download WAV File utility
export function downloadWavBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename.endsWith('.wav') ? filename : `${filename}.wav`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
}
