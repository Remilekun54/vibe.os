import React, { useState } from 'react';
import {
  BookOpen,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Search,
  Volume2,
  Award,
  Zap,
  Globe,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { SlangEntry, SlangQuizQuestion } from '../types';
import { SLANG_DICTIONARY, SLANG_QUIZZES } from '../data/slangData';

export interface SlangTranslationResponse {
  slangVersion: string;
  termsUsed: { term: string; meaning: string }[];
  deliveryTips: string;
}

export const SlangAcademy: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dictionary' | 'translator' | 'quiz'>('dictionary');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDialect, setSelectedDialect] = useState<string>('all');

  // Translator state
  const [plainText, setPlainText] = useState('I went to the recording studio with my close friends to make a great new song.');
  const [targetSlangGenre, setTargetSlangGenre] = useState('UK Drill (London Road)');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationResult, setTranslationResult] = useState<SlangTranslationResponse | null>(null);

  // Quiz state
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [selectedAnswerIdx, setSelectedAnswerIdx] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Filter dictionary
  const filteredSlang = SLANG_DICTIONARY.filter((item) => {
    const matchesSearch =
      item.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.definition.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.dialect.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDialect = selectedDialect === 'all' || item.dialect.toLowerCase().includes(selectedDialect.toLowerCase());
    return matchesSearch && matchesDialect;
  });

  const handleTranslate = async () => {
    try {
      setIsTranslating(true);
      const res = await fetch('/api/gemini/slang-translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plainText,
          targetGenre: targetSlangGenre,
          mood: 'Authentic Street & Producer Dialect',
        }),
      });

      const data = await res.json();
      if (data.success && data.translation) {
        setTranslationResult(data.translation);
      }
    } catch (e) {
      console.error('Slang translation error:', e);
    } finally {
      setIsTranslating(false);
    }
  };

  const currentQuestion: SlangQuizQuestion = SLANG_QUIZZES[currentQuizIdx];

  const handleSelectQuizOption = (idx: number) => {
    if (isAnswerSubmitted) return;
    setSelectedAnswerIdx(idx);
  };

  const handleSubmitQuizAnswer = () => {
    if (selectedAnswerIdx === null || isAnswerSubmitted) return;
    setIsAnswerSubmitted(true);
    if (selectedAnswerIdx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    if (currentQuizIdx < SLANG_QUIZZES.length - 1) {
      setCurrentQuizIdx((prev) => prev + 1);
      setSelectedAnswerIdx(null);
      setIsAnswerSubmitted(false);
    } else {
      setQuizFinished(true);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuizIdx(0);
    setSelectedAnswerIdx(null);
    setIsAnswerSubmitted(false);
    setScore(0);
    setQuizFinished(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6 text-[#E0E0E0]">
      {/* Top Banner */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-light text-white tracking-tighter">
                Slang & Dialect <span className="text-[#F27D26]">Academy</span>
              </h1>
              <span className="text-[10px] px-2.5 py-1 rounded bg-[#F27D26]/10 text-[#F27D26] font-mono border border-[#F27D26]/30 uppercase tracking-widest font-bold">
                Global Lexicon
              </span>
            </div>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.25em] mt-1">
              Master Street Vernacular from London UK Drill, Grime, US Trap & West African Afrobeats
            </p>
          </div>

          {/* Navigation Pill Buttons */}
          <div className="flex items-center gap-1 bg-[#050505] p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setActiveTab('dictionary')}
              className={`px-4 py-2 rounded-lg text-xs uppercase tracking-wider font-bold transition-colors ${
                activeTab === 'dictionary'
                  ? 'bg-[#F27D26] text-black shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Slang Lexicon
            </button>
            <button
              onClick={() => setActiveTab('translator')}
              className={`px-4 py-2 rounded-lg text-xs uppercase tracking-wider font-bold transition-colors ${
                activeTab === 'translator'
                  ? 'bg-[#F27D26] text-black shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              AI Slang Scribe
            </button>
            <button
              onClick={() => setActiveTab('quiz')}
              className={`px-4 py-2 rounded-lg text-xs uppercase tracking-wider font-bold transition-colors ${
                activeTab === 'quiz'
                  ? 'bg-[#F27D26] text-black shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Interactive Quiz ({SLANG_QUIZZES.length} Levels)
            </button>
          </div>
        </div>
      </div>

      {/* Tab 1: Slang Lexicon / Dictionary */}
      {activeTab === 'dictionary' && (
        <div className="space-y-4">
          <div className="bg-[#0A0A0A] rounded-2xl p-4 sm:p-5 border border-white/5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-white/30 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search term (e.g. Mandem, Reload, No Cap, Wahala, Odogwu, Ting)..."
                className="w-full bg-[#050505] border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-[#F27D26]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto text-xs scrollbar-none">
              {['all', 'Drill', 'Grime', 'Trap', 'Afrobeats', 'Jazz'].map((dialectKey) => (
                <button
                  key={dialectKey}
                  onClick={() => setSelectedDialect(dialectKey)}
                  className={`px-3.5 py-1.5 rounded-full whitespace-nowrap text-xs font-semibold uppercase tracking-wider border transition-colors ${
                    selectedDialect === dialectKey
                      ? 'bg-[#F27D26] border-[#F27D26] text-black font-bold'
                      : 'bg-[#050505] border-white/10 text-white/60 hover:text-white'
                  }`}
                >
                  {dialectKey === 'all' ? 'All Dialects' : dialectKey}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSlang.map((entry) => (
              <div
                key={entry.id}
                className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/5 hover:border-[#F27D26]/40 transition-all shadow-lg space-y-3 group"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-[#F27D26] transition-colors">
                      {entry.term}
                    </h3>
                    <span className="text-[11px] font-mono text-white/40">{entry.phonetic}</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-[#F27D26] font-mono border border-white/10">
                    {entry.dialect}
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="text-white/90">
                    <strong className="text-[#F27D26]">Definition: </strong>
                    {entry.definition}
                  </div>
                  <div className="text-white/50 text-[11px]">
                    <strong>Origin: </strong>
                    {entry.origin}
                  </div>
                </div>

                {/* Example Rhyme Bar */}
                <div className="p-3 bg-[#050505] rounded-xl border border-white/5 space-y-1">
                  <span className="text-[10px] font-mono text-white/40 uppercase tracking-wider block">
                    Authentic Track Bar:
                  </span>
                  <p className="text-xs font-serif italic text-white/80 leading-relaxed">
                    "{entry.exampleBar}"
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: AI Slang Translator & Bar Crafter */}
      {activeTab === 'translator' && (
        <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#F27D26]" />
              <span>AI Slang Translator & Street Bar Crafter</span>
            </h2>
            <p className="text-xs text-white/50 mt-1">
              Enter any standard sentence, and Gemini will translate it into authentic slang lyrics with phonetic delivery tips.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Side */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/70">Standard Input Sentence:</label>
                <textarea
                  value={plainText}
                  onChange={(e) => setPlainText(e.target.value)}
                  rows={4}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#F27D26] resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/70">Target Dialect / Genre:</label>
                <select
                  value={targetSlangGenre}
                  onChange={(e) => setTargetSlangGenre(e.target.value)}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#F27D26]"
                >
                  <option value="UK Drill (London Road)">UK Drill (London Road - Mandem, Opps, Ting, Pree)</option>
                  <option value="UK Grime Heritage (140 BPM)">UK Grime Heritage (Reload, Dubplate, Clash, G)</option>
                  <option value="US Trap (Atlanta / Chicago)">US Trap (No Cap, Slime, Drip, Bussin, Racks)</option>
                  <option value="Afrobeats / West African Pidgin">Afrobeats Pidgin (Wahala, Odogwu, Detty, Gbedu)</option>
                  <option value="Classic Jazz & Blues Jive">Classic Jazz & Blues Jive (Cat, Axe, Gig, Groove)</option>
                </select>
              </div>

              <button
                onClick={handleTranslate}
                disabled={isTranslating || !plainText.trim()}
                className="w-full py-3 rounded-xl bg-[#F27D26] hover:bg-[#FF4E00] text-black font-black text-xs uppercase tracking-wider shadow-lg shadow-[#F27D26]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isTranslating ? (
                  <>
                    <Zap className="w-4 h-4 animate-spin text-black" />
                    <span>Translating Street Bars...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-black" />
                    <span>Translate into Authentic Slang Bars</span>
                  </>
                )}
              </button>
            </div>

            {/* Output Side */}
            <div className="bg-[#050505] rounded-2xl p-5 border border-white/10 space-y-4">
              <span className="text-[11px] font-mono text-[#F27D26] font-bold uppercase tracking-wider block">
                Translated Slang Lyric Bar:
              </span>

              {!translationResult ? (
                <div className="text-center py-12 text-xs text-white/40 space-y-2">
                  <Sparkles className="w-6 h-6 text-white/20 mx-auto" />
                  <p>Click Translate to generate authentic rhyming bars with cadence cues.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-[#0A0A0A] rounded-xl border border-white/10 font-serif italic text-base leading-relaxed text-white">
                    "{translationResult.slangVersion}"
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <strong className="text-[#F27D26]">Key Slang Glossary:</strong>
                    <div className="space-y-1">
                      {translationResult.termsUsed.map((t, idx) => (
                        <div key={idx} className="p-2 rounded bg-[#0A0A0A] text-white/80 border border-white/5">
                          <strong className="text-white">{t.term}:</strong> {t.meaning}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 bg-[#F27D26]/10 border border-[#F27D26]/30 rounded-xl text-xs space-y-1 text-white/80">
                    <strong className="text-[#F27D26] flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" />
                      Vocal Delivery & Flow Guidance:
                    </strong>
                    <p>{translationResult.deliveryTips}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Interactive Slang Quiz Game */}
      {activeTab === 'quiz' && (
        <div className="bg-[#0A0A0A] rounded-2xl p-6 sm:p-8 border border-white/5 shadow-2xl space-y-6 max-w-3xl mx-auto">
          {!quizFinished ? (
            <div className="space-y-6">
              {/* Header / Score */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs font-mono text-[#F27D26] uppercase">
                    Level {currentQuizIdx + 1} of {SLANG_QUIZZES.length}
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-white">
                    Term: {currentQuestion.term}
                  </h2>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-white/40 uppercase">Score</span>
                  <div className="text-lg font-mono font-bold text-white">{score} Pts</div>
                </div>
              </div>

              {/* Question */}
              <div className="space-y-2">
                <h3 className="text-base sm:text-lg font-semibold text-white leading-relaxed">
                  {currentQuestion.question}
                </h3>
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = selectedAnswerIdx === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;

                  let btnStyle = 'bg-[#050505] border-white/10 hover:border-white/30 text-white/80';
                  if (isSelected && !isAnswerSubmitted) {
                    btnStyle = 'bg-[#F27D26]/20 border-[#F27D26] text-white font-bold ring-1 ring-[#F27D26]';
                  } else if (isAnswerSubmitted) {
                    if (isCorrect) {
                      btnStyle = 'bg-emerald-950/80 border-emerald-500 text-emerald-200 font-bold';
                    } else if (isSelected && !isCorrect) {
                      btnStyle = 'bg-rose-950/80 border-rose-500 text-rose-200';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectQuizOption(idx)}
                      disabled={isAnswerSubmitted}
                      className={`w-full p-4 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between ${btnStyle}`}
                    >
                      <span>{opt}</span>
                      {isAnswerSubmitted && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      )}
                      {isAnswerSubmitted && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation on submit */}
              {isAnswerSubmitted && (
                <div className="p-4 bg-[#050505] rounded-xl border border-white/10 text-xs space-y-1">
                  <strong className="text-[#F27D26]">Etymology & Usage:</strong>
                  <p className="text-white/70">{currentQuestion.explanation}</p>
                </div>
              )}

              {/* Quiz Actions */}
              <div className="flex justify-end pt-2">
                {!isAnswerSubmitted ? (
                  <button
                    onClick={handleSubmitQuizAnswer}
                    disabled={selectedAnswerIdx === null}
                    className="px-6 py-2.5 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-40"
                  >
                    Submit Answer
                  </button>
                ) : (
                  <button
                    onClick={handleNextQuizQuestion}
                    className="px-6 py-2.5 rounded-full bg-white hover:bg-white/90 text-black font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all"
                  >
                    <span>Next Level</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-10 space-y-4">
              <Award className="w-14 h-14 text-[#F27D26] mx-auto animate-bounce" />
              <h2 className="text-2xl font-black text-white">Quiz Completed!</h2>
              <p className="text-sm text-white/60">
                You scored <strong className="text-[#F27D26] text-base">{score}</strong> out of {SLANG_QUIZZES.length} on the Global Slang Master Quiz.
              </p>
              <div className="pt-4">
                <button
                  onClick={handleRestartQuiz}
                  className="px-6 py-2.5 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Try Again</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
