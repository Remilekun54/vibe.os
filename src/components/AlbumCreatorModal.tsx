import React, { useState } from 'react';
import { Disc, Plus, X, Music, Check, Sparkles } from 'lucide-react';
import { Album, Song, Genre, ArtistProfile } from '../types';
import { ALL_GENRES } from './BeatMaker';

interface AlbumCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: ArtistProfile;
  availableSongs: Song[];
  onCreateAlbum: (album: Album) => void;
}

const PRESET_COVERS = [
  'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80',
];

export const AlbumCreatorModal: React.FC<AlbumCreatorModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  availableSongs,
  onCreateAlbum,
}) => {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState<Genre>('UK Drill');
  const [description, setDescription] = useState('');
  const [recordLabel, setRecordLabel] = useState('Independent / VIBE.OS Master Records');
  const [coverUrl, setCoverUrl] = useState(PRESET_COVERS[0]);
  const [selectedSongIds, setSelectedSongIds] = useState<string[]>([]);

  if (!isOpen) return null;

  const toggleSongSelect = (id: string) => {
    if (selectedSongIds.includes(id)) {
      setSelectedSongIds(selectedSongIds.filter((sId) => sId !== id));
    } else {
      setSelectedSongIds([...selectedSongIds, id]);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const chosenSongs = availableSongs.filter((s) => selectedSongIds.includes(s.id));

    const newAlbum: Album = {
      id: `album-${Date.now()}`,
      title,
      artistId: currentUser.id,
      artistName: currentUser.name,
      artistAvatar: currentUser.avatar,
      coverUrl,
      genre,
      releaseDate: 'August 2026',
      description: description || `Studio release by ${currentUser.name}`,
      recordLabel,
      streams: 100,
      songs: chosenSongs.length > 0 ? chosenSongs : availableSongs.slice(0, 1),
    };

    onCreateAlbum(newAlbum);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0A0A0A] border border-white/10 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-4 text-[#E0E0E0] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <Disc className="w-5 h-5 text-[#F27D26]" />
            <h2 className="text-base sm:text-lg font-bold text-white uppercase tracking-tight">
              Release New Album or EP
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 text-white/50 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          {/* Album Title */}
          <div>
            <label className="text-white/40 uppercase font-bold text-[10px] tracking-wider block mb-1">
              Album / EP Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Postcode Kings EP / Midnight Harmonies"
              className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-[#F27D26]"
            />
          </div>

          {/* Genre & Record Label */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-white/40 uppercase font-bold text-[10px] tracking-wider block mb-1">
                Primary Genre
              </label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value as Genre)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#F27D26]"
              >
                {ALL_GENRES.map((g) => (
                  <option key={g.genre} value={g.genre}>
                    {g.genre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-white/40 uppercase font-bold text-[10px] tracking-wider block mb-1">
                Record Label / Imprint
              </label>
              <input
                type="text"
                value={recordLabel}
                onChange={(e) => setRecordLabel(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#F27D26]"
              />
            </div>
          </div>

          {/* Cover Art Selection */}
          <div>
            <label className="text-white/40 uppercase font-bold text-[10px] tracking-wider block mb-1.5">
              Select Album Artwork
            </label>
            <div className="grid grid-cols-6 gap-2">
              {PRESET_COVERS.map((url, idx) => (
                <div
                  key={idx}
                  onClick={() => setCoverUrl(url)}
                  className={`relative aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                    coverUrl === url ? 'border-[#F27D26] scale-105 shadow-md shadow-[#F27D26]/20' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={url} alt="Cover" className="w-full h-full object-cover" />
                  {coverUrl === url && (
                    <div className="absolute inset-0 bg-[#F27D26]/20 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Select Tracks from Library */}
          <div>
            <label className="text-white/40 uppercase font-bold text-[10px] tracking-wider block mb-1.5">
              Select Tracks to Include ({selectedSongIds.length} Selected)
            </label>
            <div className="max-h-36 overflow-y-auto space-y-1.5 bg-[#050505] p-2.5 rounded-xl border border-white/10">
              {availableSongs.length === 0 ? (
                <div className="text-white/40 text-center py-2">
                  No published tracks available yet.
                </div>
              ) : (
                availableSongs.map((song) => {
                  const isChecked = selectedSongIds.includes(song.id);
                  return (
                    <div
                      key={song.id}
                      onClick={() => toggleSongSelect(song.id)}
                      className={`p-2.5 rounded-lg border cursor-pointer flex items-center justify-between transition-colors ${
                        isChecked
                          ? 'bg-[#F27D26]/15 border-[#F27D26] text-white'
                          : 'bg-[#0A0A0A] border-white/5 text-white/50 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Music className="w-3.5 h-3.5 text-[#F27D26] flex-shrink-0" />
                        <span className="truncate">{song.title}</span>
                      </div>
                      <span className="text-[10px] font-mono text-white/40">{song.genre}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-white/40 uppercase font-bold text-[10px] tracking-wider block mb-1">
              Album Concept & Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Tell your listeners about the inspiration and sound design..."
              className="w-full bg-[#050505] border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#F27D26] resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-white/5 text-white/60 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-black uppercase tracking-wider shadow-lg shadow-[#F27D26]/20"
            >
              Publish Album
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
