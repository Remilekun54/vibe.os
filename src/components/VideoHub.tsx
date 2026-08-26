import React, { useState, useRef } from 'react';
import {
  Film,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Heart,
  MessageSquare,
  Share2,
  Plus,
  Search,
  CheckCircle,
  Eye,
  Camera,
  MapPin,
  Music,
  Send,
  Sparkles,
  Layers,
  Flame,
  Download,
} from 'lucide-react';
import { ArtistProfile, Genre, MusicVideo, Song, VideoComment } from '../types';

interface VideoHubProps {
  videos: MusicVideo[];
  currentUser: ArtistProfile;
  savedVideoIds?: string[];
  onPostVideoClick: () => void;
  onSelectArtist: (artistId: string) => void;
  onLikeVideo: (videoId: string) => void;
  onToggleSaveVideo?: (videoId: string) => void;
  onAddComment: (videoId: string, comment: VideoComment) => void;
  onPlaySong?: (song: Song) => void;
  availableSongs?: Song[];
}

export const VideoHub: React.FC<VideoHubProps> = ({
  videos,
  currentUser,
  savedVideoIds = [],
  onPostVideoClick,
  onSelectArtist,
  onLikeVideo,
  onToggleSaveVideo,
  onAddComment,
  onPlaySong,
  availableSongs = [],
}) => {
  const [selectedVideo, setSelectedVideo] = useState<MusicVideo>(videos[0] || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [newCommentText, setNewCommentText] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [userLikedVideos, setUserLikedVideos] = useState<Record<string, boolean>>({});

  const handleDownloadVideo = (video: MusicVideo, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const link = document.createElement('a');
    link.href = video.videoUrl;
    link.download = `${video.title.replace(/[^a-zA-Z0-9_-]/g, '_')}_4K.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const videoPlayerRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const genresList = ['All', 'UK Drill', 'UK Grime', 'UK Rap', 'US Hip Hop', 'Afropop', 'R&B', 'Rock', 'Pop', 'Soul'];

  const filteredVideos = videos.filter((v) => {
    const matchesGenre = selectedGenre === 'All' || v.genre === selectedGenre;
    const matchesSearch =
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.artistName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.director && v.director.toLowerCase().includes(searchQuery.toLowerCase())) ||
      v.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesGenre && matchesSearch;
  });

  const handleTogglePlay = () => {
    if (!videoPlayerRef.current) return;
    if (videoPlayerRef.current.paused) {
      videoPlayerRef.current.play();
      setIsPlaying(true);
    } else {
      videoPlayerRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    if (!videoPlayerRef.current) return;
    videoPlayerRef.current.muted = !videoPlayerRef.current.muted;
    setIsMuted(videoPlayerRef.current.muted);
  };

  const handleFullscreen = () => {
    if (!videoPlayerRef.current) return;
    if (videoPlayerRef.current.requestFullscreen) {
      videoPlayerRef.current.requestFullscreen();
    }
  };

  const handleLike = (videoId: string) => {
    setUserLikedVideos((prev) => ({
      ...prev,
      [videoId]: !prev[videoId],
    }));
    onLikeVideo(videoId);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !selectedVideo) return;

    const comment: VideoComment = {
      id: 'c-' + Date.now(),
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      text: newCommentText.trim(),
      createdAt: new Date().toISOString(),
      likes: 0,
    };

    onAddComment(selectedVideo.id, comment);
    setNewCommentText('');
  };

  const activeVideo = videos.find((v) => v.id === selectedVideo?.id) || selectedVideo;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6 text-[#E0E0E0]">
      {/* Top Banner */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-light text-white tracking-tighter">
              Music <span className="text-[#F27D26]">Videos</span>
            </h1>
            <span className="text-[10px] px-2.5 py-1 rounded bg-[#F27D26]/10 text-[#F27D26] font-mono border border-[#F27D26]/30 uppercase tracking-widest font-bold">
              Cinema & Visuals
            </span>
          </div>
          <p className="text-[10px] text-white/40 uppercase tracking-[0.25em] mt-1">
            4K Music Videos, Street Cyphers & Behind-the-Scenes Sessions
          </p>
        </div>

        {/* Post Music Video CTA */}
        <div className="flex items-center gap-3">
          <button
            id="btn-post-music-video"
            onClick={onPostVideoClick}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-widest shadow-lg shadow-[#F27D26]/20 transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4 text-black" />
            <span>POST MUSIC VIDEO</span>
          </button>
        </div>
      </div>

      {/* Main Video Cinema & Detail Grid */}
      {activeVideo && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Video Player Screen (8 Cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-[#0A0A0A] rounded-2xl overflow-hidden border border-white/10 shadow-2xl space-y-0">
              {/* HTML5 Video Player */}
              <div className="relative aspect-video bg-black flex items-center justify-center group overflow-hidden">
                <video
                  ref={videoPlayerRef}
                  src={activeVideo.videoUrl}
                  poster={activeVideo.thumbnailUrl}
                  controls
                  playsInline
                  className="w-full h-full object-contain"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                />
              </div>

              {/* Video Info Bar */}
              <div className="p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] px-2 py-0.5 rounded bg-[#F27D26]/10 text-[#F27D26] font-mono uppercase font-bold border border-[#F27D26]/20">
                        {activeVideo.genre}
                      </span>
                      <span className="text-[10px] text-white/40 font-mono">
                        {activeVideo.views.toLocaleString()} views
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-white tracking-tight">{activeVideo.title}</h2>
                  </div>

                  {/* Like, Save, Download & Share */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => {
                        handleLike(activeVideo.id);
                        if (onToggleSaveVideo) onToggleSaveVideo(activeVideo.id);
                      }}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-bold transition-all ${
                        userLikedVideos[activeVideo.id] || savedVideoIds.includes(activeVideo.id)
                          ? 'bg-red-500/20 text-red-400 border-red-500/40 shadow-sm shadow-red-500/20'
                          : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
                      }`}
                      title={savedVideoIds.includes(activeVideo.id) ? 'Saved to Library' : 'Save to Library'}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          userLikedVideos[activeVideo.id] || savedVideoIds.includes(activeVideo.id)
                            ? 'fill-current text-red-400'
                            : ''
                        }`}
                      />
                      <span>{(activeVideo.likes + (userLikedVideos[activeVideo.id] ? 1 : 0)).toLocaleString()}</span>
                    </button>

                    <button
                      onClick={(e) => handleDownloadVideo(activeVideo, e)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 text-xs font-semibold transition-colors"
                      title="Download Video File (MP4/WebM)"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Download</span>
                    </button>

                    <button
                      onClick={handleShare}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 text-xs font-semibold transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5 text-[#F27D26]" />
                      <span>{copiedLink ? 'Copied' : 'Share'}</span>
                    </button>
                  </div>
                </div>

                {/* Artist Profile Header in Video */}
                <div className="flex items-center justify-between p-3.5 bg-[#050505] rounded-xl border border-white/5">
                  <div
                    onClick={() => onSelectArtist(activeVideo.artistId)}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <img
                      src={activeVideo.artistAvatar}
                      alt={activeVideo.artistName}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-[#F27D26]/40 group-hover:scale-105 transition-transform"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-white group-hover:text-[#F27D26] transition-colors">
                          {activeVideo.artistName}
                        </span>
                        <CheckCircle className="w-3.5 h-3.5 text-[#F27D26]" />
                      </div>
                      <span className="text-[10px] text-white/40 uppercase tracking-widest">
                        Artist Profile →
                      </span>
                    </div>
                  </div>

                  {activeVideo.director && (
                    <div className="text-right text-[11px] text-white/50">
                      <div className="flex items-center gap-1 justify-end text-white/70">
                        <Camera className="w-3 h-3 text-[#F27D26]" />
                        <span>{activeVideo.director}</span>
                      </div>
                      {activeVideo.location && (
                        <div className="flex items-center gap-1 justify-end text-[10px] text-white/40">
                          <MapPin className="w-2.5 h-2.5" />
                          <span>{activeVideo.location}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Description & Tags */}
                <div className="space-y-2 text-xs text-white/70 leading-relaxed bg-[#050505] p-4 rounded-xl border border-white/5">
                  <p>{activeVideo.description}</p>
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
                    {activeVideo.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-white/50 font-mono"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Comments Thread Section */}
            <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-4">
              <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                <MessageSquare className="w-4 h-4 text-[#F27D26]" />
                <h3 className="text-xs font-bold tracking-widest uppercase text-white">
                  Community Discussion ({activeVideo.comments.length})
                </h3>
              </div>

              {/* Add Comment Input */}
              <form onSubmit={handleCommentSubmit} className="flex gap-2">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-full object-cover ring-1 ring-white/20"
                />
                <input
                  type="text"
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="Drop a comment on this music video..."
                  className="flex-1 bg-[#050505] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#F27D26]"
                />
                <button
                  type="submit"
                  disabled={!newCommentText.trim()}
                  className="px-4 py-2 rounded-xl bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>

              {/* Comments List */}
              <div className="space-y-3 pt-2">
                {activeVideo.comments.length === 0 ? (
                  <p className="text-xs text-white/40 text-center py-4">
                    Be the first producer to comment on this video!
                  </p>
                ) : (
                  activeVideo.comments.map((comment) => (
                    <div
                      key={comment.id}
                      className="p-3 bg-[#050505] rounded-xl border border-white/5 flex items-start gap-3"
                    >
                      <img
                        src={comment.authorAvatar}
                        alt={comment.authorName}
                        className="w-7 h-7 rounded-full object-cover ring-1 ring-white/10"
                      />
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-white">{comment.authorName}</span>
                          <span className="text-[10px] text-white/40">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-white/70">{comment.text}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Up Next & Video Playlist (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-[#F27D26]" />
                  <h3 className="text-xs font-bold tracking-widest uppercase text-white">
                    Up Next Videos ({filteredVideos.length})
                  </h3>
                </div>
                <span className="text-[10px] text-[#F27D26] uppercase font-mono font-bold">
                  Queue
                </span>
              </div>

              {/* Video Queue List */}
              <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
                {filteredVideos.map((vid) => {
                  const isSelected = vid.id === activeVideo.id;
                  return (
                    <div
                      key={vid.id}
                      onClick={() => {
                        setSelectedVideo(vid);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex gap-3 ${
                        isSelected
                          ? 'bg-[#F27D26]/10 border-[#F27D26] ring-1 ring-[#F27D26]'
                          : 'bg-[#050505] border-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className="relative w-28 aspect-video rounded-lg overflow-hidden shrink-0 bg-black">
                        <img
                          src={vid.thumbnailUrl}
                          alt={vid.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[8px] font-mono text-white">
                          {Math.floor(vid.duration / 60)}:{(vid.duration % 60).toString().padStart(2, '0')}
                        </div>
                        {isSelected && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <Play className="w-4 h-4 text-[#F27D26] fill-current" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <h4 className="text-xs font-bold text-white truncate">{vid.title}</h4>
                        <p className="text-[10px] text-white/50 truncate">{vid.artistName}</p>
                        <div className="flex items-center gap-2 text-[9px] text-white/40 font-mono">
                          <span>{vid.genre}</span>
                          <span>•</span>
                          <span>{vid.views.toLocaleString()} views</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Discovery & Search Gallery Grid */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Explore All Music Videos</h3>
            <p className="text-[10px] text-white/40 uppercase tracking-widest">
              Filter by genre and discover community visuals
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-72">
            <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search video titles, artists, directors..."
              className="w-full bg-[#050505] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#F27D26]"
            />
          </div>
        </div>

        {/* Genre Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {genresList.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all ${
                selectedGenre === g
                  ? 'bg-[#F27D26] text-black font-bold shadow-md shadow-[#F27D26]/20'
                  : 'bg-[#050505] hover:bg-white/5 text-white/60 hover:text-white border border-white/5'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        {/* Video Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredVideos.map((video) => (
            <div
              key={video.id}
              onClick={() => {
                setSelectedVideo(video);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="bg-[#050505] rounded-xl overflow-hidden border border-white/5 hover:border-[#F27D26]/50 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="relative aspect-video bg-black overflow-hidden">
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-[#F27D26]/90 text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </div>
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[9px] font-mono text-[#F27D26] uppercase font-bold">
                  {video.genre}
                </div>
                <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[9px] font-mono text-white">
                  {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                </div>
              </div>

              <div className="p-4 space-y-2">
                <h4 className="text-xs font-bold text-white group-hover:text-[#F27D26] transition-colors line-clamp-2">
                  {video.title}
                </h4>

                <div className="flex items-center gap-2 text-[11px] text-white/60">
                  <img
                    src={video.artistAvatar}
                    alt={video.artistName}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  <span className="truncate">{video.artistName}</span>
                </div>

                <div className="flex items-center justify-between text-[10px] text-white/40 font-mono pt-2 border-t border-white/5">
                  <span>{video.views.toLocaleString()} views</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onToggleSaveVideo) onToggleSaveVideo(video.id);
                      }}
                      className={`p-1 rounded bg-white/5 hover:bg-white/10 transition-colors ${
                        savedVideoIds.includes(video.id) ? 'text-rose-500' : 'text-white/60 hover:text-rose-400'
                      }`}
                      title={savedVideoIds.includes(video.id) ? 'Saved to Library' : 'Save to Library'}
                    >
                      <Heart className={`w-3 h-3 ${savedVideoIds.includes(video.id) ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={(e) => handleDownloadVideo(video, e)}
                      className="p-1 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-emerald-400 transition-colors"
                      title="Download Video"
                    >
                      <Download className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
