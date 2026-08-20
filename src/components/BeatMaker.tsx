import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Square,
  Volume2,
  VolumeX,
  Download,
  Sliders,
  Sparkles,
  Layers,
  Mic,
  RotateCcw,
  Plus,
  Flame,
  Music2,
  Share2,
  Zap,
} from 'lucide-react';
import { BeatPattern, Genre, InstrumentId, DrumStep, InstrumentTrack } from '../types';
import { BeatSequencer, getAudioContext } from '../audio/synthEngine';
import { renderBeatToAudioBuffer, audioBufferToWav, downloadWavBlob } from '../audio/audioExport';
import { createDefaultPatternForGenre } from '../data/genrePresets';

interface BeatMakerProps {
  currentPattern: BeatPattern;
  onPatternChange: (pattern: BeatPattern) => void;
  onSendToVocalBooth: (pattern: BeatPattern) => void;
  onSendToLyrics: (genre: Genre, bpm: number) => void;
  onOpenTheoryAssistant?: () => void;
}

export const ALL_GENRES: { genre: Genre; category: string; description: string }[] = [
  // Group 1: UK Drill, UK Grime, UK Rap, US Hip Hop
  { genre: 'UK Drill', category: 'Urban / Rap', description: '142 BPM, sliding 808s, syncopated snares & triplet hats' },
  { genre: 'UK Grime', category: 'Urban / Rap', description: '140 BPM, rapid pulse, raw square synth, eskibeat click' },
  { genre: 'UK Rap', category: 'Urban / Rap', description: '104 BPM, bouncy swung hats, warm filtered rhodes keys' },
  { genre: 'US Hip Hop', category: 'Urban / Rap', description: '136 BPM, booming 808s, crisp rolling hats & dark bells' },

  // Group 2: Pop, Jazz, Blues, Soul, R&B, Rock, Metal, Funk, Country, Afrosoul, Afropop, Rock N Roll
  { genre: 'Pop', category: 'Mainstream', description: '124 BPM, 4-on-floor kick, infectious plucks & vocal chops' },
  { genre: 'R&B', category: 'Melodic / Soul', description: '88 BPM, silky sub bass, finger snaps & lush chords' },
  { genre: 'Soul', category: 'Melodic / Soul', description: '96 BPM, warm Motown bassline, lush vintage strings' },
  { genre: 'Afropop', category: 'Global Groove', description: '112 BPM, amapiano log drum sub, shakers & brass stabs' },
  { genre: 'Afrosoul', category: 'Global Groove', description: '98 BPM, acoustic kalimba, deep warm log groove' },
  { genre: 'Jazz', category: 'Classic / Live', description: '118 BPM, swung ride cymbal, 7th/9th rhodes chords' },
  { genre: 'Blues', category: 'Classic / Live', description: '108 BPM, 12-bar shuffle, organ swell & guitar bends' },
  { genre: 'Funk', category: 'Classic / Live', description: '114 BPM, syncopated slap bass, tight ghost notes' },
  { genre: 'Rock', category: 'Guitars & Band', description: '132 BPM, driving kick/snare, overdrive power chords' },
  { genre: 'Metal', category: 'Guitars & Band', description: '152 BPM, double-kick triplets, aggressive distorted chugs' },
  { genre: 'Country', category: 'Guitars & Band', description: '102 BPM, train beat brush snare & acoustic strum' },
  { genre: 'Rock N Roll', category: 'Classic / Live', description: '160 BPM, boogie-woogie bassline, energetic backbeat' },
];

export const BeatMaker: React.FC<BeatMakerProps> = ({
  currentPattern,
  onPatternChange,
  onSendToVocalBooth,
  onSendToLyrics,
  onOpenTheoryAssistant,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [masterVolume, setMasterVolume] = useState(0.85);
  const [isExporting, setIsExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const sequencerRef = useRef<BeatSequencer | null>(null);

  useEffect(() => {
    sequencerRef.current = new BeatSequencer(currentPattern, (step) => {
      setActiveStep(step);
    });

    return () => {
      if (sequencerRef.current) {
        sequencerRef.current.stop();
      }
    };
  }, []);

  useEffect(() => {
    if (sequencerRef.current) {
      sequencerRef.current.setPattern(currentPattern);
      sequencerRef.current.setMasterVolume(masterVolume);
    }
  }, [currentPattern, masterVolume]);

  const handleTogglePlay = () => {
    getAudioContext();
    if (!sequencerRef.current) return;

    if (isPlaying) {
      sequencerRef.current.stop();
      setIsPlaying(false);
      setActiveStep(0);
    } else {
      sequencerRef.current.start();
      setIsPlaying(true);
    }
  };

  const handleGenreSelect = (genre: Genre) => {
    const newPattern = createDefaultPatternForGenre(genre);
    onPatternChange(newPattern);
    if (isPlaying && sequencerRef.current) {
      sequencerRef.current.setPattern(newPattern);
    }
  };

  const handleToggleStep = (trackId: InstrumentId, stepIndex: number) => {
    const updatedTracks = currentPattern.tracks.map((track) => {
      if (track.id !== trackId) return track;
      const updatedSteps = [...track.steps];
      const current = updatedSteps[stepIndex] || { active: false, velocity: 0.8 };
      updatedSteps[stepIndex] = {
        ...current,
        active: !current.active,
        velocity: current.active ? 0.8 : 0.9,
      };
      return { ...track, steps: updatedSteps };
    });

    onPatternChange({ ...currentPattern, tracks: updatedTracks });
  };

  const handleToggleGlide = (stepIndex: number) => {
    const updatedTracks = currentPattern.tracks.map((track) => {
      if (track.id !== 'bass808') return track;
      const updatedSteps = [...track.steps];
      const current = updatedSteps[stepIndex] || { active: false, velocity: 0.8 };
      updatedSteps[stepIndex] = {
        ...current,
        active: true,
        glide: !current.glide,
        pitch: current.glide ? 0 : 5,
      };
      return { ...track, steps: updatedSteps };
    });

    onPatternChange({ ...currentPattern, tracks: updatedTracks });
  };

  const handleToggleTriplet = (trackId: InstrumentId, stepIndex: number) => {
    const updatedTracks = currentPattern.tracks.map((track) => {
      if (track.id !== trackId) return track;
      const updatedSteps = [...track.steps];
      const current = updatedSteps[stepIndex] || { active: false, velocity: 0.8 };
      updatedSteps[stepIndex] = {
        ...current,
        active: true,
        triplet: !current.triplet,
      };
      return { ...track, steps: updatedSteps };
    });

    onPatternChange({ ...currentPattern, tracks: updatedTracks });
  };

  const handleTrackMute = (trackId: InstrumentId) => {
    const updatedTracks = currentPattern.tracks.map((t) =>
      t.id === trackId ? { ...t, muted: !t.muted } : t
    );
    onPatternChange({ ...currentPattern, tracks: updatedTracks });
  };

  const handleTrackSolo = (trackId: InstrumentId) => {
    const updatedTracks = currentPattern.tracks.map((t) =>
      t.id === trackId ? { ...t, solo: !t.solo } : t
    );
    onPatternChange({ ...currentPattern, tracks: updatedTracks });
  };

  const handleTrackVolume = (trackId: InstrumentId, vol: number) => {
    const updatedTracks = currentPattern.tracks.map((t) =>
      t.id === trackId ? { ...t, volume: vol } : t
    );
    onPatternChange({ ...currentPattern, tracks: updatedTracks });
  };

  const handleExportMasterWav = async () => {
    try {
      setIsExporting(true);
      setExportNotice('Rendering high-fidelity 44.1kHz studio WAV...');
      const buffer = await renderBeatToAudioBuffer(currentPattern, 4);
      const wavBlob = audioBufferToWav(buffer);
      const safeTitle = currentPattern.title.replace(/[^a-zA-Z0-9_-]/g, '_');
      downloadWavBlob(wavBlob, `${safeTitle}_Master_${currentPattern.bpm}BPM.wav`);
      setExportNotice(`Exported Master: ${safeTitle}.wav`);
      setTimeout(() => setExportNotice(null), 4000);
    } catch (e) {
      console.error('Export error:', e);
      setExportNotice('Export failed. Please retry.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportStems = async () => {
    try {
      setIsExporting(true);
      setExportNotice('Rendering isolated multitrack stems (Drums, 808, Keys)...');
      for (const track of currentPattern.tracks) {
        const buffer = await renderBeatToAudioBuffer(currentPattern, 4, track.id);
        const wavBlob = audioBufferToWav(buffer);
        const safeTrackName = track.name.replace(/[^a-zA-Z0-9_-]/g, '_');
        downloadWavBlob(wavBlob, `${currentPattern.genre}_STEM_${safeTrackName}_${currentPattern.bpm}BPM.wav`);
      }
      setExportNotice('Successfully downloaded all 8 stems!');
      setTimeout(() => setExportNotice(null), 4000);
    } catch (e) {
      console.error('Stem export error:', e);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6 text-[#E0E0E0]">
      {/* Top Banner & Genre Selector */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-light text-white tracking-tighter">
                Session <span className="text-[#F27D26]">_{currentPattern.bpm}BPM</span>
              </h1>
              <span className="text-[10px] px-2.5 py-1 rounded bg-[#F27D26]/10 text-[#F27D26] font-mono border border-[#F27D26]/30 uppercase tracking-widest font-bold">
                16 Core Genres
              </span>
            </div>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.25em] mt-1">
              Synthesizer & Multi-Track Drum Machine Engine
            </p>
          </div>

          {/* Master Transport & Export Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              id="btn-play-pause-beat"
              onClick={handleTogglePlay}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-bold text-xs uppercase tracking-widest transition-all ${
                isPlaying
                  ? 'bg-red-600 text-white shadow-lg shadow-red-950/60 animate-pulse'
                  : 'bg-[#F27D26] hover:bg-[#FF4E00] text-black shadow-lg shadow-[#F27D26]/20 hover:scale-[1.02]'
              }`}
            >
              {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isPlaying ? 'PAUSE BEAT' : 'PLAY BEAT'}</span>
            </button>

            <button
              id="btn-export-master-wav"
              onClick={handleExportMasterWav}
              disabled={isExporting}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-black hover:bg-white/90 text-xs font-bold uppercase tracking-widest shadow transition-all disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExporting ? 'RENDERING...' : 'EXPORT WAV'}</span>
            </button>

            <button
              id="btn-export-stems"
              onClick={handleExportStems}
              disabled={isExporting}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 text-xs font-semibold uppercase tracking-wider transition-colors"
              title="Download separate WAV stems for DAW import"
            >
              <Layers className="w-3.5 h-3.5 text-[#F27D26]" />
              <span className="hidden sm:inline">Stems</span>
            </button>

            {onOpenTheoryAssistant && (
              <button
                id="btn-open-theory-assistant"
                onClick={onOpenTheoryAssistant}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-[#F27D26] border border-white/10 text-xs font-bold uppercase tracking-wider transition-colors"
                title="AI Music Theory Assistant"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Theory</span>
              </button>
            )}

            <button
              id="btn-send-to-vocal-booth"
              onClick={() => onSendToVocalBooth(currentPattern)}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#F27D26]/10 hover:bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/30 text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Record Vocal</span>
            </button>
          </div>
        </div>

        {/* Export Notification Badge */}
        {exportNotice && (
          <div className="p-3 bg-[#F27D26]/10 border border-[#F27D26]/30 rounded-xl text-xs text-[#F27D26] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#F27D26] animate-spin" />
              <span>{exportNotice}</span>
            </div>
          </div>
        )}

        {/* 16 Genres Grid */}
        <div className="space-y-2 pt-2 border-t border-white/5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase text-white/40 tracking-widest font-bold">
              Select Genre Preset:
            </span>
            <span className="text-[10px] text-[#F27D26] uppercase font-mono tracking-wider">
              Active: <strong className="text-white">{currentPattern.genre}</strong> ({currentPattern.bpm} BPM • {currentPattern.key})
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
            {ALL_GENRES.map((item) => {
              const isSelected = currentPattern.genre === item.genre;
              return (
                <button
                  key={item.genre}
                  id={`genre-btn-${item.genre.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => handleGenreSelect(item.genre)}
                  className={`p-2.5 rounded-xl text-left border transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#F27D26] text-black font-bold border-[#F27D26] shadow-md shadow-[#F27D26]/20 scale-[1.02]'
                      : 'bg-[#050505] border-white/5 hover:border-white/20 text-white/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-tight truncate">{item.genre}</span>
                    {isSelected && <Flame className="w-3 h-3 fill-current text-black flex-shrink-0" />}
                  </div>
                  <span className={`text-[9px] truncate mt-1 ${isSelected ? 'text-black/70' : 'text-white/30'}`}>
                    {item.category}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Audio Engine Metrics & Sliders */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#050505] rounded-xl border border-white/5 text-xs">
          {/* BPM */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] uppercase text-white/40 tracking-widest">
              <span>TEMPO (BPM)</span>
              <span className="font-mono text-[#F27D26] font-bold">{currentPattern.bpm}</span>
            </div>
            <input
              type="range"
              min="70"
              max="180"
              value={currentPattern.bpm}
              onChange={(e) => onPatternChange({ ...currentPattern, bpm: parseInt(e.target.value) })}
              className="w-full accent-[#F27D26] h-1 bg-white/10 rounded cursor-pointer"
            />
          </div>

          {/* Key / Scale */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] uppercase text-white/40 tracking-widest">
              <span>KEY & SCALE</span>
              <span className="font-mono text-white font-bold">{currentPattern.key}</span>
            </div>
            <select
              value={currentPattern.key}
              onChange={(e) => onPatternChange({ ...currentPattern, key: e.target.value })}
              className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg py-1 px-2 text-white text-xs focus:outline-none focus:border-[#F27D26]"
            >
              <option value="C Minor">C Minor</option>
              <option value="D Minor">D Minor (Drill Favorite)</option>
              <option value="F# Minor">F# Minor</option>
              <option value="A Minor">A Minor</option>
              <option value="G Major">G Major (Pop/Afro)</option>
            </select>
          </div>

          {/* Swing */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] uppercase text-white/40 tracking-widest">
              <span>SWING / GROOVE</span>
              <span className="font-mono text-white font-bold">{Math.round(currentPattern.swing * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              value={Math.round(currentPattern.swing * 100)}
              onChange={(e) =>
                onPatternChange({ ...currentPattern, swing: parseInt(e.target.value) / 100 })
              }
              className="w-full accent-[#F27D26] h-1 bg-white/10 rounded cursor-pointer"
            />
          </div>

          {/* Master Volume */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] uppercase text-white/40 tracking-widest">
              <span>MASTER GAIN</span>
              <span className="font-mono text-[#F27D26] font-bold">{Math.round(masterVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={Math.round(masterVolume * 100)}
              onChange={(e) => setMasterVolume(parseInt(e.target.value) / 100)}
              className="w-full accent-[#F27D26] h-1 bg-white/10 rounded cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Main Step Sequencer Grid */}
      <div className="bg-[#0A0A0A] rounded-2xl p-4 sm:p-6 border border-white/5 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#F27D26]" />
            <h2 className="text-xs font-bold tracking-widest uppercase text-white">
              16-Step Multitrack Sequencing Matrix
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-white/40 font-mono hidden md:inline">
              ← Scroll horizontally on mobile →
            </span>
            <button
              onClick={() => onSendToLyrics(currentPattern.genre, currentPattern.bpm)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 text-white/80 border border-white/10 text-xs hover:border-[#F27D26]/40 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F27D26]" />
              <span>AI Lyric Scribe</span>
            </button>
          </div>
        </div>

        {/* Scrollable Matrix Container */}
        <div className="overflow-x-auto pb-3 pt-1 scrollbar-thin">
          <div className="min-w-[700px] space-y-3">
            {/* Step Numbers Bar */}
            <div className="flex items-center gap-2 pl-36 sm:pl-48">
              {Array.from({ length: 16 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`flex-1 text-center py-1 text-[10px] font-mono rounded transition-colors ${
                    activeStep === idx
                      ? 'bg-[#F27D26] text-black font-bold shadow-[0_0_10px_#F27D26]'
                      : idx % 4 === 0
                      ? 'text-white font-semibold'
                      : 'text-white/20'
                  }`}
                >
                  {idx + 1}
                </div>
              ))}
            </div>

            {/* Track Rows */}
            <div className="space-y-2.5">
              {currentPattern.tracks.map((track) => {
                return (
                  <div
                    key={track.id}
                    className="flex items-center gap-2 bg-[#050505] p-2.5 rounded-xl border border-white/5 hover:border-white/15 transition-colors"
                  >
                    {/* Track Controls */}
                    <div className="w-34 sm:w-44 flex-shrink-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-white truncate">
                          {track.name}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleTrackMute(track.id)}
                            className={`w-5 h-5 rounded text-[9px] font-bold flex items-center justify-center transition-colors ${
                              track.muted ? 'bg-red-500/20 text-red-400 border border-red-500' : 'bg-white/5 text-white/40 hover:text-white'
                            }`}
                            title="Mute Track"
                          >
                            M
                          </button>
                          <button
                            onClick={() => handleTrackSolo(track.id)}
                            className={`w-5 h-5 rounded text-[9px] font-bold flex items-center justify-center transition-colors ${
                              track.solo ? 'bg-[#F27D26] text-black font-black' : 'bg-white/5 text-white/40 hover:text-white'
                            }`}
                            title="Solo Track"
                          >
                            S
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={Math.round(track.volume * 100)}
                          onChange={(e) => handleTrackVolume(track.id, parseInt(e.target.value) / 100)}
                          className="w-full accent-[#F27D26] h-1 bg-white/10 rounded cursor-pointer"
                        />
                        <span className="text-[10px] font-mono text-white/40 w-6 text-right">
                          {Math.round(track.volume * 100)}
                        </span>
                      </div>
                    </div>

                    {/* 16 Step Buttons */}
                    <div className="flex-1 grid grid-cols-16 gap-1 sm:gap-1.5">
                      {Array.from({ length: 16 }).map((_, stepIdx) => {
                        const stepData: DrumStep = track.steps[stepIdx] || { active: false, velocity: 0.8 };
                        const isBeatAccent = stepIdx % 4 === 0;
                        const isPlayhead = activeStep === stepIdx;

                        let stepColor = 'bg-[#0A0A0A] border-white/5 hover:border-white/20 text-white/20';
                        if (stepData.active) {
                          if (track.id === 'bass808') {
                            stepColor = stepData.glide
                              ? 'bg-[#F27D26] border-[#FF4E00] text-black font-black shadow-[0_0_15px_#F27D26]'
                              : 'bg-[#F27D26] border-[#F27D26] text-black font-bold';
                          } else if (track.id === 'kick') {
                            stepColor = 'bg-white border-white text-black font-black shadow-[0_0_10px_rgba(255,255,255,0.4)]';
                          } else if (track.id === 'snare') {
                            stepColor = 'bg-[#F27D26] border-[#F27D26] text-black font-bold';
                          } else if (track.id === 'hihat') {
                            stepColor = stepData.triplet
                              ? 'bg-white border-white text-black font-black'
                              : 'bg-white/80 border-white text-black font-bold';
                          } else {
                            stepColor = 'bg-[#F27D26]/90 border-[#F27D26] text-black font-bold';
                          }
                        }

                        return (
                          <div key={stepIdx} className="relative group">
                            <button
                              onClick={() => handleToggleStep(track.id, stepIdx)}
                              className={`w-full aspect-square sm:h-9 rounded-md sm:rounded-lg border transition-all flex items-center justify-center text-[10px] ${stepColor} ${
                                isPlayhead ? 'ring-2 ring-[#F27D26] scale-105 z-10' : ''
                              } ${isBeatAccent && !stepData.active ? 'bg-[#0D0D0D]' : ''}`}
                            >
                              {stepData.active && (
                                <span className="text-[9px] leading-none">
                                  {track.id === 'bass808' && stepData.glide ? '⚡' : ''}
                                  {track.id === 'hihat' && stepData.triplet ? '3' : ''}
                                </span>
                              )}
                            </button>

                            {/* Special Drill Modifiers */}
                            {track.id === 'bass808' && stepData.active && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleGlide(stepIdx);
                                }}
                                title="Toggle 808 Pitch Slide / Glide"
                                className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-1 py-0.2 rounded text-[8px] font-mono leading-none border z-20 ${
                                  stepData.glide
                                    ? 'bg-[#F27D26] text-black border-[#F27D26] font-bold'
                                    : 'bg-[#0A0A0A] text-white/70 border-white/20 opacity-0 group-hover:opacity-100'
                                }`}
                              >
                                {stepData.glide ? 'GLIDE' : '+GLIDE'}
                              </button>
                            )}

                            {track.id === 'hihat' && stepData.active && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleTriplet(track.id, stepIdx);
                                }}
                                title="Toggle Triplet Roll (1/32)"
                                className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-1 py-0.2 rounded text-[8px] font-mono leading-none border z-20 ${
                                  stepData.triplet
                                    ? 'bg-white text-black border-white font-bold'
                                    : 'bg-[#0A0A0A] text-white/70 border-white/20 opacity-0 group-hover:opacity-100'
                                }`}
                              >
                                {stepData.triplet ? 'TRIPLET' : '+TRIP'}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
