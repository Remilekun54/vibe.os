import React, { useState } from 'react';
import { ListMusic, X, Check, Music } from 'lucide-react';
import { Playlist, Song, ArtistProfile } from '../types';

interface PlaylistCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: ArtistProfile;
  availableSongs: Song[];
  onCreatePlaylist: (playlist: Playlist) => void;
}

export const PlaylistCreatorModal: React.FC<PlaylistCreatorModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  availableSongs,
  onCreatePlaylist,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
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

    const newPlaylist: Playlist = {
      id: `pl-${Date.now()}`,
      title,
      description: description || `Curated by ${currentUser.name}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      coverUrl: chosenSongs[0]?.coverUrl || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
      songs: chosenSongs.length > 0 ? chosenSongs : availableSongs.slice(0, 3),
      followers: 1,
    };

    onCreatePlaylist(newPlaylist);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0A0A0A] border border-white/10 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-4 text-[#E0E0E0] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <ListMusic className="w-5 h-5 text-[#F27D26]" />
            <h2 className="text-base sm:text-lg font-bold text-white uppercase tracking-tight">
              Create New Playlist
            </h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/5 text-white/50 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div>
            <label className="text-white/40 uppercase font-bold text-[10px] tracking-wider block mb-1">
              Playlist Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Late Night Studio Heat / Afrobeats Energy"
              className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-[#F27D26]"
            />
          </div>

          <div>
            <label className="text-white/40 uppercase font-bold text-[10px] tracking-wider block mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="What vibe does this playlist bring?..."
              className="w-full bg-[#050505] border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#F27D26] resize-none"
            />
          </div>

          <div>
            <label className="text-white/40 uppercase font-bold text-[10px] tracking-wider block mb-1.5">
              Select Songs ({selectedSongIds.length} Selected)
            </label>
            <div className="max-h-48 overflow-y-auto space-y-1.5 bg-[#050505] p-2.5 rounded-xl border border-white/10">
              {availableSongs.map((song) => {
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
                    <span className="text-[10px] font-mono text-white/40">{song.artistName}</span>
                  </div>
                );
              })}
            </div>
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
              Create Playlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
