// Authentic Classical Piano Repertoire (Beginner Beyer -> Pro Beethoven)
// Every note carries its REAL musical pitch (MIDI) and REAL classical piano fingering (LH 5..1, RH 1..5).
// The 10-key piano layout maps directly to all 10 fingers:
//   Left Hand : Pinky(W), Ring(B), Middle(W), Index(B), Thumb(W)
//   Right Hand: Thumb(W), Index(B), Middle(W), Ring(B), Pinky(W)

(function (global) {
  'use strict';

  const { noteNameToMidi, midiToNoteName } = global.PianoAudio;

  // Canonical 10-finger piano lane definitions (left to right on the keyboard)
  // Note: No 0..9 numbering is exposed to players; lanes are modeled by hand & classical finger (1=thumb..5=pinky).
  const FINGER_LANES = [
    { id: 'L5', hand: 'L', finger: 5, fingerNameKo: '왼손 새끼', keyType: 'white', whiteSlot: 0 },
    { id: 'L4', hand: 'L', finger: 4, fingerNameKo: '왼손 약지', keyType: 'black', whiteSlot: null },
    { id: 'L3', hand: 'L', finger: 3, fingerNameKo: '왼손 중지', keyType: 'white', whiteSlot: 1 },
    { id: 'L2', hand: 'L', finger: 2, fingerNameKo: '왼손 검지', keyType: 'black', whiteSlot: null },
    { id: 'L1', hand: 'L', finger: 1, fingerNameKo: '왼손 엄지', keyType: 'white', whiteSlot: 2 },
    { id: 'R1', hand: 'R', finger: 1, fingerNameKo: '오른손 엄지', keyType: 'white', whiteSlot: 3 },
    { id: 'R2', hand: 'R', finger: 2, fingerNameKo: '오른손 검지', keyType: 'black', whiteSlot: null },
    { id: 'R3', hand: 'R', finger: 3, fingerNameKo: '오른손 중지', keyType: 'white', whiteSlot: 4 },
    { id: 'R4', hand: 'R', finger: 4, fingerNameKo: '오른손 약지', keyType: 'black', whiteSlot: null },
    { id: 'R5', hand: 'R', finger: 5, fingerNameKo: '오른손 새끼', keyType: 'white', whiteSlot: 5 }
  ];

  const LANE_BY_ID = {};
  FINGER_LANES.forEach((lane, idx) => {
    lane.index = idx;
    LANE_BY_ID[lane.id] = idx;
  });

  function fingerToLaneIndex(hand, finger) {
    const id = `${hand}${finger}`;
    return LANE_BY_ID[id] !== undefined ? LANE_BY_ID[id] : 5;
  }

  // Helper score builder: works in musical beats and converts to exact seconds using BPM
  class ScoreBuilder {
    constructor(bpm, beatsPerBar = 4) {
      this.bpm = bpm;
      this.secPerBeat = 60 / bpm;
      this.beatsPerBar = beatsPerBar;
      this.raw = [];
    }

    /**
     * Add a single note or chord anchored on a specific hand & classical finger (1=thumb..5=pinky).
     * pitch: string ('E5') or array (['C3','E3','G3']) where index 0 is primary displayed pitch.
     */
    add(beat, hand, finger, pitch, durBeats = 0.5, opts = {}) {
      const pitches = Array.isArray(pitch) ? pitch : [pitch];
      const midis = pitches.map((p) => noteNameToMidi(p));
      const lane = fingerToLaneIndex(hand, finger);
      const time = beat * this.secPerBeat;
      const duration = Math.max(0.14, durBeats * this.secPerBeat);
      const holdBeats = opts.hold ? durBeats : 0;
      const holdDuration = holdBeats >= 1.25 ? holdBeats * this.secPerBeat : 0;

      this.raw.push({
        beat,
        time,
        hand,
        finger,
        laneId: `${hand}${finger}`,
        lane,
        midi: midis[0],
        chordMidi: midis,
        noteName: midiToNoteName(midis[0], false),
        fullNoteName: midiToNoteName(midis[0], true),
        duration,
        holdDuration,
        velocity: opts.vel !== undefined ? opts.vel : (hand === 'R' ? 0.80 : 0.64),
        staccato: !!opts.staccato
      });
      return this;
    }

    /**
     * Add a sequential phrase of [finger, pitch, durBeats, opts?] starting at startBeat.
     * Use pitch = null or 'R' for a musical rest.
     */
    phrase(startBeat, hand, items, defaultVel) {
      let b = startBeat;
      for (const item of items) {
        const [finger, pitch, dur, opts = {}] = item;
        if (pitch !== null && pitch !== 'R' && pitch !== undefined) {
          const merged = defaultVel !== undefined && opts.vel === undefined
            ? { ...opts, vel: defaultVel }
            : opts;
          this.add(b, hand, finger, pitch, dur, merged);
        }
        b += dur;
      }
      return b;
    }

    build() {
      // Deduplicate identical (lane, near-identical time) accidents and sort chronologically
      this.raw.sort((a, b) => a.time - b.time || a.lane - b.lane);
      const cleaned = [];
      for (const n of this.raw) {
        const prev = cleaned.length ? cleaned[cleaned.length - 1] : null;
        if (prev && prev.lane === n.lane && Math.abs(prev.time - n.time) < 0.03) {
          // Merge extra pitch into chordMidi
          n.chordMidi.forEach((m) => {
            if (!prev.chordMidi.includes(m)) prev.chordMidi.push(m);
          });
          continue;
        }
        cleaned.push(n);
      }
      // Assign stable IDs
      cleaned.forEach((n, i) => {
        n.id = i;
      });
      return cleaned;
    }
  }

  // =========================================================================
  // 1. LV.1 입문 · 바이엘 (Beyer Op. 101 — C Major 5-Finger Study)
  // Authentic C-position 5-finger training (LH: C3-G3 = 5..1, RH: C4-G4 = 1..5)
  // =========================================================================
  function buildBeyer() {
    const s = new ScoreBuilder(92, 4);

    // Part A (Bars 1-8): Classic Beyer No. 12/44 stepwise melody & contrary 5-finger response
    // RH: C4-D4-E4-F4-G4-E4-C4 | D4-E4-F4-D4-E4-C4 | C4-D4-E4-F4-G4-F4-E4-D4 | C4---
    s.phrase(0, 'R', [
      [1, 'C4', 1], [2, 'D4', 1], [3, 'E4', 1], [4, 'F4', 1],
      [5, 'G4', 1], [3, 'E4', 1], [1, 'C4', 2, { hold: true }],
      [2, 'D4', 1], [3, 'E4', 1], [4, 'F4', 1], [2, 'D4', 1],
      [3, 'E4', 1], [2, 'D4', 1], [1, 'C4', 2, { hold: true }],
      [1, 'C4', 0.5], [2, 'D4', 0.5], [3, 'E4', 0.5], [4, 'F4', 0.5], [5, 'G4', 1], [5, 'G4', 1],
      [4, 'F4', 0.5], [3, 'E4', 0.5], [2, 'D4', 0.5], [3, 'E4', 0.5], [4, 'F4', 1], [2, 'D4', 1],
      [3, 'E4', 0.5], [4, 'F4', 0.5], [5, 'G4', 0.5], [3, 'E4', 0.5], [4, 'F4', 0.5], [3, 'E4', 0.5], [2, 'D4', 0.5], [3, 'E4', 0.5],
      [1, 'C4', 2, { hold: true }], [3, 'E4', 1], [1, 'C4', 1]
    ], 0.78);

    // LH accompaniment in C position (L5=C3, L4=D3, L3=E3, L2=F3, L1=G3)
    s.phrase(0, 'L', [
      [5, 'C3', 2, { hold: true }], [1, 'G3', 2, { hold: true }],
      [3, 'E3', 2, { hold: true }], [5, 'C3', 2, { hold: true }],
      [1, 'G3', 2, { hold: true }], [2, 'F3', 2, { hold: true }],
      [3, 'E3', 2], [5, 'C3', 2, { hold: true }],
      [5, 'C3', 1], [1, 'G3', 1], [3, 'E3', 1], [1, 'G3', 1],
      [2, 'F3', 1], [1, 'G3', 1], [4, 'D3', 1], [1, 'G3', 1],
      [5, 'C3', 1], [3, 'E3', 1], [2, 'F3', 1], [1, 'G3', 1],
      [5, ['C3', 'E3', 'G3'], 2, { hold: true }], [1, 'G3', 1], [5, 'C3', 1]
    ], 0.62);

    // Part B (Bars 9-16): Beyer No. 60 style hand dialogue (LH leads, RH echoes) + flowing finale
    s.phrase(32, 'L', [
      [5, 'C3', 1], [4, 'D3', 1], [3, 'E3', 1], [2, 'F3', 1],
      [1, 'G3', 1], [2, 'F3', 1], [3, 'E3', 2, { hold: true }],
      [4, 'D3', 1], [3, 'E3', 1], [2, 'F3', 1], [1, 'G3', 1],
      [3, 'E3', 1], [4, 'D3', 1], [5, 'C3', 2, { hold: true }],
      // Flowing Alberti-style bass for the closing phrase
      [5, 'C3', 0.5], [1, 'G3', 0.5], [3, 'E3', 0.5], [1, 'G3', 0.5],
      [5, 'C3', 0.5], [1, 'G3', 0.5], [3, 'E3', 0.5], [1, 'G3', 0.5],
      [2, 'F3', 0.5], [1, 'G3', 0.5], [4, 'D3', 0.5], [1, 'G3', 0.5],
      [3, 'E3', 0.5], [1, 'G3', 0.5], [4, 'D3', 0.5], [1, 'G3', 0.5],
      [5, 'C3', 0.5], [1, 'G3', 0.5], [3, 'E3', 0.5], [1, 'G3', 0.5],
      [2, 'F3', 0.5], [4, 'D3', 0.5], [1, 'G3', 1],
      [5, ['C3', 'G3'], 2, { hold: true }], [5, ['C3', 'E3', 'G3'], 2, { hold: true }]
    ], 0.65);

    s.phrase(32, 'R', [
      [null, null, 2], [3, 'E4', 1], [4, 'F4', 1],
      [5, 'G4', 1], [4, 'F4', 1], [3, 'E4', 2, { hold: true }],
      [null, null, 2], [4, 'F4', 1], [5, 'G4', 1],
      [3, 'E4', 1], [2, 'D4', 1], [1, 'C4', 2, { hold: true }],
      // Closing melody over LH accompaniment
      [3, 'E4', 0.5], [4, 'F4', 0.5], [5, 'G4', 1], [3, 'E4', 0.5], [4, 'F4', 0.5], [5, 'G4', 1],
      [4, 'F4', 0.5], [3, 'E4', 0.5], [2, 'D4', 1], [3, 'E4', 0.5], [4, 'F4', 0.5], [2, 'D4', 1],
      [1, 'C4', 0.5], [2, 'D4', 0.5], [3, 'E4', 0.5], [4, 'F4', 0.5], [5, 'G4', 1], [4, 'F4', 0.5], [2, 'D4', 0.5],
      [3, 'E4', 2, { hold: true }], [1, ['C4', 'E4', 'G4'], 2, { hold: true }]
    ], 0.80);

    return {
      id: 'beyer-101',
      tier: '입문',
      tierGroup: 'beginner',
      level: 1,
      curriculum: '바이엘 · BEYER',
      title: '바이엘 Op.101 5손가락 에튀드',
      subtitle: 'F. Beyer — Elementary Method in C Major (No.12 & No.44)',
      composer: 'Ferdinand Beyer',
      keySignature: 'C Major',
      timeSignature: '4/4',
      beatsPerBar: 4,
      bpm: 92,
      accent: '#78c9ff',
      description: '양손 다섯 손가락을 도-레-미-파-솔 포지션에 맞춰 차분히 익히는 정통 바이엘 입문 과정입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // 2. LV.2 초급 · 바흐 / 페촐트 — 미뉴에트 G장조 (Minuet in G, BWV Anh. 114)
  // Authentic 3/4 Anna Magdalena Notebook transcription with real fingerings
  // =========================================================================
  function buildMinuetInG() {
    const s = new ScoreBuilder(114, 3);

    // Section A (Bars 1-16, 48 beats)
    s.phrase(0, 'R', [
      // Bar 1-4
      [5, 'D5', 1], [1, 'G4', 0.5], [2, 'A4', 0.5], [3, 'B4', 0.5], [4, 'C5', 0.5],
      [5, 'D5', 1], [1, 'G4', 1, { staccato: true }], [1, 'G4', 1, { staccato: true }],
      [3, 'E5', 1], [1, 'C5', 0.5], [2, 'D5', 0.5], [3, 'E5', 0.5], [4, 'F#5', 0.5],
      [5, 'G5', 1], [1, 'G4', 1, { staccato: true }], [1, 'G4', 1, { staccato: true }],
      // Bar 5-8
      [4, 'C5', 1], [5, 'D5', 0.5], [4, 'C5', 0.5], [3, 'B4', 0.5], [2, 'A4', 0.5],
      [3, 'B4', 1], [4, 'C5', 0.5], [3, 'B4', 0.5], [2, 'A4', 0.5], [1, 'G4', 0.5],
      [2, 'F#4', 1], [3, 'G4', 0.5], [4, 'A4', 0.5], [5, 'B4', 0.5], [1, 'G4', 0.5],
      [3, 'A4', 3, { hold: true }],
      // Bar 9-12
      [5, 'D5', 1], [1, 'G4', 0.5], [2, 'A4', 0.5], [3, 'B4', 0.5], [4, 'C5', 0.5],
      [5, 'D5', 1], [1, 'G4', 1, { staccato: true }], [1, 'G4', 1, { staccato: true }],
      [3, 'E5', 1], [1, 'C5', 0.5], [2, 'D5', 0.5], [3, 'E5', 0.5], [4, 'F#5', 0.5],
      [5, 'G5', 1], [1, 'G4', 1, { staccato: true }], [1, 'G4', 1, { staccato: true }],
      // Bar 13-16
      [4, 'C5', 1], [5, 'D5', 0.5], [4, 'C5', 0.5], [3, 'B4', 0.5], [2, 'A4', 0.5],
      [3, 'B4', 1], [4, 'C5', 0.5], [3, 'B4', 0.5], [2, 'A4', 0.5], [1, 'G4', 0.5],
      [2, 'A4', 1], [3, 'B4', 0.5], [2, 'A4', 0.5], [1, 'G4', 0.5], [2, 'F#4', 0.5],
      [1, 'G4', 3, { hold: true }]
    ], 0.80);

    s.phrase(0, 'L', [
      // Bar 1-4
      [5, ['G3', 'B3'], 2, { hold: true }], [4, 'A3', 1],
      [3, 'B3', 3, { hold: true }],
      [2, 'C4', 3, { hold: true }],
      [3, 'B3', 3, { hold: true }],
      // Bar 5-8
      [4, 'A3', 3, { hold: true }],
      [5, 'G3', 3, { hold: true }],
      [5, 'D3', 1], [3, 'B3', 1], [4, 'G3', 1],
      [5, 'D3', 1], [1, 'D4', 0.5], [2, 'C4', 0.5], [3, 'B3', 0.5], [4, 'A3', 0.5],
      // Bar 9-12
      [3, 'B3', 2, { hold: true }], [4, 'A3', 1],
      [5, 'G3', 1], [3, 'B3', 1], [5, 'G3', 1],
      [2, 'C4', 3, { hold: true }],
      [3, 'B3', 1], [2, 'C4', 0.5], [3, 'B3', 0.5], [4, 'A3', 0.5], [5, 'G3', 0.5],
      // Bar 13-16
      [4, 'A3', 2, { hold: true }], [3, 'F#3', 1],
      [5, 'G3', 2, { hold: true }], [3, 'B3', 1],
      [2, 'C4', 1], [4, 'D3', 1], [5, 'D3', 1],
      [5, ['G2', 'G3'], 3, { hold: true }]
    ], 0.62);

    // Section B (Bars 17-32, beats 48-96)
    s.phrase(48, 'R', [
      // Bar 17-20
      [5, 'B5', 1], [3, 'G5', 0.5], [4, 'A5', 0.5], [5, 'B5', 0.5], [3, 'G5', 0.5],
      [4, 'A5', 1], [1, 'D5', 0.5], [2, 'E5', 0.5], [3, 'F#5', 0.5], [1, 'D5', 0.5],
      [4, 'G5', 1], [2, 'E5', 0.5], [3, 'F#5', 0.5], [4, 'G5', 0.5], [1, 'D5', 0.5],
      [2, 'C#5', 1], [1, 'B4', 0.5], [2, 'C#5', 0.5], [1, 'A4', 1],
      // Bar 21-24
      [1, 'A4', 0.5], [2, 'B4', 0.5], [3, 'C#5', 0.5], [1, 'D5', 0.5], [2, 'E5', 0.5], [3, 'F#5', 0.5],
      [4, 'G5', 1], [3, 'F#5', 1], [2, 'E5', 1],
      [3, 'F#5', 1], [1, 'A4', 1], [2, 'C#5', 1],
      [3, 'D5', 3, { hold: true }],
      // Bar 25-28
      [5, 'D5', 1], [2, 'G4', 0.5], [1, 'F#4', 0.5], [2, 'G4', 1],
      [5, 'E5', 1], [2, 'G4', 0.5], [1, 'F#4', 0.5], [2, 'G4', 1],
      [5, 'D5', 1], [4, 'C5', 1], [3, 'B4', 1],
      [2, 'A4', 0.5], [1, 'G4', 0.5], [2, 'F#4', 0.5], [1, 'G4', 0.5], [2, 'A4', 1],
      // Bar 29-32
      [1, 'D4', 0.5], [2, 'E4', 0.5], [3, 'F#4', 0.5], [1, 'G4', 0.5], [2, 'A4', 0.5], [3, 'B4', 0.5],
      [4, 'C5', 1], [3, 'B4', 1], [2, 'A4', 1],
      [3, 'B4', 0.5], [5, 'D5', 0.5], [1, 'G4', 1], [2, 'F#4', 1],
      [1, ['G4', 'B4', 'G5'], 3, { hold: true }]
    ], 0.80);

    s.phrase(48, 'L', [
      // Bar 17-20
      [5, 'G3', 3, { hold: true }],
      [4, 'F#3', 3, { hold: true }],
      [5, 'E3', 1], [3, 'G3', 1], [5, 'E3', 1],
      [4, 'A3', 2, { hold: true }], [5, 'A2', 1],
      // Bar 21-24
      [4, 'A3', 3, { hold: true }],
      [3, 'B3', 1], [2, 'D4', 1], [1, 'C#4', 1],
      [2, 'D4', 1], [4, 'F#3', 1], [3, 'A3', 1],
      [2, 'D4', 1], [5, 'D3', 1], [2, 'C4', 1],
      // Bar 25-28
      [3, 'B3', 2, { hold: true }], [3, 'B3', 1],
      [2, 'C4', 2, { hold: true }], [2, 'C4', 1],
      [3, 'B3', 1], [4, 'A3', 1], [5, 'G3', 1],
      [5, 'D3', 3, { hold: true }],
      // Bar 29-32
      [5, 'D3', 2, { hold: true }], [4, 'F#3', 1],
      [3, 'E3', 1], [5, 'G3', 1], [4, 'F#3', 1],
      [5, 'G3', 1], [3, 'B3', 1], [5, 'D3', 1],
      [5, ['G2', 'G3'], 3, { hold: true }]
    ], 0.62);

    return {
      id: 'bach-minuet-g',
      tier: '초급',
      tierGroup: 'beginner',
      level: 2,
      curriculum: '바흐 · BACH',
      title: '미뉴에트 G장조',
      subtitle: 'C. Petzold / J.S. Bach — Minuet in G Major, BWV Anh. 114',
      composer: 'C. Petzold (J.S. Bach Notebook)',
      keySignature: 'G Major',
      timeSignature: '3/4',
      beatsPerBar: 3,
      bpm: 114,
      accent: '#9bd8ff',
      description: '3/4박자 우아한 선율과 독립적인 왼손 대위 베이스를 실제 바흐 운지법으로 연주하는 초급 대표 명곡입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // 3. LV.3 초중급 · 부르크뮐러 — 아라베스크 (Burgmüller Op. 100 No. 2)
  // Iconic A minor 16th-note 5-finger flutter (R1-R2-R3-R2-R1) & LH chord staccato
  // =========================================================================
  function buildArabesque() {
    const s = new ScoreBuilder(116, 2);

    // Bars 1-2: Iconic staccato A-minor LH intro (4 eighth-note pulses)
    const lhAmPulse = (startBeat, count) => {
      for (let i = 0; i < count; i++) {
        const finger = i % 2 === 0 ? 5 : 1;
        const chord = i % 2 === 0 ? ['A2', 'A3', 'C4', 'E4'] : ['A3', 'C4', 'E4'];
        s.add(startBeat + i * 0.5, 'L', finger, chord, 0.32, { staccato: true, vel: 0.62 });
      }
    };

    lhAmPulse(0, 8);

    // Bars 3-10 (beats 4..20): Theme A (RH 16th flutter over LH staccato A minor -> E7 -> Am)
    s.phrase(4, 'R', [
      // Bar 3-4: A-B-C-B-A | E5
      [1, 'A4', 0.25], [2, 'B4', 0.25], [3, 'C5', 0.25], [2, 'B4', 0.25],
      [1, 'A4', 0.5, { staccato: true }], [5, 'E5', 0.5, { staccato: true }],
      [null, null, 2],
      // Bar 5-6: A-B-C-B-A | E5 -> E5-D5-C5-B4
      [1, 'A4', 0.25], [2, 'B4', 0.25], [3, 'C5', 0.25], [2, 'B4', 0.25],
      [1, 'A4', 0.5, { staccato: true }], [5, 'E5', 0.5, { staccato: true }],
      [4, 'D5', 0.5], [3, 'C5', 0.5], [2, 'B4', 0.5], [1, 'A4', 0.5],
      // Bar 7-8: A-B-C-D-E-F-E-D | C5-B4-A4-G#4 | A4
      [1, 'A4', 0.25], [2, 'B4', 0.25], [3, 'C5', 0.25], [4, 'D5', 0.25],
      [5, 'E5', 0.5], [3, 'C5', 0.5],
      [4, 'D5', 0.5], [2, 'B4', 0.5], [3, 'C5', 0.5], [1, 'A4', 0.5],
      [2, 'B4', 0.5], [1, 'G#4', 0.5], [2, 'A4', 1, { staccato: true }],
      // Bar 11-12 repeat energy
      [1, 'A4', 0.25], [2, 'B4', 0.25], [3, 'C5', 0.25], [2, 'B4', 0.25],
      [1, 'A4', 0.5, { staccato: true }], [5, 'E5', 0.5, { staccato: true }]
    ], 0.84);

    // LH during Theme A (beats 4..24)
    s.phrase(4, 'L', [
      [5, ['A2', 'E3', 'A3'], 0.5, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }],
      [5, ['A2', 'E3', 'A3'], 0.5, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }],
      [5, ['A2', 'E3'], 0.5, { staccato: true }], [3, ['A3', 'C4', 'E4'], 0.5, { staccato: true }],
      [5, ['A2', 'E3'], 0.5, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }],
      [5, ['A2', 'E3'], 0.5, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }],
      [5, ['A2', 'E3'], 0.5, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }],
      [4, ['D3', 'F3', 'A3'], 0.5, { staccato: true }], [1, ['D3', 'F3', 'A3'], 0.5, { staccato: true }],
      [5, ['E2', 'E3', 'G#3', 'B3'], 0.5, { staccato: true }], [1, ['E3', 'G#3', 'B3'], 0.5, { staccato: true }],
      [5, ['A2', 'E3'], 0.5, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }],
      [3, ['C3', 'E3', 'A3'], 0.5, { staccato: true }], [1, ['A3', 'C4'], 0.5, { staccato: true }],
      [4, ['D3', 'F3', 'A3'], 0.5, { staccato: true }], [2, ['B2', 'D3', 'F3'], 0.5, { staccato: true }],
      [5, ['E2', 'E3', 'G#3'], 0.5, { staccato: true }], [1, ['E3', 'G#3', 'B3'], 0.5, { staccato: true }],
      [5, ['E2', 'E3', 'G#3'], 1, { staccato: true }], [5, ['A2', 'A3'], 1, { staccato: true }],
      [5, ['A2', 'E3'], 0.5, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }],
      [5, ['A2', 'E3'], 0.5, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }]
    ], 0.64);

    // Part B (beats 24..48): Iconic C-Major / G-Major middle section where LH plays the 16th-note Arabesque flutter!
    s.phrase(24, 'R', [
      // Bright C major chords & lyrical upper voice
      [1, ['C4', 'E4', 'G4'], 0.5, { staccato: true }], [5, 'E5', 0.5, { staccato: true }],
      [4, 'D5', 0.5, { staccato: true }], [3, 'C5', 0.5, { staccato: true }],
      [2, ['G4', 'B4', 'D5'], 1, { staccato: true }], [5, 'G5', 1, { staccato: true }],
      [4, 'F5', 0.5], [3, 'E5', 0.5], [2, 'D5', 0.5], [3, 'E5', 0.5],
      [1, 'C5', 1, { staccato: true }], [5, 'G5', 1, { staccato: true }],
      [1, ['C4', 'E4', 'G4'], 0.5, { staccato: true }], [3, 'E5', 0.5, { staccato: true }],
      [2, 'D5', 0.5, { staccato: true }], [1, 'C5', 0.5, { staccato: true }],
      [4, 'F5', 0.5], [3, 'E5', 0.5], [2, 'D5', 0.5], [1, 'C5', 0.5],
      [2, 'B4', 0.5], [3, 'C5', 0.5], [4, 'D5', 0.5], [2, 'B4', 0.5],
      [3, 'C5', 1], [1, ['G4', 'B4', 'D5'], 1, { staccato: true }],
      // Transition back to A minor (E7 suspense)
      [5, 'E5', 0.5], [4, 'D5', 0.5], [3, 'C5', 0.5], [2, 'B4', 0.5],
      [1, 'A4', 0.5], [2, 'B4', 0.5], [3, 'C5', 0.5], [2, 'B4', 0.5]
    ], 0.80);

    s.phrase(24, 'L', [
      // LH plays the signature 16th-note flutter!
      [5, 'C3', 0.25], [4, 'D3', 0.25], [3, 'E3', 0.25], [4, 'D3', 0.25], [5, 'C3', 1, { staccato: true }],
      [5, 'G2', 0.25], [4, 'A2', 0.25], [3, 'B2', 0.25], [4, 'A2', 0.25], [5, 'G2', 1, { staccato: true }],
      [4, 'D3', 0.5], [1, 'G3', 0.5], [3, 'F3', 0.5], [1, 'G3', 0.5],
      [5, 'C3', 0.5], [1, 'G3', 0.5], [3, 'E3', 0.5], [1, 'G3', 0.5],
      [5, 'C3', 0.25], [4, 'D3', 0.25], [3, 'E3', 0.25], [4, 'D3', 0.25], [5, 'C3', 1, { staccato: true }],
      [2, 'F3', 0.5], [1, 'A3', 0.5], [4, 'D3', 0.5], [1, 'A3', 0.5],
      [5, 'G2', 0.5], [1, 'G3', 0.5], [3, 'D3', 0.5], [1, 'G3', 0.5],
      [5, 'C3', 1], [5, ['G2', 'G3'], 1, { staccato: true }],
      [5, 'E2', 0.5], [1, 'E3', 0.5], [2, 'G#3', 0.5], [1, 'B3', 0.5],
      [5, 'E2', 0.5], [1, 'E3', 0.5], [3, 'G#3', 1, { staccato: true }]
    ], 0.68);

    // Part A' Finale (beats 48..72): Fiery return of A-minor flutter & dramatic coda!
    s.phrase(48, 'R', [
      [1, 'A4', 0.25], [2, 'B4', 0.25], [3, 'C5', 0.25], [2, 'B4', 0.25],
      [1, 'A4', 0.5, { staccato: true }], [5, 'E5', 0.5, { staccato: true }],
      [1, 'A4', 0.25], [2, 'B4', 0.25], [3, 'C5', 0.25], [2, 'B4', 0.25],
      [1, 'A4', 0.5, { staccato: true }], [5, 'E5', 0.5, { staccato: true }],
      [4, 'F5', 0.25], [3, 'E5', 0.25], [2, 'D5', 0.25], [3, 'E5', 0.25],
      [4, 'F5', 0.5], [2, 'D5', 0.5],
      [3, 'E5', 0.25], [2, 'D5', 0.25], [1, 'C5', 0.25], [2, 'D5', 0.25],
      [3, 'E5', 0.5], [1, 'C5', 0.5],
      // Rising virtuosic A-minor arpeggio coda!
      [1, 'A4', 0.25], [2, 'B4', 0.25], [3, 'C5', 0.25], [4, 'D5', 0.25],
      [5, 'E5', 0.25], [4, 'D5', 0.25], [3, 'C5', 0.25], [2, 'B4', 0.25],
      [1, 'A4', 0.25], [2, 'C5', 0.25], [3, 'E5', 0.25], [5, 'A5', 0.25],
      [5, 'A5', 0.5, { staccato: true, vel: 0.92 }], [3, 'E5', 0.5, { staccato: true, vel: 0.90 }],
      [1, ['A4', 'C5', 'E5', 'A5'], 2, { hold: true, vel: 0.95 }]
    ], 0.86);

    s.phrase(48, 'L', [
      [5, ['A2', 'E3'], 0.5, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }],
      [5, ['A2', 'E3'], 0.5, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }],
      [5, ['A2', 'E3'], 0.5, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }],
      [5, ['A2', 'E3'], 0.5, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }],
      [4, ['D3', 'F3', 'A3'], 0.5, { staccato: true }], [1, ['D3', 'F3', 'A3'], 0.5, { staccato: true }],
      [4, ['D3', 'F3', 'A3'], 0.5, { staccato: true }], [1, ['D3', 'F3', 'A3'], 0.5, { staccato: true }],
      [5, ['E2', 'E3', 'G#3'], 0.5, { staccato: true }], [1, ['E3', 'G#3', 'B3'], 0.5, { staccato: true }],
      [5, ['A2', 'E3'], 0.5, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }],
      [4, ['D3', 'F3', 'A3'], 1, { staccato: true }], [5, ['E2', 'E3', 'G#3', 'B3'], 1, { staccato: true }],
      [5, ['A2', 'A3'], 1, { staccato: true }], [1, ['A3', 'C4', 'E4'], 0.5, { staccato: true }], [3, ['E3', 'G#3', 'B3'], 0.5, { staccato: true }],
      [5, ['A1', 'A2', 'E3', 'A3'], 2, { hold: true, vel: 0.92 }]
    ], 0.68);

    return {
      id: 'burgmuller-arabesque',
      tier: '초중급',
      tierGroup: 'beginner',
      level: 3,
      curriculum: '부르크뮐러 · BURGMÜLLER',
      title: '아라베스크 (Arabesque)',
      subtitle: 'F. Burgmüller — 25 Progressive Pieces, Op. 100 No. 2',
      composer: 'Friedrich Burgmüller',
      keySignature: 'A Minor',
      timeSignature: '2/4',
      beatsPerBar: 2,
      bpm: 116,
      accent: '#7de0c8',
      description: '경쾌한 왼손 스타카토 반주 위를 달리는 16분음표 5손가락 패시지(R1-R2-R3-R2-R1)가 일품인 부르크뮐러 인기 명곡입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // 4. LV.4 중급 · 체르니 100번 (Czerny Op. 599 No. 16 — Allegro in C Major)
  // Flowing 16th-note 5-finger runs in RH + Alberti bass & LH response
  // =========================================================================
  function buildCzerny100() {
    const s = new ScoreBuilder(102, 4);

    // Helper: 16th-note 8-note wave in RH
    const waveRH = (beat, seq) => {
      seq.forEach(([f, p], i) => {
        s.add(beat + i * 0.25, 'R', f, p, 0.25, { vel: i % 4 === 0 ? 0.85 : 0.74 });
      });
    };
    const albertiLH = (beat, root, mid, top, bars = 1) => {
      for (let i = 0; i < bars * 2; i++) {
        const b = beat + i * 2;
        s.add(b + 0.0, 'L', 5, root, 0.48, { vel: 0.68 });
        s.add(b + 0.5, 'L', 1, top, 0.48, { vel: 0.56 });
        s.add(b + 1.0, 'L', 3, mid, 0.48, { vel: 0.58 });
        s.add(b + 1.5, 'L', 1, top, 0.48, { vel: 0.56 });
      }
    };

    // Bars 1-4 (beats 0..16): RH 16th 5-finger waves over C - G7 - C - G7/C
    waveRH(0, [[1,'C5'],[2,'D5'],[3,'E5'],[4,'F5'],[5,'G5'],[4,'F5'],[3,'E5'],[2,'D5']]);
    waveRH(2, [[1,'C5'],[3,'E5'],[5,'G5'],[3,'E5'],[1,'C5'],[2,'D5'],[3,'E5'],[1,'C5']]);
    albertiLH(0, 'C3', 'E3', 'G3', 1);

    waveRH(4, [[2,'D5'],[3,'E5'],[4,'F5'],[5,'G5'],[4,'F5'],[3,'E5'],[2,'D5'],[1,'B4']]);
    waveRH(6, [[2,'D5'],[4,'F5'],[5,'G5'],[4,'F5'],[3,'E5'],[2,'D5'],[1,'C5'],[2,'D5']]);
    albertiLH(4, 'G2', 'D3', 'F3', 1);

    waveRH(8, [[3,'E5'],[4,'F5'],[5,'G5'],[4,'F5'],[3,'E5'],[2,'D5'],[1,'C5'],[2,'D5']]);
    waveRH(10, [[3,'E5'],[5,'G5'],[4,'F5'],[3,'E5'],[2,'D5'],[3,'E5'],[4,'F5'],[2,'D5']]);
    albertiLH(8, 'C3', 'E3', 'G3', 1);

    waveRH(12, [[1,'C5'],[2,'D5'],[3,'E5'],[4,'F5'],[5,'G5'],[3,'E5'],[2,'D5'],[1,'B4']]);
    s.phrase(14, 'R', [[1, 'C5', 1], [5, ['E5', 'G5'], 1, { staccato: true }]], 0.84);
    s.phrase(12, 'L', [
      [2, 'F3', 1], [1, 'A3', 1],
      [5, ['G2', 'G3'], 1], [5, ['C3', 'E3', 'G3'], 1, { staccato: true }]
    ], 0.66);

    // Bars 5-8 (beats 16..32): LH takes the 16th-note 5-finger velocity waves! RH plays crisp harmonic melody
    const waveLH = (beat, seq) => {
      seq.forEach(([f, p], i) => {
        s.add(beat + i * 0.25, 'L', f, p, 0.25, { vel: i % 4 === 0 ? 0.76 : 0.66 });
      });
    };
    waveLH(16, [[5,'C3'],[4,'D3'],[3,'E3'],[2,'F3'],[1,'G3'],[2,'F3'],[3,'E3'],[4,'D3']]);
    waveLH(18, [[5,'C3'],[3,'E3'],[1,'G3'],[3,'E3'],[5,'C3'],[4,'D3'],[3,'E3'],[5,'C3']]);
    s.phrase(16, 'R', [
      [3, ['E4', 'C5'], 1], [5, ['G4', 'E5'], 1],
      [4, ['F4', 'D5'], 1], [3, ['E4', 'C5'], 1]
    ], 0.80);

    waveLH(20, [[5,'G2'],[4,'A2'],[3,'B2'],[2,'C3'],[1,'D3'],[2,'C3'],[3,'B2'],[4,'A2']]);
    waveLH(22, [[5,'G2'],[3,'B2'],[1,'D3'],[2,'F3'],[1,'G3'],[2,'F3'],[3,'D3'],[4,'B2']]);
    s.phrase(20, 'R', [
      [2, ['D4', 'B4'], 1], [4, ['F4', 'D5'], 1],
      [5, ['G4', 'F5'], 1], [3, ['E4', 'E5'], 1]
    ], 0.80);

    // Bars 7-8 (beats 24..32): Modulating through F -> Dm -> G7 -> C with both hands brisk
    waveRH(24, [[1,'F4'],[2,'G4'],[3,'A4'],[4,'B4'],[5,'C5'],[4,'B4'],[3,'A4'],[2,'G4']]);
    waveRH(26, [[1,'A4'],[2,'B4'],[3,'C5'],[4,'D5'],[5,'E5'],[4,'D5'],[3,'C5'],[2,'B4']]);
    albertiLH(24, 'F2', 'A2', 'C3', 0.5);
    albertiLH(26, 'D3', 'F3', 'A3', 0.5);

    waveRH(28, [[5,'G5'],[4,'F5'],[3,'E5'],[2,'D5'],[1,'C5'],[2,'D5'],[3,'E5'],[4,'F5']]);
    waveRH(30, [[5,'G5'],[3,'E5'],[2,'D5'],[1,'B4'],[1,'C5'],[3,'E5'],[5,'G5'],[5,'C6']]);
    s.phrase(28, 'L', [
      [5, 'G2', 0.5], [1, 'G3', 0.5], [3, 'D3', 0.5], [1, 'F3', 0.5],
      [5, 'G2', 0.5], [2, 'F3', 0.5], [5, ['C3', 'E3', 'G3'], 1, { hold: true }]
    ], 0.70);

    // Bars 9-12 (beats 32..48): Brilliant recapitulation & coda
    waveRH(32, [[1,'C5'],[2,'D5'],[3,'E5'],[4,'F5'],[5,'G5'],[4,'F5'],[3,'E5'],[2,'D5']]);
    waveRH(34, [[1,'C5'],[2,'D5'],[3,'E5'],[4,'F5'],[5,'G5'],[3,'E5'],[5,'G5'],[3,'E5']]);
    albertiLH(32, 'C3', 'E3', 'G3', 1);

    waveRH(36, [[4,'F5'],[3,'E5'],[2,'D5'],[1,'C5'],[2,'D5'],[3,'E5'],[4,'F5'],[5,'G5']]);
    waveRH(38, [[4,'F5'],[2,'D5'],[1,'B4'],[2,'D5'],[3,'E5'],[4,'F5'],[5,'G5'],[4,'F5']]);
    albertiLH(36, 'G2', 'B2', 'F3', 1);

    waveRH(40, [[3,'E5'],[4,'F5'],[5,'G5'],[3,'E5'],[2,'D5'],[3,'E5'],[4,'F5'],[2,'D5']]);
    waveRH(42, [[1,'C5'],[3,'E5'],[2,'D5'],[4,'F5'],[3,'E5'],[5,'G5'],[4,'F5'],[2,'D5']]);
    s.phrase(40, 'L', [
      [5, 'C3', 1], [2, 'F3', 1],
      [5, 'G2', 1], [1, 'G3', 1]
    ], 0.72);

    s.phrase(44, 'R', [
      [1, 'C5', 0.5], [3, 'E5', 0.5], [5, 'G5', 0.5], [3, 'E5', 0.5],
      [1, ['C5', 'E5', 'G5', 'C6'], 2, { hold: true, vel: 0.92 }]
    ], 0.85);
    s.phrase(44, 'L', [
      [5, 'C3', 0.5], [3, 'E3', 0.5], [1, 'G3', 0.5], [3, 'E3', 0.5],
      [5, ['C2', 'C3', 'G3'], 2, { hold: true, vel: 0.90 }]
    ], 0.76);

    return {
      id: 'czerny-100',
      tier: '중급',
      tierGroup: 'intermediate',
      level: 4,
      curriculum: '체르니 100 · CZERNY 100',
      title: '체르니 100번 Op.599 No.16',
      subtitle: 'C. Czerny — Practical Method for Beginners, Allegro in C',
      composer: 'Carl Czerny',
      keySignature: 'C Major',
      timeSignature: '4/4',
      beatsPerBar: 4,
      bpm: 102,
      accent: '#f5cb75',
      description: '양손의 고른 16분음표 5손가락 민첩성과 알베르티 베이스(L5-L1-L3-L1)를 함께 단련하는 체르니 100번 정석 연습곡입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // 5. LV.5 중급+ · 클레멘티 — 소나티네 Op. 36 No. 1 (1악장 Spiritoso)
  // Iconic Sonatina opening, crisp dialogue, scale cascades, G-major episode
  // =========================================================================
  function buildSonatina() {
    const s = new ScoreBuilder(118, 4);

    // Bars 1-4 (beats 0..16): Famous opening motif!
    s.phrase(0, 'R', [
      [3, 'C5', 1], [5, 'E5', 0.5], [3, 'C5', 0.5], [1, 'G4', 1, { staccato: true }], [1, 'G4', 1, { staccato: true }],
      [3, 'C5', 1], [5, 'E5', 0.5], [3, 'C5', 0.5], [1, 'G4', 1, { staccato: true }], [1, 'G4', 1, { staccato: true }],
      [3, 'C5', 0.5], [2, 'B4', 0.5], [3, 'C5', 0.5], [4, 'D5', 0.5], [5, 'E5', 0.5], [4, 'D5', 0.5], [3, 'C5', 0.5], [2, 'B4', 0.5],
      [1, 'A4', 0.5], [2, 'G4', 0.5], [1, 'F4', 0.5], [2, 'E4', 0.5], [1, 'D4', 1], [null, null, 1]
    ], 0.82);

    s.phrase(0, 'L', [
      [5, 'C3', 1], [3, 'E3', 1], [1, 'G3', 1], [3, 'E3', 1],
      [5, 'C3', 1], [3, 'E3', 1], [1, 'G3', 1], [3, 'E3', 1],
      [5, 'C3', 1], [4, 'D3', 1], [3, 'E3', 1], [2, 'F3', 1],
      [1, 'G3', 1], [5, 'G2', 1], [5, 'G2', 1, { staccato: true }], [null, null, 1]
    ], 0.65);

    // Bars 5-8 (beats 16..32): Modulating to G major (famous Clementi running 8ths & Alberti)
    s.phrase(16, 'R', [
      [5, 'G5', 1], [3, 'D5', 0.5], [4, 'E5', 0.5], [3, 'D5', 0.5], [2, 'C5', 0.5], [1, 'B4', 0.5], [2, 'A4', 0.5],
      [1, 'G4', 0.5], [2, 'A4', 0.5], [3, 'B4', 0.5], [4, 'C5', 0.5], [5, 'D5', 1], [3, 'B4', 1],
      [4, 'E5', 0.5], [3, 'D5', 0.5], [2, 'C5', 0.5], [1, 'B4', 0.5], [2, 'A4', 0.5], [3, 'B4', 0.5], [4, 'C5', 0.5], [2, 'A4', 0.5],
      [3, 'B4', 1], [2, 'A4', 1], [1, 'G4', 1, { staccato: true }], [5, 'G5', 1, { staccato: true }]
    ], 0.82);

    s.phrase(16, 'L', [
      [5, 'G2', 0.5], [1, 'D3', 0.5], [3, 'B2', 0.5], [1, 'D3', 0.5],
      [5, 'G2', 0.5], [1, 'D3', 0.5], [3, 'B2', 0.5], [1, 'D3', 0.5],
      [5, 'G2', 0.5], [1, 'D3', 0.5], [3, 'B2', 0.5], [1, 'D3', 0.5],
      [5, 'G2', 1], [3, 'B2', 1],
      [4, 'C3', 0.5], [1, 'G3', 0.5], [3, 'E3', 0.5], [1, 'G3', 0.5],
      [4, 'D3', 0.5], [1, 'A3', 0.5], [2, 'F#3', 0.5], [1, 'A3', 0.5],
      [5, 'G2', 1], [4, 'D3', 1], [5, ['G2', 'B2', 'D3'], 2, { staccato: true }]
    ], 0.65);

    // Bars 9-12 (beats 32..48): Lively Alberti & 16th-note turn development in C minor -> G7
    s.phrase(32, 'R', [
      [3, 'C5', 1], [5, 'Eb5', 0.5], [3, 'C5', 0.5], [1, 'G4', 1], [1, 'G4', 1],
      [4, 'D5', 1], [5, 'F5', 0.5], [4, 'D5', 0.5], [2, 'B4', 1], [1, 'G4', 1],
      [3, 'E5', 0.25], [4, 'F5', 0.25], [5, 'G5', 0.25], [4, 'F5', 0.25],
      [3, 'E5', 0.25], [2, 'D5', 0.25], [1, 'C5', 0.25], [2, 'D5', 0.25],
      [3, 'E5', 0.5], [1, 'C5', 0.5], [2, 'D5', 0.5], [4, 'F5', 0.5],
      [3, 'E5', 0.5], [2, 'D5', 0.5], [1, 'C5', 0.5], [2, 'B4', 0.5],
      [1, 'A4', 0.5], [2, 'B4', 0.5], [3, 'C5', 0.5], [4, 'D5', 0.5]
    ], 0.84);

    s.phrase(32, 'L', [
      [5, 'C3', 0.5], [1, 'G3', 0.5], [3, 'Eb3', 0.5], [1, 'G3', 0.5],
      [5, 'C3', 0.5], [1, 'G3', 0.5], [3, 'Eb3', 0.5], [1, 'G3', 0.5],
      [5, 'G2', 0.5], [1, 'G3', 0.5], [3, 'D3', 0.5], [1, 'F3', 0.5],
      [5, 'G2', 0.5], [1, 'G3', 0.5], [3, 'D3', 0.5], [1, 'F3', 0.5],
      [5, 'C3', 1], [3, 'E3', 1], [2, 'F3', 1], [4, 'D3', 1],
      [5, 'G2', 1], [3, 'B2', 1], [2, 'D3', 1], [1, 'F3', 1]
    ], 0.66);

    // Bars 13-16 (beats 48..64): Recapitulation & crisp Classical Cadence
    s.phrase(48, 'R', [
      [3, 'C5', 1], [5, 'E5', 0.5], [3, 'C5', 0.5], [1, 'G4', 1, { staccato: true }], [1, 'G4', 1, { staccato: true }],
      [1, 'C5', 0.25], [2, 'D5', 0.25], [3, 'E5', 0.25], [1, 'F5', 0.25],
      [2, 'G5', 0.25], [3, 'A5', 0.25], [4, 'B5', 0.25], [5, 'C6', 0.25],
      [5, 'C6', 0.5], [4, 'B5', 0.5], [3, 'A5', 0.5], [2, 'G5', 0.5],
      [4, 'F5', 0.5], [3, 'E5', 0.5], [2, 'D5', 0.5], [1, 'C5', 0.5],
      [2, 'D5', 0.5], [4, 'F5', 0.5], [3, 'E5', 0.5], [2, 'D5', 0.5],
      [1, 'C5', 0.5], [3, 'E5', 0.5], [5, 'G5', 0.5], [3, 'E5', 0.5],
      [5, ['C5', 'E5', 'G5', 'C6'], 2, { hold: true, vel: 0.92 }]
    ], 0.85);

    s.phrase(48, 'L', [
      [5, 'C3', 1], [3, 'E3', 1], [1, 'G3', 1], [3, 'E3', 1],
      [5, 'C3', 1], [2, 'F3', 1], [1, 'G3', 1], [3, 'E3', 1],
      [4, 'D3', 1], [2, 'F3', 1], [5, 'G2', 1], [1, 'G3', 1],
      [5, 'C3', 0.5], [1, 'G3', 0.5], [3, 'E3', 0.5], [1, 'G3', 0.5],
      [5, ['C2', 'C3', 'E3', 'G3'], 2, { hold: true, vel: 0.90 }]
    ], 0.68);

    return {
      id: 'clementi-sonatina',
      tier: '중급+',
      tierGroup: 'intermediate',
      level: 5,
      curriculum: '소나티네 · SONATINA',
      title: '클레멘티 소나티네 Op.36 No.1',
      subtitle: 'M. Clementi — Sonatina in C Major, 1st Movement (Spiritoso)',
      composer: 'Muzio Clementi',
      keySignature: 'C Major',
      timeSignature: '4/4',
      beatsPerBar: 4,
      bpm: 118,
      accent: '#f8be68',
      description: '또렷한 고전파 아티큘레이션과 왼손 알베르티 반주, 스케일 패시지가 조화로운 소나티네 앨범 1번 1악장입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // 6. LV.6 중상급 · 체르니 30번 (Czerny Op. 299 No. 1 — School of Velocity)
  // Authentic C-major thumb-under/finger-over rapid scale cascades (1-2-3-1-2-3-4-5)!
  // =========================================================================
  function buildCzerny30() {
    const s = new ScoreBuilder(114, 4);

    // Helper: schedule 16th-note scale sequence
    const run16 = (beat, hand, seq, accentEvery = 4) => {
      seq.forEach(([f, p], i) => {
        s.add(beat + i * 0.25, hand, f, p, 0.24, {
          vel: i % accentEvery === 0 ? 0.88 : 0.75
        });
      });
    };

    // Bar 1 (beats 0..4): Iconic opening C-major ascending 2-octave scale!
    // REAL Piano C-major fingering: 1-2-3-1-2-3-4-1-2-3-1-2-3-4-5!
    run16(0, 'R', [
      [1,'C4'],[2,'D4'],[3,'E4'],[1,'F4'],
      [2,'G4'],[3,'A4'],[4,'B4'],[1,'C5'],
      [2,'D5'],[3,'E5'],[1,'F5'],[2,'G5'],
      [3,'A5'],[4,'B5'],[5,'C6'],[4,'B5']
    ]);
    s.phrase(0, 'L', [
      [5, ['C3', 'E3', 'G3'], 1, { staccato: true }], [1, ['E3', 'G3', 'C4'], 1, { staccato: true }],
      [5, ['C3', 'E3', 'G3'], 1, { staccato: true }], [1, ['E3', 'G3', 'C4'], 1, { staccato: true }]
    ], 0.68);

    // Bar 2 (beats 4..8): Descending 2-octave scale (5-4-3-2-1-3-2-1-4-3-2-1-3-2-1)!
    run16(4, 'R', [
      [3,'A5'],[2,'G5'],[1,'F5'],[3,'E5'],
      [2,'D5'],[1,'C5'],[4,'B4'],[3,'A4'],
      [2,'G4'],[1,'F4'],[3,'E4'],[2,'D4'],
      [1,'C4'],[2,'D4'],[3,'E4'],[1,'F4']
    ]);
    s.phrase(4, 'L', [
      [4, ['F2', 'C3', 'F3'], 1, { staccato: true }], [5, ['G2', 'D3', 'F3', 'G3'], 1, { staccato: true }],
      [5, ['C3', 'E3', 'G3'], 1, { staccato: true }], [3, ['E3', 'G3', 'C4'], 1, { staccato: true }]
    ], 0.68);

    // Bar 3 (beats 8..12): Dominant G7 sweeping run
    run16(8, 'R', [
      [2,'G4'],[3,'A4'],[4,'B4'],[1,'C5'],
      [2,'D5'],[3,'E5'],[1,'F5'],[2,'G5'],
      [3,'A5'],[2,'G5'],[1,'F5'],[3,'E5'],
      [2,'D5'],[1,'C5'],[4,'B4'],[3,'A4']
    ]);
    s.phrase(8, 'L', [
      [5, ['G2', 'B2', 'D3', 'G3'], 1], [1, ['D3', 'F3', 'G3'], 1],
      [5, ['G2', 'B2', 'D3'], 1], [2, ['D3', 'F3', 'G3'], 1]
    ], 0.68);

    // Bar 4 (beats 12..16): Resolution & sparkling broken C arpeggio
    run16(12, 'R', [
      [2,'G4'],[1,'F4'],[3,'E4'],[2,'D4'],
      [1,'C4'],[2,'E4'],[3,'G4'],[5,'C5'],
      [1,'E5'],[2,'G5'],[5,'C6'],[3,'G5'],
      [2,'E5'],[1,'C5'],[3,'G4'],[1,'E4']
    ]);
    s.phrase(12, 'L', [
      [5, ['G2', 'D3', 'F3'], 1], [5, ['C3', 'E3', 'G3'], 1],
      [5, 'C2', 1], [1, ['C3', 'E3', 'G3'], 1]
    ], 0.72);

    // Bars 5-6 (beats 16..24): G Major modulation scales (with F#!)
    run16(16, 'R', [
      [1,'G4'],[2,'A4'],[3,'B4'],[1,'C5'],
      [2,'D5'],[3,'E5'],[4,'F#5'],[5,'G5'],
      [4,'F#5'],[3,'E5'],[2,'D5'],[1,'C5'],
      [3,'B4'],[2,'A4'],[1,'G4'],[2,'A4']
    ]);
    s.phrase(16, 'L', [
      [5, ['G2', 'B2', 'D3'], 1], [1, ['B2', 'D3', 'G3'], 1],
      [4, ['D3', 'F#3', 'A3'], 1], [5, ['G2', 'B2', 'D3'], 1]
    ], 0.68);

    run16(20, 'R', [
      [3,'B4'],[1,'C5'],[2,'D5'],[3,'E5'],
      [4,'F#5'],[1,'G5'],[2,'A5'],[3,'B5'],
      [2,'A5'],[1,'G5'],[4,'F#5'],[3,'E5'],
      [2,'D5'],[1,'C5'],[3,'B4'],[2,'A4']
    ]);
    s.phrase(20, 'L', [
      [5, ['G2', 'B2', 'D3'], 1], [3, ['C3', 'E3', 'G3'], 1],
      [4, ['D3', 'F#3', 'A3', 'C4'], 1], [5, ['G2', 'B2', 'D3'], 1]
    ], 0.70);

    // Bars 7-8 (beats 24..32): Left Hand Velocity Showcase! (LH 5-4-3-2-1-3-2-1 scale!)
    run16(24, 'L', [
      [5,'C3'],[4,'D3'],[3,'E3'],[2,'F3'],
      [1,'G3'],[3,'A3'],[2,'B3'],[1,'C4'],
      [2,'B3'],[3,'A3'],[1,'G3'],[2,'F3'],
      [3,'E3'],[4,'D3'],[5,'C3'],[4,'D3']
    ]);
    s.phrase(24, 'R', [
      [1, ['C5', 'E5', 'G5'], 1, { staccato: true }], [5, ['E5', 'G5', 'C6'], 1, { staccato: true }],
      [4, ['D5', 'F5', 'G5'], 1, { staccato: true }], [3, ['C5', 'E5', 'G5'], 1, { staccato: true }]
    ], 0.80);

    run16(28, 'L', [
      [3,'E3'],[2,'F3'],[1,'G3'],[3,'A3'],
      [2,'B3'],[1,'C4'],[2,'D4'],[1,'E4'],
      [2,'D4'],[1,'C4'],[2,'B3'],[3,'A3'],
      [1,'G3'],[2,'F3'],[3,'E3'],[4,'D3']
    ]);
    s.phrase(28, 'R', [
      [1, ['C5', 'E5', 'G5'], 1, { staccato: true }], [4, ['C5', 'F5', 'A5'], 1, { staccato: true }],
      [5, ['B4', 'D5', 'G5'], 1, { staccato: true }], [3, ['B4', 'D5', 'F5', 'G5'], 1, { staccato: true }]
    ], 0.80);

    // Bars 9-12 (beats 32..48): Grand Virtuoso Finale — Rapid RH 2-octave climbs + crashing cadence
    run16(32, 'R', [
      [1,'C4'],[2,'D4'],[3,'E4'],[1,'F4'],
      [2,'G4'],[3,'A4'],[4,'B4'],[1,'C5'],
      [2,'D5'],[3,'E5'],[1,'F5'],[2,'G5'],
      [3,'A5'],[4,'B5'],[5,'C6'],[3,'G5']
    ]);
    s.phrase(32, 'L', [
      [5, 'C3', 0.5], [1, 'G3', 0.5], [3, 'E3', 0.5], [1, 'G3', 0.5],
      [5, 'C3', 0.5], [1, 'G3', 0.5], [3, 'E3', 0.5], [1, 'G3', 0.5]
    ], 0.72);

    run16(36, 'R', [
      [4,'A5'],[3,'G5'],[2,'F5'],[1,'E5'],
      [4,'D5'],[3,'C5'],[2,'B4'],[1,'A4'],
      [2,'G4'],[3,'A4'],[4,'B4'],[1,'C5'],
      [2,'D5'],[3,'E5'],[4,'F5'],[5,'G5']
    ]);
    s.phrase(36, 'L', [
      [4, 'F2', 0.5], [1, 'F3', 0.5], [3, 'A2', 0.5], [1, 'C3', 0.5],
      [5, 'G2', 0.5], [1, 'G3', 0.5], [3, 'B2', 0.5], [1, 'D3', 0.5]
    ], 0.72);

    run16(40, 'R', [
      [5,'C6'],[4,'B5'],[3,'A5'],[2,'G5'],
      [1,'F5'],[3,'E5'],[2,'D5'],[1,'C5'],
      [1,'C5'],[2,'D5'],[3,'E5'],[1,'F5'],
      [2,'G5'],[3,'A5'],[4,'B5'],[5,'C6']
    ]);
    s.phrase(40, 'L', [
      [5, ['C3', 'E3', 'G3'], 1], [4, ['F2', 'C3', 'F3'], 1],
      [5, ['G2', 'D3', 'F3', 'G3'], 1], [1, ['G2', 'B2', 'D3', 'G3'], 1]
    ], 0.76);

    s.phrase(44, 'R', [
      [5, 'C6', 0.5, { staccato: true, vel: 0.90 }], [3, 'G5', 0.5, { staccato: true }],
      [2, 'E5', 0.5, { staccato: true }], [1, 'C5', 0.5, { staccato: true }],
      [5, ['C5', 'E5', 'G5', 'C6'], 2, { hold: true, vel: 0.95 }]
    ], 0.88);
    s.phrase(44, 'L', [
      [5, 'C3', 0.5, { staccato: true }], [3, 'E3', 0.5, { staccato: true }],
      [1, 'G3', 0.5, { staccato: true }], [5, 'G2', 0.5, { staccato: true }],
      [5, ['C2', 'C3', 'E3', 'G3'], 2, { hold: true, vel: 0.94 }]
    ], 0.82);

    return {
      id: 'czerny-30-1',
      tier: '중상급',
      tierGroup: 'advanced',
      level: 6,
      curriculum: '체르니 30 · CZERNY 30',
      title: '체르니 30번 Op.299 No.1',
      subtitle: 'C. Czerny — School of Velocity, Op. 299 No. 1',
      composer: 'Carl Czerny',
      keySignature: 'C Major',
      timeSignature: '4/4',
      beatsPerBar: 4,
      bpm: 114,
      accent: '#ffa25b',
      description: '엄지 넘기기(1-2-3-1-2-3-4-5) 실제 피아노 스케일 운지법으로 2옥타브를 질주하는 전설의 체르니 30번 1번입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // 7. LV.7 상급 · 베토벤 — 엘리제를 위하여 (Für Elise, WoO 59)
  // Authentic A section + C-major bridge + F-major lyrical episode + A return!
  // Time signature: 3/8 (1 beat = 1 eighth note, 3 beats per bar, BPM=138 eighth-notes/min)
  // =========================================================================
  function buildFurElise() {
    const s = new ScoreBuilder(136, 3);

    // Helper: iconic A motif starting at pickup beat b (plays 16 eighth-note beats of A1 + 16 of A2)
    const addThemeA = (b) => {
      // Pickup: E5-D#5 (beats b, b+0.5) -> Bar 1..4
      s.phrase(b, 'R', [
        // Phrase 1: E-D#-E-D#-E-B-D-C | A
        [5, 'E5', 0.5], [4, 'D#5', 0.5],
        [5, 'E5', 0.5], [4, 'D#5', 0.5], [5, 'E5', 0.5], [2, 'B4', 0.5], [4, 'D5', 0.5], [3, 'C5', 0.5],
        [1, 'A4', 1.5], [1, 'C4', 0.5], [2, 'E4', 0.5], [4, 'A4', 0.5],
        [5, 'B4', 1.5], [1, 'E4', 0.5], [2, 'G#4', 0.5], [3, 'B4', 0.5],
        [4, 'C5', 1.5], [1, 'E4', 0.5], [5, 'E5', 0.5], [4, 'D#5', 0.5],
        // Phrase 2: E-D#-E-D#-E-B-D-C | A -> E-C-B-A
        [5, 'E5', 0.5], [4, 'D#5', 0.5], [5, 'E5', 0.5], [2, 'B4', 0.5], [4, 'D5', 0.5], [3, 'C5', 0.5],
        [1, 'A4', 1.5], [1, 'C4', 0.5], [2, 'E4', 0.5], [4, 'A4', 0.5],
        [5, 'B4', 1.5], [1, 'E4', 0.5], [4, 'C5', 0.5], [3, 'B4', 0.5],
        [2, 'A4', 2, { hold: true }]
      ], 0.80);

      // Authentic rolling LH arpeggios (A2-E3-A3 = L5-L2-L1, E2-E3-G#3 = L5-L2-L1)
      s.phrase(b + 4, 'L', [
        [5, 'A2', 0.5], [2, 'E3', 0.5], [1, 'A3', 0.5], [null, null, 1.5],
        [5, 'E2', 0.5], [2, 'E3', 0.5], [1, 'G#3', 0.5], [null, null, 1.5],
        [5, 'A2', 0.5], [2, 'E3', 0.5], [1, 'A3', 0.5], [null, null, 4.5],
        [5, 'A2', 0.5], [2, 'E3', 0.5], [1, 'A3', 0.5], [null, null, 1.5],
        [5, 'E2', 0.5], [2, 'E3', 0.5], [1, 'G#3', 0.5], [null, null, 1.5],
        [5, 'A2', 0.5], [2, 'E3', 0.5], [1, 'A3', 0.5]
      ], 0.62);
    };

    // Part A (beats 0..25)
    addThemeA(0);

    // Part B (beats 25..49): Iconic C-major lyrical bridge (B-C-D | E.. G-F-E-D | F-E-D-C | E-D-C-B)
    s.phrase(25, 'R', [
      [2, 'B4', 0.5], [3, 'C5', 0.5], [4, 'D5', 0.5],
      [5, 'E5', 1.5], [1, 'G4', 0.5], [5, 'F5', 0.5], [4, 'E5', 0.5],
      [3, 'D5', 1.5], [1, 'F4', 0.5], [5, 'E5', 0.5], [4, 'D5', 0.5],
      [3, 'C5', 1.5], [1, 'E4', 0.5], [4, 'D5', 0.5], [3, 'C5', 0.5],
      [2, 'B4', 1.5], [1, 'E4', 0.5], [5, 'E5', 0.5], [5, 'E5', 0.5],
      // Iconic octave echo transition back to A!
      [1, 'E4', 0.5], [5, 'E5', 0.5], [1, 'E5', 0.5], [5, 'E6', 0.5],
      [4, 'D#5', 0.5], [5, 'E5', 0.5], [4, 'D#5', 0.5], [5, 'E5', 0.5]
    ], 0.82);

    s.phrase(26.5, 'L', [
      [5, 'C3', 0.5], [2, 'G3', 0.5], [1, 'C4', 0.5], [null, null, 1.5],
      [5, 'G2', 0.5], [2, 'G3', 0.5], [1, 'B3', 0.5], [null, null, 1.5],
      [5, 'A2', 0.5], [2, 'E3', 0.5], [1, 'A3', 0.5], [null, null, 1.5],
      [5, 'E2', 0.5], [1, 'E3', 0.5], [1, 'E4', 0.5], [null, null, 1.5],
      [5, 'E2', 0.5], [1, 'E3', 0.5], [null, null, 3.0]
    ], 0.64);

    // Part A Return (beats 42..67)
    addThemeA(42);

    // Part C (beats 67..91): Bright F-Major Episode with gentle Alberti bass!
    s.phrase(67, 'R', [
      [2, 'C5', 0.5], [4, 'F5', 1], [3, 'E5', 0.5], [3, 'E5', 0.5], [2, 'D5', 0.5],
      [5, 'Bb5', 1], [4, 'A5', 0.5], [3, 'G5', 0.5], [2, 'F5', 0.5], [1, 'E5', 0.5],
      [2, 'D5', 0.5], [1, 'C5', 1], [3, 'E5', 0.5], [2, 'D5', 0.5], [1, 'C5', 0.5],
      [3, 'F5', 0.5], [2, 'E5', 0.5], [4, 'G5', 0.5], [3, 'F5', 0.5], [2, 'E5', 0.5], [1, 'D5', 0.5],
      // Sparkling C-major 16th-note flourish leading back to E7 -> Am!
      [1, 'C5', 0.25], [2, 'D5', 0.25], [3, 'E5', 0.25], [4, 'F5', 0.25],
      [5, 'G5', 0.25], [4, 'F5', 0.25], [3, 'E5', 0.25], [2, 'D5', 0.25],
      [3, 'C5', 0.5], [2, 'B4', 0.5], [1, 'A4', 0.5], [2, 'G#4', 0.5],
      [3, 'A4', 0.5], [4, 'B4', 0.5], [5, 'C5', 0.5], [4, 'D5', 0.5]
    ], 0.84);

    s.phrase(67.5, 'L', [
      [5, 'F2', 0.5], [1, 'C3', 0.5], [3, 'A2', 0.5], [1, 'C3', 0.5], [3, 'A2', 0.5], [1, 'C3', 0.5],
      [5, 'G2', 0.5], [1, 'C3', 0.5], [2, 'Bb2', 0.5], [1, 'C3', 0.5], [2, 'Bb2', 0.5], [1, 'C3', 0.5],
      [5, 'F2', 0.5], [1, 'C3', 0.5], [3, 'A2', 0.5], [1, 'C3', 0.5], [3, 'A2', 0.5], [1, 'C3', 0.5],
      [5, 'C2', 0.5], [1, 'C3', 0.5], [3, 'G2', 0.5], [1, 'C3', 0.5], [5, 'G2', 0.5], [1, 'B2', 0.5],
      [5, 'C3', 0.5], [1, 'G3', 0.5], [3, 'E3', 0.5], [1, 'G3', 0.5],
      [5, 'E2', 0.5], [2, 'E3', 0.5], [1, 'G#3', 0.5], [5, 'E2', 0.5]
    ], 0.65);

    // Final Signature Closing (beats 85..100)
    s.phrase(85, 'R', [
      [5, 'E5', 0.5], [4, 'D#5', 0.5],
      [5, 'E5', 0.5], [4, 'D#5', 0.5], [5, 'E5', 0.5], [2, 'B4', 0.5], [4, 'D5', 0.5], [3, 'C5', 0.5],
      [1, 'A4', 1.5], [1, 'C4', 0.5], [2, 'E4', 0.5], [4, 'A4', 0.5],
      [5, 'B4', 1.5], [1, 'E4', 0.5], [4, 'C5', 0.5], [3, 'B4', 0.5],
      [1, ['A4', 'C5', 'E5', 'A5'], 3, { hold: true, vel: 0.88 }]
    ], 0.82);

    s.phrase(89, 'L', [
      [5, 'A2', 0.5], [2, 'E3', 0.5], [1, 'A3', 0.5], [null, null, 1.5],
      [5, 'E2', 0.5], [2, 'E3', 0.5], [1, 'G#3', 0.5], [null, null, 1.5],
      [5, ['A1', 'A2', 'E3', 'A3'], 3, { hold: true, vel: 0.84 }]
    ], 0.65);

    return {
      id: 'beethoven-fur-elise',
      tier: '상급',
      tierGroup: 'advanced',
      level: 7,
      curriculum: '베토벤 · BEETHOVEN',
      title: '엘리제를 위하여',
      subtitle: 'L. v. Beethoven — Bagatelle in A Minor, WoO 59 (Für Elise)',
      composer: 'Ludwig van Beethoven',
      keySignature: 'A Minor',
      timeSignature: '3/8',
      beatsPerBar: 3,
      bpm: 136,
      accent: '#ff8a65',
      description: 'E-D#-E-D#-E(R5-R4) 상징적 멜로디와 왼손 분산 아르페지오, 밝은 F장조 중간부까지 원곡 운지 그대로 연주합니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // 8. LV.8 최상급 · 모차르트 — 터키 행진곡 (Rondo Alla Turca, K.331)
  // Iconic A-minor 16th-note turns + C-major march + blazing A-major octaves!
  // =========================================================================
  function buildTurkishMarch() {
    const s = new ScoreBuilder(126, 2);

    // Helper: Classic Turkish March LH oom-pah (beat = bass, +0.5 = chord, +1.0 = bass/chord)
    const marchLH = (startBeat, bass, chord, halfBeats = 4) => {
      for (let i = 0; i < halfBeats; i++) {
        const b = startBeat + i * 0.5;
        if (i % 2 === 0) {
          s.add(b, 'L', 5, bass, 0.36, { staccato: true, vel: 0.72 });
        } else {
          s.add(b, 'L', 1, chord, 0.34, { staccato: true, vel: 0.60 });
        }
      }
    };

    // Part A (beats 0..18): Iconic B-A-G#-A-C | D-C-B-C-E | F-E-D#-E-B-A-G#-A-B-A-G#-A-C!
    s.phrase(0, 'R', [
      // Pickup (beat 0..1)
      [3, 'B4', 0.25], [2, 'A4', 0.25], [1, 'G#4', 0.25], [2, 'A4', 0.25],
      // Bar 1
      [4, 'C5', 1, { staccato: true }],
      [3, 'D5', 0.25], [2, 'C5', 0.25], [1, 'B4', 0.25], [2, 'C5', 0.25],
      // Bar 2
      [4, 'E5', 1, { staccato: true }],
      [3, 'F5', 0.25], [2, 'E5', 0.25], [1, 'D#5', 0.25], [2, 'E5', 0.25],
      // Bar 3-4: High B-A-G#-A flutter!
      [5, 'B5', 0.25], [4, 'A5', 0.25], [3, 'G#5', 0.25], [4, 'A5', 0.25],
      [5, 'B5', 0.25], [4, 'A5', 0.25], [3, 'G#5', 0.25], [4, 'A5', 0.25],
      [5, 'C6', 1, { staccato: true }],
      [3, 'A5', 0.5, { staccato: true }], [5, 'C6', 0.5, { staccato: true }],
      // Bar 5-8: G-A-B-A-G-A | B-A-G-A | B-A-G-F# | E
      [2, 'G5', 0.5], [3, 'A5', 0.25], [4, 'B5', 0.25], [3, 'A5', 0.5], [2, 'G5', 0.5],
      [3, 'A5', 0.5], [4, 'B5', 0.25], [3, 'A5', 0.25], [2, 'G5', 0.5], [3, 'A5', 0.5],
      [4, 'B5', 0.5], [3, 'A5', 0.5], [2, 'G5', 0.5], [1, 'F#5', 0.5],
      [1, 'E5', 1.5, { staccato: true }]
    ], 0.86);

    marchLH(1, 'A2', ['A3', 'C4', 'E4'], 4);
    marchLH(3, 'A2', ['A3', 'C4', 'E4'], 4);
    marchLH(5, 'A2', ['A3', 'C4', 'E4'], 4);
    marchLH(7, 'A2', ['A3', 'C4', 'E4'], 4);
    marchLH(9, 'E2', ['E3', 'G3', 'B3'], 4);
    marchLH(11, 'B2', ['B3', 'D#4', 'F#4'], 4);
    marchLH(13, 'E2', ['E3', 'G3', 'B3'], 2);
    s.add(14, 'L', 5, ['B2', 'B3'], 0.4, { staccato: true, vel: 0.72 });
    s.add(14.5, 'L', 3, ['B2', 'D#3', 'F#3'], 0.4, { staccato: true, vel: 0.65 });
    s.add(15, 'L', 5, ['E2', 'E3', 'G3', 'B3'], 1, { staccato: true, vel: 0.78 });

    // Part B (beats 17..33): Classic C-Major -> A-Minor cascading sequence!
    s.phrase(17, 'R', [
      [1, 'C5', 0.5], [2, 'D5', 0.5],
      [3, 'E5', 0.5, { staccato: true }], [3, 'E5', 0.5, { staccato: true }],
      [4, 'F5', 0.25], [3, 'E5', 0.25], [2, 'D5', 0.25], [1, 'C5', 0.25],
      [2, 'B4', 1, { staccato: true }],
      [1, 'C5', 0.5], [2, 'D5', 0.5],
      [3, 'E5', 0.5, { staccato: true }], [3, 'E5', 0.5, { staccato: true }],
      [4, 'F5', 0.25], [3, 'E5', 0.25], [2, 'D5', 0.25], [1, 'C5', 0.25],
      [2, 'B4', 1, { staccato: true }],
      // Descending dramatic sequence back to A minor!
      [1, 'A4', 0.5], [2, 'B4', 0.5],
      [3, 'C5', 0.5, { staccato: true }], [3, 'C5', 0.5, { staccato: true }],
      [4, 'D5', 0.25], [3, 'C5', 0.25], [2, 'B4', 0.25], [1, 'A4', 0.25],
      [2, 'G#4', 1, { staccato: true }],
      [3, 'B4', 0.25], [2, 'A4', 0.25], [1, 'G#4', 0.25], [2, 'A4', 0.25],
      [4, 'C5', 0.5, { staccato: true }], [2, 'B4', 0.5, { staccato: true }],
      [1, ['A4', 'C5', 'E5'], 1, { staccato: true }]
    ], 0.86);

    marchLH(18, 'C3', ['C4', 'E4', 'G4'], 4);
    marchLH(20, 'G2', ['G3', 'B3', 'D4'], 4);
    marchLH(22, 'C3', ['C4', 'E4', 'G4'], 4);
    marchLH(24, 'G2', ['G3', 'B3', 'D4'], 4);
    marchLH(26, 'A2', ['A3', 'C4', 'E4'], 4);
    marchLH(28, 'E2', ['E3', 'G#3', 'B3'], 4);
    s.add(30, 'L', 4, ['D3', 'F3', 'A3'], 0.5, { staccato: true, vel: 0.72 });
    s.add(30.5, 'L', 5, ['E2', 'E3', 'G#3', 'B3'], 0.5, { staccato: true, vel: 0.74 });
    s.add(31, 'L', 5, ['A2', 'A3'], 1, { staccato: true, vel: 0.80 });

    // Part C (beats 33..57): THE BLAZING A-MAJOR JANISSARY OCTAVE FINALE!
    // Iconic A-B-C# | C#-D-C#-B-A-G#-A-B | G#-E | A-B-C# | C#-D-C#-B-A-G#-F#-G# | A!
    s.phrase(33, 'R', [
      [1, ['A4', 'A5'], 0.5], [2, ['B4', 'B5'], 0.5],
      [3, ['C#5', 'C#6'], 0.5, { staccato: true }], [3, ['C#5', 'C#6'], 0.5, { staccato: true }],
      [4, ['D5', 'D6'], 0.25], [3, 'C#5', 0.25], [2, 'B4', 0.25], [1, 'A4', 0.25],
      [2, ['B4', 'B5'], 0.5], [1, ['G#4', 'G#5'], 0.5], [1, ['E4', 'E5'], 1, { staccato: true }],

      [1, ['A4', 'A5'], 0.5], [2, ['B4', 'B5'], 0.5],
      [3, ['C#5', 'C#6'], 0.5, { staccato: true }], [3, ['C#5', 'C#6'], 0.5, { staccato: true }],
      [4, ['D5', 'D6'], 0.25], [3, 'C#5', 0.25], [2, 'B4', 0.25], [1, 'A4', 0.25],
      [2, ['G#4', 'G#5'], 0.5], [1, ['F#4', 'F#5'], 0.5], [1, ['E4', 'E5'], 1, { staccato: true }],

      // Blazing 16th-note A-major virtuoso run!
      [1, 'A4', 0.25], [2, 'B4', 0.25], [3, 'C#5', 0.25], [1, 'D5', 0.25],
      [2, 'E5', 0.25], [3, 'F#5', 0.25], [4, 'G#5', 0.25], [5, 'A5', 0.25],
      [4, 'G#5', 0.25], [3, 'F#5', 0.25], [2, 'E5', 0.25], [1, 'D5', 0.25],
      [3, 'C#5', 0.25], [2, 'B4', 0.25], [1, 'A4', 0.25], [2, 'B4', 0.25],

      [3, ['C#5', 'C#6'], 0.5, { staccato: true }], [5, ['E5', 'E6'], 0.5, { staccato: true }],
      [4, ['D5', 'D6'], 0.5, { staccato: true }], [2, ['B4', 'B5'], 0.5, { staccato: true }],
      [1, ['A4', 'C#5', 'E5', 'A5'], 0.5, { staccato: true, vel: 0.94 }],
      [5, ['C#5', 'E5', 'A5', 'C#6'], 0.5, { staccato: true, vel: 0.96 }],
      [5, ['A4', 'C#5', 'E5', 'A5'], 2, { hold: true, vel: 1.0 }]
    ], 0.90);

    // Relentless Janissary broken-octave LH accompaniment
    const janissaryLH = (startBeat, root, fifth, top, reps = 2) => {
      for (let i = 0; i < reps; i++) {
        const b = startBeat + i * 1;
        s.add(b + 0.0, 'L', 5, root, 0.24, { staccato: true, vel: 0.78 });
        s.add(b + 0.25, 'L', 2, fifth, 0.24, { staccato: true, vel: 0.64 });
        s.add(b + 0.5, 'L', 1, top, 0.24, { staccato: true, vel: 0.70 });
        s.add(b + 0.75, 'L', 2, fifth, 0.24, { staccato: true, vel: 0.64 });
      }
    };

    janissaryLH(34, 'A2', 'E3', 'A3', 2);
    janissaryLH(36, 'E2', 'B2', 'E3', 2);
    janissaryLH(38, 'A2', 'E3', 'A3', 2);
    janissaryLH(40, 'E2', 'B2', 'E3', 2);
    janissaryLH(42, 'A2', 'E3', 'A3', 2);
    janissaryLH(44, 'D2', 'A2', 'D3', 2);
    s.add(46, 'L', 5, ['A2', 'A3'], 0.5, { staccato: true, vel: 0.84 });
    s.add(46.5, 'L', 3, ['C#3', 'E3', 'A3'], 0.5, { staccato: true, vel: 0.78 });
    s.add(47, 'L', 4, ['D3', 'F#3', 'A3'], 0.5, { staccato: true, vel: 0.80 });
    s.add(47.5, 'L', 5, ['E2', 'E3', 'G#3', 'B3'], 0.5, { staccato: true, vel: 0.84 });
    s.add(48, 'L', 5, ['A1', 'A2', 'E3'], 0.5, { staccato: true, vel: 0.90 });
    s.add(48.5, 'L', 1, ['E2', 'E3', 'G#3'], 0.5, { staccato: true, vel: 0.88 });
    s.add(49, 'L', 5, ['A1', 'A2', 'E3', 'A3'], 2, { hold: true, vel: 0.98 });

    return {
      id: 'mozart-turkish-march',
      tier: '최상급',
      tierGroup: 'advanced',
      level: 8,
      curriculum: '모차르트 · MOZART',
      title: '터키 행진곡 (Rondo Alla Turca)',
      subtitle: 'W. A. Mozart — Piano Sonata No. 11 in A Major, K. 331 (3rd Mvt.)',
      composer: 'Wolfgang Amadeus Mozart',
      keySignature: 'A Minor / A Major',
      timeSignature: '2/4',
      beatsPerBar: 2,
      bpm: 126,
      accent: '#ff6e7f',
      description: '화려한 16분음표 장식음(R3-R2-R1-R2-R4)과 경쾌한 행진 베이스, 강렬한 A장조 옥타브 피날레까지 담은 최상급 명곡입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // 9. LV.9 프로 (PRO) · 베토벤 — 월광 소나타 3악장 (Presto Agitato, Op. 27 No. 2)
  // Blazing C# minor surging 16th-note arpeggios (R1-R2-R3-R5) + sf strikes + driving LH bass!
  // =========================================================================
  function buildMoonlight3rd() {
    const s = new ScoreBuilder(146, 4);

    // Helper: Iconic surging Moonlight 3rd arpeggio bar (14x 16th notes + 2 explosive sf chord hits!)
    const surgeArp = (beat, chord3, topSf, bassRoot, bassOct) => {
      // 14 blazing 16th notes rising 3+ octaves: R1-R2-R3-R5 repeating!
      const [n1, n2, n3, n4, n5, n6, n7, n8, n9, n10, n11, n12] = chord3;
      const seq = [
        [1, n1], [2, n2], [3, n3], [5, n4],
        [1, n5], [2, n6], [3, n7], [5, n8],
        [1, n9], [2, n10], [3, n11], [5, n12]
      ];
      seq.forEach(([f, p], i) => {
        s.add(beat + i * 0.25, 'R', f, p, 0.23, {
          vel: 0.64 + (i / 12) * 0.26
        });
      });
      // Explosive sf double strike on beats 3.0 and 3.5!
      s.add(beat + 3.0, 'R', 5, topSf, 0.28, { staccato: true, vel: 0.98 });
      s.add(beat + 3.5, 'R', 5, topSf, 0.30, { staccato: true, vel: 1.0 });

      // Relentless pulsing LH 8th-note bass octaves
      for (let i = 0; i < 6; i++) {
        const lf = i % 2 === 0 ? 5 : 1;
        s.add(beat + i * 0.5, 'L', lf, i % 2 === 0 ? bassRoot : bassOct, 0.30, {
          staccato: true,
          vel: i === 0 ? 0.80 : 0.64
        });
      }
      // Thunderous LH sf strike synchronized with RH!
      s.add(beat + 3.0, 'L', 5, [bassRoot, bassOct], 0.30, { staccato: true, vel: 0.96 });
      s.add(beat + 3.5, 'L', 5, [bassRoot, bassOct], 0.32, { staccato: true, vel: 0.98 });
    };

    // Bars 1-4 (beats 0..16): The legendary C#m -> F#m/C# -> G#7/C# -> C#m opening storm!
    surgeArp(
      0,
      ['G#3','C#4','E4','G#4', 'C#5','E5','G#5','C#5', 'E5','G#5','C#6','G#5'],
      ['E5', 'G#5', 'C#6'],
      'C#2', 'C#3'
    );
    surgeArp(
      4,
      ['A3','C#4','F#4','A4', 'C#5','F#5','A5','C#5', 'F#5','A5','C#6','A5'],
      ['F#5', 'A5', 'C#6'],
      'C#2', 'C#3'
    );
    surgeArp(
      8,
      ['G#3','B#3','D#4','F#4', 'G#4','B#4','D#5','F#5', 'G#5','B#5','D#6','G#5'],
      ['F#5', 'G#5', 'B#5', 'D#6'],
      'C#2', 'C#3'
    );
    surgeArp(
      12,
      ['G#3','C#4','E4','G#4', 'C#5','E5','G#5','C#6', 'G#5','E5','C#5','G#4'],
      ['E5', 'G#5', 'C#6'],
      'C#2', 'C#3'
    );

    // Bars 5-8 (beats 16..32): Dramatic Storm Cascade — Rapid Alberti RH + fierce LH octaves!
    const stormAlberti = (beat, seq) => {
      seq.forEach(([f, p], i) => {
        s.add(beat + i * 0.25, 'R', f, p, 0.22, { vel: i % 4 === 0 ? 0.90 : 0.72 });
      });
    };

    stormAlberti(16, [
      [5,'G#5'],[1,'E5'],[3,'G#5'],[1,'E5'], [4,'F#5'],[1,'D#5'],[3,'F#5'],[1,'D#5'],
      [3,'E5'],[1,'C#5'],[3,'E5'],[1,'C#5'], [2,'D#5'],[1,'B#4'],[2,'D#5'],[1,'B#4']
    ]);
    s.phrase(16, 'L', [
      [5, 'E2', 0.5], [1, 'E3', 0.5], [4, 'F#2', 0.5], [1, 'F#3', 0.5],
      [3, 'G#2', 0.5], [1, 'G#3', 0.5], [5, 'G#1', 0.5], [1, 'G#2', 0.5]
    ], 0.80);

    stormAlberti(20, [
      [3,'C#5'],[1,'G#4'],[2,'C#5'],[5,'E5'], [4,'D#5'],[1,'G#4'],[2,'B#4'],[4,'F#5'],
      [5,'E5'],[1,'C#5'],[3,'E5'],[5,'G#5'], [4,'F#5'],[2,'D#5'],[1,'B#4'],[3,'D#5']
    ]);
    s.phrase(20, 'L', [
      [5, 'C#2', 0.5], [2, 'G#2', 0.5], [1, 'C#3', 0.5], [2, 'G#2', 0.5],
      [5, 'G#1', 0.5], [2, 'D#2', 0.5], [1, 'G#2', 0.5], [2, 'D#2', 0.5]
    ], 0.82);

    // Bars 7-8 (beats 24..32): Secondary G# minor dramatic melody over roaring LH 16th-note Alberti!
    const lhRoar = (beat, seq) => {
      seq.forEach(([f, p], i) => {
        s.add(beat + i * 0.25, 'L', f, p, 0.22, { vel: i % 4 === 0 ? 0.80 : 0.66 });
      });
    };
    lhRoar(24, [
      [5,'G#2'],[1,'D#3'],[3,'B2'],[1,'D#3'], [5,'G#2'],[1,'D#3'],[3,'B2'],[1,'D#3'],
      [4,'A2'],[1,'D#3'],[2,'C#3'],[1,'D#3'], [5,'G#2'],[1,'D#3'],[3,'B2'],[1,'D#3']
    ]);
    s.phrase(24, 'R', [
      [5, ['G#5', 'B5'], 1], [4, ['F#5', 'A#5'], 0.5], [3, ['E5', 'G#5'], 0.5],
      [2, ['D#5', 'F#5'], 1], [3, ['E5', 'G#5'], 0.5], [4, ['F#5', 'A#5'], 0.5]
    ], 0.90);

    lhRoar(28, [
      [5,'C#2'],[1,'G#2'],[3,'E2'],[1,'G#2'], [4,'F#2'],[1,'C#3'],[3,'A2'],[1,'C#3'],
      [5,'G#1'],[1,'G#2'],[3,'D#2'],[1,'G#2'], [5,'G#1'],[3,'B#1'],[2,'D#2'],[1,'G#2']
    ]);
    s.phrase(28, 'R', [
      [5, ['G#5', 'C#6'], 1], [4, ['F#5', 'A5'], 0.5], [3, ['E5', 'G#5'], 0.5],
      [2, ['D#5', 'G#5'], 1], [1, ['B#4', 'D#5', 'G#5'], 1, { staccato: true }]
    ], 0.92);

    // Bars 9-12 (beats 32..48): Explosive Pro Recapitulation + Descending Thunder Coda!
    surgeArp(
      32,
      ['G#3','C#4','E4','G#4', 'C#5','E5','G#5','C#5', 'E5','G#5','C#6','G#5'],
      ['E5', 'G#5', 'C#6'],
      'C#2', 'C#3'
    );
    surgeArp(
      36,
      ['G#3','B#3','D#4','F#4', 'G#4','B#4','D#5','F#5', 'G#5','B#5','D#6','G#5'],
      ['F#5', 'G#5', 'B#5', 'D#6'],
      'G#1', 'G#2'
    );

    // Final Virtuoso Descending C# Minor Arpeggio Cascade & Crashing Chords!
    stormAlberti(40, [
      [5,'C#6'],[3,'G#5'],[2,'E5'],[1,'C#5'], [5,'G#5'],[3,'E5'],[2,'C#5'],[1,'G#4'],
      [5,'E5'],[3,'C#5'],[2,'G#4'],[1,'E4'], [1,'G#4'],[2,'C#5'],[3,'E5'],[5,'G#5']
    ]);
    s.phrase(40, 'L', [
      [5, 'C#2', 0.5], [1, 'C#3', 0.5], [3, 'E2', 0.5], [1, 'G#2', 0.5],
      [4, 'F#2', 0.5], [1, 'F#3', 0.5], [5, 'G#1', 0.5], [1, 'G#2', 0.5]
    ], 0.86);

    s.phrase(44, 'R', [
      [5, ['E5', 'G#5', 'C#6'], 0.5, { staccato: true, vel: 0.96 }],
      [4, ['D#5', 'F#5', 'B#5'], 0.5, { staccato: true, vel: 0.96 }],
      [5, ['E5', 'G#5', 'C#6'], 0.5, { staccato: true, vel: 0.98 }],
      [3, ['C#5', 'E5', 'G#5'], 0.5, { staccato: true, vel: 0.94 }],
      [5, ['C#5', 'E5', 'G#5', 'C#6'], 2, { hold: true, vel: 1.0 }]
    ], 0.98);
    s.phrase(44, 'L', [
      [5, ['C#2', 'C#3'], 0.5, { staccato: true, vel: 0.94 }],
      [4, ['G#1', 'G#2'], 0.5, { staccato: true, vel: 0.94 }],
      [5, ['C#2', 'C#3'], 0.5, { staccato: true, vel: 0.96 }],
      [1, ['G#2', 'C#3'], 0.5, { staccato: true, vel: 0.92 }],
      [5, ['C#1', 'C#2', 'G#2', 'C#3'], 2, { hold: true, vel: 1.0 }]
    ], 0.96);

    return {
      id: 'beethoven-moonlight-3',
      tier: '프로 · PRO',
      tierGroup: 'pro',
      level: 9,
      curriculum: '프로 · VIRTUOSO',
      title: '월광 소나타 3악장 (Presto Agitato)',
      subtitle: 'L. v. Beethoven — Piano Sonata No. 14, Op. 27 No. 2 (3rd Mvt.)',
      composer: 'Ludwig van Beethoven',
      keySignature: 'C# Minor',
      timeSignature: '4/4',
      beatsPerBar: 4,
      bpm: 146,
      accent: '#e07bff',
      description: '몰아치는 16분음표 C#단조 아르페지오(R1-R2-R3-R5)와 폭발적인 sf 강타, 양손 교차 폭풍 패시지로 구성된 프로 마스터 곡입니다.',
      notes: s.build()
    };
  }

  function buildAllPieces() {
    const pieces = [
      buildBeyer(),
      buildMinuetInG(),
      buildArabesque(),
      buildCzerny100(),
      buildSonatina(),
      buildCzerny30(),
      buildFurElise(),
      buildTurkishMarch(),
      buildMoonlight3rd()
    ];

    // Compute metadata stats for each piece
    pieces.forEach((p) => {
      const last = p.notes[p.notes.length - 1];
      p.durationSec = last ? last.time + Math.max(last.duration, last.holdDuration || 0) + 1.4 : 30;
      p.noteCount = p.notes.length;
      p.lhCount = p.notes.filter((n) => n.hand === 'L').length;
      p.rhCount = p.notes.filter((n) => n.hand === 'R').length;
    });

    return pieces;
  }

  // Default & alternative 10-finger keyboard presets (no 0..9 system!)
  const KEY_PRESETS = {
    pianoStagger: {
      id: 'pianoStagger',
      name: '피아노 입체 배열 (추천)',
      desc: '검은 건반(W·R / U·O)이 윗줄, 흰 건반이 중간줄, 엄지(V·N)가 아랫줄에 배치',
      codes: ['KeyA', 'KeyW', 'KeyD', 'KeyR', 'KeyV', 'KeyN', 'KeyU', 'KeyK', 'KeyO', 'Semicolon'],
      labels: ['A', 'W', 'D', 'R', 'V', 'N', 'U', 'K', 'O', ';']
    },
    homeRow: {
      id: 'homeRow',
      name: '홈로우 배열 (편안한 타이핑)',
      desc: '익숙한 A·S·D·F + V(왼엄지) / N(오른엄지) + J·K·L·;',
      codes: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyV', 'KeyN', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
      labels: ['A', 'S', 'D', 'F', 'V', 'N', 'J', 'K', 'L', ';']
    },
    compactLower: {
      id: 'compactLower',
      name: '컴팩트 하단 피아노 배열',
      desc: '실제 피아노 건반처럼 아랫줄(Z·X·C / M·,·.) + 윗줄 검은 건반(S·D / K·L)',
      codes: ['KeyZ', 'KeyS', 'KeyX', 'KeyD', 'KeyC', 'KeyM', 'KeyK', 'Comma', 'KeyL', 'Period'],
      labels: ['Z', 'S', 'X', 'D', 'C', 'M', 'K', ',', 'L', '.']
    }
  };

  function formatKeyCodeLabel(code) {
    if (!code) return '?';
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    const map = {
      Semicolon: ';',
      Comma: ',',
      Period: '.',
      Slash: '/',
      Quote: "'",
      BracketLeft: '[',
      BracketRight: ']',
      Space: 'SPC',
      Minus: '-',
      Equal: '='
    };
    return map[code] || code.slice(0, 3).toUpperCase();
  }

  global.PianoRepertoire = {
    FINGER_LANES,
    KEY_PRESETS,
    formatKeyCodeLabel,
    pieces: buildAllPieces()
  };
})(window);
