import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  BookOpen,
  Music,
  Activity,
  Layers,
  Sliders,
  Play,
  Square,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Award,
  Zap,
  ArrowRight,
  RefreshCw,
  Search,
  Volume2,
} from 'lucide-react';
import {
  BeatPattern,
  Genre,
  MusicTheoryAnalysis,
  TheoryConceptQuery,
  VocalTrack,
} from '../types';
import { getAudioContext } from '../audio/synthEngine';

interface MusicTheoryAssistantProps {
  currentPattern: BeatPattern;
  currentLyrics: string;
  currentVocalTrack?: VocalTrack | null;
  onApplyChordsToBeat?: (chordName: string) => void;
  onNavigateToBeatMaker?: () => void;
}

const SCALE_NOTES: Record<string, string[]> = {
  'D Minor': ['D3', 'E3', 'F3', 'G3', 'A3', 'Bb3', 'C4', 'D4'],
  'C Minor': ['C3', 'D3', 'Eb3', 'F3', 'G3', 'Ab3', 'Bb3', 'C4'],
  'A Minor': ['A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3'],
  'F# Minor': ['F#2', 'G#2', 'A2', 'B2', 'C#3', 'D3', 'E3', 'F#3'],
  'G Major': ['G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F#3', 'G3'],
  'C Major': ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4'],
};

const NOTE_FREQS: Record<string, number> = {
  'C2': 65.41, 'C#2': 69.30, 'D2': 73.42, 'Eb2': 77.78, 'E2': 82.41, 'F2': 87.31, 'F#2': 92.50, 'G2': 98.00, 'Ab2': 103.83, 'A2': 110.00, 'Bb2': 116.54, 'B2': 123.47,
  'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'Eb3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'Ab3': 207.65, 'A3': 220.00, 'Bb3': 233.08, 'B3': 246.94,
  'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'Eb4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'Ab4': 415.30, 'A4': 440.00, 'Bb4': 466.16, 'B4': 493.88,
  'C5': 523.25, 'D5': 587.33, 'E5': 659.25,
};

const POPULAR_CONCEPTS = [
  'Modal Interchange',
  'Secondary Dominants',
  '808 Pitch Glide Harmonics',
  'Tritone Substitution',
  'Polyrhythms (3 against 2)',
  'Voice Leading & Inversions',
  'Aeolian vs Dorian Mode',
  'Syncopated Claves',
];

export const MusicTheoryAssistant: React.FC<MusicTheoryAssistantProps> = ({
  currentPattern,
  currentLyrics,
  currentVocalTrack,
  onApplyChordsToBeat,
  onNavigateToBeatMaker,
}) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<MusicTheoryAnalysis | null>(null);
  const [activeTab, setActiveTab] = useState<'harmony' | 'melody' | 'rhythm' | 'structure' | 'tutor'>('harmony');
  
  // Theory concept search
  const [conceptQuery, setConceptQuery] = useState('');
  const [isSearchingConcept, setIsSearchingConcept] = useState(false);
  const [conceptResult, setConceptResult] = useState<TheoryConceptQuery | null>(null);
  const [previewingChord, setPreviewingChord] = useState<string | null>(null);

  // Auto load initial theoretical baseline
  useEffect(() => {
    handleRunAnalysis();
  }, [currentPattern.id, currentPattern.genre]);

  const playSynthesizedChord = (chordStr: string) => {
    try {
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') ctx.resume();

      setPreviewingChord(chordStr);
      setTimeout(() => setPreviewingChord(null), 1200);

      // Parse root note and chord type
      const rootMatch = chordStr.match(/^([A-G][b#]?)(.*)$/);
      if (!rootMatch) return;

      const root = rootMatch[1];
      const type = rootMatch[2] || '';

      const baseFreq = NOTE_FREQS[`${root}3`] || 220;

      // Intervals
      let intervals = [0, 4, 7]; // Major
      if (type.includes('m') && !type.includes('maj')) {
        intervals = [0, 3, 7]; // Minor
      }
      if (type.includes('7')) {
        intervals.push(type.includes('maj7') ? 11 : 10);
      }
      if (type.includes('9')) {
        intervals.push(14);
      }
      if (type.includes('sus4')) {
        intervals = [0, 5, 7];
      }

      intervals.forEach((semitones, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = idx === 0 ? 'sawtooth' : 'triangle';
        const freq = baseFreq * Math.pow(2, semitones / 12);
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, ctx.currentTime);

        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 1.1);
      });
    } catch (e) {
      console.error('Chord play error:', e);
    }
  };

  const playScaleNote = (noteName: string) => {
    try {
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') ctx.resume();

      const freq = NOTE_FREQS[noteName] || 440;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.7);
    } catch (e) {
      console.error('Scale note play error:', e);
    }
  };

  const handleRunAnalysis = async () => {
    try {
      setIsAnalyzing(true);

      const res = await fetch('/api/gemini/music-theory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          genre: currentPattern.genre,
          bpm: currentPattern.bpm,
          key: currentPattern.key,
          scale: currentPattern.scale,
          patternData: {
            tracksCount: currentPattern.tracks.length,
            bars: currentPattern.bars,
            swing: currentPattern.swing,
          },
          chordsSequence: currentPattern.tracks.find(t => t.id === 'chords')?.soundType || 'Dm - Bb - C - Gm',
          lyricsExcerpt: currentLyrics.slice(0, 500),
          userQuestions: 'Full music theory critique of active song chords, rhythm pocket, and melodic shape.',
        }),
      });

      const data = await res.json();
      if (data.success) {
        setAnalysis(data);
      }
    } catch (e) {
      console.error('Music theory analysis error:', e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSearchConcept = async (conceptToSearch: string) => {
    try {
      setIsSearchingConcept(true);
      setConceptQuery(conceptToSearch);

      const res = await fetch('/api/gemini/theory-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          concept: conceptToSearch,
          currentKey: currentPattern.key,
          currentGenre: currentPattern.genre,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setConceptResult(data);
        setActiveTab('tutor');
      }
    } catch (e) {
      console.error('Concept search error:', e);
    } finally {
      setIsSearchingConcept(false);
    }
  };

  const currentScaleNotes = SCALE_NOTES[currentPattern.key] || SCALE_NOTES['D Minor'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6 text-[#E0E0E0] overflow-y-auto">
      {/* Top Banner */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-light text-white tracking-tighter">
              AI Music <span className="text-[#F27D26]">Theory Assistant</span>
            </h1>
            <span className="text-[10px] px-2.5 py-1 rounded bg-[#F27D26]/10 text-[#F27D26] font-mono border border-[#F27D26]/30 uppercase tracking-widest font-bold">
              Harmonic & Structural Engine
            </span>
          </div>
          <p className="text-[10px] text-white/40 uppercase tracking-[0.25em] mt-1">
            Voice Leading, Modal Analysis, Rhythmic Pocket & Compositional Coaching
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-run-theory-analysis"
            onClick={handleRunAnalysis}
            disabled={isAnalyzing}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-widest shadow-lg shadow-[#F27D26]/20 transition-all hover:scale-[1.02] disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span>{isAnalyzing ? 'ANALYZING PROJECT...' : 'RE-ANALYZE BEAT & SONG'}</span>
          </button>
        </div>
      </div>

      {/* Quick Project Context & Score Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        <div className="bg-[#0A0A0A] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase tracking-widest text-white/40 block">Key & Mode</span>
          <div className="text-base font-bold font-mono text-[#F27D26] mt-0.5">{currentPattern.key}</div>
          <span className="text-[10px] text-white/50">{currentPattern.scale.toUpperCase()} Mode</span>
        </div>

        <div className="bg-[#0A0A0A] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase tracking-widest text-white/40 block">Genre & Tempo</span>
          <div className="text-base font-bold font-mono text-white mt-0.5">{currentPattern.genre}</div>
          <span className="text-[10px] text-[#F27D26] font-mono">{currentPattern.bpm} BPM (4/4)</span>
        </div>

        <div className="bg-[#0A0A0A] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase tracking-widest text-white/40 block">Grid & Swing</span>
          <div className="text-base font-bold font-mono text-white mt-0.5">{currentPattern.bars * 16} Steps</div>
          <span className="text-[10px] text-white/50">{Math.round(currentPattern.swing * 100)}% MPC Swing</span>
        </div>

        <div className="bg-[#0A0A0A] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase tracking-widest text-white/40 block">Theory Score</span>
          <div className="text-base font-black font-mono text-emerald-400 mt-0.5">
            {analysis?.overallScore || 89}/100
          </div>
          <span className="text-[10px] text-emerald-400/70">Commercially Balanced</span>
        </div>

        <div className="col-span-2 sm:col-span-4 lg:col-span-1 bg-[#0A0A0A] p-4 rounded-xl border border-white/5 flex flex-col justify-center">
          <span className="text-[9px] uppercase tracking-widest text-white/40 block mb-1">Live Scale Notes</span>
          <div className="flex flex-wrap gap-1">
            {currentScaleNotes.map((note, idx) => (
              <button
                key={idx}
                onClick={() => playScaleNote(note)}
                title="Click to audition scale tone"
                className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 hover:bg-[#F27D26] hover:text-black font-mono text-white/70 transition-colors"
              >
                {note.replace(/[0-9]/g, '')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {[
          { id: 'harmony', label: '1. Chords & Voice Leading', icon: Layers },
          { id: 'melody', label: '2. Melodic Coherence & Motif', icon: Music },
          { id: 'rhythm', label: '3. Rhythmic Pocket & Groove', icon: Activity },
          { id: 'structure', label: '4. Song Structure & Dynamics', icon: TrendingUp },
          { id: 'tutor', label: '5. AI Theory Tutor & Concepts', icon: BookOpen },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                isActive
                  ? 'bg-[#F27D26] text-black shadow-lg shadow-[#F27D26]/20'
                  : 'bg-[#0A0A0A] text-white/60 hover:text-white border border-white/5 hover:border-white/10'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT */}
      {analysis && (
        <div className="space-y-6">
          {/* TAB 1: HARMONY & CHORDS */}
          {activeTab === 'harmony' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left column: Chord progression assessment */}
              <div className="lg:col-span-7 bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#F27D26]" />
                    <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                      Active Progression & Harmonic Movement
                    </h2>
                  </div>
                  <span className="text-[10px] px-2.5 py-0.5 rounded bg-white/5 text-[#F27D26] font-mono font-bold">
                    {analysis.chordProgressionAnalysis.romanNumerals}
                  </span>
                </div>

                {/* Main Chord sequence display */}
                <div className="p-4 bg-[#050505] rounded-xl border border-white/10 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-white/40 uppercase tracking-widest text-[10px]">Active Chords:</span>
                    <span className="text-white/50 text-[10px]">Click chord to audition sound</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {analysis.chordProgressionAnalysis.progression.split(/[-,\s]+/).filter(Boolean).map((chord, idx) => (
                      <button
                        key={idx}
                        onClick={() => playSynthesizedChord(chord)}
                        className={`px-4 py-2.5 rounded-xl border font-mono font-bold text-sm flex items-center gap-2 transition-all ${
                          previewingChord === chord
                            ? 'bg-[#F27D26] text-black border-[#F27D26] scale-105 shadow-lg'
                            : 'bg-white/5 text-white border-white/10 hover:border-[#F27D26]'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#F27D26]" />
                        <span>{chord}</span>
                      </button>
                    ))}
                  </div>
                  <div className="text-[11px] text-white/60 pt-2 border-t border-white/5">
                    <strong>Voice Leading:</strong> {analysis.chordProgressionAnalysis.voiceLeadingRating}
                  </div>
                  <div className="text-[11px] text-white/60">
                    <strong>Harmonic Tension:</strong> {analysis.chordProgressionAnalysis.harmonicTension}
                  </div>
                </div>

                {/* Strengths & Improvements */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-[#050505] rounded-xl border border-emerald-500/20 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Harmonic Strengths</span>
                    </span>
                    <ul className="space-y-1.5 text-xs text-white/70">
                      {analysis.chordProgressionAnalysis.strengths.map((str, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-emerald-400 mt-0.5">•</span>
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 bg-[#050505] rounded-xl border border-[#F27D26]/20 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#F27D26] flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5" />
                      <span>Suggested Improvements</span>
                    </span>
                    <ul className="space-y-1.5 text-xs text-white/70">
                      {analysis.chordProgressionAnalysis.improvements.map((imp, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-[#F27D26] mt-0.5">•</span>
                          <span>{imp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Right column: Alternative Suggested Variations with Audition */}
              <div className="lg:col-span-5 bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                    Suggested Chord Variations
                  </h2>
                  <p className="text-[10px] text-white/40 uppercase tracking-widest mt-0.5">
                    Modal Borrowing & Genre Enhancements
                  </p>
                </div>

                <div className="space-y-3">
                  {analysis.chordProgressionAnalysis.suggestedVariations.map((v, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-[#050505] rounded-xl border border-white/5 hover:border-white/20 transition-all space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{v.name}</span>
                        <span className="text-[9px] px-2 py-0.5 rounded bg-[#F27D26]/10 text-[#F27D26] font-mono">
                          {v.mood}
                        </span>
                      </div>
                      
                      <div className="font-mono text-sm font-bold text-[#F27D26]">
                        {v.chords}
                      </div>

                      <p className="text-[11px] text-white/50">{v.description}</p>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => {
                            const firstChord = v.chords.split(/[-,\s]+/)[0];
                            playSynthesizedChord(firstChord);
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 text-[10px] font-bold uppercase tracking-wider transition-colors"
                        >
                          <Play className="w-3 h-3 text-[#F27D26]" />
                          <span>Audition</span>
                        </button>

                        {onNavigateToBeatMaker && (
                          <button
                            onClick={onNavigateToBeatMaker}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F27D26]/10 hover:bg-[#F27D26]/20 text-[#F27D26] text-[10px] font-bold uppercase tracking-wider transition-colors"
                          >
                            <span>Load in Beat Maker →</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MELODIC COHERENCE */}
          {activeTab === 'melody' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Music className="w-4 h-4 text-[#F27D26]" />
                    <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                      Melodic Coherence & Motif Analysis
                    </h2>
                  </div>
                  <span className="text-[10px] font-mono text-[#F27D26] font-bold">
                    Catchiness: {analysis.melodicCoherence.catchinessScore}%
                  </span>
                </div>

                <div className="p-4 bg-[#050505] rounded-xl border border-white/5 space-y-3">
                  <div className="text-xs text-white/50 uppercase tracking-widest">Scale Degrees Utilized:</div>
                  <div className="flex flex-wrap gap-2">
                    {analysis.melodicCoherence.scaleDegreesUsed.map((deg, idx) => (
                      <span key={idx} className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 font-mono text-xs text-white">
                        {deg}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-white/5 text-xs text-white/70">
                    <strong className="text-white">Melodic Contour:</strong> {analysis.melodicCoherence.contourAnalysis}
                  </div>
                </div>

                <div className="p-4 bg-[#050505] rounded-xl border border-white/5 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#F27D26] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Melodic Construction Advice</span>
                  </span>
                  <ul className="space-y-2 text-xs text-white/70">
                    {analysis.melodicCoherence.suggestions.map((sug, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <ArrowRight className="w-3.5 h-3.5 text-[#F27D26] mt-0.5 shrink-0" />
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 space-y-4">
                <h2 className="text-xs font-bold tracking-widest uppercase text-white border-b border-white/10 pb-3">
                  Scale & Pitch Practice Pad
                </h2>
                <p className="text-[11px] text-white/50">
                  Audition notes in <strong>{currentPattern.key}</strong> to construct memorable toplines and hook melodies:
                </p>

                <div className="grid grid-cols-4 gap-2">
                  {currentScaleNotes.map((note, idx) => (
                    <button
                      key={idx}
                      onClick={() => playScaleNote(note)}
                      className="p-3 bg-[#050505] hover:bg-[#F27D26] hover:text-black border border-white/10 rounded-xl font-mono text-center font-bold transition-all group"
                    >
                      <div className="text-xs">{note}</div>
                      <div className="text-[9px] text-white/40 group-hover:text-black/70">
                        Deg {idx + 1}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: RHYTHMIC POCKET */}
          {activeTab === 'rhythm' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#F27D26]" />
                    <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                      Rhythmic Accuracy & Micro-Timing Pocket
                    </h2>
                  </div>
                  <span className="text-[10px] px-2.5 py-0.5 rounded bg-white/5 text-[#F27D26] font-mono font-bold">
                    {analysis.rhythmicAccuracy.pocketRating}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 bg-[#050505] rounded-xl border border-white/5">
                    <span className="text-[9px] uppercase tracking-widest text-white/40 block">Groove Archetype</span>
                    <div className="text-sm font-bold text-white mt-1">{analysis.rhythmicAccuracy.grooveType}</div>
                  </div>

                  <div className="p-4 bg-[#050505] rounded-xl border border-white/5">
                    <span className="text-[9px] uppercase tracking-widest text-white/40 block">Syncopation Level</span>
                    <div className="text-sm font-bold font-mono text-[#F27D26] mt-1">
                      {analysis.rhythmicAccuracy.syncopationLevel}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-[#050505] rounded-xl border border-white/5 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white">Timing Interplay</span>
                  <p className="text-xs text-white/70 leading-relaxed">
                    {analysis.rhythmicAccuracy.timingFeedback}
                  </p>
                </div>

                <div className="p-4 bg-[#050505] rounded-xl border border-[#F27D26]/20 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#F27D26] flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Groove Enhancements</span>
                  </span>
                  <ul className="space-y-1.5 text-xs text-white/70">
                    {analysis.rhythmicAccuracy.grooveSuggestions.map((sug, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#F27D26] mt-0.5">•</span>
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 space-y-4">
                <h2 className="text-xs font-bold tracking-widest uppercase text-white border-b border-white/10 pb-3">
                  Genre Rhythmic Characteristics
                </h2>
                <div className="space-y-3 text-xs text-white/70">
                  <div className="p-3 bg-[#050505] rounded-xl border border-white/5 space-y-1">
                    <strong className="text-white">UK Drill Rhythmic Anatomy:</strong>
                    <p className="text-[11px] text-white/50">
                      Syncopated 3rd beat snares (steps 5 and 11), rolling 1/32 triplets on hi-hat turnarounds, and unquantized 808 slide intervals.
                    </p>
                  </div>

                  <div className="p-3 bg-[#050505] rounded-xl border border-white/5 space-y-1">
                    <strong className="text-white">Grime 140 BPM Cadence:</strong>
                    <p className="text-[11px] text-white/50">
                      High-tempo Eskibeat claps on 4 and 12 with rapid-fire square wave lead syncopations.
                    </p>
                  </div>

                  <div className="p-3 bg-[#050505] rounded-xl border border-white/5 space-y-1">
                    <strong className="text-white">Afropop Clave & Shakers:</strong>
                    <p className="text-[11px] text-white/50">
                      3:2 son clave pulse on rimshots with 16th-note shaker continuous drive.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SONG STRUCTURE */}
          {activeTab === 'structure' && (
            <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#F27D26]" />
                  <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                    Commercial Arrangement & Dynamic Energy Map
                  </h2>
                </div>
                <span className="text-[10px] text-white/40 uppercase">Optimized for Streaming Engagement</span>
              </div>

              <div className="p-4 bg-[#050505] rounded-xl border border-white/5 text-xs text-white/70 leading-relaxed">
                <strong className="text-white block mb-1">Energy Dynamics Overview:</strong>
                {analysis.songStructure.energyFlowFeedback}
              </div>

              {/* Visual Arrangement Timeline */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#F27D26]">
                  Recommended Song Roadmap:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2">
                  {analysis.songStructure.recommendedArrangement.map((sec, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-[#050505] rounded-xl border border-white/10 space-y-1 relative overflow-hidden"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-white">{sec.section}</span>
                        <span className="text-[9px] font-mono text-[#F27D26]">{sec.bars}b</span>
                      </div>
                      <div className="text-[10px] font-semibold text-emerald-400">{sec.energy}</div>
                      <p className="text-[10px] text-white/50 line-clamp-3">{sec.instrumentation}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transition Tips */}
              <div className="p-4 bg-[#050505] rounded-xl border border-white/5 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-white flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#F27D26]" />
                  <span>Arrangement Transition & Drop Tips:</span>
                </span>
                <ul className="space-y-1.5 text-xs text-white/70">
                  {analysis.songStructure.transitionTips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <ArrowRight className="w-3.5 h-3.5 text-[#F27D26] mt-0.5 shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 5: AI THEORY TUTOR & CONCEPT EXPLAINER */}
          {activeTab === 'tutor' && (
            <div className="space-y-6">
              {/* Concept Search Bar */}
              <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 space-y-4">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-[#F27D26]" />
                  <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                    Ask AI Theory Tutor About Any Concept
                  </h2>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={conceptQuery}
                    onChange={(e) => setConceptQuery(e.target.value)}
                    placeholder="E.g. Modal Interchange, Tritone Subs, Dorian Scale, Voice Leading..."
                    className="flex-1 bg-[#050505] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#F27D26]"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && conceptQuery.trim()) {
                        handleSearchConcept(conceptQuery.trim());
                      }
                    }}
                  />
                  <button
                    onClick={() => conceptQuery.trim() && handleSearchConcept(conceptQuery.trim())}
                    disabled={isSearchingConcept || !conceptQuery.trim()}
                    className="px-6 py-2.5 rounded-xl bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50"
                  >
                    {isSearchingConcept ? 'EXPLAINING...' : 'EXPLAIN CONCEPT'}
                  </button>
                </div>

                {/* Popular Concept Chips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] text-white/40 uppercase tracking-widest mr-1">Quick Topics:</span>
                  {POPULAR_CONCEPTS.map((c, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSearchConcept(c)}
                      className="text-[10px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/5 transition-colors"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Concept Result Detail */}
              {conceptResult && (
                <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-[#F27D26]/30 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div>
                      <h3 className="text-lg font-bold text-white tracking-tight">{conceptResult.concept}</h3>
                      <span className="text-[10px] text-[#F27D26] uppercase tracking-widest font-mono">
                        Applied to {currentPattern.key} ({currentPattern.genre})
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-white/80 leading-relaxed">
                    {conceptResult.definition}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="p-4 bg-[#050505] rounded-xl border border-white/5 space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#F27D26]">
                        Musical Examples:
                      </span>
                      <ul className="space-y-1.5 text-xs text-white/70">
                        {conceptResult.examples.map((ex, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-[#F27D26] mt-0.5">•</span>
                            <span>{ex}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 bg-[#050505] rounded-xl border border-white/5 space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                        Formulas & Scale Degrees:
                      </span>
                      <ul className="space-y-1.5 text-xs text-white/70">
                        {conceptResult.recommendedScalesOrChords.map((form, idx) => (
                          <li key={idx} className="font-mono text-[11px] text-emerald-300">
                            {form}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Pre-Loaded Project Theory Concepts */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold tracking-widest uppercase text-white">
                  Theory Concepts Active In Your Current Project
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {analysis.theoryConceptsExplaining.map((tc, idx) => (
                    <div
                      key={idx}
                      className="p-5 bg-[#0A0A0A] rounded-2xl border border-white/5 space-y-2 flex flex-col justify-between"
                    >
                      <div>
                        <span className="text-xs font-bold text-white block mb-1">{tc.conceptName}</span>
                        <p className="text-[11px] text-white/60 leading-relaxed mb-3">{tc.definition}</p>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-white/5">
                        <div className="text-[10px] text-white/50 bg-[#050505] p-2 rounded-lg">
                          <strong className="text-[#F27D26]">Project Use:</strong> {tc.applicationInThisProject}
                        </div>
                        <div className="text-[10px] text-emerald-400 bg-emerald-950/40 p-2 rounded-lg border border-emerald-500/20">
                          <strong>Audio Tip:</strong> {tc.audioTip}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
