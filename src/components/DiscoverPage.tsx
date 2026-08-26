import React, { useState, useMemo, useRef } from 'react';
import {
  Compass,
  TrendingUp,
  Sparkles,
  Play,
  Heart,
  Download,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Film,
  Users,
  Zap,
  Music,
  Flame,
} from 'lucide-react';
import { Song, MusicVideo, ArtistProfile } from '../types';

interface DiscoverPageProps {
  songs: Song[];
  videos: MusicVideo[];
  artists: ArtistProfile[];
  currentUser: ArtistProfile;
  savedSongIds: string[];
  savedVideoIds: string[];
  onPlaySong: (song: Song) => void;
  onToggleSaveSong: (id: string) => void;
  onToggleSaveVideo: (id: string) => void;
  onSelectArtist: (id: string) => void;
  onGoToVideos: () => void;
  onDownloadSong: (song: Song) => void;
}

const GENRE_FILTERS = [
  'All', 'UK Drill', 'UK Grime', 'UK Rap', 'US Hip Hop',
  'Afropop', 'Afrosoul', 'R&B', 'Soul', 'Pop', 'Rock', 'Jazz',
];

function fmt(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(0) + 'K';
  return String(n);
}

function fmtDur(s: number): string {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ── Horizontal scroll row with nav arrows ──────────────────────────────────
const HScroll: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) =>
    ref.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  return (
    <div className="relative group/hs">
      <button
        onClick={() => scroll(-1)}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-[#111]/90 border border-white/10 text-white flex items-center justify-center opacity-0 group-hover/hs:opacity-100 transition-opacity shadow-xl -translate-x-1/2"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <div ref={ref} className="flex gap-4 overflow-x-auto scrollbar-none pb-2">
        {children}
      </div>
      <button
        onClick={() => scroll(1)}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-[#111]/90 border border-white/10 text-white flex items-center justify-center opacity-0 group-hover/hs:opacity-100 transition-opacity shadow-xl translate-x-1/2"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};

// ── Trending card (horizontal) ─────────────────────────────────────────────
const TrendingCard: React.FC<{
  song: Song;
  rank: number;
  isSaved: boolean;
  onPlay: (s: Song) => void;
  onSave: (id: string) => void;
  onSelectArtist: (id: string) => void;
}> = ({ song, rank, isSaved, onPlay, onSave, onSelectArtist }) => (
  <div className="flex-shrink-0 w-52 group/card relative rounded-2xl overflow-hidden bg-[#0A0A0A] border border-white/5 hover:border-[#F27D26]/40 transition-all shadow-xl">
    <div className="relative aspect-square">
      <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
      {/* Rank badge */}
      <div className="absolute top-2 left-2 w-7 h-7 rounded-full bg-black/80 border border-white/10 flex items-center justify-center text-[11px] font-black text-[#F27D26]">
        {rank}
      </div>
      {/* Play overlay */}
      <button
        onClick={() => onPlay(song)}
        className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity"
      >
        <div className="w-12 h-12 rounded-full bg-[#F27D26] flex items-center justify-center shadow-xl shadow-[#F27D26]/40 hover:scale-110 transition-transform">
          <Play className="w-5 h-5 fill-black ml-0.5" />
        </div>
      </button>
      {/* Save button */}
      <button
        onClick={(e) => { e.stopPropagation(); onSave(song.id); }}
        className={`absolute top-2 right-2 p-1.5 rounded-full bg-black/70 border border-white/10 transition-all ${isSaved ? 'text-rose-500' : 'text-white/60 hover:text-rose-400'}`}
      >
        <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
      </button>
    </div>
    <div className="p-3 space-y-1">
      <p className="text-xs font-bold text-white truncate">{song.title}</p>
      <button
        onClick={() => onSelectArtist(song.artistId)}
        className="text-[11px] text-white/50 hover:text-white truncate block w-full text-left"
      >
        {song.artistName}
      </button>
      <div className="flex items-center justify-between text-[10px] font-mono text-white/30 pt-1 border-t border-white/5">
        <span>{fmt(song.streams)} streams</span>
        <span className="text-[#F27D26] font-bold uppercase">{song.genre.split(' ').slice(-1)[0]}</span>
      </div>
    </div>
  </div>
);

// ── New release grid card ──────────────────────────────────────────────────
const ReleaseCard: React.FC<{
  song: Song;
  isSaved: boolean;
  onPlay: (s: Song) => void;
  onSave: (id: string) => void;
  onSelectArtist: (id: string) => void;
  onDownload: (s: Song) => void;
}> = ({ song, isSaved, onPlay, onSave, onSelectArtist, onDownload }) => (
  <div className="group/rc relative bg-[#0A0A0A] rounded-2xl overflow-hidden border border-white/5 hover:border-[#F27D26]/30 transition-all shadow-xl flex flex-col">
    <div className="relative aspect-square overflow-hidden">
      <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover group-hover/rc:scale-105 transition-transform duration-300" />
      <button
        onClick={() => onPlay(song)}
        className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover/rc:opacity-100 transition-opacity"
      >
        <div className="w-11 h-11 rounded-full bg-[#F27D26] flex items-center justify-center shadow-xl shadow-[#F27D26]/40 hover:scale-110 transition-transform">
          <Play className="w-4 h-4 fill-black ml-0.5" />
        </div>
      </button>
      <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-black/70 text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
        New
      </div>
    </div>
    <div className="p-3 flex-1 flex flex-col justify-between gap-2">
      <div>
        <p className="text-xs font-bold text-white truncate">{song.title}</p>
        <button
          onClick={() => onSelectArtist(song.artistId)}
          className="text-[11px] text-white/50 hover:text-white truncate block"
        >
          {song.artistName}
          {song.verified && <CheckCircle className="w-3 h-3 text-sky-400 inline ml-1" />}
        </button>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono text-[#F27D26] font-bold uppercase">
          {song.bpm} BPM
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onSave(song.id)}
            className={`p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors ${isSaved ? 'text-rose-500' : 'text-white/50 hover:text-rose-400'}`}
          >
            <Heart className={`w-3 h-3 ${isSaved ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={() => onDownload(song)}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 hover:text-emerald-400 transition-colors"
            title="Download WAV"
          >
            <Download className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  </div>
);

// ── Featured video card ────────────────────────────────────────────────────
const VideoCard: React.FC<{
  video: MusicVideo;
  isSaved: boolean;
  onSave: (id: string) => void;
  onGoToVideos: () => void;
}> = ({ video, isSaved, onSave, onGoToVideos }) => (
  <div
    onClick={onGoToVideos}
    className="flex-shrink-0 w-64 group/vc rounded-2xl overflow-hidden bg-[#0A0A0A] border border-white/5 hover:border-[#F27D26]/40 cursor-pointer transition-all shadow-xl"
  >
    <div className="relative" style={{ aspectRatio: '16/9' }}>
      <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover group-hover/vc:scale-105 transition-transform duration-300" />
      <div className="absolute inset-0 bg-black/20 group-hover/vc:bg-black/50 transition-colors flex items-center justify-center">
        <div className="w-10 h-10 rounded-full bg-[#F27D26]/90 flex items-center justify-center opacity-0 group-hover/vc:opacity-100 transition-opacity shadow-lg">
          <Play className="w-4 h-4 fill-black ml-0.5" />
        </div>
      </div>
      <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-[9px] font-mono text-white">
        {fmtDur(video.duration)}
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onSave(video.id); }}
        className={`absolute top-2 right-2 p-1.5 rounded-full bg-black/70 border border-white/10 transition-all ${isSaved ? 'text-rose-500' : 'text-white/60 hover:text-rose-400'}`}
      >
        <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
      </button>
    </div>
    <div className="p-3 space-y-1">
      <p className="text-xs font-bold text-white line-clamp-2 group-hover/vc:text-[#F27D26] transition-colors">{video.title}</p>
      <div className="flex items-center gap-1.5 text-[11px] text-white/50">
        <img src={video.artistAvatar} alt={video.artistName} className="w-4 h-4 rounded-full object-cover" />
        <span className="truncate">{video.artistName}</span>
      </div>
      <div className="flex items-center justify-between text-[10px] font-mono text-white/30 pt-1 border-t border-white/5">
        <span>{fmt(video.views)} views</span>
        <span>{fmt(video.likes)} likes</span>
      </div>
    </div>
  </div>
);

// ── Artist card ────────────────────────────────────────────────────────────
const ArtistCard: React.FC<{ artist: ArtistProfile; onSelect: (id: string) => void }> = ({ artist, onSelect }) => (
  <button
    onClick={() => onSelect(artist.id)}
    className="flex-shrink-0 w-44 group/ac bg-[#0A0A0A] rounded-2xl p-4 border border-white/5 hover:border-[#F27D26]/40 transition-all shadow-xl text-center space-y-2"
  >
    <div className="w-16 h-16 rounded-full mx-auto p-0.5 bg-gradient-to-tr from-[#F27D26] to-[#FF4E00]">
      <img src={artist.avatar} alt={artist.name} className="w-full h-full rounded-full object-cover" />
    </div>
    <div>
      <div className="flex items-center justify-center gap-1">
        <span className="text-xs font-bold text-white group-hover/ac:text-[#F27D26] transition-colors">{artist.name}</span>
        {artist.verified && <CheckCircle className="w-3 h-3 text-sky-400 fill-sky-400/20 flex-shrink-0" />}
      </div>
      <span className="text-[10px] font-mono text-[#F27D26] uppercase">{artist.primaryGenre || (artist.genreFocus?.[0]) || 'Producer'}</span>
    </div>
    <p className="text-[10px] text-white/40 line-clamp-2 text-left">{artist.bio}</p>
    {artist.monthlyListeners != null && (
      <div className="text-[10px] font-mono text-white/30 pt-1 border-t border-white/5">
        {fmt(artist.monthlyListeners)} monthly
      </div>
    )}
  </button>
);

// ── Main component ─────────────────────────────────────────────────────────
export const DiscoverPage: React.FC<DiscoverPageProps> = ({
  songs, videos, artists, currentUser,
  savedSongIds, savedVideoIds,
  onPlaySong, onToggleSaveSong, onToggleSaveVideo,
  onSelectArtist, onGoToVideos, onDownloadSong,
}) => {
  const [activeGenre, setActiveGenre] = useState('All');

  const filteredSongs = useMemo(() => {
    if (activeGenre === 'All') return songs;
    return songs.filter(s => s.genre.toLowerCase().includes(activeGenre.toLowerCase()));
  }, [songs, activeGenre]);

  const trendingSongs = useMemo(
    () => [...filteredSongs].sort((a, b) => b.streams - a.streams).slice(0, 12),
    [filteredSongs]
  );
  const newReleases = useMemo(
    () => [...filteredSongs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 8),
    [filteredSongs]
  );

  const forYouGenre = currentUser.primaryGenre || currentUser.genreFocus?.[0];
  const forYou = useMemo(() => {
    if (!forYouGenre) return trendingSongs.slice(0, 6);
    return songs.filter(s => s.genre.toLowerCase().includes((forYouGenre as string).toLowerCase())).slice(0, 6);
  }, [songs, forYouGenre, trendingSongs]);

  const filteredVideos = useMemo(() => {
    const vs = activeGenre === 'All' ? videos : videos.filter(v => v.genre.toLowerCase().includes(activeGenre.toLowerCase()));
    return [...vs].sort((a, b) => b.views - a.views).slice(0, 10);
  }, [videos, activeGenre]);

  const otherArtists = useMemo(
    () => artists.filter(a => a.id !== currentUser.id).slice(0, 12),
    [artists, currentUser.id]
  );

  const totalStreams = useMemo(() => songs.reduce((s, x) => s + x.streams, 0), [songs]);

  return (
    <div className="min-h-screen bg-[#050505] text-[#E0E0E0]">
      {/* ── Hero ── */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#F27D26]/20 via-[#050505]/80 to-[#050505]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(242,125,38,0.18)_0%,transparent_65%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 pt-8 pb-6 space-y-5">
          {/* Title row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-xl bg-[#F27D26]/10 border border-[#F27D26]/30 flex items-center justify-center">
                  <Compass className="w-4 h-4 text-[#F27D26]" />
                </div>
                <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-[#F27D26]">Discovery Engine</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter">
                Discover <span className="text-[#F27D26]">New Music</span>
              </h1>
              <p className="text-sm text-white/40 mt-1.5">
                Curated for your taste · Trending in the community · Fresh drops daily
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs">
                <Music className="w-3.5 h-3.5 text-[#F27D26]" />
                <span className="font-mono text-white/80">{songs.length} Tracks</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs">
                <Film className="w-3.5 h-3.5 text-[#F27D26]" />
                <span className="font-mono text-white/80">{videos.length} Videos</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs">
                <Zap className="w-3.5 h-3.5 text-[#F27D26]" />
                <span className="font-mono text-white/80">{fmt(totalStreams)} Streams</span>
              </div>
            </div>
          </div>

          {/* Genre filter strip */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
            {GENRE_FILTERS.map(g => (
              <button
                key={g}
                onClick={() => setActiveGenre(g)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all ${
                  activeGenre === g
                    ? 'bg-[#F27D26] text-black shadow-lg shadow-[#F27D26]/30'
                    : 'bg-white/5 text-white/60 hover:text-white border border-white/10 hover:border-white/20'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-12">

        {/* ── For You ── */}
        {forYou.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-5">
              <Sparkles className="w-4 h-4 text-[#F27D26]" />
              <h2 className="text-sm font-black uppercase tracking-widest text-white">Recommended For You</h2>
              {forYouGenre && (
                <span className="text-[10px] text-white/30 font-mono">
                  Based on {forYouGenre}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {forYou.map(song => (
                <ReleaseCard
                  key={song.id}
                  song={song}
                  isSaved={savedSongIds.includes(song.id)}
                  onPlay={onPlaySong}
                  onSave={onToggleSaveSong}
                  onSelectArtist={onSelectArtist}
                  onDownload={onDownloadSong}
                />
              ))}
            </div>
          </section>
        )}

        {/* ── Trending Now ── */}
        {trendingSongs.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-5">
              <TrendingUp className="w-4 h-4 text-[#F27D26]" />
              <h2 className="text-sm font-black uppercase tracking-widest text-white">Trending Now</h2>
              <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-500/10 border border-red-500/20">
                <Flame className="w-3 h-3 text-red-400" />
                <span className="text-[10px] text-red-400 font-bold">Hot</span>
              </div>
            </div>
            <HScroll>
              {trendingSongs.map((song, i) => (
                <TrendingCard
                  key={song.id}
                  song={song}
                  rank={i + 1}
                  isSaved={savedSongIds.includes(song.id)}
                  onPlay={onPlaySong}
                  onSave={onToggleSaveSong}
                  onSelectArtist={onSelectArtist}
                />
              ))}
            </HScroll>
          </section>
        )}

        {/* ── New Releases ── */}
        {newReleases.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-5">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-black uppercase tracking-widest text-white">New Releases</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {newReleases.map(song => (
                <ReleaseCard
                  key={song.id}
                  song={song}
                  isSaved={savedSongIds.includes(song.id)}
                  onPlay={onPlaySong}
                  onSave={onToggleSaveSong}
                  onSelectArtist={onSelectArtist}
                  onDownload={onDownloadSong}
                />
              ))}
            </div>
          </section>
        )}

        {/* ── Featured Videos ── */}
        {filteredVideos.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-[#F27D26]" />
                <h2 className="text-sm font-black uppercase tracking-widest text-white">Featured Videos</h2>
              </div>
              <button
                onClick={onGoToVideos}
                className="text-[11px] text-[#F27D26] hover:underline font-semibold uppercase tracking-wider"
              >
                View All →
              </button>
            </div>
            <HScroll>
              {filteredVideos.map(video => (
                <VideoCard
                  key={video.id}
                  video={video}
                  isSaved={savedVideoIds.includes(video.id)}
                  onSave={onToggleSaveVideo}
                  onGoToVideos={onGoToVideos}
                />
              ))}
            </HScroll>
          </section>
        )}

        {/* ── Artists to Watch ── */}
        {otherArtists.length > 0 && (
          <section className="pb-8">
            <div className="flex items-center gap-2 mb-5">
              <Users className="w-4 h-4 text-[#F27D26]" />
              <h2 className="text-sm font-black uppercase tracking-widest text-white">Artists to Watch</h2>
            </div>
            <HScroll>
              {otherArtists.map(artist => (
                <ArtistCard key={artist.id} artist={artist} onSelect={onSelectArtist} />
              ))}
            </HScroll>
          </section>
        )}
      </div>
    </div>
  );
};
