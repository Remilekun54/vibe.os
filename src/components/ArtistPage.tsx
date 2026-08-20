import React, { useState } from 'react';
import {
  User,
  Image as ImageIcon,
  Music,
  Disc,
  ListMusic,
  Plus,
  Play,
  Heart,
  Share2,
  CheckCircle,
  Edit3,
  Flame,
  Radio,
  Download,
  Calendar,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { ArtistProfile, Song, Album, Playlist, MusicVideo } from '../types';
import { Film } from 'lucide-react';

interface ArtistPageProps {
  artist: ArtistProfile;
  songs: Song[];
  albums: Album[];
  playlists: Playlist[];
  videos?: MusicVideo[];
  isCurrentUser: boolean;
  onUpdateProfile: (updated: Partial<ArtistProfile>) => void;
  onPlaySong: (song: Song) => void;
  onOpenAlbumModal: () => void;
  onOpenVideoModal?: () => void;
  onSelectVideo?: (video: MusicVideo) => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&auto=format&fit=crop&q=80',
];

const PRESET_BANNERS = [
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&auto=format&fit=crop&q=80',
];

export const ArtistPage: React.FC<ArtistPageProps> = ({
  artist,
  songs,
  albums,
  playlists,
  videos = [],
  isCurrentUser,
  onUpdateProfile,
  onPlaySong,
  onOpenAlbumModal,
  onOpenVideoModal,
  onSelectVideo,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(artist.name);
  const [bio, setBio] = useState(artist.bio);
  const [location, setLocation] = useState(artist.location);
  const [genre, setGenre] = useState(artist.primaryGenre);
  const [avatar, setAvatar] = useState(artist.avatar);
  const [banner, setBanner] = useState(artist.bannerUrl);

  const artistSongs = songs.filter((s) => s.artistId === artist.id || s.artistName === artist.name);
  const artistAlbums = albums.filter((a) => a.artistId === artist.id || a.artistName === artist.name);
  const artistPlaylists = playlists.filter((p) => p.authorId === artist.id);
  const artistVideos = videos.filter((v) => v.artistId === artist.id || v.artistName === artist.name);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name,
      bio,
      location,
      primaryGenre: genre,
      avatar,
      bannerUrl: banner,
    });
    setIsEditing(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6 text-[#E0E0E0]">
      {/* Banner & Avatar Header */}
      <div className="relative rounded-3xl overflow-hidden bg-[#0A0A0A] border border-white/10 shadow-2xl">
        <div className="h-48 sm:h-64 w-full relative">
          <img src={artist.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent" />
        </div>

        {/* Profile Details Bar */}
        <div className="p-6 sm:p-8 pt-0 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 -mt-16 sm:-mt-20 relative z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
            <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full p-1 bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] shadow-2xl flex-shrink-0">
              <img
                src={artist.avatar}
                alt={artist.name}
                className="w-full h-full rounded-full object-cover ring-4 ring-[#050505]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-white">{artist.name}</h1>
                {artist.verified && <CheckCircle className="w-5 h-5 text-sky-400 fill-sky-400/20" />}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-white/50">
                <span className="text-[#F27D26] font-mono font-bold uppercase">{artist.primaryGenre}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {artist.location}
                </span>
                <span>•</span>
                <span className="font-mono text-white">{(artist.monthlyListeners / 1_000_000).toFixed(1)}M Listeners</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {isCurrentUser && (
              <>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#F27D26]" />
                  <span>Edit Profile</span>
                </button>

                <button
                  onClick={onOpenAlbumModal}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-[#F27D26]/20"
                >
                  <Disc className="w-3.5 h-3.5 text-black" />
                  <span>Release Album</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Drawer / Form */}
      {isEditing && (
        <form onSubmit={handleSaveProfile} className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/10 shadow-2xl space-y-4 text-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white border-b border-white/10 pb-2">
            Customize Artist Brand & Visual Assets
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-white/40 font-bold block mb-1 uppercase text-[10px]">Artist Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#F27D26]"
              />
            </div>

            <div>
              <label className="text-white/40 font-bold block mb-1 uppercase text-[10px]">Location / City</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#F27D26]"
              />
            </div>

            <div>
              <label className="text-white/40 font-bold block mb-1 uppercase text-[10px]">Primary Genre</label>
              <input
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#F27D26]"
              />
            </div>
          </div>

          <div>
            <label className="text-white/40 font-bold block mb-1 uppercase text-[10px]">Artist Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={2}
              className="w-full bg-[#050505] border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#F27D26] resize-none"
            />
          </div>

          {/* Preset Avatar Selection */}
          <div>
            <label className="text-white/40 font-bold block mb-1.5 uppercase text-[10px]">Choose Profile Avatar</label>
            <div className="flex gap-3">
              {PRESET_AVATARS.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt="Preset Avatar"
                  onClick={() => setAvatar(url)}
                  className={`w-12 h-12 rounded-full object-cover cursor-pointer border-2 transition-all ${
                    avatar === url ? 'border-[#F27D26] scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 rounded-full bg-white/5 text-white/60 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-full bg-[#F27D26] text-black font-bold uppercase tracking-wider"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      )}

      {/* Discography Tracks & Releases */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Published Tracks */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-xs font-bold tracking-widest uppercase text-white">
                Discography & Releases ({artistSongs.length} Tracks)
              </h2>
            </div>

            <div className="space-y-2">
              {artistSongs.length === 0 ? (
                <div className="p-8 text-center text-xs text-white/40 bg-[#050505] rounded-xl border border-white/5">
                  No released tracks yet. Record and publish in the Vocal Booth!
                </div>
              ) : (
                artistSongs.map((song, idx) => (
                  <div
                    key={song.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-[#050505] border border-white/5 hover:border-white/20 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-white/30 w-4">{idx + 1}</span>
                      <img
                        src={song.coverUrl}
                        alt={song.title}
                        className="w-10 h-10 rounded-lg object-cover ring-1 ring-white/10"
                      />
                      <div>
                        <h4 className="font-bold text-xs sm:text-sm text-white group-hover:text-[#F27D26] transition-colors">
                          {song.title}
                        </h4>
                        <span className="text-[10px] font-mono text-white/40">{song.genre} • {song.bpm} BPM</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-xs font-mono text-white/50">{song.streams.toLocaleString()} streams</span>
                      <button
                        onClick={() => onPlaySong(song)}
                        className="p-2 rounded-full bg-white/5 hover:bg-[#F27D26] text-white hover:text-black transition-colors"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Bio, Albums, Playlists */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white">About Artist</h3>
            <p className="text-xs text-white/60 leading-relaxed">{artist.bio}</p>
          </div>

          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-widest text-white">
                Albums & EPs ({artistAlbums.length})
              </h3>
              {isCurrentUser && (
                <button
                  onClick={onOpenAlbumModal}
                  className="text-[10px] text-[#F27D26] hover:underline uppercase font-bold"
                >
                  + New
                </button>
              )}
            </div>

            <div className="space-y-2">
              {artistAlbums.map((album) => (
                <div
                  key={album.id}
                  className="flex items-center gap-3 p-2 rounded-xl bg-[#050505] border border-white/5"
                >
                  <img src={album.coverUrl} alt={album.title} className="w-10 h-10 rounded-lg object-cover" />
                  <div className="overflow-hidden">
                    <h5 className="text-xs font-bold text-white truncate">{album.title}</h5>
                    <span className="text-[10px] text-white/40">{album.songs.length} Tracks • {album.releaseDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Music Videos Section */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-[#F27D26]" />
            <h2 className="text-xs font-bold tracking-widest uppercase text-white">
              Official Music Videos ({artistVideos.length})
            </h2>
          </div>
          {isCurrentUser && onOpenVideoModal && (
            <button
              onClick={onOpenVideoModal}
              className="text-[10px] text-[#F27D26] hover:underline uppercase font-bold flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              <span>Post New Video</span>
            </button>
          )}
        </div>

        {artistVideos.length === 0 ? (
          <div className="p-8 text-center text-xs text-white/40 bg-[#050505] rounded-xl border border-white/5">
            No music videos uploaded yet.{' '}
            {isCurrentUser && (
              <button onClick={onOpenVideoModal} className="text-[#F27D26] underline ml-1">
                Post your first music video now!
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {artistVideos.map((vid) => (
              <div
                key={vid.id}
                onClick={() => onSelectVideo && onSelectVideo(vid)}
                className="bg-[#050505] rounded-xl overflow-hidden border border-white/5 hover:border-[#F27D26]/50 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div className="relative aspect-video bg-black overflow-hidden">
                  <img
                    src={vid.thumbnailUrl}
                    alt={vid.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full bg-[#F27D26]/90 text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/70 text-[8px] font-mono text-[#F27D26] uppercase font-bold">
                    {vid.genre}
                  </div>
                  <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[8px] font-mono text-white">
                    {Math.floor(vid.duration / 60)}:{(vid.duration % 60).toString().padStart(2, '0')}
                  </div>
                </div>

                <div className="p-3 space-y-1.5">
                  <h4 className="text-xs font-bold text-white group-hover:text-[#F27D26] transition-colors line-clamp-1">
                    {vid.title}
                  </h4>
                  <div className="flex items-center justify-between text-[10px] text-white/40 font-mono">
                    <span>{vid.views.toLocaleString()} views</span>
                    <span>{vid.likes.toLocaleString()} likes</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
