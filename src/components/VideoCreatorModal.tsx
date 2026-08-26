import React, { useState, useRef } from 'react';
import {
  X,
  Video,
  Upload,
  Film,
  Music,
  CheckCircle,
  Tag,
  MapPin,
  Camera,
  Circle,
} from 'lucide-react';
import { VideoRecorder } from './VideoRecorder';
import { ArtistProfile, Genre, MusicVideo, Song } from '../types';
import { ALL_GENRES } from './BeatMaker';

interface VideoCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: ArtistProfile;
  availableSongs: Song[];
  onPostVideo: (newVideo: MusicVideo) => void;
}

const SAMPLE_VIDEO_PRESETS = [
  {
    name: 'London Urban Night City (1080p)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Vibrant Carnival & Stage Lights',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Studio Vocal Session Live Feed',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
  },
  {
    name: 'Cinematic High Contrast Grime Cut',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&auto=format&fit=crop&q=80',
  },
];

export const VideoCreatorModal: React.FC<VideoCreatorModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  availableSongs,
  onPostVideo,
}) => {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState<Genre>('UK Drill');
  const [videoUrl, setVideoUrl] = useState(SAMPLE_VIDEO_PRESETS[0].url);
  const [thumbnailUrl, setThumbnailUrl] = useState(SAMPLE_VIDEO_PRESETS[0].thumbnail);
  const [videoDuration, setVideoDuration] = useState(180);
  const [director, setDirector] = useState(currentUser.name + ' & Visuals');
  const [location, setLocation] = useState('London, UK');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('Official Video, 4K, BeatForge');
  const [selectedSongId, setSelectedSongId] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // 'upload' | 'url' | 'record'
  const [sourceTab, setSourceTab] = useState<'upload' | 'url' | 'record'>('upload');
  const [recordedVideo, setRecordedVideo] = useState<{ url: string; thumb: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const thumbInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const localUrl = URL.createObjectURL(file);
      setVideoUrl(localUrl);
      setUploadedFileName(file.name);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
      }
    }
  };

  const handleThumbUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const localUrl = URL.createObjectURL(file);
      setThumbnailUrl(localUrl);
    }
  };

  /** Called when VideoRecorder finishes — wires recorded clip into the form */
  const handleRecordingComplete = (url: string, thumb: string, duration: number) => {
    setRecordedVideo({ url, thumb });
    setVideoUrl(url);
    setThumbnailUrl(thumb);
    setVideoDuration(duration || 180);
    setUploadedFileName(null);
    if (!title) setTitle(`Live Recording — ${new Date().toLocaleDateString()}`);
    if (!tagsInput.includes('Live Recording')) setTagsInput((prev) => prev + ', Live Recording');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);

    let finalVideoUrl = videoUrl || SAMPLE_VIDEO_PRESETS[0].url;

    // If it's a blob URL (from live recording or file upload), upload it to server
    if (finalVideoUrl.startsWith('blob:')) {
      try {
        const response = await fetch(finalVideoUrl);
        const blob = await response.blob();
        const reader = new FileReader();

        const base64Promise = new Promise<string>((resolve, reject) => {
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });

        const base64Data = await base64Promise;
        const uploadRes = await fetch('/api/videos/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videoData: base64Data,
            mimeType: blob.type || 'video/webm',
          }),
        });

        if (uploadRes.ok) {
          const data = await uploadRes.json();
          if (data.url) finalVideoUrl = data.url;
        }
      } catch (err) {
        console.warn('Could not upload video binary to server, using local stream URL:', err);
      }
    }

    const linkedSong = availableSongs.find((s) => s.id === selectedSongId);
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const newVideo: MusicVideo = {
      id: 'video-' + Date.now(),
      title: title.trim(),
      artistId: currentUser.id,
      artistName: currentUser.name,
      artistAvatar: currentUser.avatar,
      genre,
      videoUrl: finalVideoUrl,
      thumbnailUrl: thumbnailUrl || SAMPLE_VIDEO_PRESETS[0].thumbnail,
      duration: videoDuration,
      views: 1,
      likes: 0,
      description: description.trim() || `Official music video for ${title.trim()} by ${currentUser.name}.`,
      director: director.trim() || 'Self Directed',
      location: location.trim() || 'London, UK',
      linkedSongId: linkedSong?.id,
      linkedSongTitle: linkedSong?.title,
      createdAt: new Date().toISOString(),
      tags: tags.length ? tags : [genre, 'Official Music Video'],
      comments: [],
    };

    // Save to server backend
    try {
      await fetch('/api/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVideo),
      });
    } catch (e) {
      console.warn('Failed to sync video metadata with server:', e);
    }

    onPostVideo(newVideo);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl my-8 text-[#E0E0E0]">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-[#050505]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F27D26]/10 border border-[#F27D26]/30 flex items-center justify-center">
              <Film className="w-4 h-4 text-[#F27D26]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">Post Music Video</h2>
              <p className="text-[10px] text-white/40 uppercase tracking-widest">
                Upload 4K Visuals, Link Songs & Stream to Community
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Video Source — 3-tab switcher */}
          <div className="space-y-3">
            <label className="text-[10px] uppercase font-bold tracking-widest text-[#F27D26] block">
              1. Video Source
            </label>

            {/* Tab bar */}
            <div className="flex rounded-xl overflow-hidden border border-white/10 bg-[#050505]">
              {([
                { key: 'upload', label: 'Upload File', icon: <Upload className="w-3.5 h-3.5" /> },
                { key: 'url',    label: 'Stream URL',  icon: <CheckCircle className="w-3.5 h-3.5" /> },
                { key: 'record', label: 'Record Live',  icon: <Circle className="w-3.5 h-3.5 fill-current text-red-400" /> },
              ] as const).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSourceTab(tab.key)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-bold uppercase tracking-wider transition-all ${
                    sourceTab === tab.key
                      ? tab.key === 'record'
                        ? 'bg-red-600/20 text-red-400 border-b-2 border-red-500'
                        : 'bg-[#F27D26]/10 text-[#F27D26] border-b-2 border-[#F27D26]'
                      : 'text-white/40 hover:text-white/70'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Upload tab */}
            {sourceTab === 'upload' && (
              <div className="space-y-2">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="p-5 bg-[#050505] hover:bg-white/5 border border-dashed border-white/20 hover:border-[#F27D26] rounded-xl flex flex-col items-center justify-center text-center cursor-pointer transition-all min-h-[110px]"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/ogg,video/quicktime"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Upload className="w-6 h-6 text-[#F27D26] mb-1.5" />
                  <span className="text-xs font-bold text-white">
                    {uploadedFileName ? uploadedFileName : 'Click to Upload Video File'}
                  </span>
                  <span className="text-[10px] text-white/40 mt-0.5">MP4, WebM or MOV up to 500 MB</span>
                </div>

                {/* Quick Presets */}
                <div>
                  <span className="text-[10px] text-white/40 uppercase tracking-widest block mb-1.5">
                    Quick Studio Presets:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {SAMPLE_VIDEO_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setVideoUrl(preset.url);
                          setThumbnailUrl(preset.thumbnail);
                          setUploadedFileName(null);
                          setRecordedVideo(null);
                        }}
                        className={`p-2 rounded-lg text-left border text-[10px] transition-all truncate ${
                          videoUrl === preset.url && !recordedVideo
                            ? 'bg-[#F27D26]/10 border-[#F27D26] text-[#F27D26] font-bold'
                            : 'bg-[#050505] border-white/5 text-white/60 hover:text-white'
                        }`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* URL tab */}
            {sourceTab === 'url' && (
              <div className="p-4 bg-[#050505] rounded-xl border border-white/10 space-y-3">
                <span className="text-[10px] text-white/50 uppercase tracking-wider block">Direct Video Stream URL:</span>
                <input
                  type="text"
                  value={videoUrl}
                  onChange={(e) => { setVideoUrl(e.target.value); setRecordedVideo(null); }}
                  placeholder="https://.../video.mp4"
                  className="bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F27D26] w-full font-mono"
                />
                <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono">
                  <CheckCircle className="w-3 h-3" />
                  <span>Media stream ready</span>
                </div>
              </div>
            )}

            {/* Record Live tab */}
            {sourceTab === 'record' && (
              <div className="space-y-2">
                {recordedVideo ? (
                  <div className="flex items-center gap-3 p-3 bg-emerald-950/30 border border-emerald-500/30 rounded-xl">
                    <img
                      src={recordedVideo.thumb}
                      alt="Recorded thumbnail"
                      className="w-16 h-10 object-cover rounded border border-white/10 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Video Recorded &amp; Ready
                      </p>
                      <p className="text-[10px] text-white/50 mt-0.5">Thumbnail auto-captured · Ready to publish</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setRecordedVideo(null); setVideoUrl(SAMPLE_VIDEO_PRESETS[0].url); setThumbnailUrl(SAMPLE_VIDEO_PRESETS[0].thumbnail); }}
                      className="text-[10px] text-white/40 hover:text-white px-2 py-1 rounded border border-white/10 hover:border-white/30 transition-colors shrink-0"
                    >
                      Discard
                    </button>
                  </div>
                ) : (
                  <VideoRecorder onRecordingComplete={handleRecordingComplete} />
                )}
              </div>
            )}
          </div>

          {/* Video Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-widest text-white/60 block">
                Video Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="E.g. London Midnight (Official 4K Video)"
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#F27D26]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-widest text-white/60 block">
                Genre Preset
              </label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value as Genre)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F27D26]"
              >
                {ALL_GENRES.map((g) => (
                  <option key={g.genre} value={g.genre}>
                    {g.genre} ({g.category})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Director & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-widest text-white/60 flex items-center gap-1">
                <Camera className="w-3 h-3 text-[#F27D26]" />
                <span>Director / Production House</span>
              </label>
              <input
                type="text"
                value={director}
                onChange={(e) => setDirector(e.target.value)}
                placeholder="E.g. London Lensworks, Cole Bennett"
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#F27D26]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-widest text-white/60 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#F27D26]" />
                <span>Shoot Location</span>
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="E.g. London, UK / Lagos, Nigeria"
                className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#F27D26]"
              />
            </div>
          </div>

          {/* Link to Existing Studio Song */}
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold tracking-widest text-white/60 flex items-center gap-1">
              <Music className="w-3 h-3 text-[#F27D26]" />
              <span>Link to Studio Track (Optional)</span>
            </label>
            <select
              value={selectedSongId}
              onChange={(e) => setSelectedSongId(e.target.value)}
              className="w-full bg-[#050505] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F27D26]"
            >
              <option value="">-- Standalone Video (No Linked Track) --</option>
              {availableSongs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} ({s.genre} • {s.bpm} BPM)
                </option>
              ))}
            </select>
          </div>

          {/* Description & Tags */}
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold tracking-widest text-white/60 block">
              Video Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Behind the scenes notes, production credits, and story concept..."
              className="w-full bg-[#050505] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#F27D26]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold tracking-widest text-white/60 flex items-center gap-1">
              <Tag className="w-3 h-3 text-[#F27D26]" />
              <span>Search Tags (Comma-separated)</span>
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="UK Drill, 142 BPM, Official Video, London"
              className="w-full bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#F27D26]"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="flex items-center gap-1.5 px-6 py-2 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-widest shadow-lg shadow-[#F27D26]/20 transition-all disabled:opacity-50"
            >
              <Film className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Publishing...' : 'Publish Video'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
