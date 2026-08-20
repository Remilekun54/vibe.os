import React, { useState, useEffect, useRef } from 'react';
import {
  GraduationCap,
  Play,
  Square,
  Sparkles,
  Mic,
  CheckCircle,
  Activity,
  Award,
  BookOpen,
  Volume2,
  Zap,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { MasterclassLesson, VocalCoachFeedback } from '../types';
import { MASTERCLASS_LESSONS } from '../data/academyData';
import { VocalBoothRecorder } from '../audio/vocalBooth';
import { BeatSequencer, getAudioContext } from '../audio/synthEngine';
import { createDefaultPatternForGenre } from '../data/genrePresets';

export const RapSingingAcademy: React.FC = () => {
  const [selectedLesson, setSelectedLesson] = useState<MasterclassLesson>(MASTERCLASS_LESSONS[0]);
  const [isPracticing, setIsPracticing] = useState(false);
  const [pitchData, setPitchData] = useState<{ note: string; octave: number; cents: number; freq: number; inTune: boolean }>({
    note: '--',
    octave: 0,
    cents: 0,
    freq: 0,
    inTune: false,
  });

  const [aiCoachFeedback, setAiCoachFeedback] = useState<VocalCoachFeedback | null>(null);
  const [isLoadingCoach, setIsLoadingCoach] = useState(false);
  const [practiceNotes, setPracticeNotes] = useState('');

  const recorderRef = useRef<VocalBoothRecorder | null>(null);
  const sequencerRef = useRef<BeatSequencer | null>(null);

  useEffect(() => {
    recorderRef.current = new VocalBoothRecorder();
    return () => {
      if (sequencerRef.current) sequencerRef.current.stop();
    };
  }, []);

  const handleStartPractice = async () => {
    getAudioContext();
    if (!recorderRef.current) return;

    let practiceGenre: any = 'UK Drill';
    if (selectedLesson.category.includes('Grime')) practiceGenre = 'UK Grime';
    if (selectedLesson.category.includes('US Hip Hop')) practiceGenre = 'US Hip Hop';
    if (selectedLesson.category.includes('R&B')) practiceGenre = 'R&B';
    if (selectedLesson.category.includes('Afropop')) practiceGenre = 'Afropop';
    if (selectedLesson.category.includes('Rock')) practiceGenre = 'Rock';

    const pattern = createDefaultPatternForGenre(practiceGenre);
    pattern.bpm = selectedLesson.bpm;

    sequencerRef.current = new BeatSequencer(pattern);
    sequencerRef.current.setMasterVolume(0.7);
    sequencerRef.current.start();

    const success = await recorderRef.current.startRecording((pitchInfo) => {
      setPitchData(pitchInfo);
    });

    if (success) {
      setIsPracticing(true);
      setAiCoachFeedback(null);
    }
  };

  const handleStopPractice = async () => {
    if (!recorderRef.current) return;
    if (sequencerRef.current) sequencerRef.current.stop();

    await recorderRef.current.stopRecording();
    setIsPracticing(false);
  };

  const handleRequestAiCoachReview = async () => {
    try {
      setIsLoadingCoach(true);
      const res = await fetch('/api/gemini/vocal-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonTitle: selectedLesson.title,
          category: selectedLesson.category,
          lyrics: selectedLesson.sampleLyrics,
          userNote: practiceNotes || `Practiced cadence at ${selectedLesson.bpm} BPM focusing on syncopation and vowel resonance.`,
        }),
      });

      const data = await res.json();
      if (data.success && data.feedback) {
        setAiCoachFeedback(data.feedback);
      }
    } catch (e) {
      console.error('Coach feedback error:', e);
    } finally {
      setIsLoadingCoach(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6 text-[#E0E0E0]">
      {/* Top Banner */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-light text-white tracking-tighter">
                Vocal & Rap <span className="text-[#F27D26]">Academy</span>
              </h1>
              <span className="text-[10px] px-2.5 py-1 rounded bg-[#F27D26]/10 text-[#F27D26] font-mono border border-[#F27D26]/30 uppercase tracking-widest font-bold">
                Level: {selectedLesson.difficulty}
              </span>
            </div>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.25em] mt-1">
              Cadence Mastery, Double-Time Grime, Drill Pocket & R&B Melisma
            </p>
          </div>
        </div>

        {/* Masterclass Selection Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none pt-2 border-t border-white/5">
          {MASTERCLASS_LESSONS.map((lesson) => {
            const isSelected = selectedLesson.id === lesson.id;
            return (
              <button
                key={lesson.id}
                onClick={() => {
                  setSelectedLesson(lesson);
                  setAiCoachFeedback(null);
                  if (isPracticing) handleStopPractice();
                }}
                className={`px-4 py-2 rounded-xl text-xs uppercase tracking-wider font-semibold whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-[#F27D26] text-black font-bold border-[#F27D26] shadow-md shadow-[#F27D26]/20'
                    : 'bg-[#050505] border-white/5 text-white/60 hover:text-white'
                }`}
              >
                {lesson.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Studio Academy Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Lesson Breakdown */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="text-[10px] font-mono text-[#F27D26] uppercase font-bold tracking-wider">
                  {selectedLesson.category}
                </span>
                <h2 className="text-lg font-bold text-white mt-0.5">{selectedLesson.title}</h2>
              </div>
              <div className="text-right font-mono text-xs text-white/40">
                <div>{selectedLesson.bpm} BPM</div>
                <div className="text-[#F27D26]">{selectedLesson.key}</div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
              {selectedLesson.description}
            </p>

            {/* Core Vocal Techniques */}
            <div className="space-y-2 pt-2">
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                Key Performance Techniques:
              </span>
              <div className="space-y-1.5">
                {selectedLesson.keyTechniques.map((tech, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#050505] border border-white/5 text-xs text-white/80 flex items-start gap-2.5"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-[#F27D26] mt-0.5 flex-shrink-0" />
                    <span>{tech}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cadence Timing Guide */}
            <div className="p-3.5 bg-[#F27D26]/10 border border-[#F27D26]/30 rounded-xl space-y-1">
              <span className="text-xs font-bold text-[#F27D26] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                <span>Rhythm & Cadence Delivery Rule:</span>
              </span>
              <p className="text-xs text-white/80">{selectedLesson.cadenceGuide}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Practice Stage */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-[#F27D26]" />
                <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                  Interactive Practice Stage
                </h2>
              </div>
              <span className="text-[10px] text-white/40 font-mono uppercase">
                {isPracticing ? '🔴 MIC & BEAT LIVE' : 'Standby'}
              </span>
            </div>

            {/* Practice Lyrics Teleprompter */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                Practice Teleprompter:
              </span>
              <div className="p-4 bg-[#050505] rounded-xl border border-white/10 font-mono text-sm leading-relaxed text-white whitespace-pre-wrap">
                {selectedLesson.sampleLyrics}
              </div>
            </div>

            {/* Realtime Pitch Meter */}
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-[#050505] rounded-xl border border-white/5 text-center">
              <div>
                <span className="text-[9px] uppercase tracking-widest text-white/40">Live Pitch Note</span>
                <div className="text-xl font-mono font-black text-[#F27D26]">
                  {pitchData.note !== '--' ? `${pitchData.note}${pitchData.octave}` : '--'}
                </div>
              </div>
              <div>
                <span className="text-[9px] uppercase tracking-widest text-white/40">Intonation</span>
                <div className="mt-1">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      pitchData.inTune
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {pitchData.inTune ? 'IN POCKET' : `${pitchData.cents > 0 ? '+' : ''}${pitchData.cents} cents`}
                  </span>
                </div>
              </div>
            </div>

            {/* Practice Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {!isPracticing ? (
                <button
                  id="btn-start-practice"
                  onClick={handleStartPractice}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#F27D26]/20 transition-all hover:scale-105"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>START PRACTICE BEAT & MIC</span>
                </button>
              ) : (
                <button
                  id="btn-stop-practice"
                  onClick={handleStopPractice}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider animate-pulse"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span>STOP PRACTICE</span>
                </button>
              )}

              <button
                id="btn-request-ai-coach"
                onClick={handleRequestAiCoachReview}
                disabled={isLoadingCoach}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-[#F27D26]" />
                <span>{isLoadingCoach ? 'EVALUATING...' : 'ASK AI COACH FOR CRITIQUE'}</span>
              </button>
            </div>

            {/* AI Coach Detailed Feedback Panel */}
            {aiCoachFeedback && (
              <div className="p-5 bg-[#050505] rounded-2xl border border-[#F27D26]/40 space-y-3 mt-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#F27D26]" />
                    <span className="font-bold text-xs uppercase tracking-wider text-white">
                      Gemini Vocal Masterclass Report
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-emerald-400 font-bold">
                      Pitch: {aiCoachFeedback.pitchAccuracyScore}%
                    </span>
                    <span className="text-[#F27D26] font-bold">
                      Timing: {aiCoachFeedback.rhythmTimingGrade}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-white/80 leading-relaxed">
                  {aiCoachFeedback.evaluation}
                </p>

                <div className="space-y-1 text-xs">
                  <strong className="text-[#F27D26]">Strengths:</strong>
                  <ul className="list-disc list-inside text-white/60">
                    {aiCoachFeedback.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1 text-xs">
                  <strong className="text-white">Areas for Improvement & Practice Drills:</strong>
                  <ul className="list-disc list-inside text-white/60">
                    {aiCoachFeedback.improvements.map((imp, i) => (
                      <li key={i}>{imp}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
