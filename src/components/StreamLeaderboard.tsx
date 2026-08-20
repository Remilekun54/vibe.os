import React, { useState } from 'react';
import {
  Trophy,
  TrendingUp,
  Play,
  Share2,
  Calendar,
  Flame,
  Award,
  Music,
  CheckCircle,
  BarChart3,
} from 'lucide-react';
import { StreamLeaderboardEntry, Song } from '../types';
import { INITIAL_LEADERBOARD } from '../data/initialCommunityData';

interface StreamLeaderboardProps {
  onPlaySong: (song: Song) => void;
  onSelectArtist: (artistId: string) => void;
}

export const StreamLeaderboard: React.FC<StreamLeaderboardProps> = ({
  onPlaySong,
  onSelectArtist,
}) => {
  const [selectedGenreFilter, setSelectedGenreFilter] = useState<string>('all');

  const filteredEntries = INITIAL_LEADERBOARD.filter((item) => {
    if (selectedGenreFilter === 'all') return true;
    return item.genre.toLowerCase().includes(selectedGenreFilter.toLowerCase());
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6 text-[#E0E0E0]">
      {/* Top Banner */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-light text-white tracking-tighter">
                Global <span className="text-[#F27D26]">Leaderboard</span>
              </h1>
              <span className="text-[10px] px-2.5 py-1 rounded bg-[#F27D26]/10 text-[#F27D26] font-mono border border-[#F27D26]/30 uppercase tracking-widest font-bold flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>August 2026</span>
              </span>
            </div>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.25em] mt-1">
              Top Streamed Community Tracks & Verified Chart Rankings
            </p>
          </div>

          {/* Genre Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs scrollbar-none">
            {['all', 'Drill', 'Grime', 'Hip Hop', 'R&B', 'Afropop', 'Rock'].map((genreKey) => (
              <button
                key={genreKey}
                onClick={() => setSelectedGenreFilter(genreKey)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border transition-colors ${
                  selectedGenreFilter === genreKey
                    ? 'bg-[#F27D26] text-black border-[#F27D26] font-bold'
                    : 'bg-[#050505] border-white/10 text-white/60 hover:text-white'
                }`}
              >
                {genreKey === 'all' ? 'All Genres' : genreKey}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Leaderboard Table List */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-3">
        <div className="flex items-center justify-between border-b border-white/10 pb-4 text-[10px] font-bold text-white/40 uppercase tracking-widest px-4">
          <div className="flex items-center gap-6">
            <span>Rank</span>
            <span>Track & Artist</span>
          </div>
          <div className="flex items-center gap-12">
            <span className="hidden sm:inline">Genre</span>
            <span>Monthly Streams</span>
            <span>Action</span>
          </div>
        </div>

        <div className="space-y-2">
          {filteredEntries.map((entry) => {
            const isTop3 = entry.rank <= 3;
            let rankBadge = 'text-white/40 font-mono text-sm';
            if (entry.rank === 1) rankBadge = 'text-[#F27D26] font-black text-lg';
            if (entry.rank === 2) rankBadge = 'text-white font-bold text-base';
            if (entry.rank === 3) rankBadge = 'text-amber-500 font-bold text-base';

            return (
              <div
                key={entry.rank}
                className="flex items-center justify-between p-3.5 sm:p-4 rounded-xl bg-[#050505] border border-white/5 hover:border-white/20 transition-all group"
              >
                {/* Left: Rank, Cover & Title */}
                <div className="flex items-center gap-4">
                  <div className={`w-8 text-center ${rankBadge}`}>
                    {entry.rank < 10 ? `0${entry.rank}` : entry.rank}
                  </div>

                  <div className="relative w-12 h-12 rounded-xl overflow-hidden ring-1 ring-white/10 flex-shrink-0">
                    <img src={entry.avatar} alt={entry.artistName} className="w-full h-full object-cover" />
                    <button
                      onClick={() =>
                        onPlaySong({
                          id: `lead-${entry.rank}`,
                          title: entry.topSongTitle,
                          artistId: entry.artistId,
                          artistName: entry.artistName,
                          artistAvatar: entry.avatar,
                          genre: entry.genre as any,
                          bpm: 140,
                          key: 'D Minor',
                          duration: 165,
                          coverUrl: entry.avatar,
                          audioUrl: 'synth://demo',
                          streams: entry.lastMonthStreams,
                          likes: 5400,
                          createdAt: '2026-08-01',
                          verified: true,
                          tags: [entry.genre, 'Top Chart', 'Verified'],
                        })
                      }
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                    >
                      <Play className="w-4 h-4 fill-white text-white" />
                    </button>
                  </div>

                  <div>
                    <h3 className="font-bold text-xs sm:text-sm text-white group-hover:text-[#F27D26] transition-colors">
                      {entry.topSongTitle}
                    </h3>
                    <div
                      onClick={() => onSelectArtist(entry.artistId)}
                      className="text-[11px] text-white/50 hover:text-[#F27D26] cursor-pointer flex items-center gap-1 mt-0.5"
                    >
                      <span>{entry.artistName}</span>
                      <CheckCircle className="w-3 h-3 text-sky-400 fill-sky-400/20" />
                    </div>
                  </div>
                </div>

                {/* Right: Genre, Streams, Play Button */}
                <div className="flex items-center gap-8 sm:gap-12">
                  <span className="hidden sm:inline-block text-xs font-mono text-white/40 uppercase">
                    {entry.genre}
                  </span>

                  <div className="text-right">
                    <div className="text-xs sm:text-sm font-mono font-bold text-white">
                      {(entry.lastMonthStreams / 1_000_000).toFixed(2)}M
                    </div>
                    <div className="text-[9px] text-[#F27D26] flex items-center justify-end gap-0.5 font-mono">
                      <TrendingUp className="w-2.5 h-2.5" />
                      <span>+{entry.growthPercent}%</span>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      onPlaySong({
                        id: `lead-${entry.rank}`,
                        title: entry.topSongTitle,
                        artistId: entry.artistId,
                        artistName: entry.artistName,
                        artistAvatar: entry.avatar,
                        genre: entry.genre as any,
                        bpm: 140,
                        key: 'D Minor',
                        duration: 165,
                        coverUrl: entry.avatar,
                        audioUrl: 'synth://demo',
                        streams: entry.lastMonthStreams,
                        likes: 5400,
                        createdAt: '2026-08-01',
                        verified: true,
                        tags: [entry.genre, 'Top Chart', 'Verified'],
                      })
                    }
                    className="p-2 rounded-full bg-white/5 hover:bg-[#F27D26] text-white hover:text-black transition-colors"
                  >
                    <Play className="w-4 h-4 fill-current" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
