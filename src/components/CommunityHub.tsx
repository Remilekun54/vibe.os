import React, { useState } from 'react';
import {
  Radio,
  Search,
  Plus,
  Play,
  Heart,
  Download,
  Share2,
  Disc,
  ListMusic,
  Users,
  Sparkles,
  CheckCircle,
  Filter,
  Flame,
} from 'lucide-react';
import { Song, Album, Playlist, ArtistProfile, Genre, MusicVideo } from '../types';
import { Film } from 'lucide-react';

interface CommunityHubProps {
  songs: Song[];
  albums: Album[];
  playlists: Playlist[];
  artists: ArtistProfile[];
  videos?: MusicVideo[];
  savedSongIds?: string[];
  savedVideoIds?: string[];
  onPlaySong: (song: Song) => void;
  onSelectArtist: (artistId: string) => void;
  onOpenAlbumModal: () => void;
  onOpenCreatePlaylist: () => void;
  onOpenVideoModal?: () => void;
  onSelectVideo?: (video: MusicVideo) => void;
  onDownloadSong: (song: Song) => void;
  onLikeSong: (songId: string) => void;
  onToggleSaveSong?: (songId: string) => void;
  onToggleSaveVideo?: (videoId: string) => void;
  onSharePlaylist?: (playlist: Playlist) => void;
}

export const CommunityHub: React.FC<CommunityHubProps> = ({
  songs,
  albums,
  playlists,
  artists,
  videos = [],
  savedSongIds = [],
  savedVideoIds = [],
  onPlaySong,
  onSelectArtist,
  onOpenAlbumModal,
  onOpenCreatePlaylist,
  onOpenVideoModal,
  onSelectVideo,
  onDownloadSong,
  onLikeSong,
  onToggleSaveSong,
  onToggleSaveVideo,
  onSharePlaylist,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'tracks' | 'albums' | 'playlists' | 'artists' | 'videos'>('tracks');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [shareToast, setShareToast] = useState<string | null>(null);

  const handleShare = (pl: Playlist) => {
    if (onSharePlaylist) {
      onSharePlaylist(pl);
    } else {
      const summary = `🎵 Listen to "${pl.title}" playlist on VIBE.OS by ${pl.authorName || 'a producer'}! Features ${pl.songs?.length || 0} tracks.`;
      if (navigator.share) {
        navigator.share({ title: pl.title, text: summary, url: window.location.href }).catch(() => {});
      } else {
        navigator.clipboard.writeText(summary);
        setShareToast(`Link copied for "${pl.title}"!`);
        setTimeout(() => setShareToast(null), 3000);
      }
    }
  };

  const filteredSongs = songs.filter((s) => {
    const matchQ =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.artistName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.genre.toLowerCase().includes(searchQuery.toLowerCase());
    const matchG = selectedGenre === 'all' || s.genre.toLowerCase().includes(selectedGenre.toLowerCase());
    return matchQ && matchG;
  });

  const filteredAlbums = albums.filter(
    (a) =>
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.artistName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredArtists = artists.filter(
    (ar) =>
      ar.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ar.primaryGenre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ar.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6 text-[#E0E0E0]">
      {/* Top Banner & Search */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-light text-white tracking-tighter">
                Track <span className="text-[#F27D26]">Library</span>
              </h1>
              <span className="text-[10px] px-2.5 py-1 rounded bg-[#F27D26]/10 text-[#F27D26] font-mono border border-[#F27D26]/30 uppercase tracking-widest font-bold">
                Social Hub
              </span>
            </div>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.25em] mt-1">
              Explore Community Releases, Discographies, Playlists & Producer Pages
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenAlbumModal}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <Disc className="w-3.5 h-3.5 text-[#F27D26]" />
              <span>Release Album</span>
            </button>

            <button
              onClick={onOpenCreatePlaylist}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-[#F27D26]/20"
            >
              <Plus className="w-3.5 h-3.5 text-black stroke-[3]" />
              <span>New Playlist</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-white/5">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-white/30 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tracks, albums, producers, or genres..."
              className="w-full bg-[#050505] border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-[#F27D26]"
            />
          </div>

          <div className="flex items-center gap-1 bg-[#050505] p-1 rounded-xl border border-white/10 w-full sm:w-auto overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveSubTab('tracks')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                activeSubTab === 'tracks' ? 'bg-[#F27D26] text-black' : 'text-white/50 hover:text-white'
              }`}
            >
              Tracks ({filteredSongs.length})
            </button>
            <button
              onClick={() => setActiveSubTab('albums')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                activeSubTab === 'albums' ? 'bg-[#F27D26] text-black' : 'text-white/50 hover:text-white'
              }`}
            >
              Albums ({filteredAlbums.length})
            </button>
            <button
              onClick={() => setActiveSubTab('playlists')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                activeSubTab === 'playlists' ? 'bg-[#F27D26] text-black' : 'text-white/50 hover:text-white'
              }`}
            >
              Playlists ({playlists.length})
            </button>
            <button
              onClick={() => setActiveSubTab('videos')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                activeSubTab === 'videos' ? 'bg-[#F27D26] text-black' : 'text-white/50 hover:text-white'
              }`}
            >
              Videos ({videos.length})
            </button>
            <button
              onClick={() => setActiveSubTab('artists')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                activeSubTab === 'artists' ? 'bg-[#F27D26] text-black' : 'text-white/50 hover:text-white'
              }`}
            >
              Producers ({filteredArtists.length})
            </button>
          </div>
        </div>
      </div>

      {/* Subtab 1: Track Grid */}
      {activeSubTab === 'tracks' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredSongs.map((song) => (
            <div
              key={song.id}
              className="bg-[#0A0A0A] rounded-2xl p-4 border border-white/5 hover:border-white/20 transition-all group flex flex-col justify-between shadow-xl space-y-3"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden ring-1 ring-white/10">
                <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
                <button
                  onClick={() => onPlaySong(song)}
                  className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                >
                  <div className="w-12 h-12 rounded-full bg-[#F27D26] text-black flex items-center justify-center shadow-xl shadow-[#F27D26]/40 hover:scale-105 transition-transform">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-white truncate group-hover:text-[#F27D26] transition-colors">
                    {song.title}
                  </h3>
                  <span className="text-[10px] font-mono text-[#F27D26] uppercase font-bold">{song.genre}</span>
                </div>

                <div
                  onClick={() => onSelectArtist(song.artistId)}
                  className="text-xs text-white/50 hover:text-white cursor-pointer flex items-center gap-1 truncate"
                >
                  <span>{song.artistName}</span>
                  {song.verified && <CheckCircle className="w-3 h-3 text-sky-400 fill-sky-400/20" />}
                </div>
              </div>

              {/* Stats & Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs text-white/40">
                <div className="flex items-center gap-3 font-mono text-[11px]">
                  <span>{song.streams.toLocaleString()} streams</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      onLikeSong(song.id);
                      if (onToggleSaveSong) onToggleSaveSong(song.id);
                    }}
                    className={`p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors ${
                      savedSongIds.includes(song.id) ? 'text-rose-500' : 'text-white/60 hover:text-rose-400'
                    }`}
                    title={savedSongIds.includes(song.id) ? 'Saved to Library' : 'Save to Library'}
                  >
                    <Heart className={`w-3.5 h-3.5 ${savedSongIds.includes(song.id) ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={() => onDownloadSong(song)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                    title="Download Master WAV"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Subtab 2: Albums & EPs */}
      {activeSubTab === 'albums' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAlbums.map((album) => (
            <div
              key={album.id}
              className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/5 hover:border-white/20 transition-all shadow-xl space-y-4"
            >
              <div className="flex gap-4">
                <img
                  src={album.coverUrl}
                  alt={album.title}
                  className="w-24 h-24 rounded-xl object-cover ring-1 ring-white/10 flex-shrink-0"
                />
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-[#F27D26] uppercase font-bold">{album.genre} • EP</span>
                  <h3 className="font-bold text-base text-white">{album.title}</h3>
                  <div
                    onClick={() => onSelectArtist(album.artistId)}
                    className="text-xs text-white/50 hover:text-white cursor-pointer"
                  >
                    {album.artistName}
                  </div>
                  <div className="text-[10px] text-white/30">{album.recordLabel}</div>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-white/5">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                  Tracklist ({album.songs.length} Tracks):
                </span>
                <div className="space-y-1">
                  {album.songs.map((trk, i) => (
                    <div
                      key={trk.id}
                      onClick={() => onPlaySong(trk)}
                      className="p-2 rounded-lg bg-[#050505] hover:bg-white/5 border border-white/5 cursor-pointer flex items-center justify-between text-xs transition-colors"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="text-white/30 font-mono w-4">{i + 1}</span>
                        <span className="text-white truncate">{trk.title}</span>
                      </div>
                      <Play className="w-3 h-3 text-[#F27D26] flex-shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Subtab 3: Playlists */}
      {activeSubTab === 'playlists' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {playlists.map((pl) => (
            <div
              key={pl.id}
              className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/5 shadow-xl space-y-3 group"
            >
              <div className="relative aspect-video rounded-xl overflow-hidden ring-1 ring-white/10">
                <img src={pl.coverUrl} alt={pl.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent p-3 flex flex-col justify-end">
                  <h3 className="font-bold text-white text-base">{pl.title}</h3>
                  <span className="text-[10px] text-white/60">{pl.songs.length} Tracks • by {pl.authorName}</span>
                </div>
              </div>
              <p className="text-xs text-white/50">{pl.description}</p>
              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <button
                  onClick={() => handleShare(pl)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  <Share2 className="w-3 h-3 text-[#F27D26]" />
                  <span>Share</span>
                </button>
                <span className="text-[10px] font-mono text-white/40">{pl.followers || 1} followers</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Toast Notification */}
      {shareToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-[#F27D26] text-black font-bold px-4 py-2 rounded-full shadow-2xl text-xs flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4" />
          <span>{shareToast}</span>
        </div>
      )}

      {/* Subtab: Music Videos */}
      {activeSubTab === 'videos' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white">
              Community Music Videos ({videos.length})
            </h3>
            {onOpenVideoModal && (
              <button
                onClick={onOpenVideoModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F27D26] text-black font-bold text-xs uppercase tracking-wider"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Post Video</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {videos.map((vid) => (
              <div
                key={vid.id}
                onClick={() => onSelectVideo && onSelectVideo(vid)}
                className="bg-[#0A0A0A] rounded-2xl overflow-hidden border border-white/5 hover:border-[#F27D26]/50 transition-all cursor-pointer group flex flex-col justify-between shadow-xl"
              >
                <div className="relative aspect-video bg-black overflow-hidden">
                  <img
                    src={vid.thumbnailUrl}
                    alt={vid.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-[#F27D26]/90 text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 text-[9px] font-mono text-[#F27D26] uppercase font-bold">
                    {vid.genre}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onToggleSaveVideo) onToggleSaveVideo(vid.id);
                    }}
                    className={`absolute top-2 right-2 p-1 rounded-full bg-black/70 border border-white/10 transition-all ${
                      savedVideoIds.includes(vid.id) ? 'text-rose-500' : 'text-white/60 hover:text-rose-400'
                    }`}
                  >
                    <Heart className={`w-3 h-3 ${savedVideoIds.includes(vid.id) ? 'fill-current' : ''}`} />
                  </button>
                  <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[9px] font-mono text-white">
                    {Math.floor(vid.duration / 60)}:{(vid.duration % 60).toString().padStart(2, '0')}
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <h4 className="text-xs font-bold text-white group-hover:text-[#F27D26] transition-colors line-clamp-2">
                    {vid.title}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-white/60">
                    <img
                      src={vid.artistAvatar}
                      alt={vid.artistName}
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span className="truncate">{vid.artistName}</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-white/40 font-mono pt-2 border-t border-white/5">
                    <span>{vid.views.toLocaleString()} views</span>
                    <span>{vid.likes.toLocaleString()} likes</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subtab 4: Producer Pages */}
      {activeSubTab === 'artists' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredArtists.map((artist) => (
            <div
              key={artist.id}
              onClick={() => onSelectArtist(artist.id)}
              className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/5 hover:border-[#F27D26]/40 cursor-pointer transition-all shadow-xl text-center space-y-3 group"
            >
              <div className="w-20 h-20 rounded-full mx-auto p-0.5 bg-gradient-to-tr from-[#F27D26] to-[#FF4E00]">
                <img src={artist.avatar} alt={artist.name} className="w-full h-full rounded-full object-cover" />
              </div>

              <div>
                <div className="flex items-center justify-center gap-1">
                  <h3 className="font-bold text-white text-base group-hover:text-[#F27D26] transition-colors">
                    {artist.name}
                  </h3>
                  {artist.verified && <CheckCircle className="w-3.5 h-3.5 text-sky-400 fill-sky-400/20" />}
                </div>
                <span className="text-[10px] font-mono text-[#F27D26] uppercase">{artist.primaryGenre}</span>
              </div>

              <p className="text-xs text-white/50 line-clamp-2">{artist.bio}</p>

              <div className="text-[11px] font-mono text-white/40 pt-2 border-t border-white/5 flex justify-between">
                <span>{artist.location}</span>
                <span>{(artist.monthlyListeners / 1_000_000).toFixed(1)}M Monthly</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
