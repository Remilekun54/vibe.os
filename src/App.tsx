import React, { useState, useEffect } from 'react';
import { Header, AppTab } from './components/Header';
import { BeatMaker } from './components/BeatMaker';
import { LyricStudio } from './components/LyricStudio';
import { VocalBooth } from './components/VocalBooth';
import { CommunityHub } from './components/CommunityHub';
import { StreamLeaderboard } from './components/StreamLeaderboard';
import { RapSingingAcademy } from './components/RapSingingAcademy';
import { SlangAcademy } from './components/SlangAcademy';
import { MusicTheoryAssistant } from './components/MusicTheoryAssistant';
import { ArtistPage } from './components/ArtistPage';
import { VideoHub } from './components/VideoHub';
import { DiscoverPage } from './components/DiscoverPage';
import { MyLibrary } from './components/MyLibrary';
import { VideoCreatorModal } from './components/VideoCreatorModal';
import { GlobalPlayer } from './components/GlobalPlayer';
import { AlbumCreatorModal } from './components/AlbumCreatorModal';
import { PlaylistCreatorModal } from './components/PlaylistCreatorModal';
import { createDefaultPatternForGenre } from './data/genrePresets';
import {
  INITIAL_COMMUNITY_SONGS,
  INITIAL_COMMUNITY_ALBUMS,
  INITIAL_PLAYLISTS,
  INITIAL_ARTISTS,
  INITIAL_MUSIC_VIDEOS,
} from './data/initialCommunityData';
import { BeatPattern, Genre, Song, Album, Playlist, ArtistProfile, MusicVideo, VideoComment } from './types';
import { renderBeatToAudioBuffer, audioBufferToWav, downloadWavBlob } from './audio/audioExport';
import { getAudioContext, BeatSequencer } from './audio/synthEngine';

const INITIAL_USER: ArtistProfile = {
  id: 'user-me',
  name: 'Kidd_Grime',
  bio: 'London producer & sound engineer crafting heavy 808 sliding drill, 140 grime bangers and smooth afrosoul fusion.',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
  bannerUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80',
  primaryGenre: 'UK Drill',
  location: 'London, UK',
  monthlyListeners: 2450000,
  verified: true,
  links: { instagram: '@kidd_grime', soundcloud: 'kiddgrime_uk' },
};

const DEFAULT_DRILL_LYRICS = `[Intro]
Yeah, step in the booth, VIBE.OS loaded
Mandem know the frequency, check the 808s...

[Verse 1]
Step in the room, I'm the ghost in the machine,
Bass hitting heavy like a king in a dream.
Sliding through the postcode, watch how we gleam,
Mandem stay sharp while we run with the scheme.
142 BPM, hear the snares crack clean,
Ain't no hesitation when we step on the scene.

[Chorus]
We built this sound from the cold London rain,
Turned all the pressure right into the gain.
Sub frequency running straight through my veins,
Postcode legends, remember the name.`;

export default function App() {
  const [currentTab, setCurrentTab] = useState<AppTab>('beat-maker');
  const [currentPattern, setCurrentPattern] = useState<BeatPattern>(() =>
    createDefaultPatternForGenre('UK Drill')
  );
  const [currentLyrics, setCurrentLyrics] = useState(DEFAULT_DRILL_LYRICS);
  const [currentUser, setCurrentUser] = useState<ArtistProfile>(INITIAL_USER);
  const [viewingArtistId, setViewingArtistId] = useState<string | null>(null);

  // Social & Community State
  const [songs, setSongs] = useState<Song[]>(INITIAL_COMMUNITY_SONGS);
  const [albums, setAlbums] = useState<Album[]>(INITIAL_COMMUNITY_ALBUMS);
  const [playlists, setPlaylists] = useState<Playlist[]>(INITIAL_PLAYLISTS);
  const [artists, setArtists] = useState<ArtistProfile[]>([...INITIAL_ARTISTS, INITIAL_USER]);
  const [musicVideos, setMusicVideos] = useState<MusicVideo[]>(INITIAL_MUSIC_VIDEOS);

  // Saved / Liked to Library State (persisted via localStorage)
  const [savedSongIds, setSavedSongIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('vibe_saved_songs');
      return stored ? JSON.parse(stored) : ['song-1', 'song-bladez-1'];
    } catch {
      return ['song-1', 'song-bladez-1'];
    }
  });

  const [savedVideoIds, setSavedVideoIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('vibe_saved_videos');
      return stored ? JSON.parse(stored) : ['video-1'];
    } catch {
      return ['video-1'];
    }
  });

  // Sync saved items to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('vibe_saved_songs', JSON.stringify(savedSongIds));
    } catch (e) {
      console.warn('Failed to persist saved songs:', e);
    }
  }, [savedSongIds]);

  useEffect(() => {
    try {
      localStorage.setItem('vibe_saved_videos', JSON.stringify(savedVideoIds));
    } catch (e) {
      console.warn('Failed to persist saved videos:', e);
    }
  }, [savedVideoIds]);

  // Fetch shared videos from server feed on mount
  useEffect(() => {
    async function fetchServerVideos() {
      try {
        const res = await fetch('/api/videos');
        if (res.ok) {
          const data = await res.json();
          if (data.videos && Array.isArray(data.videos) && data.videos.length > 0) {
            // Merge server videos with initial videos without duplicates
            setMusicVideos((prev) => {
              const serverIds = new Set(data.videos.map((v: any) => v.id));
              const nonServer = prev.filter((v) => !serverIds.has(v.id));
              return [...data.videos, ...nonServer];
            });
          }
        }
      } catch (err) {
        console.warn('Could not fetch server video feed:', err);
      }
    }
    fetchServerVideos();
  }, []);

  // Modal State
  const [isAlbumModalOpen, setIsAlbumModalOpen] = useState(false);
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  // Global Audio Playback
  const [playingSong, setPlayingSong] = useState<Song | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const activeSequencerRef = React.useRef<BeatSequencer | null>(null);

  // Save / Bookmark Handlers
  const handleToggleSaveSong = (songId: string) => {
    setSavedSongIds((prev) =>
      prev.includes(songId) ? prev.filter((id) => id !== songId) : [...prev, songId]
    );
  };

  const handleToggleSaveVideo = (videoId: string) => {
    setSavedVideoIds((prev) =>
      prev.includes(videoId) ? prev.filter((id) => id !== videoId) : [...prev, videoId]
    );
  };

  const handleSharePlaylist = (playlist: Playlist) => {
    const summary = `🔥 Check out "${playlist.title}" on VIBE.OS by ${playlist.authorName || 'a producer'}! Features ${playlist.songs?.length || 0} tracks.`;
    if (navigator.share) {
      navigator.share({
        title: playlist.title,
        text: summary,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(summary);
      alert(`Playlist summary copied to clipboard:\n\n${summary}`);
    }
  };

  // Switch to another artist's profile page
  const handleSelectArtist = (artistId: string) => {
    setViewingArtistId(artistId);
    setCurrentTab('artist-page');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMyArtistPage = () => {
    setViewingArtistId(null);
    setCurrentTab('artist-page');
  };

  const handlePatternChange = (pattern: BeatPattern) => {
    setCurrentPattern(pattern);
  };

  const handleSendToVocalBooth = (pattern?: BeatPattern) => {
    if (pattern) setCurrentPattern(pattern);
    setCurrentTab('vocal-booth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSendToLyrics = (genre: Genre, bpm: number) => {
    setCurrentTab('lyric-studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Publish newly recorded song to Community Library
  const handlePublishSong = (newSong: Song) => {
    setSongs([newSong, ...songs]);
  };

  const handleCreateAlbum = (newAlbum: Album) => {
    setAlbums([newAlbum, ...albums]);
  };

  const handleCreatePlaylist = (newPlaylist: Playlist) => {
    setPlaylists([newPlaylist, ...playlists]);
  };

  const handlePostVideo = (newVideo: MusicVideo) => {
    setMusicVideos([newVideo, ...musicVideos]);
  };

  const handleLikeVideo = (videoId: string) => {
    setMusicVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, likes: v.likes + 1 } : v))
    );
  };

  const handleAddComment = (videoId: string, comment: VideoComment) => {
    setMusicVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, comments: [comment, ...v.comments] } : v))
    );
  };

  const handleLikeSong = (songId: string) => {
    setSongs(
      songs.map((s) => (s.id === songId ? { ...s, likes: s.likes + 1 } : s))
    );
  };

  // Play audio track (either synthesized beat or audio file)
  const handlePlaySong = async (song: Song) => {
    getAudioContext();

    if (activeSequencerRef.current) {
      activeSequencerRef.current.stop();
      activeSequencerRef.current = null;
    }

    if (playingSong?.id === song.id && isPlayingAudio) {
      setIsPlayingAudio(false);
      return;
    }

    setPlayingSong(song);
    setIsPlayingAudio(true);

    if (song.beatPattern) {
      activeSequencerRef.current = new BeatSequencer(song.beatPattern);
      activeSequencerRef.current.setMasterVolume(0.85);
      activeSequencerRef.current.start();
    } else if (song.audioUrl.startsWith('synth://')) {
      const demoPattern = createDefaultPatternForGenre(song.genre);
      activeSequencerRef.current = new BeatSequencer(demoPattern);
      activeSequencerRef.current.setMasterVolume(0.85);
      activeSequencerRef.current.start();
    }
  };

  const handleToggleGlobalPlay = () => {
    if (!playingSong) return;

    if (isPlayingAudio) {
      if (activeSequencerRef.current) activeSequencerRef.current.stop();
      setIsPlayingAudio(false);
    } else {
      if (activeSequencerRef.current) {
        activeSequencerRef.current.start();
      } else if (playingSong.beatPattern || playingSong.audioUrl.startsWith('synth://')) {
        const pattern = playingSong.beatPattern || createDefaultPatternForGenre(playingSong.genre);
        activeSequencerRef.current = new BeatSequencer(pattern);
        activeSequencerRef.current.start();
      }
      setIsPlayingAudio(true);
    }
  };

  // Download song as Master WAV
  const handleDownloadSong = async (song: Song) => {
    try {
      const pattern = song.beatPattern || createDefaultPatternForGenre(song.genre);
      const buffer = await renderBeatToAudioBuffer(pattern, 4);
      const wavBlob = audioBufferToWav(buffer);
      const safeTitle = song.title.replace(/[^a-zA-Z0-9_-]/g, '_');
      downloadWavBlob(wavBlob, `${safeTitle}_Master_${song.bpm}BPM.wav`);
    } catch (e) {
      console.error('Download song error:', e);
    }
  };

  // Quick Export current studio beat
  const handleQuickExport = async () => {
    try {
      const buffer = await renderBeatToAudioBuffer(currentPattern, 4);
      const wavBlob = audioBufferToWav(buffer);
      const safeTitle = currentPattern.title.replace(/[^a-zA-Z0-9_-]/g, '_');
      downloadWavBlob(wavBlob, `${safeTitle}_Master_${currentPattern.bpm}BPM.wav`);
    } catch (e) {
      console.error('Quick export error:', e);
    }
  };

  // Current active artist to display on Artist Page
  const currentViewingArtist = viewingArtistId
    ? artists.find((a) => a.id === viewingArtistId) || currentUser
    : currentUser;

  return (
    <div className="min-h-screen bg-[#050505] text-[#E0E0E0] selection:bg-[#F27D26] selection:text-black flex flex-col font-sans">
      {/* Top Header */}
      <Header
        currentTab={currentTab}
        onSelectTab={(tab) => {
          if (tab === 'artist-page') setViewingArtistId(null);
          setCurrentTab(tab);
        }}
        currentUser={currentUser}
        onOpenAlbumModal={() => setIsAlbumModalOpen(true)}
        onQuickExport={handleQuickExport}
      />

      {/* Main View Area */}
      <main className="flex-1 pb-28">
        {currentTab === 'beat-maker' && (
          <BeatMaker
            currentPattern={currentPattern}
            onPatternChange={handlePatternChange}
            onSendToVocalBooth={handleSendToVocalBooth}
            onSendToLyrics={handleSendToLyrics}
            onOpenTheoryAssistant={() => {
              setCurrentTab('music-theory');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentTab === 'lyric-studio' && (
          <LyricStudio
            currentLyrics={currentLyrics}
            onLyricsChange={setCurrentLyrics}
            genre={currentPattern.genre}
            bpm={currentPattern.bpm}
            onSendToVocalBooth={() => handleSendToVocalBooth()}
          />
        )}

        {currentTab === 'vocal-booth' && (
          <VocalBooth
            currentPattern={currentPattern}
            currentLyrics={currentLyrics}
            currentUser={currentUser}
            onPublishSong={handlePublishSong}
            onOpenCommunity={() => setCurrentTab('community')}
          />
        )}

        {currentTab === 'music-theory' && (
          <MusicTheoryAssistant
            currentPattern={currentPattern}
            currentLyrics={currentLyrics}
            onNavigateToBeatMaker={() => {
              setCurrentTab('beat-maker');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentTab === 'discover' && (
          <DiscoverPage
            songs={songs}
            videos={musicVideos}
            artists={artists}
            currentUser={currentUser}
            savedSongIds={savedSongIds}
            savedVideoIds={savedVideoIds}
            onPlaySong={handlePlaySong}
            onToggleSaveSong={handleToggleSaveSong}
            onToggleSaveVideo={handleToggleSaveVideo}
            onSelectArtist={handleSelectArtist}
            onGoToVideos={() => {
              setCurrentTab('music-videos');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDownloadSong={handleDownloadSong}
          />
        )}

        {currentTab === 'my-library' && (
          <MyLibrary
            savedSongs={songs.filter((s) => savedSongIds.includes(s.id))}
            savedVideos={musicVideos.filter((v) => savedVideoIds.includes(v.id))}
            playlists={playlists}
            currentUser={currentUser}
            onPlaySong={handlePlaySong}
            onSelectArtist={handleSelectArtist}
            onDownloadSong={handleDownloadSong}
            onRemoveSavedSong={handleToggleSaveSong}
            onRemoveSavedVideo={handleToggleSaveVideo}
            onOpenCreatePlaylist={() => setIsPlaylistModalOpen(true)}
            onSelectVideo={() => {
              setCurrentTab('music-videos');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSharePlaylist={handleSharePlaylist}
          />
        )}

        {currentTab === 'music-videos' && (
          <VideoHub
            videos={musicVideos}
            currentUser={currentUser}
            savedVideoIds={savedVideoIds}
            onPostVideoClick={() => setIsVideoModalOpen(true)}
            onSelectArtist={handleSelectArtist}
            onLikeVideo={handleLikeVideo}
            onToggleSaveVideo={handleToggleSaveVideo}
            onAddComment={handleAddComment}
            onPlaySong={handlePlaySong}
            availableSongs={songs}
          />
        )}

        {currentTab === 'community' && (
          <CommunityHub
            songs={songs}
            albums={albums}
            playlists={playlists}
            artists={artists}
            videos={musicVideos}
            savedSongIds={savedSongIds}
            savedVideoIds={savedVideoIds}
            onPlaySong={handlePlaySong}
            onSelectArtist={handleSelectArtist}
            onOpenAlbumModal={() => setIsAlbumModalOpen(true)}
            onOpenCreatePlaylist={() => setIsPlaylistModalOpen(true)}
            onOpenVideoModal={() => setIsVideoModalOpen(true)}
            onSelectVideo={() => setCurrentTab('music-videos')}
            onDownloadSong={handleDownloadSong}
            onLikeSong={handleLikeSong}
            onToggleSaveSong={handleToggleSaveSong}
            onToggleSaveVideo={handleToggleSaveVideo}
            onSharePlaylist={handleSharePlaylist}
          />
        )}

        {currentTab === 'leaderboard' && (
          <StreamLeaderboard
            onPlaySong={handlePlaySong}
            onSelectArtist={handleSelectArtist}
          />
        )}

        {currentTab === 'rap-academy' && <RapSingingAcademy />}

        {currentTab === 'slang-academy' && <SlangAcademy />}

        {currentTab === 'artist-page' && (
          <ArtistPage
            artist={currentViewingArtist}
            songs={songs}
            albums={albums}
            playlists={playlists}
            videos={musicVideos}
            isCurrentUser={currentViewingArtist.id === currentUser.id}
            onUpdateProfile={(updated) => setCurrentUser((prev) => ({ ...prev, ...updated }))}
            onPlaySong={handlePlaySong}
            onOpenAlbumModal={() => setIsAlbumModalOpen(true)}
            onOpenVideoModal={() => setIsVideoModalOpen(true)}
            onSelectVideo={() => setCurrentTab('music-videos')}
          />
        )}
      </main>

      {/* Global Bottom Sticky Audio Player */}
      <GlobalPlayer
        song={playingSong}
        isPlaying={isPlayingAudio}
        onTogglePlay={handleToggleGlobalPlay}
        onDownload={handleDownloadSong}
        onSelectArtist={handleSelectArtist}
      />

      {/* Album / EP Release Modal */}
      <AlbumCreatorModal
        isOpen={isAlbumModalOpen}
        onClose={() => setIsAlbumModalOpen(false)}
        currentUser={currentUser}
        availableSongs={songs}
        onCreateAlbum={handleCreateAlbum}
      />

      {/* Playlist Creator Modal */}
      <PlaylistCreatorModal
        isOpen={isPlaylistModalOpen}
        onClose={() => setIsPlaylistModalOpen(false)}
        currentUser={currentUser}
        availableSongs={songs}
        onCreatePlaylist={handleCreatePlaylist}
      />

      {/* Music Video Creator Modal */}
      <VideoCreatorModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        currentUser={currentUser}
        availableSongs={songs}
        onPostVideo={handlePostVideo}
      />
    </div>
  );
}
