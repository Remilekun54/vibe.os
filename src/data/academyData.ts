import { MasterclassLesson } from '../types';

export const MASTERCLASS_LESSONS: MasterclassLesson[] = [
  {
    id: 'lesson-drill-flow',
    title: 'UK Drill Syncopation & 808 Riding',
    category: 'UK Drill Flow',
    difficulty: 'Intermediate',
    durationMinutes: 15,
    bpm: 142,
    key: 'D Minor',
    description: 'Master the distinct UK Drill cadence: how to syncopate rhymes between the un-quantized 3rd and 8th snare hits while riding sliding 808 sub bass glides.',
    keyTechniques: [
      'Staccato enunciation with heavy consonant stops (T, K, P, CH)',
      'Resting on beat 1 and hitting hard on the 16th-note pickup into beat 3',
      'Lowering vocal formant pitch during 808 pitch glides for acoustic glue',
      'Slant rhyming multi-syllabic street terminology'
    ],
    sampleLyrics: `(Look, turn the volume up in the booth)\nStepped in the maze with the coldest crew\n808 sliding, you know what we do\nNever take losses, we stick to the truth\nHeavy syncopation, riding on the groove.`,
    cadenceGuide: 'Hit syllable 1 on the 16th-note before beat 1. Pause on beat 2. Deliver syllables 3-5 in a rapid triplet burst landing right on the snare at beat 3.'
  },
  {
    id: 'lesson-grime-140',
    title: '140 BPM Grime Rapid-Fire & Double-Time Cadence',
    category: '140 BPM Grime Cadence',
    difficulty: 'Masterclass',
    durationMinutes: 20,
    bpm: 140,
    key: 'C Minor',
    description: 'Learn the high-speed 140 BPM double-time flow pioneered by Wiley, Skepta, and Kano. Master the art of rapid breath recycling during 32-bar sets.',
    keyTechniques: [
      'Tongue-twister consonant precision at 140 beats per minute',
      'Micro-diaphragm breaths every 2 bars on the upbeat',
      'Eskibeat square-wave timing alignment',
      'Building anticipation for the crowd "Wheel Up / Reload"'
    ],
    sampleLyrics: `Spit 140, nobody can test me\nEast to the North, nobody can arrest me\nRiddim is cold and the baseline heavy\nWhen the beat drops man is always ready!`,
    cadenceGuide: 'Keep your tongue positioned against the roof of your mouth for rapid alveolar consonant articulation. Double your syllabic speed from 8th to 16th notes on line 3.'
  },
  {
    id: 'lesson-trap-triplets',
    title: 'Modern Trap Triplet Flow & Pocket Delivery',
    category: 'US Hip Hop Pocket',
    difficulty: 'Beginner',
    durationMinutes: 12,
    bpm: 136,
    key: 'C Minor',
    description: 'Master the iconic triplet cadence (3 syllables over 1 beat) that defines modern Atlanta trap, melodic drill, and Billboard hip hop.',
    keyTechniques: [
      'Counting 1-and-a, 2-and-a, 3-and-a, 4-and-a',
      'Varying vocal pitch between chest resonance and higher nasal push',
      'Layering rhythmic ad-libs in the gaps (Skrrt, Yeah, Aye)',
      'Subtle auto-tune resonance modulation'
    ],
    sampleLyrics: `Cooking up hits in the studio, studio\nStacking the paper, we doing it, doing it\nWatching the numbers go up to the ceiling\nNothing can stop the momentum we feeling.`,
    cadenceGuide: 'Divide every quarter note into 3 equal parts. Emphasize the first syllable of each triplet cluster to create the hypnotic bounce.'
  },
  {
    id: 'lesson-rnb-melisma',
    title: 'R&B / Soul Melisma, Pentatonic Runs & Vibrato',
    category: 'R&B Melisma & Runs',
    difficulty: 'Intermediate',
    durationMinutes: 18,
    bpm: 88,
    key: 'D Minor',
    description: 'Unlock seamless vocal runs, melismatic note transitions, falsetto placement, and controlled diaphragmatic vibrato over slow R&B chords.',
    keyTechniques: [
      'Minor Pentatonic scalar runs (D - F - G - A - C - D)',
      'Relaxed laryngeal positioning to avoid throat strain',
      'Transitioning from rich chest tone into silky head voice (falsetto)',
      'Delayed vibrato onset at the tail end of sustained whole notes'
    ],
    sampleLyrics: `Ooooh, late in the midnight hour (yeah)\nFeel the melody take control\nFloating on chords of velvet and soul\nNothing compares to the rhythm I hold... (oh-woah)`,
    cadenceGuide: 'Sustain the root D4 note for 2 beats, then cascade down C4-A3-G3-F3-D3 with light staccato tongue action before landing gently with vibrato.'
  },
  {
    id: 'lesson-afropop-groove',
    title: 'Afropop & Amapiano Syncopated Melodic Vocal Grooves',
    category: 'Afropop Groove',
    difficulty: 'Beginner',
    durationMinutes: 14,
    bpm: 112,
    key: 'G Major',
    description: 'Discover how Burna Boy, Wizkid, and Asake synchronize joyful, syncopated vocal melodies directly with the African clave and Amapiano log drum pulse.',
    keyTechniques: [
      '3-against-2 polyrhythmic vocal phrasing',
      'Call-and-response lyrical construction (Lead vocal answered by backing choir)',
      'Bright open-vowel delivery (Aah, Eeh, Ooh)',
      'Micro-rhythmic swing on the 16th-note offbeats'
    ],
    sampleLyrics: `(Ohema, listen to the vibration)\nDance to the beat, no hesitation\nJoy in the soul, total celebration\nAfrican rhythm to every nation!`,
    cadenceGuide: 'Keep your vocal delivery bouncy, smiling with an open palate. Let the vocal ride on the off-beat clave click.'
  },
  {
    id: 'lesson-rock-grit',
    title: 'Rock & Metal Diaphragm Compression & Gritty Harmonics',
    category: 'Rock & Metal Grit',
    difficulty: 'Masterclass',
    durationMinutes: 22,
    bpm: 148,
    key: 'D Minor',
    description: 'Safely produce powerful rock distortion, false-cord rasp, and aggressive vocal projection without damaging the true vocal cords.',
    keyTechniques: [
      'Diaphragmatic abdominal support and subglottic air pressure regulation',
      'Engaging ventricular folds (false vocal cords) for safe harmonic rasp',
      'Projecting sound through the pharyngeal mask rather than straining the throat',
      'Maintaining exact pitch under heavy distortion'
    ],
    sampleLyrics: `Break through the silence, tear down the wall!\nStanding like titans, we never will fall!\nThunder and fire in the heart of the fight\nRoar through the darkness, igniting the night!`,
    cadenceGuide: 'Support with deep abdominal contraction before initiating phonation. Shape vowels with a wide mouth to project maximum acoustic volume into the microphone.'
  },
  {
    id: 'lesson-breath-warmup',
    title: 'Universal Vocal Warmup & Breath Control Matrix',
    category: 'Breath & Diaphragm Control',
    difficulty: 'Beginner',
    durationMinutes: 10,
    bpm: 100,
    key: 'C Major',
    description: 'Essential daily vocal warmups, lip trills, sirens, and 4-7-8 diaphragmatic breathing exercises for studio rappers and singers.',
    keyTechniques: [
      'Lip bubble trills over octave arpeggios',
      'Straw phonation for back-pressure vocal cord relaxation',
      'Staccato "T-T-T-T" breath pulses to strengthen the core',
      'Neck and jaw tension release exercises'
    ],
    sampleLyrics: `Brrrr-Brrrr-Brrrr (Lip Trill Arpeggio)\nZzzzz-Ahhhh (Glissando Siren C3 to C5)\nHa-Ha-Ha-Ha (Staccato Core Activation)\nReady for the booth!`,
    cadenceGuide: 'Breathe in for 4 counts expanding the lower ribcage 360 degrees. Hold for 4 counts, exhale smoothly on a gentle "Ssss" for 16 counts.'
  }
];
