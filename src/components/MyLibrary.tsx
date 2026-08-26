import React, { useState } from 'react';
import {
  Bookmark,
  Music,
  Film,
  ListMusic,
  Play,
  Download,
  Trash2,
  Share2,
  Plus,
  CheckCircle,
  ExternalLink,
} from 'lucide-react';
import { Song, MusicVideo, Playlist, ArtistProfile } from '../types';

interface MyLibraryProps {
  savedSongs: Song[];
  savedVideos: MusicVideo[];
  playlists: Playlist[];
  currentUser: ArtistProfile;
  onPlaySong: (song: Song) => void;
  onSelectArtist: (artistId: string) => void;
  onDownloadSong: (song: Song) => void;
  onRemoveSavedSong: (songId: string) => void;
  onRemoveSavedVideo: (videoId: string) => void;
  onOpenCreatePlaylist: () => void;
  onSelectVideo: (video: MusicVideo) => void;
  onSharePlaylist: (playlist: Playlist) => void;
}

export const MyLibrary: React.FC<MyLibraryProps> = ({
  savedSongs,
  savedVideos,
  playlists,
  currentUser,
  onPlaySong,
  onSelectArtist,
  onDownloadSong,
  onRemoveSavedSong,
  onRemoveSavedVideo,
  onOpenCreatePlaylist,
  onSelectVideo,
  onSharePlaylist,
}) => {
  const [activeTab, setActiveTab] = useState<'songs' | 'videos' | 'playlists'>('songs');

  // Filter playlists created by current user or followed
  const userPlaylists = playlists.filter(
    (p) => p.authorId === currentUser.id || p.creatorId === currentUser.id || true
  );

  const handleDownloadVideo = (video: MusicVideo, e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = video.videoUrl;
    link.download = `${video.title.replace(/[^a-zA-Z0-9_-]/g, '_')}_Video.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6 text-[#E0E0E0]">
      {/* Library Header */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F27D26]/10 border border-[#F27D26]/30 flex items-center justify-center">
                <Bookmark className="w-5 h-5 text-[#F27D26]" />
              </div>
              <h1 className="text-3xl font-light text-white tracking-tighter">
                My <span className="text-[#F27D26]">Library</span>
              </h1>
            </div>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.25em] mt-1">
              Your Saved Tracks, Liked Videos, and Curated Playlists
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenCreatePlaylist}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-[#F27D26]/20"
            >
              <Plus className="w-3.5 h-3.5 text-black stroke-[3]" />
              <span>Create Playlist</span>
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 pt-3 border-t border-white/5">
          <button
            onClick={() => setActiveTab('songs')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'songs'
                ? 'bg-[#F27D26] text-black shadow-lg shadow-[#F27D26]/20'
                : 'bg-[#050505] text-white/60 hover:text-white border border-white/10'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span>Saved Tracks ({savedSongs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('videos')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'videos'
                ? 'bg-[#F27D26] text-black shadow-lg shadow-[#F27D26]/20'
                : 'bg-[#050505] text-white/60 hover:text-white border border-white/10'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Saved Videos ({savedVideos.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('playlists')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'playlists'
                ? 'bg-[#F27D26] text-black shadow-lg shadow-[#F27D26]/20'
                : 'bg-[#050505] text-white/60 hover:text-white border border-white/10'
            }`}
          >
            <ListMusic className="w-3.5 h-3.5" />
            <span>My Playlists ({userPlaylists.length})</span>
          </button>
        </div>
      </div>

      {/* Tab Content: Saved Songs */}
      {activeTab === 'songs' && (
        <div>
          {savedSongs.length === 0 ? (
            <div className="bg-[#0A0A0A] rounded-2xl p-12 text-center border border-white/5 space-y-3">
              <Music className="w-10 h-10 text-white/20 mx-auto" />
              <h3 className="text-base font-bold text-white">No saved tracks yet</h3>
              <p className="text-xs text-white/40 max-w-sm mx-auto">
                Like tracks across the Community or Discover page to save them here for offline streaming & quick access.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {savedSongs.map((song) => (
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

                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs text-white/40">
                    <span className="font-mono text-[10px]">{song.bpm} BPM</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onDownloadSong(song)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                        title="Download WAV Audio"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-400" />
                      </button>
                      <button
                        onClick={() => onRemoveSavedSong(song.id)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/60 hover:text-red-400 transition-colors"
                        title="Remove from Library"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Saved Videos */}
      {activeTab === 'videos' && (
        <div>
          {savedVideos.length === 0 ? (
            <div className="bg-[#0A0A0A] rounded-2xl p-12 text-center border border-white/5 space-y-3">
              <Film className="w-10 h-10 text-white/20 mx-auto" />
              <h3 className="text-base font-bold text-white">No saved videos yet</h3>
              <p className="text-xs text-white/40 max-w-sm mx-auto">
                Like or bookmark music videos in the Video Hub or Discover page to save them here for instant replay & downloading.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {savedVideos.map((vid) => (
                <div
                  key={vid.id}
                  onClick={() => onSelectVideo(vid)}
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
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleDownloadVideo(vid, e)}
                          className="p-1 rounded bg-white/5 hover:bg-white/10 text-white/70 hover:text-emerald-400 transition-colors"
                          title="Download Video"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveSavedVideo(vid.id);
                          }}
                          className="p-1 rounded bg-white/5 hover:bg-red-500/20 text-white/70 hover:text-red-400 transition-colors"
                          title="Remove from Saved"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Content: My Playlists */}
      {activeTab === 'playlists' && (
        <div>
          {userPlaylists.length === 0 ? (
            <div className="bg-[#0A0A0A] rounded-2xl p-12 text-center border border-white/5 space-y-3">
              <ListMusic className="w-10 h-10 text-white/20 mx-auto" />
              <h3 className="text-base font-bold text-white">No playlists found</h3>
              <p className="text-xs text-white/40 max-w-sm mx-auto">
                Create custom playlists and share the links with other users or producers.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {userPlaylists.map((pl) => (
                <div
                  key={pl.id}
                  className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/5 shadow-xl space-y-3 group"
                >
                  <div className="relative aspect-video rounded-xl overflow-hidden ring-1 ring-white/10">
                    <img src={pl.coverUrl} alt={pl.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent p-3 flex flex-col justify-end">
                      <h3 className="font-bold text-white text-base">{pl.title}</h3>
                      <span className="text-[10px] text-white/60">
                        {pl.songs?.length || 0} Tracks • by {pl.authorName || pl.creatorName || currentUser.name}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-white/50 line-clamp-2">{pl.description}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <button
                      onClick={() => onSharePlaylist(pl)}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                    >
                      <Share2 className="w-3 h-3 text-[#F27D26]" />
                      <span>Share Playlist</span>
                    </button>
                    <span className="text-[10px] font-mono text-white/40">{pl.followers || 1} followers</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
