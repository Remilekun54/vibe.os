import React, { useState } from 'react';
import {
  FileText,
  Sparkles,
  Mic,
  Copy,
  Check,
  Music,
  Plus,
  Trash2,
  Tag,
  BookOpen,
  Send,
  Zap,
} from 'lucide-react';
import { Genre } from '../types';

interface LyricStudioProps {
  currentLyrics: string;
  onLyricsChange: (lyrics: string) => void;
  genre: Genre;
  bpm: number;
  onSendToVocalBooth: () => void;
}

export function countSyllablesInLine(line: string): number {
  const cleanLine = line.toLowerCase().replace(/[^a-z\s]/g, '').trim();
  if (!cleanLine) return 0;

  const words = cleanLine.split(/\s+/);
  let count = 0;

  words.forEach((word) => {
    if (word.length <= 3) {
      count += 1;
      return;
    }
    word = word.replace(/(?:[^laeiouy]|ed|es|e)$/, '');
    word = word.replace(/^y/, '');
    const matches = word.match(/[aeiouy]{1,2}/g);
    count += matches ? matches.length : 1;
  });

  return count;
}

export const LyricStudio: React.FC<LyricStudioProps> = ({
  currentLyrics,
  onLyricsChange,
  genre,
  bpm,
  onSendToVocalBooth,
}) => {
  const [theme, setTheme] = useState('Ambition, street loyalty, and studio grind');
  const [selectedGenre, setSelectedGenre] = useState<Genre>(genre || 'UK Drill');
  const [mood, setMood] = useState('Dark, aggressive, confident');
  const [slangStyle, setSlangStyle] = useState('Authentic UK Drill & London Road Slang');
  const [rhymeScheme, setRhymeScheme] = useState('AABB / Multi-syllabic');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerateAiLyrics = async () => {
    try {
      setIsGenerating(true);
      setErrorMsg(null);

      const res = await fetch('/api/gemini/lyrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          genre: selectedGenre,
          theme,
          mood,
          structure: 'Intro, Verse 1, Chorus, Verse 2, Chorus, Outro',
          rhymeScheme,
          slangStyle,
          targetBpm: bpm,
        }),
      });

      const data = await res.json();
      if (data.success && data.lyrics) {
        onLyricsChange(data.lyrics);
      } else {
        setErrorMsg(data.error || 'Failed to generate lyrics.');
      }
    } catch (e: any) {
      console.error('AI lyrics error:', e);
      setErrorMsg('Could not connect to AI lyrics generator. Try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(currentLyrics);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const insertSectionHeader = (header: string) => {
    const addition = `\n\n[${header}]\n`;
    onLyricsChange(currentLyrics + addition);
  };

  const lines = currentLyrics.split('\n');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6 text-[#E0E0E0]">
      {/* Top Header */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-light text-white tracking-tighter">
              Lyric <span className="text-[#F27D26]">Scribe</span>
            </h1>
            <span className="text-[10px] px-2.5 py-1 rounded bg-[#F27D26]/10 text-[#F27D26] font-mono border border-[#F27D26]/30 uppercase tracking-widest font-bold">
              AI Verse Generator
            </span>
          </div>
          <p className="text-[10px] text-white/40 uppercase tracking-[0.25em] mt-1">
            Cadence Meter, Multi-Syllabic Rhymes & Street Vernacular
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'COPIED' : 'COPY ALL'}</span>
          </button>

          <button
            id="btn-sync-to-booth"
            onClick={onSendToVocalBooth}
            className="flex items-center gap-2 px-6 py-2 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-widest shadow-lg shadow-[#F27D26]/20 transition-all hover:scale-[1.02]"
          >
            <Mic className="w-4 h-4 fill-current" />
            <span>RECORD IN VOCAL BOOTH</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: AI Lyric Generator Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F27D26]" />
                <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                  AI Lyric Generator (Gemini)
                </h2>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-950/60 border border-red-500/40 rounded-xl text-xs text-red-300">
                {errorMsg}
              </div>
            )}

            {/* Subject / Theme */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase text-white/40 tracking-widest font-bold">Song Subject & Theme</label>
              <textarea
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                rows={2}
                placeholder="e.g. Rising from the underground, loyalty to the crew, midnight studio sessions..."
                className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#F27D26] resize-none"
              />
            </div>

            {/* Genre & Mood */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-white/40 tracking-widest font-bold">Genre</label>
                <select
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value as Genre)}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#F27D26]"
                >
                  <option value="UK Drill">UK Drill</option>
                  <option value="UK Grime">UK Grime (140 BPM)</option>
                  <option value="UK Rap">UK Rap</option>
                  <option value="US Hip Hop">US Hip Hop / Trap</option>
                  <option value="R&B">R&B / Soul</option>
                  <option value="Afropop">Afropop / Amapiano</option>
                  <option value="Pop">Pop</option>
                  <option value="Rock">Rock / Metal</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-white/40 tracking-widest font-bold">Vibe & Mood</label>
                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#F27D26]"
                >
                  <option value="Dark, aggressive, confident">Dark & Confident</option>
                  <option value="Cinematic, reflective, deep">Cinematic & Deep</option>
                  <option value="Romantic, silky, soulful">Romantic & Soulful</option>
                  <option value="Celebratory, energetic, party">Celebratory & High-Energy</option>
                  <option value="Fast double-time, witty bars">Fast & Punchy Battle</option>
                </select>
              </div>
            </div>

            {/* Slang Style */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase text-white/40 tracking-widest font-bold">Slang & Dialect Tone</label>
              <select
                value={slangStyle}
                onChange={(e) => setSlangStyle(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#F27D26]"
              >
                <option value="Authentic UK Drill & London Road Slang">UK Drill & Road (Mandem, Ting, Pagans, 808s)</option>
                <option value="East London Grime 140 Heritage">UK Grime Heritage (Reload, Clash, Dubplate, Bars)</option>
                <option value="US Trap & Atlanta Street Dialect">US Trap (No Cap, Drip, Opps, Slime, Bussin)</option>
                <option value="West African Afrobeats Pidgin">Afrobeats Pidgin (Wahala, Odogwu, Detty, Lamba)</option>
                <option value="Poetic Standard English with Multi-syllables">Standard Poetic / Radio Friendly</option>
              </select>
            </div>

            {/* Rhyme Scheme */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase text-white/40 tracking-widest font-bold">Rhyme Scheme</label>
              <select
                value={rhymeScheme}
                onChange={(e) => setRhymeScheme(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#F27D26]"
              >
                <option value="AABB / Multi-syllabic">AABB (Heavy Couplets & Multis)</option>
                <option value="ABAB / Cross Rhyme">ABAB (Cross Rhyme)</option>
                <option value="Internal Slant & Syncopated Drill Flow">Internal Slants & Syncopated Drill</option>
                <option value="Melodic Pop Hook & Free Verse">Melodic Pop Hook & Storytelling</option>
              </select>
            </div>

            {/* Generate Button */}
            <button
              id="btn-generate-lyrics"
              onClick={handleGenerateAiLyrics}
              disabled={isGenerating}
              className="w-full py-3 rounded-xl bg-[#F27D26] hover:bg-[#FF4E00] text-black font-black text-xs uppercase tracking-widest shadow-lg shadow-[#F27D26]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Zap className="w-4 h-4 animate-spin text-black" />
                  <span>CRAFTING BARS WITH GEMINI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-black" />
                  <span>GENERATE FULL SONG LYRICS</span>
                </>
              )}
            </button>
          </div>

          {/* Quick Insert Badges */}
          <div className="bg-[#0A0A0A] rounded-2xl p-4 border border-white/5 shadow-xl space-y-2">
            <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
              Quick Section Markers:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {['Intro', 'Verse 1', 'Chorus', 'Verse 2', 'Hook', 'Bridge', 'Outro'].map((sec) => (
                <button
                  key={sec}
                  onClick={() => insertSectionHeader(sec)}
                  className="px-3 py-1 rounded-lg bg-[#050505] border border-white/10 hover:border-[#F27D26]/50 text-white/80 text-xs font-mono transition-colors"
                >
                  + [{sec}]
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Lyric Editor & Syllable Analyzer */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#F27D26]" />
                <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                  Interactive Lyric Canvas
                </h2>
              </div>
              <span className="text-[10px] text-white/40 font-mono">
                {lines.length} LINES • ~{currentLyrics.split(/\s+/).filter(Boolean).length} WORDS
              </span>
            </div>

            {/* Textarea */}
            <div className="relative">
              <textarea
                value={currentLyrics}
                onChange={(e) => onLyricsChange(e.target.value)}
                rows={18}
                placeholder="[Intro]\nWrite your lyrics or generate them with AI above..."
                className="w-full bg-[#050505] font-mono text-sm leading-relaxed p-4 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#F27D26] resize-y shadow-inner"
              />
            </div>

            {/* Line-by-Line Syllable Breakdown */}
            <div className="space-y-1.5 pt-2 border-t border-white/5">
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                Cadence & Syllable Density Meter:
              </span>
              <div className="max-h-36 overflow-y-auto space-y-1 bg-[#050505] p-3 rounded-xl border border-white/5 text-xs font-mono">
                {lines.slice(0, 10).map((line, idx) => {
                  const syllables = countSyllablesInLine(line);
                  const isHeader = line.startsWith('[');
                  return (
                    <div
                      key={idx}
                      className={`flex items-center justify-between py-1 px-2 rounded ${
                        isHeader ? 'text-[#F27D26] font-bold bg-[#F27D26]/10' : 'text-white/80'
                      }`}
                    >
                      <span className="truncate max-w-[80%]">{line || '(empty line)'}</span>
                      {!isHeader && line.trim() && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-white font-mono">
                          {syllables} syll
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
