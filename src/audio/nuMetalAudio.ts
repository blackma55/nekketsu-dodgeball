import type { TerrainType } from '../types.ts';

interface ChiptuneTrack {
  name: string;
  bpm: number;
  crisisBpm: number;
  leadDuty: 0.125 | 0.25 | 0.5;
  harmDuty: 0.25 | 0.5;
  lead: number[]; // >0: MIDI note, 0: rest, -1: tie/sustain
  harm: number[]; // >0: MIDI note, 0: rest, -1: tie/sustain
  bass: number[]; // >0: MIDI note, 0: rest, -1: tie/sustain
  drums: string;  // 64 chars: '.', 'K', 'S', 'H', 'B' (kick+hat), 'X' (snare+hat), 'T' (tom)
}

// MIDI helpers for crisp 64-step (4 bars x 16 sixteenth-notes) NES/FC scores
const R = 0;
const T = -1;

const C2 = 36, D2 = 38, Eb2 = 39, E2 = 40, F2 = 41, Fs2 = 42, G2 = 43, Ab2 = 44, A2 = 45, Bb2 = 46, B2 = 47;
const C3 = 48, D3 = 50, Eb3 = 51, E3 = 52, F3 = 53, Fs3 = 54, G3 = 55, Ab3 = 56, A3 = 57, Bb3 = 58, B3 = 59;
const C4 = 60, Cs4 = 61, D4 = 62, Eb4 = 63, E4 = 64, F4 = 65, Fs4 = 66, G4 = 67, Ab4 = 68, A4 = 69, Bb4 = 70, B4 = 71;
const C5 = 72, Cs5 = 73, D5 = 74, Eb5 = 75, E5 = 76, F5 = 77, Fs5 = 78, G5 = 79, Ab5 = 80, A5 = 81, Bb5 = 82, B5 = 83;
const C6 = 84, Cs6 = 85;

const TRACKS: ChiptuneTrack[] = [
  {
    // 01: Classic Kunio-kun Heroic Theme (C Major)
    name: '01. 熱血高校主題曲 (くにおくん)',
    bpm: 146,
    crisisBpm: 184,
    leadDuty: 0.25,
    harmDuty: 0.5,
    lead: [
      E5, R, E5, D5, C5, R, G4, A4, C5, R, D5, E5, T, T, T, R,
      G5, R, G5, E5, D5, R, C5, D5, E5, T, G5, T, D5, T, T, R,
      A5, R, G5, F5, E5, R, G5, E5, D5, R, E5, F5, G5, T, T, R,
      E5, F5, G5, A5, G5, R, E5, D5, C5, T, T, T, R, G4, A4, B4,
    ],
    harm: [
      C5, R, C5, B4, A4, R, E4, F4, A4, R, B4, C5, T, T, T, R,
      E5, R, E5, C5, B4, R, A4, B4, C5, T, E5, T, B4, T, T, R,
      F5, R, E5, D5, C5, R, E5, C5, B4, R, C5, D5, E5, T, T, R,
      C5, D5, E5, F5, E5, R, C5, B4, G4, T, T, T, R, E4, F4, G4,
    ],
    bass: [
      C2, R, C3, R, C2, R, C3, R, A2, R, A3, R, G2, R, G3, R,
      E2, R, E3, R, G2, R, G3, R, C2, R, C3, R, G2, R, G3, B2,
      F2, R, F3, R, C2, R, C3, R, G2, R, G3, R, C2, E2, G2, B2,
      F2, R, G2, R, C2, R, G2, R, C2, R, G2, R, C3, R, G2, R,
    ],
    drums: 'B.H.X.H.B.B.X.H.B.H.X.H.B.X.TTX.B.H.X.H.B.B.X.H.B.H.X.H.X.X.TTXS',
  },
  {
    // 02: Vs. Hanazono / Japan Rivals (A Minor / C Major Driving Schoolyard Duel)
    name: '02. 對決宿敵花園 (日本代表戰)',
    bpm: 148,
    crisisBpm: 186,
    leadDuty: 0.25,
    harmDuty: 0.5,
    lead: [
      A4, R, C5, R, E5, T, R, D5, C5, D5, E5, G5, E5, T, R, D5,
      C5, R, B4, R, A4, R, G4, A4, B4, T, E5, T, B4, T, R, E4,
      A4, R, C5, R, E5, R, A5, T, G5, R, E5, D5, C5, T, R, A4,
      F5, R, E5, D5, E5, R, C5, B4, A4, T, T, T, R, E5, D5, B4,
    ],
    harm: [
      E4, R, A4, R, C5, T, R, B4, A4, B4, C5, E5, C5, T, R, B4,
      A4, R, G4, R, E4, R, E4, Fs4, Ab4, T, B4, T, Ab4, T, R, B3,
      E4, R, A4, R, C5, R, E5, T, D5, R, C5, B4, A4, T, R, E4,
      D5, R, C5, B4, C5, R, A4, Ab4, E4, T, T, T, R, B4, Ab4, E4,
    ],
    bass: [
      A2, A2, A3, A2, A2, A2, A3, A2, C3, C3, C2, C3, E2, E3, G2, G3,
      F2, F3, D2, D3, E2, E3, E2, E3, E2, Ab2, B2, E3, E2, R, Ab2, B2,
      A2, A2, A3, A2, C3, C3, A2, A3, G2, G3, G2, G3, F2, F3, F2, F3,
      D2, D3, G2, G3, E2, E3, E2, E3, A2, R, E2, R, A2, A2, E2, E2,
    ],
    drums: 'B.H.X.H.B.B.X.HBK.H.X.H.B.X.X.TTB.H.X.H.B.B.X.H.B.H.X.B.X.TTX.XS',
  },
  {
    // 03: Vs. England (London British Beat, G Major)
    name: '03. 霧都倫敦節拍 (英國代表隊)',
    bpm: 138,
    crisisBpm: 176,
    leadDuty: 0.25,
    harmDuty: 0.5,
    lead: [
      G4, R, B4, R, D5, T, B4, D5, E5, R, D5, B4, A4, T, R, G4,
      Fs4, R, A4, R, D5, T, C5, A4, B4, T, D5, T, G4, T, R, D4,
      G4, R, B4, R, D5, R, G5, T, Fs5, R, E5, D5, C5, T, R, E5,
      D5, R, B4, G4, A4, R, Fs4, A4, G4, T, T, T, R, D5, B4, A4,
    ],
    harm: [
      D4, R, G4, R, B4, T, G4, B4, C5, R, B4, G4, Fs4, T, R, D4,
      D4, R, Fs4, R, A4, T, A4, Fs4, G4, T, B4, T, D4, T, R, B3,
      D4, R, G4, R, B4, R, D5, T, D5, R, C5, B4, A4, T, R, C5,
      B4, R, G4, D4, Fs4, R, D4, Fs4, D4, T, T, T, R, B4, G4, Fs4,
    ],
    bass: [
      G2, R, B2, R, D3, R, B2, R, C3, R, E3, R, D3, R, A2, R,
      D2, R, Fs2, R, A2, R, D3, R, G2, R, B2, D3, G3, R, D3, R,
      G2, R, B2, R, D3, R, G3, R, D3, R, A2, R, C3, R, E3, R,
      G2, R, D3, R, D2, R, A2, D3, G2, R, D2, R, G2, R, D2, R,
    ],
    drums: 'B.H.X.H.B.H.X.H.B.H.X.H.B.H.X.TTB.H.X.H.B.H.X.H.B.H.X.H.B.X.X.H.',
  },
  {
    // 04: Vs. India (D Double Harmonic / Hijaz Mystic Snake, 12.5% Pulse Reed)
    name: '04. 恆河幻蛇之舞 (印度代表隊)',
    bpm: 128,
    crisisBpm: 164,
    leadDuty: 0.125,
    harmDuty: 0.25,
    lead: [
      D5, Eb5, Fs5, R, G5, Fs5, Eb5, D5, Eb5, Fs5, G5, A5, Bb5, T, A5, R,
      G5, Fs5, Eb5, D5, Eb5, R, Cs5, D5, A4, T, T, R, D5, Eb5, Fs5, R,
      A5, Bb5, Cs6, R, Bb5, A5, G5, Fs5, G5, A5, Bb5, A5, G5, T, Fs5, R,
      Eb5, Fs5, G5, Eb5, D5, Eb5, Cs5, D5, D5, T, T, T, R, A4, Bb4, Cs5,
    ],
    harm: [
      A4, R, D5, R, Eb5, D5, C5, A4, Bb4, D5, Eb5, Fs5, G5, T, Fs5, R,
      Eb5, D5, C5, A4, Bb4, R, A4, A4, Fs4, T, T, R, A4, Bb4, D5, R,
      Fs5, G5, A5, R, G5, Fs5, Eb5, D5, Eb5, Fs5, G5, Fs5, Eb5, T, D5, R,
      C5, D5, Eb5, C5, A4, Bb4, A4, A4, A4, T, T, T, R, Fs4, G4, A4,
    ],
    bass: [
      D2, R, R, D3, D2, R, A2, R, D2, R, R, D3, G2, R, D3, R,
      C2, R, Bb2, R, A2, R, A2, R, D2, R, A2, R, D2, R, D3, R,
      D2, R, A2, R, D2, R, D3, R, G2, R, D3, R, Eb2, R, D2, R,
      C2, R, Bb2, R, A2, R, A2, R, D2, R, A2, R, D2, R, A2, R,
    ],
    drums: 'K.T.S.T.K.T.S.HTK.T.S.T.K.T.S.TTK.T.S.T.K.T.S.HTK.T.S.K.S.T.X.H.',
  },
  {
    // 05: Vs. Iceland (E Minor Aurora Staccato March)
    name: '05. 極光冰原疾走 (冰島代表隊)',
    bpm: 142,
    crisisBpm: 180,
    leadDuty: 0.25,
    harmDuty: 0.25,
    lead: [
      E5, R, G5, R, B5, R, G5, E5, D5, R, Fs5, R, A5, T, R, Fs5,
      C5, R, E5, R, G5, R, E5, C5, B4, T, D5, T, B4, T, R, B4,
      E5, Fs5, G5, A5, B5, R, G5, E5, A5, R, G5, Fs5, E5, T, R, D5,
      C5, R, D5, E5, Fs5, R, D5, B4, E5, T, T, T, R, B4, D5, E5,
    ],
    harm: [
      B4, E5, G4, B4, E5, B4, G4, E4, A4, D5, Fs4, A4, D5, A4, Fs4, D4,
      G4, C5, E4, G4, C5, G4, E4, C4, Fs4, B4, D4, Fs4, B4, Fs4, D4, B3,
      G4, A4, B4, C5, E5, R, B4, G4, C5, R, B4, A4, G4, T, R, Fs4,
      E4, R, G4, A4, B4, R, A4, Fs4, G4, T, T, T, R, G4, A4, B4,
    ],
    bass: [
      E2, R, E3, R, E2, R, E3, R, D2, R, D3, R, D2, R, D3, R,
      C2, R, C3, R, C2, R, C3, R, B2, R, B3, R, B2, R, Fs2, R,
      E2, R, E3, R, G2, R, G3, R, A2, R, A3, R, E2, R, G2, R,
      A2, R, C3, R, B2, R, B2, R, E2, R, B2, R, E3, R, B2, R,
    ],
    drums: 'B.H.X.H.B.H.X.H.B.H.X.H.B.H.X.TTB.H.X.H.B.B.X.H.B.H.X.H.B.X.TTX.',
  },
  {
    // 06: Vs. China (Pentatonic Kung-Fu Cyclone, C Major / A Minor Pentatonic)
    name: '06. 中華功夫旋風 (中國代表隊)',
    bpm: 150,
    crisisBpm: 188,
    leadDuty: 0.25,
    harmDuty: 0.5,
    lead: [
      C5, D5, E5, G5, A5, R, G5, E5, D5, E5, G5, E5, D5, T, R, C5,
      A4, C5, D5, E5, G5, R, E5, D5, C5, R, D5, E5, G5, T, R, A5,
      C6, R, A5, G5, E5, G5, A5, G5, E5, D5, C5, D5, E5, T, R, G5,
      A5, G5, E5, D5, C5, D5, E5, G5, A5, T, T, T, R, G5, E5, D5,
    ],
    harm: [
      G4, A4, C5, D5, E5, R, D5, C5, A4, C5, D5, C5, A4, T, R, G4,
      E4, G4, A4, C5, D5, R, C5, A4, G4, R, A4, C5, D5, T, R, E5,
      G5, R, E5, D5, C5, D5, E5, D5, C5, A4, G4, A4, C5, T, R, D5,
      E5, D5, C5, A4, G4, A4, C5, D5, E5, T, T, T, R, D5, C5, A4,
    ],
    bass: [
      A2, R, E3, R, A2, R, E3, R, G2, R, D3, R, G2, R, D3, R,
      F2, R, C3, R, G2, R, D3, R, A2, R, E3, R, A2, E2, G2, A2,
      C3, R, G3, R, A2, R, E3, R, G2, R, D3, R, C2, R, G2, R,
      F2, R, G2, R, A2, R, E2, R, A2, R, E3, R, A2, R, G2, R,
    ],
    drums: 'B.X.B.X.B.H.X.H.B.X.B.X.B.T.X.TTB.X.B.X.B.H.X.H.B.X.B.X.B.X.TTXS',
  },
  {
    // 07: Vs. USSR / Polar Bear (Classic D Minor Cossack Polka!)
    name: '07. 紅場哥薩克戰歌 (北極熊隊)',
    bpm: 156,
    crisisBpm: 196,
    leadDuty: 0.25,
    harmDuty: 0.5,
    lead: [
      A4, R, D5, R, F5, R, E5, D5, A4, R, D5, F5, E5, T, R, Cs5,
      A4, R, Cs5, R, E5, R, D5, Cs5, A4, R, E5, G5, F5, T, R, D5,
      A5, R, G5, F5, G5, R, F5, E5, F5, R, E5, D5, E5, T, R, Cs5,
      D5, E5, F5, G5, A5, R, Cs5, E5, D5, T, T, T, R, A4, Bb4, Cs5,
    ],
    harm: [
      F4, R, A4, R, D5, R, Cs5, A4, F4, R, A4, D5, Cs5, T, R, A4,
      E4, R, A4, R, Cs5, R, Bb4, A4, E4, R, Cs5, E5, D5, T, R, A4,
      F5, R, E5, D5, E5, R, D5, Cs5, D5, R, Cs5, A4, Cs5, T, R, A4,
      A4, Cs5, D5, E5, F5, R, A4, Cs5, A4, T, T, T, R, F4, G4, A4,
    ],
    bass: [
      D2, R, A3, R, D2, R, A3, R, D2, R, A3, R, A2, R, A3, R,
      A2, R, E3, R, A2, R, E3, R, A2, R, E3, R, D2, R, A3, R,
      D2, R, D3, R, G2, R, D3, R, Bb2, R, F3, R, A2, R, E3, R,
      D2, R, Bb2, R, A2, R, A2, R, D2, R, A2, R, D2, R, A2, R,
    ],
    drums: 'B.H.X.H.B.H.X.H.B.H.X.H.B.X.TTX.B.H.X.H.B.H.X.H.B.H.X.H.B.X.XSXT',
  },
  {
    // 08: Vs. Africa / Kenya (F Major Savanna Tribal Drums Groove)
    name: '08. 莽原部落戰鼓 (非洲代表隊)',
    bpm: 140,
    crisisBpm: 178,
    leadDuty: 0.25,
    harmDuty: 0.5,
    lead: [
      F5, R, D5, C5, A4, R, C5, D5, F5, R, G5, F5, D5, T, R, C5,
      Bb4, R, D5, F5, G5, R, F5, D5, C5, T, A4, T, G4, T, R, C5,
      F5, R, G5, A5, Bb5, R, A5, G5, F5, R, D5, C5, A4, T, R, C5,
      D5, F5, G5, F5, D5, R, C5, G4, F4, T, T, T, R, C5, D5, E5,
    ],
    harm: [
      C5, R, A4, G4, F4, R, A4, Bb4, C5, R, D5, C5, Bb4, T, R, G4,
      G4, R, Bb4, D5, E5, R, D5, Bb4, A4, T, F4, T, E4, T, R, G4,
      C5, R, D5, F5, G5, R, F5, E5, C5, R, Bb4, G4, F4, T, R, A4,
      Bb4, D5, E5, D5, Bb4, R, G4, E4, C4, T, T, T, R, G4, A4, Bb4,
    ],
    bass: [
      F2, R, F3, F2, R, C3, F2, R, Bb2, R, F3, Bb2, R, F2, C3, R,
      G2, R, D3, G2, C3, R, G3, C3, F2, R, C3, R, C2, E2, G2, Bb2,
      F2, R, C3, F2, Bb2, R, F3, Bb2, F2, R, C3, F2, D2, R, A2, R,
      Bb2, R, C3, R, C2, R, G2, C3, F2, R, C2, R, F2, C3, F2, R,
    ],
    drums: 'K.T.S.T.K.K.S.TTK.T.S.H.K.T.S.TXK.T.S.T.K.K.S.TTK.T.S.K.S.T.X.TT',
  },
  {
    // 09: Vs. USA All-Stars (C Major Stadium Boogie-Woogie Fanfare)
    name: '09. 全明星美利堅 (美國代表隊)',
    bpm: 152,
    crisisBpm: 192,
    leadDuty: 0.25,
    harmDuty: 0.5,
    lead: [
      G5, R, E5, C5, G4, R, C5, E5, G5, R, A5, G5, E5, T, R, D5,
      F5, R, D5, B4, G4, R, B4, D5, F5, R, G5, F5, D5, T, R, G4,
      C5, D5, E5, G5, A5, R, C6, A5, G5, R, E5, C5, D5, T, R, G5,
      E5, R, C5, G4, A4, B4, C5, D5, C5, T, T, T, R, G4, A4, B4,
    ],
    harm: [
      E5, R, C5, G4, E4, R, G4, C5, E5, R, F5, E5, C5, T, R, B4,
      D5, R, B4, G4, D4, R, G4, B4, D5, R, E5, D5, B4, T, R, D4,
      G4, B4, C5, E5, F5, R, A5, F5, E5, R, C5, G4, B4, T, R, D5,
      C5, R, G4, E4, F4, G4, A4, B4, G4, T, T, T, R, E4, F4, G4,
    ],
    bass: [
      C2, R, E2, R, G2, R, A2, R, Bb2, R, A2, R, G2, R, E2, R,
      G2, R, B2, R, D3, R, E3, R, F3, R, E3, R, D3, R, B2, R,
      C2, R, E2, R, F2, R, Fs2, R, G2, R, C3, R, G2, R, D3, R,
      C2, E2, G2, Bb2, F2, G2, A2, B2, C3, R, G2, R, C2, R, G2, R,
    ],
    drums: 'B.H.X.H.B.B.X.H.B.H.X.H.B.X.TTX.B.H.X.H.B.B.X.H.B.H.X.B.X.X.TTXS',
  },
  {
    // 10: Vs. Shadow Team (C Minor Final Boss Intense Theme, 12.5% Pulse)
    name: '10. 謎之影子軍團 (最終魔王決戰)',
    bpm: 164,
    crisisBpm: 204,
    leadDuty: 0.125,
    harmDuty: 0.25,
    lead: [
      C5, R, Eb5, R, G5, Fs5, G5, Ab5, G5, R, F5, Eb5, D5, T, R, B4,
      C5, R, D5, Eb5, F5, R, Ab5, G5, Fs5, T, G5, T, D5, T, R, G4,
      C6, R, B5, Bb5, A5, Ab5, G5, Fs5, F5, R, Eb5, D5, C5, T, R, Eb5,
      Ab5, R, G5, F5, G5, R, D5, B4, C5, T, T, T, R, G4, B4, D5,
    ],
    harm: [
      G4, R, C5, R, Eb5, D5, Eb5, F5, Eb5, R, D5, C5, B4, T, R, G4,
      G4, R, B4, C5, D5, R, F5, Eb5, D5, T, Eb5, T, B4, T, R, D4,
      G5, R, Fs5, F5, E5, Eb5, D5, Cs5, C5, R, C5, B4, G4, T, R, C5,
      F5, R, Eb5, D5, D5, R, B4, G4, G4, T, T, T, R, D4, G4, B4,
    ],
    bass: [
      C2, C3, C2, C3, Eb2, Eb3, D2, D3, C2, C3, Ab2, Ab3, G2, G3, G2, G3,
      C2, C3, B2, B3, Ab2, Ab3, G2, G3, D2, D3, G2, G3, G2, G3, B2, G2,
      C2, C3, C2, C3, F2, F3, Fs2, Fs3, G2, G3, G2, G3, C2, C3, Bb2, Bb3,
      Ab2, Ab3, G2, G3, G2, G3, G2, G3, C2, R, G2, R, C2, C3, G2, B2,
    ],
    drums: 'B.H.X.HBK.B.X.HBB.H.X.H.B.X.TTX.B.H.X.HBK.B.X.HBB.H.X.B.X.TTX.XS',
  },
  {
    // 11: Club Brawl / Bean Ball Mode (F Major Upbeat Arcade Scramble)
    name: '11. 社團大亂鬥 (個人混戰曲)',
    bpm: 156,
    crisisBpm: 194,
    leadDuty: 0.25,
    harmDuty: 0.5,
    lead: [
      A4, C5, F5, R, E5, D5, C5, R, Bb4, D5, G5, R, F5, E5, D5, R,
      C5, E5, G5, R, A5, G5, E5, C5, F5, T, A5, T, C6, T, R, A5,
      Bb5, R, A5, G5, A5, R, G5, F5, G5, R, F5, E5, D5, T, R, C5,
      F5, G5, A5, Bb5, A5, R, G5, E5, F5, T, T, T, R, C5, D5, E5,
    ],
    harm: [
      F4, A4, C5, R, C5, Bb4, A4, R, G4, Bb4, D5, R, D5, C5, Bb4, R,
      G4, C5, E5, R, F5, E5, C5, G4, C5, T, F5, T, A5, T, R, F5,
      G5, R, F5, E5, F5, R, E5, D5, E5, R, D5, C5, Bb4, T, R, G4,
      C5, D5, F5, G5, F5, R, E5, C5, C5, T, T, T, R, A4, Bb4, C5,
    ],
    bass: [
      F2, R, C3, R, F2, R, C3, R, G2, R, D3, R, G2, R, D3, R,
      C2, R, G2, R, C3, R, G2, R, F2, R, C3, R, F2, A2, C3, A2,
      Bb2, R, F3, R, F2, R, C3, R, G2, R, D3, R, C2, R, G2, R,
      F2, R, Bb2, R, C3, R, C2, R, F2, R, C3, R, F2, R, C2, R,
    ],
    drums: 'B.H.X.H.B.B.X.H.B.H.X.H.B.X.TTX.B.H.X.H.B.B.X.H.B.H.X.B.X.X.TTXS',
  },
];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Generates an authentic NES Ricoh 2A03 pulse PeriodicWave via Fourier coefficients.
 */
function createPulseWave(ctx: AudioContext, duty: number): PeriodicWave {
  const harmonics = 28;
  const real = new Float32Array(harmonics + 1);
  const imag = new Float32Array(harmonics + 1);
  for (let n = 1; n <= harmonics; n++) {
    real[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
    imag[n] = 0;
  }
  return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
}

/**
 * Generates a warm, slightly stepped NES 4-bit quantized Triangle Wave for bass.
 */
function createNesTriangleWave(ctx: AudioContext): PeriodicWave {
  const harmonics = 21;
  const real = new Float32Array(harmonics + 1);
  const imag = new Float32Array(harmonics + 1);
  for (let n = 1; n <= harmonics; n += 2) {
    const sign = ((n - 1) / 2) % 2 === 0 ? 1 : -1;
    imag[n] = (8 / (Math.PI * Math.PI * n * n)) * sign;
    // Slight 4-bit stepping harmonic edge typical of 2A03 triangle channel
    if (n >= 11 && n <= 15) {
      imag[n] += 0.025 * sign;
    }
  }
  return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
}

class NekketsuChiptuneEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private pulse12Wave: PeriodicWave | null = null;
  private pulse25Wave: PeriodicWave | null = null;
  private pulse50Wave: PeriodicWave | null = null;
  private triBassWave: PeriodicWave | null = null;

  private isPlayingBgm = false;
  private isMuted = false;
  private bgmVolume = 0.55;
  private sfxVolume = 0.78;
  private currentTrackIdx = 0;
  private crisisMode = false;

  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private stepIdx = 0;

  // Custom imported audio files
  private customTracks: Array<{ name: string; url: string }> = [];
  private customAudioEl: HTMLAudioElement | null = null;
  private activeCustomIdx = -1; // -1 means built-in FC 8-bit chiptune

  public unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.bgmGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();

        this.masterGain.gain.value = this.isMuted ? 0 : 1;
        this.bgmGain.gain.value = this.bgmVolume;
        this.sfxGain.gain.value = this.sfxVolume;

        this.bgmGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        // Prebuild authentic NES 2A03 PeriodicWaves
        this.pulse12Wave = createPulseWave(this.ctx, 0.125);
        this.pulse25Wave = createPulseWave(this.ctx, 0.25);
        this.pulse50Wave = createPulseWave(this.ctx, 0.5);
        this.triBassWave = createNesTriangleWave(this.ctx);

        // Precompute white noise buffer for FC LFSR-style percussion & SFX
        const len = this.ctx.sampleRate * 1.0;
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const ch = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          ch[i] = Math.random() * 2 - 1;
        }
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      // iOS Safari Web Audio gesture unlock via silent 1-sample buffer
      const silent = this.ctx.createBuffer(1, 1, 22050);
      const src = this.ctx.createBufferSource();
      src.buffer = silent;
      src.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Gracefully degrade if audio hardware is unavailable
    }
  }

  public haptic(pattern: number | number[]): void {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore on unsupported devices (e.g. iOS Safari)
    }
  }

  public setVolumes(bgmVol: number, sfxVol: number, muted: boolean): void {
    this.bgmVolume = Math.max(0, Math.min(1, bgmVol));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVol));
    this.isMuted = muted;
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(this.bgmVolume, this.ctx.currentTime, 0.03);
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.03);
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 1, this.ctx.currentTime, 0.03);
    }
    if (this.customAudioEl) {
      this.customAudioEl.volume = this.isMuted ? 0 : this.bgmVolume;
    }
  }

  public getTrackList(): string[] {
    const builtIn = TRACKS.map((t) => t.name);
    const custom = this.customTracks.map((t, i) => `[自訂] ${i + 1}. ${t.name}`);
    return [...builtIn, ...custom];
  }

  public getActiveTrackDisplay(): string {
    if (this.activeCustomIdx >= 0 && this.customTracks[this.activeCustomIdx]) {
      return `自訂音檔：${this.customTracks[this.activeCustomIdx].name}`;
    }
    return TRACKS[this.currentTrackIdx]?.name ?? TRACKS[0].name;
  }

  public getCurrentIndex(): number {
    return this.activeCustomIdx >= 0 ? TRACKS.length + this.activeCustomIdx : this.currentTrackIdx;
  }

  public addCustomFiles(files: FileList): number {
    let added = 0;
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (!f.type.startsWith('audio/') && !/\.(mp3|ogg|wav|m4a|flac)$/i.test(f.name)) continue;
      const url = URL.createObjectURL(f);
      this.customTracks.push({ name: f.name.replace(/\.[^.]+$/, ''), url });
      added++;
    }
    if (added > 0) {
      this.selectTrack(TRACKS.length + this.customTracks.length - 1);
    }
    return added;
  }

  public selectTrack(combinedIdx: number): void {
    if (combinedIdx >= TRACKS.length) {
      const cIdx = combinedIdx - TRACKS.length;
      if (this.customTracks[cIdx]) {
        this.activeCustomIdx = cIdx;
        this.startCustomAudio();
        return;
      }
    }
    this.activeCustomIdx = -1;
    this.stopCustomAudio();
    this.currentTrackIdx = Math.max(0, Math.min(TRACKS.length - 1, combinedIdx));
    if (this.isPlayingBgm) {
      this.startBgm(this.currentTrackIdx);
    }
  }

  public cycleTrack(): string {
    const total = TRACKS.length + this.customTracks.length;
    const next = (this.getCurrentIndex() + 1) % total;
    this.selectTrack(next);
    return this.getActiveTrackDisplay();
  }

  public setCrisisMode(active: boolean): void {
    if (this.crisisMode === active) return;
    this.crisisMode = active;
    if (this.customAudioEl) {
      this.customAudioEl.playbackRate = active ? 1.18 : 1.0;
    }
  }

  public startBgm(trackIdx?: number): void {
    this.unlock();
    if (typeof trackIdx === 'number' && this.activeCustomIdx < 0) {
      this.currentTrackIdx = Math.max(0, Math.min(TRACKS.length - 1, trackIdx));
    }
    this.isPlayingBgm = true;

    if (this.activeCustomIdx >= 0) {
      this.stopSynthScheduler();
      this.startCustomAudio();
      return;
    }

    this.stopCustomAudio();
    if (!this.ctx) return;

    if (this.schedulerTimer === null) {
      this.stepIdx = 0;
      this.nextStepTime = this.ctx.currentTime + 0.05;
      this.schedulerTimer = window.setInterval(() => this.scheduleLoop(), 25);
    } else if (typeof trackIdx === 'number') {
      // Reset phrase on track change
      this.stepIdx = 0;
    }
  }

  public stopBgm(): void {
    this.isPlayingBgm = false;
    this.stopSynthScheduler();
    this.stopCustomAudio();
  }

  private stopSynthScheduler(): void {
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private startCustomAudio(): void {
    const track = this.customTracks[this.activeCustomIdx];
    if (!track) return;
    this.stopSynthScheduler();
    if (!this.customAudioEl) {
      this.customAudioEl = new Audio();
      this.customAudioEl.loop = true;
    }
    if (this.customAudioEl.src !== track.url) {
      this.customAudioEl.src = track.url;
    }
    this.customAudioEl.volume = this.isMuted ? 0 : this.bgmVolume;
    this.customAudioEl.playbackRate = this.crisisMode ? 1.18 : 1.0;
    if (this.isPlayingBgm) {
      void this.customAudioEl.play().catch(() => {});
    }
  }

  private stopCustomAudio(): void {
    if (this.customAudioEl) {
      this.customAudioEl.pause();
    }
  }

  private countTiedSteps(arr: number[], startIdx: number): number {
    let count = 1;
    const len = arr.length;
    for (let i = 1; i < 16; i++) {
      const idx = (startIdx + i) % len;
      if (arr[idx] === T) count++;
      else break;
    }
    return count;
  }

  private getWave(duty: 0.125 | 0.25 | 0.5): PeriodicWave | null {
    if (duty === 0.125) return this.pulse12Wave;
    if (duty === 0.25) return this.pulse25Wave;
    return this.pulse50Wave;
  }

  private scheduleLoop(): void {
    if (!this.ctx || !this.isPlayingBgm || this.ctx.state !== 'running') return;
    const lookAhead = 0.14;
    const pattern = TRACKS[this.currentTrackIdx] ?? TRACKS[0];
    const effectiveBpm = this.crisisMode ? pattern.crisisBpm : pattern.bpm;
    const stepDur = 60 / effectiveBpm / 4; // 16th note

    while (this.nextStepTime < this.ctx.currentTime + lookAhead) {
      this.triggerStep(pattern, this.stepIdx, this.nextStepTime, stepDur);
      this.nextStepTime += stepDur;
      this.stepIdx = (this.stepIdx + 1) % pattern.lead.length;
    }
  }

  private triggerStep(
    track: ChiptuneTrack,
    idx: number,
    time: number,
    stepDur: number
  ): void {
    if (!this.ctx || !this.bgmGain) return;

    // 1. Pulse 1 Lead (25% or 12.5% duty + delayed vibrato on sustained notes)
    const leadNote = track.lead[idx];
    if (leadNote > 0) {
      const tied = this.countTiedSteps(track.lead, idx);
      const dur = Math.max(0.05, tied * stepDur * 0.92);
      this.playPulseNote(
        midiToFreq(leadNote),
        time,
        dur,
        0.16,
        track.leadDuty,
        tied >= 3
      );
    }

    // 2. Pulse 2 Harmony
    const harmNote = track.harm[idx];
    if (harmNote > 0) {
      const tied = this.countTiedSteps(track.harm, idx);
      const dur = Math.max(0.05, tied * stepDur * 0.9);
      this.playPulseNote(
        midiToFreq(harmNote),
        time,
        dur,
        0.105,
        track.harmDuty,
        false
      );
    }

    // 3. NES 4-bit Triangle Bass
    const bassNote = track.bass[idx];
    if (bassNote > 0) {
      const tied = this.countTiedSteps(track.bass, idx);
      const dur = Math.max(0.055, tied * stepDur * 0.94);
      this.playTriangleBass(midiToFreq(bassNote), time, dur, 0.25);
    }

    // 4. NES Noise & Tom Drums
    const drumChar = track.drums[idx] ?? '.';
    if (drumChar === 'K' || drumChar === 'B') {
      this.playNesKick(time, 0.30);
    }
    if (drumChar === 'S' || drumChar === 'X') {
      this.playNesSnare(time, 0.20);
    }
    if (drumChar === 'H' || drumChar === 'B' || drumChar === 'X') {
      this.playNesHat(time, drumChar === 'H' ? 0.065 : 0.045);
    }
    if (drumChar === 'T') {
      this.playNesTom(time, 0.20);
    }
  }

  private playPulseNote(
    freq: number,
    time: number,
    dur: number,
    vol: number,
    duty: 0.125 | 0.25 | 0.5,
    vibrato: boolean
  ): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const wave = this.getWave(duty);
    if (wave) {
      osc.setPeriodicWave(wave);
    } else {
      osc.type = 'square';
    }
    osc.frequency.setValueAtTime(freq, time);

    // Crisp FC 8-bit envelope (snappy attack, slight decay shelf, clean release)
    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(vol, time + 0.004);
    env.gain.setValueAtTime(vol * 0.86, time + Math.min(0.045, dur * 0.5));
    env.gain.exponentialRampToValueAtTime(0.001, time + dur);

    if (vibrato && dur > 0.14) {
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(5.8, time);
      lfoGain.gain.setValueAtTime(0, time);
      lfoGain.gain.setValueAtTime(0, time + 0.075);
      lfoGain.gain.linearRampToValueAtTime(8.5, time + 0.14);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.detune);
      lfo.start(time);
      lfo.stop(time + dur + 0.02);
    }

    osc.connect(env);
    env.connect(this.bgmGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private playTriangleBass(freq: number, time: number, dur: number, vol: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    if (this.triBassWave) {
      osc.setPeriodicWave(this.triBassWave);
    } else {
      osc.type = 'triangle';
    }
    osc.frequency.setValueAtTime(freq, time);
    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(vol, time + 0.004);
    env.gain.setValueAtTime(vol * 0.92, time + Math.max(0.01, dur - 0.012));
    env.gain.linearRampToValueAtTime(0.001, time + dur);
    osc.connect(env);
    env.connect(this.bgmGain);
    osc.start(time);
    osc.stop(time + dur + 0.015);
  }

  private playNesKick(time: number, vol: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(168, time);
    osc.frequency.exponentialRampToValueAtTime(46, time + 0.068);
    env.gain.setValueAtTime(vol, time);
    env.gain.exponentialRampToValueAtTime(0.001, time + 0.085);
    osc.connect(env);
    env.connect(this.bgmGain);
    osc.start(time);
    osc.stop(time + 0.09);
  }

  private playNesTom(time: number, vol: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, time);
    osc.frequency.exponentialRampToValueAtTime(125, time + 0.07);
    env.gain.setValueAtTime(vol, time);
    env.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
    osc.connect(env);
    env.connect(this.bgmGain);
    osc.start(time);
    osc.stop(time + 0.085);
  }

  private playNesSnare(time: number, vol: number): void {
    if (!this.ctx || !this.bgmGain || !this.noiseBuffer) return;
    const body = this.ctx.createOscillator();
    const bEnv = this.ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(215, time);
    body.frequency.exponentialRampToValueAtTime(110, time + 0.05);
    bEnv.gain.setValueAtTime(vol * 0.55, time);
    bEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
    body.connect(bEnv);
    bEnv.connect(this.bgmGain);
    body.start(time);
    body.stop(time + 0.065);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850;
    bp.Q.value = 0.7;
    const nEnv = this.ctx.createGain();
    nEnv.gain.setValueAtTime(vol, time);
    nEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.085);
    noise.connect(bp);
    bp.connect(nEnv);
    nEnv.connect(this.bgmGain);
    noise.start(time);
    noise.stop(time + 0.09);
  }

  private playNesHat(time: number, vol: number): void {
    if (!this.ctx || !this.bgmGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7400;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(vol, time);
    env.gain.exponentialRampToValueAtTime(0.001, time + 0.028);
    noise.connect(hp);
    hp.connect(env);
    env.connect(this.bgmGain);
    noise.start(time);
    noise.stop(time + 0.032);
  }

  // ==================== CLASSIC FC JINGLES ====================

  public playVictoryFanfare(): void {
    this.unlock();
    if (!this.ctx || !this.bgmGain) return;
    const t = this.ctx.currentTime + 0.04;
    const fanfareLead: Array<[number, number, number]> = [
      [C5, 0.0, 0.11],
      [D5, 0.12, 0.11],
      [E5, 0.24, 0.11],
      [G5, 0.36, 0.22],
      [E5, 0.60, 0.11],
      [G5, 0.72, 0.12],
      [C6, 0.86, 0.52],
    ];
    const fanfareHarm: Array<[number, number, number]> = [
      [G4, 0.0, 0.11],
      [B4, 0.12, 0.11],
      [C5, 0.24, 0.11],
      [E5, 0.36, 0.22],
      [C5, 0.60, 0.11],
      [E5, 0.72, 0.12],
      [G5, 0.86, 0.52],
    ];
    for (const [m, off, d] of fanfareLead) {
      this.playPulseNote(midiToFreq(m), t + off, d, 0.19, 0.25, d >= 0.4);
    }
    for (const [m, off, d] of fanfareHarm) {
      this.playPulseNote(midiToFreq(m), t + off, d, 0.13, 0.5, false);
    }
    this.playTriangleBass(midiToFreq(C3), t, 0.34, 0.24);
    this.playTriangleBass(midiToFreq(G2), t + 0.36, 0.48, 0.24);
    this.playTriangleBass(midiToFreq(C3), t + 0.86, 0.52, 0.26);
  }

  public playDefeatJingle(): void {
    this.unlock();
    if (!this.ctx || !this.bgmGain) return;
    const t = this.ctx.currentTime + 0.04;
    const notes: Array<[number, number, number]> = [
      [E4, 0.0, 0.17],
      [Eb4, 0.19, 0.17],
      [D4, 0.38, 0.17],
      [Cs4, 0.57, 0.17],
      [C4, 0.76, 0.55],
    ];
    for (const [m, off, d] of notes) {
      this.playPulseNote(midiToFreq(m), t + off, d, 0.17, 0.25, d >= 0.4);
      this.playTriangleBass(midiToFreq(m - 12), t + off, d, 0.2);
    }
  }

  // ==================== SFX ====================

  public playSelect(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.setValueAtTime(780, t + 0.035);
    env.gain.setValueAtTime(0.14, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  public playJump(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.11);
    env.gain.setValueAtTime(0.22, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.13);
  }

  public playSweetSpot(isAir: boolean): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(isAir ? 1320 : 980, t);
    osc.frequency.exponentialRampToValueAtTime(isAir ? 1760 : 1280, t + 0.06);
    env.gain.setValueAtTime(0.11, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  public playThrow(isPass = false): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(isPass ? 1200 : 1800, t);
    bp.frequency.exponentialRampToValueAtTime(420, t + 0.12);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(isPass ? 0.18 : 0.30, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    noise.connect(bp);
    bp.connect(env);
    env.connect(this.sfxGain);
    noise.start(t);
    noise.stop(t + 0.14);
  }

  public playSuperThrow(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(920, t);
    osc.frequency.exponentialRampToValueAtTime(120, t + 0.28);
    env.gain.setValueAtTime(0.24, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.31);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2800, t);
    lp.frequency.exponentialRampToValueAtTime(300, t + 0.28);
    const nEnv = this.ctx.createGain();
    nEnv.gain.setValueAtTime(0.36, t);
    nEnv.gain.exponentialRampToValueAtTime(0.001, t + 0.29);
    noise.connect(lp);
    lp.connect(nEnv);
    nEnv.connect(this.sfxGain);
    noise.start(t);
    noise.stop(t + 0.3);
  }

  public playCatch(isSuper: boolean): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isSuper ? 320 : 240, t);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.12);
    env.gain.setValueAtTime(isSuper ? 0.45 : 0.32, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.15);

    if (isSuper) {
      const chime = this.ctx.createOscillator();
      const cEnv = this.ctx.createGain();
      chime.type = 'square';
      chime.frequency.setValueAtTime(660, t + 0.03);
      chime.frequency.setValueAtTime(990, t + 0.09);
      cEnv.gain.setValueAtTime(0.18, t + 0.03);
      cEnv.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      chime.connect(cEnv);
      cEnv.connect(this.sfxGain);
      chime.start(t + 0.03);
      chime.stop(t + 0.23);
    }
  }

  public playHit(heavy: boolean): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(heavy ? 180 : 240, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + (heavy ? 0.28 : 0.16));
    env.gain.setValueAtTime(heavy ? 0.48 : 0.35, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + (heavy ? 0.3 : 0.18));
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.31);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = heavy ? 1900 : 1400;
    const nEnv = this.ctx.createGain();
    nEnv.gain.setValueAtTime(heavy ? 0.44 : 0.28, t);
    nEnv.gain.exponentialRampToValueAtTime(0.001, t + (heavy ? 0.22 : 0.12));
    noise.connect(lp);
    lp.connect(nEnv);
    nEnv.connect(this.sfxGain);
    noise.start(t);
    noise.stop(t + 0.24);
  }

  public playStep(terrain: TerrainType): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = terrain === 'ice' ? 2800 : terrain === 'mud' ? 420 : 950;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.055, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    noise.connect(bp);
    bp.connect(env);
    env.connect(this.sfxGain);
    noise.start(t);
    noise.stop(t + 0.045);
  }

  public playBounce(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(95, t + 0.07);
    env.gain.setValueAtTime(0.16, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  public playWhistle(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2450, t);
    lfo.frequency.setValueAtTime(38, t);
    lfoGain.gain.setValueAtTime(110, t);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    env.gain.setValueAtTime(0.16, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 0.37);
    lfo.stop(t + 0.37);
  }

  public playAngel(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      const start = t + i * 0.08;
      osc.frequency.setValueAtTime(freq, start);
      env.gain.setValueAtTime(0.15, start);
      env.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  }
}

export const nuAudio = new NekketsuChiptuneEngine();

if (typeof window !== 'undefined') {
  const gestureUnlock = () => {
    nuAudio.unlock();
  };
  window.addEventListener('touchstart', gestureUnlock, { passive: true, once: true });
  window.addEventListener('pointerdown', gestureUnlock, { passive: true, once: true });
}
