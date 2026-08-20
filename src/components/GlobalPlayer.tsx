import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Download,
  FileText,
  X,
  Music,
  CheckCircle,
} from 'lucide-react';
import { Song } from '../types';

interface GlobalPlayerProps {
  song: Song | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onDownload: (song: Song) => void;
  onSelectArtist: (artistId: string) => void;
}

export const GlobalPlayer: React.FC<GlobalPlayerProps> = ({
  song,
  isPlaying,
  onTogglePlay,
  onDownload,
  onSelectArtist,
}) => {
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [showLyricsModal, setShowLyricsModal] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, song]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const total = audioRef.current.duration || song?.duration || 1;
      setProgress((current / total) * 100);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setProgress(val);
    if (audioRef.current) {
      const total = audioRef.current.duration || song?.duration || 1;
      audioRef.current.currentTime = (val / 100) * total;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : val;
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.volume = nextMuted ? 0 : volume;
    }
  };

  if (!song) return null;

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#050505]/95 backdrop-blur-xl border-t border-white/10 px-4 sm:px-8 py-3 text-white shadow-2xl">
        {song.audioUrl && !song.audioUrl.startsWith('synth://') && (
          <audio
            ref={audioRef}
            src={song.audioUrl}
            onTimeUpdate={handleTimeUpdate}
            onEnded={onTogglePlay}
          />
        )}

        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Song Info */}
          <div className="flex items-center gap-2 sm:gap-3 flex-1 sm:flex-initial sm:w-1/4 min-w-0 max-w-[200px] sm:max-w-none truncate">
            <img
              src={song.coverUrl}
              alt={song.title}
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl object-cover ring-1 ring-white/10 flex-shrink-0"
            />
            <div className="overflow-hidden space-y-0.5 min-w-0">
              <h4 className="font-bold text-xs sm:text-sm text-white truncate">{song.title}</h4>
              <div
                onClick={() => onSelectArtist(song.artistId)}
                className="text-[10px] sm:text-[11px] text-white/50 hover:text-[#F27D26] cursor-pointer truncate flex items-center gap-1"
              >
                <span className="truncate">{song.artistName}</span>
                {song.verified && <CheckCircle className="w-3 h-3 text-sky-400 fill-sky-400/20 flex-shrink-0" />}
              </div>
            </div>
          </div>

          {/* Transport Controls & Seek Bar */}
          <div className="flex-1 max-w-xl flex flex-col items-center gap-1 sm:gap-1.5 px-1 sm:px-4">
            <div className="flex items-center gap-4">
              <button
                onClick={onTogglePlay}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black flex items-center justify-center shadow-lg shadow-[#F27D26]/20 transition-all hover:scale-105"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                ) : (
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
                )}
              </button>
            </div>

            {/* Seek Bar */}
            <div className="w-full flex items-center gap-2 text-[9px] sm:text-[10px] font-mono text-white/40">
              <span className="hidden sm:inline">0:00</span>
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={handleSeek}
                className="flex-1 h-1 bg-white/10 accent-[#F27D26] rounded-full cursor-pointer"
              />
              <span className="hidden sm:inline">{Math.floor(song.duration / 60)}:{String(song.duration % 60).padStart(2, '0')}</span>
            </div>
          </div>

          {/* Right Controls: Volume, Lyrics, Download */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-3 flex-shrink-0">
            {song.lyrics && (
              <button
                onClick={() => setShowLyricsModal(true)}
                className="p-1.5 sm:p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                title="View Lyrics"
              >
                <FileText className="w-4 h-4 text-[#F27D26]" />
              </button>
            )}

            <button
              onClick={() => onDownload(song)}
              className="p-1.5 sm:p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
              title="Download Master WAV"
            >
              <Download className="w-4 h-4 text-emerald-400" />
            </button>

            <div className="hidden lg:flex items-center gap-2">
              <button onClick={toggleMute} className="text-white/50 hover:text-white">
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-16 h-1 bg-white/10 accent-[#F27D26] rounded cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Lyrics Popup Modal */}
      {showLyricsModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 text-white max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="font-bold text-base">{song.title}</h3>
                <span className="text-xs text-white/40">{song.artistName} • Lyrics</span>
              </div>
              <button
                onClick={() => setShowLyricsModal(false)}
                className="p-1 rounded-lg bg-white/5 text-white/50 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto font-mono text-xs text-white/80 leading-relaxed whitespace-pre-wrap p-2 bg-[#050505] rounded-xl border border-white/5">
              {song.lyrics}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
