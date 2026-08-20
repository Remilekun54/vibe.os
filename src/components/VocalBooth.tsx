import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  Square,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Layers,
  Download,
  Share2,
  Activity,
  Sliders,
  CheckCircle,
  Zap,
  Music,
  Radio,
  FileText,
} from 'lucide-react';
import {
  BeatPattern,
  Genre,
  VocalTrack,
  AIAnalysisResult,
  InstrumentalOption,
  BackupVocalOption,
  Song,
  ArtistProfile,
} from '../types';
import { VocalBoothRecorder, mixVocalAndBeatToWav } from '../audio/vocalBooth';
import { renderBeatToAudioBuffer, audioBufferToWav, downloadWavBlob } from '../audio/audioExport';
import { BeatSequencer, getAudioContext } from '../audio/synthEngine';

interface VocalBoothProps {
  currentPattern: BeatPattern;
  currentLyrics: string;
  currentUser: ArtistProfile;
  onPublishSong: (song: Song) => void;
  onOpenCommunity: () => void;
}

export const VocalBooth: React.FC<VocalBoothProps> = ({
  currentPattern,
  currentLyrics,
  currentUser,
  onPublishSong,
  onOpenCommunity,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [pitchData, setPitchData] = useState<{
    note: string;
    octave: number;
    cents: number;
    freq: number;
    inTune: boolean;
  }>({
    note: '--',
    octave: 0,
    cents: 0,
    freq: 0,
    inTune: false,
  });

  const [vocalTrack, setVocalTrack] = useState<VocalTrack>({
    id: 'vocal-1',
    duration: 0,
    volume: 0.9,
    pan: 0,
    pitchCorrection: 0.7,
    reverb: 0.35,
    delay: 0.25,
    distortion: 0.1,
    eqLow: 2,
    eqMid: 1,
    eqHigh: 3,
    mute: false,
    solo: false,
    name: 'Lead Vocal',
  });

  const [beatVolume, setBeatVolume] = useState(0.8);
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [selectedInstrumental, setSelectedInstrumental] = useState<InstrumentalOption | null>(null);
  const [selectedBackupVocal, setSelectedBackupVocal] = useState<BackupVocalOption | null>(null);
  const [songTitle, setSongTitle] = useState('New Session Vocal');
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedSuccess, setPublishedSuccess] = useState(false);

  const recorderRef = useRef<VocalBoothRecorder | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const sequencerRef = useRef<BeatSequencer | null>(null);
  const beatAudioBufferRef = useRef<AudioBuffer | null>(null);

  useEffect(() => {
    recorderRef.current = new VocalBoothRecorder();
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (sequencerRef.current) sequencerRef.current.stop();
    };
  }, []);

  useEffect(() => {
    renderBeatToAudioBuffer(currentPattern, 8).then((buf) => {
      beatAudioBufferRef.current = buf;
    });
  }, [currentPattern]);

  const drawWaveform = () => {
    if (!recorderRef.current || !canvasRef.current) return;
    const analyser = recorderRef.current.getAnalyser();
    if (!analyser) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.fftSize;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      if (!isRecording) return;
      requestAnimationFrame(render);
      analyser.getByteTimeDomainData(dataArray);

      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#F27D26'; // Glowing orange trace
      ctx.shadowColor = '#F27D26';
      ctx.shadowBlur = 10;
      ctx.beginPath();

      const sliceWidth = (canvas.width * 1.0) / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    };

    render();
  };

  const handleStartRecord = async () => {
    getAudioContext();
    if (!recorderRef.current) return;

    if (sequencerRef.current) {
      sequencerRef.current.stop();
    }
    sequencerRef.current = new BeatSequencer(currentPattern);
    sequencerRef.current.setMasterVolume(beatVolume);
    sequencerRef.current.start();

    const success = await recorderRef.current.startRecording((pitchInfo) => {
      setPitchData(pitchInfo);
    });

    if (success) {
      setIsRecording(true);
      setRecordingSeconds(0);
      timerIntervalRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
      drawWaveform();
    }
  };

  const handleStopRecord = async () => {
    if (!recorderRef.current) return;
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (sequencerRef.current) {
      sequencerRef.current.stop();
    }

    const recorded = await recorderRef.current.stopRecording();
    setIsRecording(false);

    if (recorded) {
      const blobUrl = URL.createObjectURL(recorded.blob);
      setVocalTrack((prev) => ({
        ...prev,
        blobUrl,
        audioBuffer: recorded.audioBuffer,
        duration: recorded.duration,
      }));
    }
  };

  const handleAnalyzeWithAi = async () => {
    try {
      setIsAnalyzingAi(true);
      const res = await fetch('/api/gemini/analyze-song', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          genre: currentPattern.genre,
          bpm: currentPattern.bpm,
          key: currentPattern.key,
          vocalCharacteristics: `Vocal recording in ${pitchData.note || currentPattern.key} at ${currentPattern.bpm} BPM with ${vocalTrack.pitchCorrection > 0.5 ? 'Auto-tune formant polish' : 'natural tone'}`,
          lyrics: currentLyrics,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setAiAnalysis(data);
        if (data.instrumentalOptions && data.instrumentalOptions.length > 0) {
          setSelectedInstrumental(data.instrumentalOptions[0]);
        }
        if (data.backupVocalOptions && data.backupVocalOptions.length > 0) {
          setSelectedBackupVocal(data.backupVocalOptions[0]);
        }
      }
    } catch (e) {
      console.error('AI analysis error:', e);
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  const handleMasterAndPublish = async () => {
    try {
      setIsPublishing(true);
      const beatBuffer = beatAudioBufferRef.current || (await renderBeatToAudioBuffer(currentPattern, 4));
      const masteredWav = await mixVocalAndBeatToWav(vocalTrack, beatBuffer);

      const songId = `song-${Date.now()}`;
      const audioUrl = URL.createObjectURL(masteredWav);

      const newSong: Song = {
        id: songId,
        title: songTitle || `${currentPattern.genre} Session Take`,
        artistId: currentUser.id,
        artistName: currentUser.name,
        artistAvatar: currentUser.avatar,
        genre: currentPattern.genre,
        bpm: currentPattern.bpm,
        key: currentPattern.key,
        duration: Math.round(Math.max(vocalTrack.duration || 60, 120)),
        coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80',
        audioUrl,
        beatPattern: currentPattern,
        lyrics: currentLyrics,
        streams: 1,
        likes: 0,
        createdAt: new Date().toISOString(),
        verified: true,
        tags: [currentPattern.genre, 'Vocals', 'AI Produced', `${currentPattern.bpm} BPM`],
        instrumentalOptions: aiAnalysis?.instrumentalOptions,
        backupVocalOptions: aiAnalysis?.backupVocalOptions,
      };

      onPublishSong(newSong);
      setPublishedSuccess(true);
      setTimeout(() => setPublishedSuccess(false), 5000);
    } catch (e) {
      console.error('Publish error:', e);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDownloadMaster = async () => {
    try {
      const beatBuffer = beatAudioBufferRef.current || (await renderBeatToAudioBuffer(currentPattern, 4));
      const masteredWav = await mixVocalAndBeatToWav(vocalTrack, beatBuffer);
      downloadWavBlob(masteredWav, `${songTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}_MasterMix.wav`);
    } catch (e) {
      console.error('Download mix error:', e);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6 text-[#E0E0E0]">
      {/* Top Banner */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-light text-white tracking-tighter">
              Vocal <span className="text-[#F27D26]">Booth</span>
            </h1>
            <span className="text-[10px] px-2.5 py-1 rounded bg-[#F27D26]/10 text-[#F27D26] font-mono border border-[#F27D26]/30 uppercase tracking-widest font-bold">
              AI Harmonics & DAW
            </span>
          </div>
          <p className="text-[10px] text-white/40 uppercase tracking-[0.25em] mt-1">
            Low Latency Recording, Auto-Tune Formant & Pitch Detection
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {vocalTrack.blobUrl && (
            <>
              <button
                id="btn-analyze-ai-producer"
                onClick={handleAnalyzeWithAi}
                disabled={isAnalyzingAi}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#F27D26]/20 transition-all hover:scale-[1.02] disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-black" />
                <span>{isAnalyzingAi ? 'AI PRODUCING...' : 'AI INSTRUMENTAL & VOCAL OPTIONS'}</span>
              </button>

              <button
                onClick={handleDownloadMaster}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#F27D26]" />
                <span>Download Mix</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-[#F27D26]" />
                <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                  Live Vocal Recording
                </h2>
              </div>
              <span className="text-[10px] font-mono text-white/40 uppercase">
                Backing: <strong className="text-[#F27D26]">{currentPattern.genre}</strong> ({currentPattern.bpm} BPM)
              </span>
            </div>

            {/* Realtime Waveform */}
            <div className="relative bg-[#050505] rounded-xl overflow-hidden border border-white/10 h-32 flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={500}
                height={128}
                className="w-full h-full object-cover"
              />
              {!isRecording && !vocalTrack.blobUrl && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white/30 text-xs gap-1">
                  <Activity className="w-5 h-5 text-white/20 animate-pulse" />
                  <span className="text-[10px] uppercase tracking-widest">Press START RECORDING to lay down vocals</span>
                </div>
              )}
              {isRecording && (
                <div className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[9px] font-mono uppercase tracking-widest animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-white" />
                  <span>REC {recordingSeconds}s</span>
                </div>
              )}
            </div>

            {/* Live Pitch Gauge */}
            <div className="grid grid-cols-3 gap-3 p-4 bg-[#050505] rounded-xl border border-white/5 text-center">
              <div>
                <span className="text-[9px] uppercase tracking-widest text-white/40 block">Key Note</span>
                <div className="text-xl font-black font-mono text-[#F27D26]">
                  {pitchData.note !== '--' ? `${pitchData.note}${pitchData.octave}` : '--'}
                </div>
              </div>

              <div>
                <span className="text-[9px] uppercase tracking-widest text-white/40 block">Frequency</span>
                <div className="text-xl font-mono text-white">
                  {pitchData.freq > 0 ? `${Math.round(pitchData.freq)}Hz` : '--'}
                </div>
              </div>

              <div>
                <span className="text-[9px] uppercase tracking-widest text-white/40 block">Scale Tuning</span>
                <div className="flex items-center justify-center gap-1 mt-1">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      pitchData.inTune
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {pitchData.inTune ? 'IN POCKET' : `${pitchData.cents > 0 ? '+' : ''}${pitchData.cents}c`}
                  </span>
                </div>
              </div>
            </div>

            {/* Record / Stop Button Controls */}
            <div className="flex items-center justify-center gap-4 pt-2">
              {!isRecording ? (
                <button
                  id="btn-start-record-vocal"
                  onClick={handleStartRecord}
                  className="flex items-center gap-2 px-8 py-3 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-black text-xs uppercase tracking-widest shadow-xl shadow-[#F27D26]/20 transition-all hover:scale-105"
                >
                  <Mic className="w-4 h-4 fill-current" />
                  <span>START RECORDING</span>
                </button>
              ) : (
                <button
                  id="btn-stop-record-vocal"
                  onClick={handleStopRecord}
                  className="flex items-center gap-2 px-8 py-3 rounded-full bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-red-950/60 transition-all animate-bounce"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span>STOP & SAVE TAKE</span>
                </button>
              )}
            </div>

            {/* Recorded Vocal Audio Player */}
            {vocalTrack.blobUrl && (
              <div className="p-3 bg-[#050505] rounded-xl border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#F27D26] flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Take Recorded ({Math.round(vocalTrack.duration)}s)</span>
                  </span>
                  <audio src={vocalTrack.blobUrl} controls className="h-7 max-w-[200px]" />
                </div>
              </div>
            )}
          </div>

          {/* Multitrack FX Console */}
          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Sliders className="w-4 h-4 text-[#F27D26]" />
              <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                Studio FX & Multitrack Console
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] uppercase tracking-widest text-white/40">
                  <span>AUTO-TUNE</span>
                  <span className="font-mono text-[#F27D26]">{Math.round(vocalTrack.pitchCorrection * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={Math.round(vocalTrack.pitchCorrection * 100)}
                  onChange={(e) => setVocalTrack({ ...vocalTrack, pitchCorrection: parseInt(e.target.value) / 100 })}
                  className="w-full accent-[#F27D26] h-1 bg-white/10 rounded cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[9px] uppercase tracking-widest text-white/40">
                  <span>REVERB</span>
                  <span className="font-mono text-white">{Math.round(vocalTrack.reverb * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={Math.round(vocalTrack.reverb * 100)}
                  onChange={(e) => setVocalTrack({ ...vocalTrack, reverb: parseInt(e.target.value) / 100 })}
                  className="w-full accent-[#F27D26] h-1 bg-white/10 rounded cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[9px] uppercase tracking-widest text-white/40">
                  <span>DELAY</span>
                  <span className="font-mono text-white">{Math.round(vocalTrack.delay * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={Math.round(vocalTrack.delay * 100)}
                  onChange={(e) => setVocalTrack({ ...vocalTrack, delay: parseInt(e.target.value) / 100 })}
                  className="w-full accent-[#F27D26] h-1 bg-white/10 rounded cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[9px] uppercase tracking-widest text-white/40">
                  <span>VOCAL GAIN</span>
                  <span className="font-mono text-[#F27D26]">{Math.round(vocalTrack.volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={Math.round(vocalTrack.volume * 100)}
                  onChange={(e) => setVocalTrack({ ...vocalTrack, volume: parseInt(e.target.value) / 100 })}
                  className="w-full accent-[#F27D26] h-1 bg-white/10 rounded cursor-pointer"
                />
              </div>
            </div>

            {/* Backing Beat Fader & Master Export */}
            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 w-full sm:w-1/2">
                <span className="text-[10px] text-white/40 uppercase tracking-widest w-24">BEAT VOL:</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={Math.round(beatVolume * 100)}
                  onChange={(e) => setBeatVolume(parseInt(e.target.value) / 100)}
                  className="w-full accent-[#F27D26] h-1 bg-white/10 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  value={songTitle}
                  onChange={(e) => setSongTitle(e.target.value)}
                  placeholder="Song Title..."
                  className="bg-[#050505] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#F27D26] w-full sm:w-44"
                />
                <button
                  id="btn-master-publish-song"
                  onClick={handleMasterAndPublish}
                  disabled={isPublishing || !vocalTrack.blobUrl}
                  className="px-4 py-2 rounded-full bg-white text-black font-bold text-xs uppercase tracking-wider whitespace-nowrap shadow transition-all disabled:opacity-50 hover:bg-white/90"
                >
                  {isPublishing ? 'MASTERING...' : 'PUBLISH TO LIBRARY'}
                </button>
              </div>
            </div>

            {publishedSuccess && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 flex items-center justify-between">
                <span>Song mastered and posted to Community Library successfully!</span>
                <button
                  onClick={onOpenCommunity}
                  className="underline font-bold text-emerald-200 hover:text-white uppercase tracking-wider text-[10px]"
                >
                  View Library →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: AI Harmonics & Teleprompter */}
        <div className="lg:col-span-6 space-y-4">
          {/* Teleprompter */}
          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#F27D26]" />
                <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                  Booth Lyrics Teleprompter
                </h2>
              </div>
              <span className="text-[10px] text-white/40 font-mono">
                {currentPattern.genre} • {currentPattern.key}
              </span>
            </div>

            <div className="max-h-44 overflow-y-auto bg-[#050505] p-3 rounded-xl border border-white/5 font-mono text-xs text-white/80 leading-relaxed whitespace-pre-wrap">
              {currentLyrics || 'No lyrics loaded yet. Write or generate lyrics in the Lyric Studio!'}
            </div>
          </div>

          {/* AI Instrumental & Backup Vocal Options */}
          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F27D26]" />
                <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                  AI Song & Vocal Harmonic Producer
                </h2>
              </div>
              {aiAnalysis && (
                <span className="text-[10px] px-2.5 py-0.5 rounded bg-[#F27D26]/10 text-[#F27D26] font-mono border border-[#F27D26]/30 uppercase font-bold">
                  Key: {aiAnalysis.detectedKey}
                </span>
              )}
            </div>

            {!aiAnalysis ? (
              <div className="text-center py-6 space-y-2 bg-[#050505] p-4 rounded-xl border border-white/5">
                <Sparkles className="w-6 h-6 text-white/20 mx-auto animate-pulse" />
                <p className="text-xs text-white/40 max-w-sm mx-auto">
                  Click <strong>AI Instrumental & Vocal Options</strong> above to have Gemini analyze your recorded vocal's cadence, speed, and key to produce complementary arrangements!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Instrumental Options */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-[#F27D26] uppercase tracking-widest flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5" />
                    <span>AI Instrumental Accompaniment Options (Matched to Key & BPM):</span>
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {aiAnalysis.instrumentalOptions.map((opt) => {
                      const isSelected = selectedInstrumental?.id === opt.id;
                      return (
                        <div
                          key={opt.id}
                          onClick={() => setSelectedInstrumental(opt)}
                          className={`p-3 rounded-xl border cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-[#F27D26]/10 border-[#F27D26] ring-1 ring-[#F27D26]'
                              : 'bg-[#050505] border-white/5 hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white">{opt.title}</span>
                            <span className="text-[10px] font-mono text-[#F27D26] font-semibold">{opt.bpm} BPM</span>
                          </div>
                          <p className="text-[11px] text-white/50 line-clamp-2 mt-1">{opt.description}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {opt.recommendedInstruments.slice(0, 2).map((inst, idx) => (
                              <span key={idx} className="text-[9px] px-1.5 py-0.2 rounded bg-white/5 text-white/60">
                                {inst}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Backup Vocal Options */}
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <span className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#F27D26]" />
                    <span>AI Backup Vocal Harmonies & Doubles (Matched to Vocal Tune):</span>
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {aiAnalysis.backupVocalOptions.map((bv) => {
                      const isSelected = selectedBackupVocal?.id === bv.id;
                      return (
                        <div
                          key={bv.id}
                          onClick={() => setSelectedBackupVocal(bv)}
                          className={`p-3 rounded-xl border cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-[#F27D26]/10 border-[#F27D26] ring-1 ring-[#F27D26]'
                              : 'bg-[#050505] border-white/5 hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white">{bv.type}</span>
                            <span className="text-[10px] font-mono text-[#F27D26] font-semibold">{bv.interval}</span>
                          </div>
                          <p className="text-[11px] text-white/50 line-clamp-2 mt-1">{bv.description}</p>
                          <div className="mt-2 text-[10px] text-white/40 bg-white/5 p-1.5 rounded">
                            <strong className="text-white/70">FX Preset:</strong> {bv.effectPreset}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
