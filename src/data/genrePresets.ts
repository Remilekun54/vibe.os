import { BeatPattern, DrumStep, Genre, InstrumentTrack } from '../types';

export function createDefaultPatternForGenre(genre: Genre): BeatPattern {
  const bpmMap: Record<Genre, number> = {
    'UK Drill': 142,
    'UK Grime': 140,
    'UK Rap': 104,
    'US Hip Hop': 136,
    'Pop': 124,
    'Jazz': 118,
    'Blues': 108,
    'Soul': 96,
    'R&B': 88,
    'Rock': 132,
    'Metal': 152,
    'Funk': 114,
    'Country': 102,
    'Afrosoul': 98,
    'Afropop': 112,
    'Rock N Roll': 160,
  };

  const keyMap: Record<Genre, string> = {
    'UK Drill': 'D Minor',
    'UK Grime': 'C Minor',
    'UK Rap': 'D Minor',
    'US Hip Hop': 'C Minor',
    'Pop': 'G Major',
    'Jazz': 'A Minor',
    'Blues': 'A Minor',
    'Soul': 'D Minor',
    'R&B': 'D Minor',
    'Rock': 'A Minor',
    'Metal': 'D Minor',
    'Funk': 'D Minor',
    'Country': 'G Major',
    'Afrosoul': 'F# Minor',
    'Afropop': 'G Major',
    'Rock N Roll': 'G Major',
  };

  const bpm = bpmMap[genre] || 140;
  const key = keyMap[genre] || 'D Minor';

  const defaultTracks: InstrumentTrack[] = [
    {
      id: 'kick',
      name: 'Kick Drum',
      category: 'drums',
      volume: 0.95,
      pan: 0,
      muted: false,
      solo: false,
      soundType: 'Punchy Sub Kick',
      steps: generateKickPattern(genre),
    },
    {
      id: 'snare',
      name: 'Snare / Clap',
      category: 'drums',
      volume: 0.88,
      pan: 0,
      muted: false,
      solo: false,
      soundType: 'Drill Rim & Snap',
      steps: generateSnarePattern(genre),
    },
    {
      id: 'hihat',
      name: 'Closed Hi-Hat',
      category: 'drums',
      volume: 0.75,
      pan: -0.2,
      muted: false,
      solo: false,
      soundType: 'Trap/Drill Ticking Hat',
      steps: generateHiHatPattern(genre),
    },
    {
      id: 'openhat',
      name: 'Open Hat',
      category: 'drums',
      volume: 0.7,
      pan: 0.25,
      muted: false,
      solo: false,
      soundType: 'Sizzle Open Cymbal',
      steps: generateOpenHatPattern(genre),
    },
    {
      id: 'perc',
      name: 'Perc / Wood / Log',
      category: 'drums',
      volume: 0.8,
      pan: 0.35,
      muted: false,
      solo: false,
      soundType: 'Woodblock & Shaker',
      steps: generatePercPattern(genre),
    },
    {
      id: 'bass808',
      name: '808 Sub / Bass',
      category: 'bass',
      volume: 0.92,
      pan: 0,
      muted: false,
      solo: false,
      soundType: 'Sliding 808 Sub',
      steps: generate808Pattern(genre),
    },
    {
      id: 'chords',
      name: 'Harmonic Keys / Pad',
      category: 'melodic',
      volume: 0.72,
      pan: -0.1,
      muted: false,
      solo: false,
      soundType: 'Dark Rhodes & Piano',
      steps: generateChordsPattern(genre),
    },
    {
      id: 'melody',
      name: 'Lead Pluck / Melody',
      category: 'melodic',
      volume: 0.68,
      pan: 0.15,
      muted: false,
      solo: false,
      soundType: 'Pluck Arp',
      steps: generateMelodyPattern(genre),
    },
  ];

  return {
    id: `pattern-${genre.toLowerCase().replace(/\s+/g, '-')}`,
    title: `${genre} Master Template`,
    genre,
    bpm,
    key,
    scale: key.includes('Major') ? 'major' : 'minor',
    swing: genre === 'Jazz' || genre === 'Blues' || genre === 'UK Rap' ? 0.35 : 0.1,
    tracks: defaultTracks,
    bars: 1,
    createdAt: new Date().toISOString(),
    creatorName: 'BeatForge AI Studio',
  };
}

function createEmptySteps(count = 16): DrumStep[] {
  return Array.from({ length: count }, () => ({
    active: false,
    velocity: 0.8,
    pitch: 0,
    glide: false,
    triplet: false,
  }));
}

function generateKickPattern(genre: Genre): DrumStep[] {
  const steps = createEmptySteps(16);
  if (genre === 'UK Drill') {
    // Drill kick pattern: step 0, 7, 10, 14
    [0, 7, 10, 14].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: i === 0 ? 1.0 : 0.85 };
    });
  } else if (genre === 'Pop' || genre === 'Rock N Roll') {
    // 4-on-the-floor
    [0, 4, 8, 12].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.95 };
    });
  } else if (genre === 'Afropop' || genre === 'Afrosoul') {
    [0, 6, 10, 13].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.9 };
    });
  } else if (genre === 'Metal') {
    // Double kick triplets
    [0, 1, 2, 6, 8, 9, 10, 14].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.95 };
    });
  } else {
    // Standard Hip Hop / Rock
    [0, 8, 10].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.9 };
    });
  }
  return steps;
}

function generateSnarePattern(genre: Genre): DrumStep[] {
  const steps = createEmptySteps(16);
  if (genre === 'UK Drill') {
    // UK Drill syncopated snare on 5 and 11 or 6 and 14
    [5, 11].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.95 };
    });
  } else if (genre === 'UK Grime') {
    // Fast grime claps on 4, 12 and ghost on 15
    [4, 12, 15].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: i === 15 ? 0.6 : 0.9 };
    });
  } else if (genre === 'Afropop') {
    // Rimshot syncopated clave
    [4, 7, 12].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.88 };
    });
  } else {
    // Classic 4 and 12 backbeat (2 and 4 in 4/4)
    [4, 12].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.9 };
    });
  }
  return steps;
}

function generateHiHatPattern(genre: Genre): DrumStep[] {
  const steps = createEmptySteps(16);
  if (genre === 'UK Drill') {
    // Syncopated triplet drill hats
    [0, 2, 4, 6, 8, 10, 12, 13, 14].forEach((i) => {
      steps[i] = {
        ...steps[i],
        active: true,
        velocity: i % 4 === 0 ? 0.85 : 0.6,
        triplet: i >= 12,
      };
    });
  } else if (genre === 'US Hip Hop') {
    // 8th notes with trap hihat roll on 14, 15
    for (let i = 0; i < 16; i += 2) {
      steps[i] = { ...steps[i], active: true, velocity: 0.75 };
    }
    steps[14] = { ...steps[14], active: true, velocity: 0.8, triplet: true };
    steps[15] = { ...steps[15], active: true, velocity: 0.8, triplet: true };
  } else if (genre === 'Jazz' || genre === 'Blues') {
    // Swung ride / hihat
    [0, 3, 6, 8, 11, 14].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.7 };
    });
  } else {
    // Straight 8ths
    for (let i = 0; i < 16; i += 2) {
      steps[i] = { ...steps[i], active: true, velocity: 0.7 };
    }
  }
  return steps;
}

function generateOpenHatPattern(genre: Genre): DrumStep[] {
  const steps = createEmptySteps(16);
  if (genre === 'UK Drill' || genre === 'US Hip Hop') {
    [2, 10].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.65 };
    });
  } else if (genre === 'Pop' || genre === 'Funk') {
    [2, 6, 10, 14].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.6 };
    });
  }
  return steps;
}

function generatePercPattern(genre: Genre): DrumStep[] {
  const steps = createEmptySteps(16);
  if (genre === 'UK Drill') {
    // Percussion woodblock
    [3, 9, 13, 15].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.75 };
    });
  } else if (genre === 'Afropop' || genre === 'Afrosoul') {
    // Amapiano / Afro shaker & log knock
    [1, 3, 5, 7, 9, 11, 13, 15].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.7 };
    });
  } else if (genre === 'Funk') {
    [3, 7, 11, 15].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.75 };
    });
  }
  return steps;
}

function generate808Pattern(genre: Genre): DrumStep[] {
  const steps = createEmptySteps(16);
  if (genre === 'UK Drill') {
    // Sliding 808 glides
    steps[0] = { ...steps[0], active: true, velocity: 0.95, pitch: 0, glide: false };
    steps[6] = { ...steps[6], active: true, velocity: 0.9, pitch: 3, glide: true };
    steps[10] = { ...steps[10], active: true, velocity: 0.9, pitch: 5, glide: true };
    steps[14] = { ...steps[14], active: true, velocity: 0.85, pitch: -2, glide: false };
  } else if (genre === 'US Hip Hop') {
    steps[0] = { ...steps[0], active: true, velocity: 0.95, pitch: 0 };
    steps[6] = { ...steps[6], active: true, velocity: 0.85, pitch: 0 };
    steps[10] = { ...steps[10], active: true, velocity: 0.9, pitch: 3 };
  } else if (genre === 'Afropop') {
    // Log Drum bassline
    steps[0] = { ...steps[0], active: true, velocity: 0.95, pitch: 0 };
    steps[6] = { ...steps[6], active: true, velocity: 0.9, pitch: 5 };
    steps[10] = { ...steps[10], active: true, velocity: 0.95, pitch: 3 };
    steps[13] = { ...steps[13], active: true, velocity: 0.85, pitch: 0 };
  } else {
    steps[0] = { ...steps[0], active: true, velocity: 0.9, pitch: 0 };
    steps[8] = { ...steps[8], active: true, velocity: 0.85, pitch: 5 };
  }
  return steps;
}

function generateChordsPattern(genre: Genre): DrumStep[] {
  const steps = createEmptySteps(16);
  [0, 4, 8, 12].forEach((i) => {
    steps[i] = { ...steps[i], active: true, velocity: 0.7 };
  });
  return steps;
}

function generateMelodyPattern(genre: Genre): DrumStep[] {
  const steps = createEmptySteps(16);
  if (genre === 'UK Drill' || genre === 'UK Grime') {
    [0, 3, 6, 8, 11, 14].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.65 };
    });
  } else if (genre === 'Afropop') {
    [0, 2, 6, 8, 10, 14].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.7 };
    });
  } else {
    [0, 4, 8, 12].forEach((i) => {
      steps[i] = { ...steps[i], active: true, velocity: 0.6 };
    });
  }
  return steps;
}
