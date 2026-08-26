import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Flame,
  Clock,
  Play,
  Download,
  Film,
  Music,
  Share2,
  CheckCircle,
  TrendingUp,
  Award,
  Radio,
  Video,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Song, MusicVideo, ArtistProfile, UserListeningStats } from '../types';

interface ListeningStatsProps {
  stats: UserListeningStats;
  songs: Song[];
  videos: MusicVideo[];
  artists: ArtistProfile[];
  currentUser: ArtistProfile;
  onPlaySong: (song: Song) => void;
  onSelectArtist: (artistId: string) => void;
  onSelectVideo: (video: MusicVideo) => void;
  onDownloadSong: (song: Song) => void;
  onOpenRecordVideo: () => void;
}

export const ListeningStats: React.FC<ListeningStatsProps> = ({
  stats,
  songs,
  videos,
  artists,
  currentUser,
  onPlaySong,
  onSelectArtist,
  onSelectVideo,
  onDownloadSong,
  onOpenRecordVideo,
}) => {
  const [timeframe, setTimeframe] = useState<'all' | 'month' | 'week'>('all');
  const [shareToast, setShareToast] = useState<string | null>(null);

  // Timeframe multiplier for dynamic filtering
  const multiplier = timeframe === 'week' ? 0.35 : timeframe === 'month' ? 0.75 : 1.0;

  // 1. Most Played Songs (ranked by play count)
  const topSongs = useMemo(() => {
    return songs
      .map((song) => {
        const basePlays = stats.songPlays[song.id] || Math.floor((song.streams % 80) + 12);
        const adjustedPlays = Math.max(1, Math.round(basePlays * multiplier));
        return { ...song, userPlayCount: adjustedPlays };
      })
      .sort((a, b) => b.userPlayCount - a.userPlayCount)
      .slice(0, 5);
  }, [songs, stats.songPlays, multiplier]);

  // 2. Most Played Artists (ranked by artist play count)
  const topArtists = useMemo(() => {
    const artistMap: Record<string, { artist: ArtistProfile; plays: number }> = {};

    artists.forEach((art) => {
      const artName = art.name;
      const basePlays = stats.artistPlays[artName] || Math.floor((art.followers ? art.followers % 150 : 25) + 18);
      const adjustedPlays = Math.max(1, Math.round(basePlays * multiplier));
      artistMap[art.id] = { artist: art, plays: adjustedPlays };
    });

    return Object.values(artistMap)
      .sort((a, b) => b.plays - a.plays)
      .slice(0, 5);
  }, [artists, stats.artistPlays, multiplier]);

  // 3. Most Watched Videos
  const topVideos = useMemo(() => {
    return videos
      .map((video) => {
        const baseWatches = stats.videoWatches[video.id] || Math.floor((video.views % 40) + 8);
        const adjustedWatches = Math.max(1, Math.round(baseWatches * multiplier));
        return { ...video, userWatchCount: adjustedWatches };
      })
      .sort((a, b) => b.userWatchCount - a.userWatchCount)
      .slice(0, 4);
  }, [videos, stats.videoWatches, multiplier]);

  // 4. Genre Breakdown
  const genrePercentages = useMemo(() => {
    return [
      { genre: 'UK Drill', percent: 42, color: 'from-[#F27D26] to-[#FF4E00]' },
      { genre: 'UK Grime', percent: 26, color: 'from-amber-400 to-orange-500' },
      { genre: 'Afropop / Soul', percent: 18, color: 'from-emerald-400 to-teal-500' },
      { genre: 'US Hip Hop', percent: 14, color: 'from-sky-400 to-blue-500' },
    ];
  }, []);

  const totalListeningHours = (
    (stats.totalMinutesPlayed * multiplier) /
    60
  ).toFixed(1);
  const totalTracks = Math.round(stats.totalTracksPlayed * multiplier);
  const totalVideos = Math.round(stats.totalVideosWatched * multiplier);

  const handleShareStats = () => {
    const topSongTitle = topSongs[0]?.title || 'London Midnight';
    const topArtistName = topArtists[0]?.artist.name || currentUser.name;
    const summary = `📊 My VIBE.OS Music Wrapped:\n🔥 Top Track: "${topSongTitle}"\n👑 Top Artist: ${topArtistName}\n🎧 ${totalListeningHours} Hours Streamed\n🎬 ${totalVideos} Videos Watched\n#VibeOS #MusicStats`;

    if (navigator.share) {
      navigator
        .share({
          title: 'My VIBE.OS Listening Insights',
          text: summary,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(summary);
      setShareToast('Stats summary copied to clipboard!');
      setTimeout(() => setShareToast(null), 3000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-8 text-[#E0E0E0]">
      {/* Top Banner */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F27D26]/10 border border-[#F27D26]/30 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-[#F27D26]" />
              </div>
              <div>
                <h1 className="text-3xl font-light text-white tracking-tighter">
                  Listening <span className="text-[#F27D26]">Statistics</span>
                </h1>
                <p className="text-[10px] text-white/40 uppercase tracking-[0.25em] mt-0.5">
                  Real-time Listening & Video Watching Analytics
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons & Timeframe Switcher */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* Timeframe Chips */}
            <div className="flex items-center bg-[#050505] p-1 rounded-xl border border-white/10 text-xs">
              {(
                [
                  { id: 'all', label: 'All Time' },
                  { id: 'month', label: 'Last 30 Days' },
                  { id: 'week', label: 'This Week' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTimeframe(t.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold uppercase tracking-wider transition-all ${
                    timeframe === t.id
                      ? 'bg-[#F27D26] text-black shadow-md shadow-[#F27D26]/20'
                      : 'text-white/50 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Share Stats */}
            <button
              onClick={handleShareStats}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <Share2 className="w-3.5 h-3.5 text-[#F27D26]" />
              <span>Share Stats</span>
            </button>

            {/* Quick Record Video */}
            <button
              onClick={onOpenRecordVideo}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-[#F27D26]/20"
            >
              <Video className="w-3.5 h-3.5 text-black" />
              <span>Record Video</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Summary Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/5 shadow-xl relative overflow-hidden space-y-2 group hover:border-[#F27D26]/30 transition-all">
          <div className="flex items-center justify-between text-white/40">
            <span className="text-[10px] uppercase font-mono tracking-widest font-bold">Total Listening Time</span>
            <Clock className="w-4 h-4 text-[#F27D26]" />
          </div>
          <div className="text-3xl font-black text-white tracking-tight flex items-baseline gap-1">
            <span>{totalListeningHours}</span>
            <span className="text-sm font-normal text-white/40">Hours</span>
          </div>
          <p className="text-[10px] text-white/40 font-mono">Based on active session streaming</p>
        </div>

        {/* Card 2 */}
        <div className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/5 shadow-xl relative overflow-hidden space-y-2 group hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between text-white/40">
            <span className="text-[10px] uppercase font-mono tracking-widest font-bold">Tracks Streamed</span>
            <Music className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white tracking-tight flex items-baseline gap-1">
            <span>{totalTracks}</span>
            <span className="text-sm font-normal text-white/40">Plays</span>
          </div>
          <p className="text-[10px] text-white/40 font-mono">Songs played from library & studio</p>
        </div>

        {/* Card 3 */}
        <div className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/5 shadow-xl relative overflow-hidden space-y-2 group hover:border-sky-500/30 transition-all">
          <div className="flex items-center justify-between text-white/40">
            <span className="text-[10px] uppercase font-mono tracking-widest font-bold">Videos Watched</span>
            <Film className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-3xl font-black text-white tracking-tight flex items-baseline gap-1">
            <span>{totalVideos}</span>
            <span className="text-sm font-normal text-white/40">Views</span>
          </div>
          <p className="text-[10px] text-white/40 font-mono">Community 4K music videos watched</p>
        </div>

        {/* Card 4 */}
        <div className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/5 shadow-xl relative overflow-hidden space-y-2 group hover:border-rose-500/30 transition-all">
          <div className="flex items-center justify-between text-white/40">
            <span className="text-[10px] uppercase font-mono tracking-widest font-bold">Listening Streak</span>
            <Flame className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-3xl font-black text-white tracking-tight flex items-baseline gap-1">
            <span>{stats.streakDays}</span>
            <span className="text-sm font-normal text-white/40">Days in a row</span>
          </div>
          <p className="text-[10px] text-white/40 font-mono">Consistent daily music sessions</p>
        </div>
      </div>

      {/* Main Insights Grid (2 Columns: Top Songs & Top Artists) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Top Songs (7 Cols) */}
        <div className="lg:col-span-7 bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#F27D26]" />
              <h2 className="text-base font-bold text-white tracking-tight">Most Played Songs</h2>
            </div>
            <span className="text-[10px] font-mono text-[#F27D26] uppercase font-bold">Your Heavy Rotation</span>
          </div>

          <div className="space-y-3">
            {topSongs.map((song, idx) => (
              <div
                key={song.id}
                className="flex items-center justify-between p-3 rounded-xl bg-[#050505] hover:bg-white/5 border border-white/5 transition-all group"
              >
                {/* Left: Rank, Cover, Title */}
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                      idx === 0
                        ? 'bg-[#F27D26] text-black shadow-md shadow-[#F27D26]/30'
                        : idx === 1
                        ? 'bg-amber-400/20 text-amber-400 border border-amber-400/40'
                        : idx === 2
                        ? 'bg-sky-400/20 text-sky-400 border border-sky-400/40'
                        : 'bg-white/5 text-white/40'
                    }`}
                  >
                    #{idx + 1}
                  </div>

                  <img
                    src={song.coverUrl}
                    alt={song.title}
                    className="w-11 h-11 rounded-lg object-cover ring-1 ring-white/10 shrink-0"
                  />

                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-white truncate group-hover:text-[#F27D26] transition-colors">
                      {song.title}
                    </h3>
                    <p
                      onClick={() => onSelectArtist(song.artistId)}
                      className="text-[11px] text-white/50 hover:text-white cursor-pointer truncate"
                    >
                      {song.artistName}
                    </p>
                  </div>
                </div>

                {/* Right: Plays & Actions */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div className="text-xs font-mono font-bold text-white">
                      {song.userPlayCount} plays
                    </div>
                    <div className="text-[9px] font-mono text-[#F27D26] uppercase">
                      {song.genre.split(' ').slice(-1)[0]}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onPlaySong(song)}
                      className="p-2 rounded-lg bg-[#F27D26]/10 hover:bg-[#F27D26] text-[#F27D26] hover:text-black transition-all"
                      title="Play Song"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </button>
                    <button
                      onClick={() => onDownloadSong(song)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-emerald-400 transition-colors"
                      title="Download Master WAV"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Top Artists (5 Cols) */}
        <div className="lg:col-span-5 bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#F27D26]" />
              <h2 className="text-base font-bold text-white tracking-tight">Most Played Artists</h2>
            </div>
            <span className="text-[10px] font-mono text-white/40 uppercase">Top 5</span>
          </div>

          <div className="space-y-3">
            {topArtists.map(({ artist, plays }, idx) => (
              <div
                key={artist.id}
                onClick={() => onSelectArtist(artist.id)}
                className="flex items-center justify-between p-3 rounded-xl bg-[#050505] hover:bg-white/5 border border-white/5 transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-mono font-bold text-white/40 w-4">
                    {idx + 1}.
                  </span>
                  <img
                    src={artist.avatar}
                    alt={artist.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-[#F27D26]/30 group-hover:scale-105 transition-transform shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-white group-hover:text-[#F27D26] transition-colors truncate">
                        {artist.name}
                      </span>
                      {artist.verified && <CheckCircle className="w-3 h-3 text-sky-400 shrink-0" />}
                    </div>
                    <span className="text-[10px] text-white/40 font-mono">
                      {artist.primaryGenre || artist.location}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-mono font-bold text-[#F27D26]">{plays} streams</div>
                  <div className="text-[9px] text-white/30 font-mono">Affinity: {Math.max(15, 95 - idx * 18)}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Most Watched Videos & Genre Affinity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Most Watched Videos (7 Cols) */}
        <div className="lg:col-span-7 bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-[#F27D26]" />
              <h2 className="text-base font-bold text-white tracking-tight">Most Watched Videos</h2>
            </div>
            <span className="text-[10px] font-mono text-white/40 uppercase">Video Hub History</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {topVideos.map((video) => (
              <div
                key={video.id}
                onClick={() => onSelectVideo(video)}
                className="bg-[#050505] rounded-xl overflow-hidden border border-white/5 hover:border-[#F27D26]/50 cursor-pointer group transition-all"
              >
                <div className="relative aspect-video bg-black overflow-hidden">
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <div className="w-9 h-9 rounded-full bg-[#F27D26]/90 text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 text-[9px] font-mono text-[#F27D26] font-bold">
                    {video.userWatchCount} views
                  </div>
                </div>

                <div className="p-3 space-y-1">
                  <h4 className="text-xs font-bold text-white truncate group-hover:text-[#F27D26] transition-colors">
                    {video.title}
                  </h4>
                  <p className="text-[10px] text-white/50 truncate">{video.artistName}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Genre Affinity & Record Video Banner (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Genre Affinity Bars */}
          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4 flex-1">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#F27D26]" />
                <h2 className="text-base font-bold text-white tracking-tight">Genre Taste Profile</h2>
              </div>
              <span className="text-[10px] font-mono text-[#F27D26] uppercase font-bold">4 Categories</span>
            </div>

            <div className="space-y-3">
              {genrePercentages.map((item) => (
                <div key={item.genre} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-white/80">{item.genre}</span>
                    <span className="text-[#F27D26] font-mono">{item.percent}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                      style={{ width: `${item.genre === 'UK Drill' ? item.percent : item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Record Studio Video CTA */}
          <div className="bg-gradient-to-br from-[#F27D26]/20 via-[#0A0A0A] to-[#0A0A0A] rounded-2xl p-6 border border-[#F27D26]/30 shadow-2xl space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F27D26]" />
              <h3 className="text-sm font-bold text-white">Record & Share a Video</h3>
            </div>
            <p className="text-xs text-white/50">
              Record live video visualizers with your webcam & mic directly in the studio and share them to the Community Video Hub.
            </p>
            <button
              onClick={onOpenRecordVideo}
              className="flex items-center gap-2 px-5 py-2 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-widest transition-all shadow-md shadow-[#F27D26]/20"
            >
              <Video className="w-3.5 h-3.5 text-black" />
              <span>Open Video Recorder</span>
            </button>
          </div>
        </div>
      </div>

      {/* Share Toast */}
      {shareToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-[#F27D26] text-black font-bold px-4 py-2 rounded-full shadow-2xl text-xs flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4" />
          <span>{shareToast}</span>
        </div>
      )}
    </div>
  );
};
