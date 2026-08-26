export type Genre =
  | 'UK Drill'
  | 'UK Grime'
  | 'UK Rap'
  | 'US Hip Hop'
  | 'Pop'
  | 'Jazz'
  | 'Blues'
  | 'Soul'
  | 'R&B'
  | 'Rock'
  | 'Metal'
  | 'Funk'
  | 'Country'
  | 'Afrosoul'
  | 'Afropop'
  | 'Rock N Roll';

export type InstrumentId =
  | 'kick'
  | 'snare'
  | 'hihat'
  | 'openhat'
  | 'perc'
  | 'bass808'
  | 'chords'
  | 'melody';

export interface DrumStep {
  active: boolean;
  velocity: number; // 0.0 to 1.0
  pitch?: number; // MIDI semitones offset or frequency
  glide?: boolean; // For 808 pitch slides in Drill
  triplet?: boolean; // For hi-hat rolls
}

export interface InstrumentTrack {
  id: InstrumentId;
  name: string;
  category: 'drums' | 'bass' | 'melodic' | 'fx';
  steps: DrumStep[];
  volume: number; // 0 to 1
  pan: number; // -1 to 1
  muted: boolean;
  solo: boolean;
  soundType: string;
}

export interface BeatPattern {
  id: string;
  title: string;
  genre: Genre;
  bpm: number;
  key: string;
  scale: 'minor' | 'major' | 'dorian' | 'blues';
  swing: number; // 0 to 1
  tracks: InstrumentTrack[];
  bars: number; // 1 or 2 (16 or 32 steps)
  createdAt: string;
  creatorName: string;
}

export interface VocalTrack {
  id: string;
  blobUrl?: string;
  audioBuffer?: AudioBuffer;
  duration: number;
  volume: number;
  pan: number;
  pitchCorrection: number; // 0 to 1 (Auto-tune strength)
  reverb: number; // 0 to 1
  delay: number; // 0 to 1
  distortion: number; // 0 to 1
  eqLow: number; // -12 to 12 dB
  eqMid: number; // -12 to 12 dB
  eqHigh: number; // -12 to 12 dB
  mute: boolean;
  solo: boolean;
  name: string;
}

export interface InstrumentalOption {
  id: string;
  title: string;
  genre: string;
  key: string;
  bpm: number;
  description: string;
  frequencyRange: string;
  energyLevel: string;
  recommendedInstruments: string[];
  arrangementTip: string;
}

export interface BackupVocalOption {
  id: string;
  type: string;
  description: string;
  interval: string;
  panPosition: string;
  effectPreset: string;
  exampleCue: string;
}

export interface AIAnalysisResult {
  detectedKey: string;
  detectedBpm: number;
  vocalTimbre: string;
  cadenceAnalysis: string;
  instrumentalOptions: InstrumentalOption[];
  backupVocalOptions: BackupVocalOption[];
}

export interface LyricSection {
  id: string;
  type: 'Intro' | 'Verse' | 'Pre-Chorus' | 'Chorus' | 'Hook' | 'Bridge' | 'Outro';
  number?: number;
  lines: string[];
  chords?: string[];
  notes?: string;
}

export interface Song {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  artistAvatar: string;
  genre: Genre;
  bpm: number;
  key: string;
  duration: number; // seconds
  coverUrl: string;
  audioUrl: string;
  beatPattern?: BeatPattern;
  lyrics?: string;
  streams: number;
  likes: number;
  createdAt: string;
  albumId?: string;
  albumTitle?: string;
  verified: boolean;
  tags: string[];
  instrumentalOptions?: InstrumentalOption[];
  backupVocalOptions?: BackupVocalOption[];
}

export interface Album {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  artistAvatar: string;
  coverUrl: string;
  genre: Genre;
  releaseDate: string;
  songs: Song[];
  description: string;
  recordLabel: string;
  streams: number;
}

export interface ArtistProfile {
  id: string;
  name: string;
  handle?: string;
  avatar: string;
  bannerUrl: string;
  bio: string;
  location: string;
  primaryGenre?: string;
  genreFocus?: Genre[];
  verified: boolean;
  followers?: number;
  monthlyStreams?: number;
  monthlyListeners?: number;
  lastMonthStreams?: number;
  previousMonthName?: string;
  streamGrowthRate?: string;
  joinedDate?: string;
  uploadedSongs?: string[];
  albums?: string[];
  playlists?: string[];
  links?: { instagram?: string; soundcloud?: string; twitter?: string };
}

export interface Playlist {
  id: string;
  title: string;
  creatorId?: string;
  creatorName?: string;
  authorId?: string;
  authorName?: string;
  coverUrl: string;
  description: string;
  songIds?: string[];
  songs?: Song[];
  isPublic?: boolean;
  followers?: number;
  createdAt?: string;
}

export interface VideoComment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  createdAt: string;
  likes: number;
}

export interface MusicVideo {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  artistAvatar: string;
  genre: Genre;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number; // in seconds
  views: number;
  likes: number;
  description: string;
  director?: string;
  location?: string;
  linkedSongId?: string;
  linkedSongTitle?: string;
  createdAt: string;
  tags: string[];
  comments: VideoComment[];
}

export interface StreamLeaderboardEntry {
  rank: number;
  artistId: string;
  artistName: string;
  handle: string;
  avatar: string;
  verified: boolean;
  genre: Genre;
  lastMonthStreams: number;
  growthPercent: number;
  topSongTitle: string;
  topSongAudioUrl?: string;
}

export interface MasterclassLesson {
  id: string;
  title: string;
  category: 'UK Drill Flow' | '140 BPM Grime Cadence' | 'US Hip Hop Pocket' | 'R&B Melisma & Runs' | 'Afropop Groove' | 'Rock & Metal Grit' | 'Breath & Diaphragm Control';
  difficulty: 'Beginner' | 'Intermediate' | 'Masterclass';
  durationMinutes: number;
  bpm: number;
  key: string;
  description: string;
  keyTechniques: string[];
  sampleLyrics: string;
  cadenceGuide: string;
  audioExamplePrompt?: string;
}

export interface VocalCoachFeedback {
  pitchAccuracyScore: number;
  rhythmTimingGrade: string;
  evaluation: string;
  strengths: string[];
  improvements: string[];
  suggestedDrills: string[];
}

export interface SlangEntry {
  id: string;
  term: string;
  dialect: 'UK Drill / Road' | 'UK Grime' | 'US Hip Hop / Trap' | 'Afrobeats / Pidgin' | 'Rock & Jazz';
  phonetic: string;
  definition: string;
  origin: string;
  exampleSentence: string;
  exampleBar: string;
  popularity: number;
}

export interface SlangQuizQuestion {
  id: string;
  question: string;
  term: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MusicTheoryAnalysis {
  overallScore: number;
  keySignature: string;
  modalQuality: string;
  tempo: number;
  timeSignature: string;
  chordProgressionAnalysis: {
    progression: string;
    romanNumerals: string;
    voiceLeadingRating: string;
    harmonicTension: string;
    strengths: string[];
    improvements: string[];
    suggestedVariations: Array<{
      name: string;
      chords: string;
      description: string;
      mood: string;
    }>;
  };
  melodicCoherence: {
    rating: string;
    scaleDegreesUsed: string[];
    contourAnalysis: string;
    catchinessScore: number;
    suggestions: string[];
  };
  rhythmicAccuracy: {
    pocketRating: string;
    grooveType: string;
    syncopationLevel: string;
    timingFeedback: string;
    grooveSuggestions: string[];
  };
  songStructure: {
    recommendedArrangement: Array<{
      section: string;
      bars: number;
      energy: string;
      instrumentation: string;
    }>;
    energyFlowFeedback: string;
    transitionTips: string[];
  };
  theoryConceptsExplaining: Array<{
    conceptName: string;
    definition: string;
    applicationInThisProject: string;
    audioTip: string;
  }>;
}

export interface TheoryConceptQuery {
  concept: string;
  definition: string;
  examples: string[];
  genreApplications: Record<string, string>;
  recommendedScalesOrChords: string[];
}

export interface SongPlayRecord {
  songId: string;
  playCount: number;
  lastPlayed: string;
}

export interface VideoWatchRecord {
  videoId: string;
  watchCount: number;
  totalDurationWatched: number; // in seconds
  lastWatched: string;
}

export interface UserListeningStats {
  totalMinutesPlayed: number;
  totalTracksPlayed: number;
  totalVideosWatched: number;
  streakDays: number;
  favoriteGenre: string;
  songPlays: Record<string, number>; // songId -> count
  artistPlays: Record<string, number>; // artistName -> count
  videoWatches: Record<string, number>; // videoId -> count
}
