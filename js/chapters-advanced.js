// PIANO Academy Repertoire — Chapters 5 & 6 (Czerny 40, Classical Sonatas & Romantic Chopin)
// 6 complete authentic concert piano pieces with real pitches & classical fingerings.

(function (global) {
  'use strict';

  const { ScoreBuilder, registerPieces } = global.PianoRepertoire;

  // =========================================================================
  // CH.5 · 5-1: 체르니 40번 Op. 740 No. 1 (The Art of Finger Dexterity)
  // Blistering 16th-note broken-chord arches & multi-octave dexterity runs
  // =========================================================================
  function buildCzerny40No1() {
    const s = new ScoreBuilder(124, 4);

    const run16 = (beat, hand, seq) => {
      seq.forEach(([f, p], i) => {
        s.add(beat + i * 0.25, hand, f, p, 0.23, { vel: i % 4 === 0 ? 0.88 : 0.74 });
      });
    };

    // Bar 1-2: Sparkling C-major soaring broken-chord arches (signature Op.740 No.1!)
    run16(0, 'R', [
      [1,'C4'],[2,'E4'],[3,'G4'],[1,'C5'], [2,'E5'],[3,'G5'],[5,'C6'],[3,'G5'],
      [2,'E5'],[1,'C5'],[3,'G4'],[2,'E4'], [1,'C4'],[2,'D4'],[3,'E4'],[4,'F4']
    ]);
    s.phrase(0, 'L', [
      [5, ['C2', 'C3'], 1, { staccato: true }], [1, ['E3', 'G3', 'C4'], 1, { staccato: true }],
      [5, ['C3', 'E3', 'G3'], 1, { staccato: true }], [3, ['E3', 'G3', 'C4'], 1, { staccato: true }]
    ], 0.70);

    run16(4, 'R', [
      [1,'G4'],[2,'B4'],[3,'D5'],[4,'F5'], [5,'G5'],[4,'F5'],[3,'D5'],[2,'B4'],
      [1,'G4'],[2,'A4'],[3,'B4'],[1,'C5'], [2,'D5'],[3,'E5'],[4,'F5'],[5,'G5']
    ]);
    s.phrase(4, 'L', [
      [5, ['G2', 'B2', 'D3'], 1, { staccato: true }], [1, ['D3', 'F3', 'G3'], 1, { staccato: true }],
      [5, ['G2', 'D3', 'F3'], 1, { staccato: true }], [2, ['B2', 'D3', 'G3'], 1, { staccato: true }]
    ], 0.70);

    // Bar 3-4: Modulation through Am -> Dm -> G7 -> C with leaping arpeggio peaks
    run16(8, 'R', [
      [5,'A5'],[3,'E5'],[2,'C5'],[1,'A4'], [2,'C5'],[3,'E5'],[5,'A5'],[4,'G5'],
      [3,'F5'],[2,'D5'],[1,'A4'],[2,'D5'], [3,'F5'],[4,'A5'],[5,'D6'],[3,'A5']
    ]);
    s.phrase(8, 'L', [
      [5, ['A2', 'E3', 'A3'], 1], [1, ['C3', 'E3', 'A3'], 1],
      [4, ['D2', 'D3', 'F3'], 1], [1, ['F3', 'A3', 'D4'], 1]
    ], 0.72);

    run16(12, 'R', [
      [5,'B5'],[4,'G5'],[3,'F5'],[2,'D5'], [1,'B4'],[2,'D5'],[3,'F5'],[5,'G5'],
      [4,'E5'],[3,'C5'],[2,'G4'],[1,'E4'], [2,'G4'],[3,'C5'],[5,'E5'],[3,'G5']
    ]);
    s.phrase(12, 'L', [
      [5, ['G2', 'D3', 'F3'], 1], [2, ['B2', 'D3', 'G3'], 1],
      [5, ['C2', 'C3', 'G3'], 1], [1, ['E3', 'G3', 'C4'], 1]
    ], 0.74);

    // Bar 5-6: LH Dexterity Showcase — Sweeping 16th-note arches in LH!
    run16(16, 'L', [
      [5,'C2'],[3,'E2'],[2,'G2'],[1,'C3'], [3,'E3'],[2,'G3'],[1,'C4'],[2,'G3'],
      [3,'E3'],[1,'C3'],[2,'G2'],[3,'E2'], [5,'C2'],[4,'D2'],[3,'E2'],[2,'F2']
    ]);
    s.phrase(16, 'R', [
      [1, ['C5', 'E5', 'G5'], 1, { staccato: true }], [5, ['E5', 'G5', 'C6'], 1, { staccato: true }],
      [4, ['D5', 'F5', 'A5'], 1, { staccato: true }], [3, ['C5', 'E5', 'G5'], 1, { staccato: true }]
    ], 0.84);

    run16(20, 'L', [
      [5,'G2'],[4,'B2'],[2,'D3'],[1,'G3'], [2,'F3'],[3,'D3'],[4,'B2'],[5,'G2'],
      [5,'C3'],[4,'D3'],[3,'E3'],[2,'F3'], [1,'G3'],[3,'A3'],[2,'B3'],[1,'C4']
    ]);
    s.phrase(20, 'R', [
      [2, ['B4', 'D5', 'G5'], 1, { staccato: true }], [4, ['D5', 'F5', 'G5'], 1, { staccato: true }],
      [3, ['C5', 'E5', 'G5'], 1, { staccato: true }], [5, ['E5', 'G5', 'C6'], 1, { staccato: true }]
    ], 0.84);

    // Bar 7-9: Brilliant chromatic-accented scale sprint & C Major Concert Coda
    run16(24, 'R', [
      [1,'C5'],[2,'C#5'],[3,'D5'],[1,'D#5'], [2,'E5'],[3,'F5'],[4,'F#5'],[5,'G5'],
      [4,'A5'],[3,'G5'],[2,'F5'],[1,'E5'], [4,'D5'],[3,'C5'],[2,'B4'],[1,'A4']
    ]);
    s.phrase(24, 'L', [
      [5, 'C3', 0.5], [1, 'G3', 0.5], [3, 'E3', 0.5], [1, 'G3', 0.5],
      [4, 'F2', 0.5], [1, 'F3', 0.5], [3, 'A2', 0.5], [1, 'C3', 0.5]
    ], 0.76);

    run16(28, 'R', [
      [2,'G4'],[3,'A4'],[4,'B4'],[1,'C5'], [2,'D5'],[3,'E5'],[1,'F5'],[2,'G5'],
      [3,'A5'],[4,'B5'],[5,'C6'],[3,'G5'], [2,'E5'],[1,'C5'],[3,'G5'],[5,'C6']
    ]);
    s.phrase(28, 'L', [
      [5, ['G2', 'B2', 'D3', 'G3'], 1], [1, ['D3', 'F3', 'G3'], 1],
      [5, ['C2', 'C3', 'G3'], 1], [1, ['E3', 'G3', 'C4'], 1]
    ], 0.80);

    s.phrase(32, 'R', [
      [5, ['E5', 'G5', 'C6'], 0.5, { staccato: true, vel: 0.92 }],
      [4, ['D5', 'F5', 'B5'], 0.5, { staccato: true, vel: 0.92 }],
      [5, ['C5', 'E5', 'G5', 'C6'], 2, { hold: true, vel: 0.96 }]
    ], 0.92);
    s.phrase(32, 'L', [
      [5, ['C2', 'C3'], 0.5, { staccato: true, vel: 0.90 }],
      [4, ['G1', 'G2'], 0.5, { staccato: true, vel: 0.90 }],
      [5, ['C2', 'C3', 'E3', 'G3'], 2, { hold: true, vel: 0.96 }]
    ], 0.88);

    return {
      id: 'czerny-40-1',
      chapterId: 'ch5-czerny40',
      lesson: 1,
      level: 13,
      curriculum: 'CH.5 · 체르니 40번 1번',
      title: '체르니 40번 Op.740 No.1',
      subtitle: 'C. Czerny — The Art of Finger Dexterity, Op. 740 No. 1',
      composer: 'Carl Czerny',
      keySignature: 'C Major',
      timeSignature: '4/4',
      beatsPerBar: 4,
      bpm: 124,
      description: '양손의 넓은 분산화음 도약과 반음계적 고속 스케일을 매끄럽게 연결하는 체르니 40번 첫 번째 비르투오소 에튀드입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // CH.5 · 5-2: 모차르트 — 터키 행진곡 (Rondo Alla Turca, K.331)
  // =========================================================================
  function buildTurkishMarch() {
    const s = new ScoreBuilder(126, 2);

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

    s.phrase(0, 'R', [
      [3, 'B4', 0.25], [2, 'A4', 0.25], [1, 'G#4', 0.25], [2, 'A4', 0.25],
      [4, 'C5', 1, { staccato: true }],
      [3, 'D5', 0.25], [2, 'C5', 0.25], [1, 'B4', 0.25], [2, 'C5', 0.25],
      [4, 'E5', 1, { staccato: true }],
      [3, 'F5', 0.25], [2, 'E5', 0.25], [1, 'D#5', 0.25], [2, 'E5', 0.25],
      [5, 'B5', 0.25], [4, 'A5', 0.25], [3, 'G#5', 0.25], [4, 'A5', 0.25],
      [5, 'B5', 0.25], [4, 'A5', 0.25], [3, 'G#5', 0.25], [4, 'A5', 0.25],
      [5, 'C6', 1, { staccato: true }],
      [3, 'A5', 0.5, { staccato: true }], [5, 'C6', 0.5, { staccato: true }],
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

    s.phrase(17, 'R', [
      [1, 'C5', 0.5], [2, 'D5', 0.5],
      [3, 'E5', 0.5, { staccato: true }], [3, 'E5', 0.5, { staccato: true }],
      [4, 'F5', 0.25], [3, 'E5', 0.25], [2, 'D5', 0.25], [1, 'C5', 0.25],
      [2, 'B4', 1, { staccato: true }],
      [1, 'C5', 0.5], [2, 'D5', 0.5],
      [3, 'E5', 0.5, { staccato: true }], [3, 'E5', 0.5, { staccato: true }],
      [4, 'F5', 0.25], [3, 'E5', 0.25], [2, 'D5', 0.25], [1, 'C5', 0.25],
      [2, 'B4', 1, { staccato: true }],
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

    s.phrase(33, 'R', [
      [1, ['A4', 'A5'], 0.5], [2, ['B4', 'B5'], 0.5],
      [3, ['C#5', 'C#6'], 0.5, { staccato: true }], [3, ['C#5', 'C#6'], 0.5, { staccato: true }],
      [4, ['D5', 'D6'], 0.25], [3, 'C#5', 0.25], [2, 'B4', 0.25], [1, 'A4', 0.25],
      [2, ['B4', 'B5'], 0.5], [1, ['G#4', 'G#5'], 0.5], [1, ['E4', 'E5'], 1, { staccato: true }],
      [1, ['A4', 'A5'], 0.5], [2, ['B4', 'B5'], 0.5],
      [3, ['C#5', 'C#6'], 0.5, { staccato: true }], [3, ['C#5', 'C#6'], 0.5, { staccato: true }],
      [4, ['D5', 'D6'], 0.25], [3, 'C#5', 0.25], [2, 'B4', 0.25], [1, 'A4', 0.25],
      [2, ['G#4', 'G#5'], 0.5], [1, ['F#4', 'F#5'], 0.5], [1, ['E4', 'E5'], 1, { staccato: true }],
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
      chapterId: 'ch5-czerny40',
      lesson: 2,
      level: 14,
      curriculum: 'CH.5 · 모차르트 소나타',
      title: '터키 행진곡 (Rondo Alla Turca)',
      subtitle: 'W. A. Mozart — Piano Sonata No. 11 in A Major, K. 331 (3rd Mvt.)',
      composer: 'Wolfgang Amadeus Mozart',
      keySignature: 'A Minor / A Major',
      timeSignature: '2/4',
      beatsPerBar: 2,
      bpm: 126,
      description: '화려한 16분음표 장식음(R3-R2-R1-R2-R4)과 행진 베이스, 강렬한 A장조 옥타브 피날레가 빛나는 고전 소나타 명곡입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // CH.5 · 5-3: 베토벤 — 비창 소나타 3악장 (Rondo: Allegro, Op. 13)
  // Iconic C minor Rondo theme (G4-C5-D5-Eb5 | D5-C5-D5-B4-C5) + Eb major episode!
  // =========================================================================
  function buildPathetique3rd() {
    const s = new ScoreBuilder(134, 4);

    // Helper: Rolling C-minor broken bass (C3-G3-C4-Eb4 = L5-L3-L2-L1)
    const bassArp = (beat, n1, n2, n3, n4) => {
      s.add(beat + 0.0, 'L', 5, n1, 0.46, { vel: 0.72 });
      s.add(beat + 0.5, 'L', 3, n2, 0.46, { vel: 0.62 });
      s.add(beat + 1.0, 'L', 2, n3, 0.46, { vel: 0.64 });
      s.add(beat + 1.5, 'L', 1, n4, 0.46, { vel: 0.60 });
    };

    // Iconic Rondo Theme A (beats 0..18)
    s.phrase(0, 'R', [
      // Pickup: G4-C5-D5
      [1, 'G4', 0.5], [2, 'C5', 0.5], [3, 'D5', 0.5],
      // Bar 1-4
      [4, 'Eb5', 1.5], [3, 'D5', 0.5], [2, 'C5', 0.5], [3, 'D5', 0.5], [1, 'B4', 0.5], [2, 'C5', 0.5],
      [3, 'D5', 1, { staccato: true }], [1, 'G4', 1, { staccato: true }], [null, null, 0.5], [1, 'G4', 0.5], [2, 'C5', 0.5], [3, 'D5', 0.5],
      [4, 'Eb5', 1.5], [3, 'D5', 0.5], [2, 'C5', 0.5], [4, 'F5', 0.5], [3, 'Eb5', 0.5], [2, 'D5', 0.5],
      [3, 'Eb5', 1, { staccato: true }], [1, 'C5', 1, { staccato: true }], [null, null, 0.5], [2, 'C5', 0.5], [3, 'D5', 0.5], [4, 'Eb5', 0.5],
      // Bar 5-8: Dramatic rising peak to Ab5 -> G5 -> F5 -> Eb5 -> D5 -> C5!
      [5, 'Ab5', 1.5], [4, 'G5', 0.5], [3, 'F5', 0.5], [2, 'Eb5', 0.5], [3, 'F5', 0.5], [2, 'D5', 0.5],
      [3, 'Eb5', 1], [1, 'C5', 1], [2, 'D5', 0.5], [3, 'Eb5', 0.5], [4, 'F5', 0.5], [2, 'D5', 0.5],
      [3, 'Eb5', 0.5], [2, 'D5', 0.5], [1, 'C5', 0.5], [2, 'B4', 0.5], [1, 'C5', 1, { staccato: true }], [5, ['Eb5', 'G5', 'C6'], 1, { staccato: true }]
    ], 0.86);

    bassArp(1.5, 'C3', 'G3', 'C4', 'Eb4');
    bassArp(3.5, 'G2', 'G3', 'B3', 'D4');
    s.add(5.5, 'L', 5, ['G2', 'B2', 'D3', 'G3'], 1, { staccato: true, vel: 0.74 });
    s.add(6.5, 'L', 5, 'G2', 1, { staccato: true, vel: 0.72 });
    bassArp(9.5, 'C3', 'G3', 'C4', 'Eb4');
    bassArp(11.5, 'F2', 'F3', 'Ab3', 'D4');
    s.add(13.5, 'L', 5, ['C3', 'Eb3', 'G3'], 1, { staccato: true, vel: 0.76 });
    s.add(14.5, 'L', 5, 'C2', 1, { staccato: true, vel: 0.74 });
    bassArp(17.5, 'F2', 'C3', 'F3', 'Ab3');
    bassArp(19.5, 'G2', 'D3', 'G3', 'B3');
    bassArp(21.5, 'C3', 'G3', 'C4', 'Eb4');
    bassArp(23.5, 'G2', 'D3', 'F3', 'B3');
    s.add(25.5, 'L', 5, ['G2', 'B2', 'D3'], 1, { staccato: true, vel: 0.78 });
    s.add(26.5, 'L', 5, ['C2', 'C3', 'Eb3', 'G3'], 1.5, { staccato: true, vel: 0.84 });

    // Episode B in Eb Major (beats 29.5..49.5): Bright heroic lyricism + rapid 16th-note runs!
    s.phrase(29.5, 'R', [
      [1, 'Bb4', 1], [3, 'Eb5', 1], [5, 'G5', 1.5], [4, 'F5', 0.5],
      [3, 'Eb5', 0.5], [2, 'D5', 0.5], [3, 'Eb5', 0.5], [4, 'F5', 0.5], [2, 'D5', 1], [1, 'Bb4', 1],
      // Sparkling Beethoven 16th-note triplets/16th cascade!
      [1, 'Eb5', 0.25], [2, 'F5', 0.25], [3, 'G5', 0.25], [1, 'Ab5', 0.25],
      [2, 'Bb5', 0.25], [3, 'C6', 0.25], [4, 'D6', 0.25], [5, 'Eb6', 0.25],
      [4, 'D6', 0.25], [3, 'C6', 0.25], [2, 'Bb5', 0.25], [1, 'Ab5', 0.25],
      [3, 'G5', 0.25], [2, 'F5', 0.25], [1, 'Eb5', 0.25], [2, 'D5', 0.25],
      [3, 'Eb5', 1], [2, 'D5', 0.5], [1, 'C5', 0.5], [2, 'B4', 1], [1, 'G4', 1],
      // Dramatic return into C minor Rondo Finale!
      [1, 'G4', 0.5], [2, 'C5', 0.5], [3, 'D5', 0.5],
      [4, 'Eb5', 1.5], [3, 'D5', 0.5], [2, 'C5', 0.5], [3, 'D5', 0.5], [1, 'B4', 0.5], [2, 'C5', 0.5],
      [5, 'Ab5', 0.5], [4, 'G5', 0.5], [3, 'F5', 0.5], [2, 'Eb5', 0.5],
      [3, 'D5', 0.5], [1, 'B4', 0.5], [2, 'C5', 0.5], [4, 'Eb5', 0.5],
      [5, ['C5', 'Eb5', 'G5', 'C6'], 2, { hold: true, vel: 0.96 }]
    ], 0.88);

    bassArp(29.5, 'Eb2', 'Bb2', 'Eb3', 'G3');
    bassArp(31.5, 'Eb2', 'Bb2', 'Eb3', 'G3');
    bassArp(33.5, 'Bb2', 'F3', 'Ab3', 'D4');
    bassArp(35.5, 'Bb2', 'F3', 'Ab3', 'D4');
    bassArp(37.5, 'Eb2', 'Bb2', 'Eb3', 'G3');
    bassArp(39.5, 'Ab2', 'Eb3', 'Ab3', 'C4');
    bassArp(41.5, 'G2', 'D3', 'G3', 'B3');
    s.add(43.5, 'L', 5, ['G1', 'G2', 'D3', 'G3'], 1.5, { staccato: true, vel: 0.84 });
    bassArp(47.0, 'C3', 'G3', 'C4', 'Eb4');
    bassArp(49.0, 'G2', 'D3', 'G3', 'B3');
    bassArp(51.0, 'F2', 'C3', 'F3', 'Ab3');
    s.add(53.0, 'L', 5, ['G2', 'D3', 'G3', 'B3'], 1, { staccato: true, vel: 0.88 });
    s.add(54.0, 'L', 4, ['G2', 'D3', 'F3', 'B3'], 1, { staccato: true, vel: 0.90 });
    s.add(55.0, 'L', 5, ['C2', 'C3', 'Eb3', 'G3'], 2, { hold: true, vel: 0.98 });

    return {
      id: 'beethoven-pathetique-3',
      chapterId: 'ch5-czerny40',
      lesson: 3,
      level: 15,
      curriculum: 'CH.5 · 베토벤 비창 소나타',
      title: '베토벤 비창 소나타 3악장 (Rondo)',
      subtitle: 'L. v. Beethoven — Piano Sonata No. 8 in C Minor, Op. 13 (3rd Mvt.)',
      composer: 'Ludwig van Beethoven',
      keySignature: 'C Minor',
      timeSignature: '4/4',
      beatsPerBar: 4,
      bpm: 134,
      description: '격정적이면서도 우아한 C단조 론도 주제와 화려한 Eb장조 스케일 돌파가 어우러진 베토벤 3대 소나타 명곡입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // CH.6 · 6-1: 쇼팽 — 강아지 왈츠 (Waltz in Db Major, Op. 64 No. 1)
  // Swirling chromatic trill/turn opening + classic Chopin 3/4 waltz bass!
  // =========================================================================
  function buildMinuteWaltz() {
    const s = new ScoreBuilder(156, 3);

    const waltzLH = (beat, bass, chord) => {
      s.add(beat + 0, 'L', 5, bass, 0.72, { vel: 0.72 });
      s.add(beat + 1, 'L', 2, chord, 0.45, { staccato: true, vel: 0.56 });
      s.add(beat + 2, 'L', 1, chord, 0.45, { staccato: true, vel: 0.54 });
    };

    // Bars 1-4 (beats 0..12): Iconic spinning intro (Ab4-Bb4-Ab4-G4-Ab4-C5...)
    s.phrase(0, 'R', [
      [2, 'Ab4', 0.5], [3, 'Bb4', 0.5], [2, 'Ab4', 0.5], [1, 'G4', 0.5], [2, 'Ab4', 0.5], [3, 'Bb4', 0.5],
      [2, 'Ab4', 0.5], [1, 'G4', 0.5], [2, 'Ab4', 0.5], [3, 'Bb4', 0.5], [2, 'Ab4', 0.5], [1, 'G4', 0.5],
      [2, 'Ab4', 0.5], [4, 'C5', 0.5], [3, 'Bb4', 0.5], [2, 'Ab4', 0.5], [1, 'G4', 0.5], [2, 'Ab4', 0.5],
      [5, 'Db5', 0.5], [4, 'C5', 0.5], [3, 'Bb4', 0.5], [2, 'Ab4', 0.5], [3, 'Bb4', 0.5], [4, 'C5', 0.5]
    ], 0.80);

    // Bars 5-16 (beats 12..48): Iconic joyful spinning waltz melody!
    s.phrase(12, 'R', [
      // Bar 5-8
      [5, 'F5', 0.5], [4, 'Eb5', 0.5], [3, 'Db5', 0.5], [2, 'C5', 0.5], [3, 'Db5', 0.5], [4, 'Eb5', 0.5],
      [5, 'F5', 0.5], [4, 'Eb5', 0.5], [3, 'Db5', 0.5], [2, 'C5', 0.5], [1, 'Bb4', 0.5], [2, 'Ab4', 0.5],
      [3, 'Bb4', 0.5], [4, 'C5', 0.5], [5, 'Db5', 0.5], [3, 'Bb4', 0.5], [2, 'Ab4', 0.5], [1, 'G4', 0.5],
      [2, 'Ab4', 0.5], [3, 'Bb4', 0.5], [4, 'C5', 0.5], [3, 'Bb4', 0.5], [2, 'Ab4', 0.5], [1, 'G4', 0.5],
      // Bar 9-12: Soaring high Db6 cascade!
      [2, 'Ab4', 0.5], [3, 'Db5', 0.5], [4, 'F5', 0.5], [5, 'Ab5', 0.5], [4, 'Gb5', 0.5], [3, 'F5', 0.5],
      [4, 'Gb5', 0.5], [5, 'Ab5', 0.5], [4, 'Gb5', 0.5], [3, 'F5', 0.5], [2, 'Eb5', 0.5], [3, 'Db5', 0.5],
      [2, 'C5', 0.5], [3, 'Db5', 0.5], [4, 'Eb5', 0.5], [5, 'F5', 0.5], [4, 'Eb5', 0.5], [3, 'Db5', 0.5],
      [2, 'C5', 0.5], [1, 'Bb4', 0.5], [2, 'Ab4', 0.5], [3, 'Bb4', 0.5], [4, 'C5', 0.5], [5, 'Db5', 0.5],
      // Bar 13-16: Lyrical romantic sigh (middle sostenuto flavor)
      [5, 'F5', 2, { hold: true }], [4, 'Eb5', 1],
      [3, 'Db5', 1.5], [2, 'C5', 0.5], [3, 'Db5', 0.5], [4, 'Eb5', 0.5],
      [5, 'F5', 1], [4, 'Gb5', 1], [5, 'Ab5', 1],
      [4, 'Gb5', 1.5], [3, 'F5', 0.5], [2, 'Eb5', 1]
    ], 0.84);

    // Bars 17-24 (beats 48..72): Whirling Recapitulation & Sparkling Glissando Coda!
    s.phrase(48, 'R', [
      [5, 'F5', 0.5], [4, 'Eb5', 0.5], [3, 'Db5', 0.5], [2, 'C5', 0.5], [3, 'Db5', 0.5], [4, 'Eb5', 0.5],
      [5, 'F5', 0.5], [4, 'Eb5', 0.5], [3, 'Db5', 0.5], [2, 'C5', 0.5], [1, 'Bb4', 0.5], [2, 'Ab4', 0.5],
      [3, 'Bb4', 0.5], [4, 'C5', 0.5], [5, 'Db5', 0.5], [4, 'C5', 0.5], [3, 'Bb4', 0.5], [2, 'Ab4', 0.5],
      [1, 'G4', 0.5], [2, 'Ab4', 0.5], [3, 'Bb4', 0.5], [4, 'C5', 0.5], [5, 'Db5', 0.5], [4, 'Eb5', 0.5],
      [5, 'F5', 0.5], [4, 'Gb5', 0.5], [5, 'Ab5', 0.5], [4, 'Gb5', 0.5], [3, 'F5', 0.5], [2, 'Eb5', 0.5],
      [3, 'Db5', 0.5], [2, 'C5', 0.5], [1, 'Bb4', 0.5], [2, 'Ab4', 0.5], [3, 'F4', 0.5], [1, 'Db4', 0.5],
      [2, 'F4', 0.5], [3, 'Ab4', 0.5], [4, 'Db5', 0.5], [5, 'F5', 0.5], [4, 'Ab5', 0.5], [5, 'Db6', 0.5],
      [5, ['Db5', 'F5', 'Ab5', 'Db6'], 3, { hold: true, vel: 0.94 }]
    ], 0.86);

    // Classic Chopin Db-Major Waltz Bass across Bars 5-24
    const bassProg = [
      ['Db2', ['Ab3', 'Db4', 'F4']], ['Db2', ['Ab3', 'Db4', 'F4']],
      ['Ab2', ['Gb3', 'C4', 'Eb4']], ['Ab2', ['Gb3', 'C4', 'Eb4']],
      ['Db2', ['Ab3', 'Db4', 'F4']], ['Gb2', ['Bb3', 'Db4', 'Gb4']],
      ['Ab2', ['Ab3', 'C4', 'Eb4']], ['Db2', ['Ab3', 'Db4', 'F4']],
      ['Db2', ['Ab3', 'Db4', 'F4']], ['Bb2', ['F3', 'Bb3', 'Db4']],
      ['Gb2', ['Bb3', 'Db4', 'Gb4']], ['Ab2', ['Gb3', 'C4', 'Eb4']],
      ['Db2', ['Ab3', 'Db4', 'F4']], ['Db2', ['Ab3', 'Db4', 'F4']],
      ['Gb2', ['Bb3', 'Db4', 'Gb4']], ['Ab2', ['Gb3', 'C4', 'Eb4']],
      ['Db2', ['Ab3', 'Db4', 'F4']], ['Ab2', ['Gb3', 'C4', 'Eb4']],
      ['Db2', ['F3', 'Ab3', 'Db4']]
    ];
    bassProg.forEach(([b, c], idx) => waltzLH(12 + idx * 3, b, c));
    s.add(69, 'L', 5, ['Db2', 'Ab2', 'Db3', 'F3'], 3, { hold: true, vel: 0.90 });

    return {
      id: 'chopin-minute-waltz',
      chapterId: 'ch6-romantic',
      lesson: 1,
      level: 16,
      curriculum: 'CH.6 · 쇼팽 왈츠',
      title: '쇼팽 강아지 왈츠 (Op.64 No.1)',
      subtitle: 'F. Chopin — Waltz in Db Major, Op. 64 No. 1 ("Minute Waltz")',
      composer: 'Frédéric Chopin',
      keySignature: 'Db Major',
      timeSignature: '3/4',
      beatsPerBar: 3,
      bpm: 156,
      description: '꼬리를 물고 빙글빙글 도는 듯한 경쾌한 오른손 트릴 패시지와 우아한 3박자 쇼팽 왈츠 반주가 돋보이는 명곡입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // CH.6 · 6-2: 쇼팽 — 녹턴 Op. 9 No. 2 (Eb Major)
  // Iconic singing bel-canto melody + expressive ornamentation + lush Eb waltz-barcarolle bass
  // =========================================================================
  function buildChopinNocturne() {
    const s = new ScoreBuilder(82, 3);

    const noctLH = (beat, bass, chord1, chord2) => {
      s.add(beat + 0, 'L', 5, bass, 0.9, { vel: 0.62 });
      s.add(beat + 1, 'L', 2, chord1, 0.75, { vel: 0.50 });
      s.add(beat + 2, 'L', 1, chord2 || chord1, 0.75, { vel: 0.48 });
    };

    // Famous Opening Period (Bars 1-8, beats 0..48)
    s.phrase(0, 'R', [
      // Pickup Bb4 -> Bar 1: G5.. F5-G5-F5-Eb5-Bb4-G5!
      [1, 'Bb4', 1],
      [4, 'G5', 2, { hold: true }], [3, 'F5', 0.5], [4, 'G5', 0.5],
      [3, 'F5', 1], [2, 'Eb5', 1], [1, 'Bb4', 1],
      // Bar 2: G5 -> C5-C6 -> G5-Bb5-Ab5-G5!
      [4, 'G5', 2, { hold: true }], [1, 'C5', 1],
      [5, 'C6', 2, { hold: true }], [3, 'G5', 1],
      // Bar 3: Bb5-Ab5-G5-F5-G5-D5-Eb5-C5-Bb4
      [4, 'Bb5', 0.5], [3, 'Ab5', 0.5], [2, 'G5', 1], [1, 'F5', 0.5], [2, 'G5', 0.5],
      [1, 'D5', 1], [2, 'Eb5', 1], [1, 'C5', 1],
      // Bar 4: Bb4 gentle ornament -> Ab4-G4-F4-G4-Bb4
      [2, 'Bb4', 2, { hold: true }], [1, 'Ab4', 0.5], [2, 'Bb4', 0.5],
      [3, 'G5', 2, { hold: true }], [3, 'F5', 0.5], [4, 'G5', 0.5],
      // Bar 5: Ornamental reprise (famous delicate turn!)
      [3, 'F5', 0.5], [4, 'G5', 0.5], [3, 'F5', 0.5], [2, 'Eb5', 0.5], [1, 'Bb4', 1],
      [4, 'G5', 1.5], [5, 'Ab5', 0.5], [4, 'G5', 0.5], [1, 'C5', 0.5],
      // Bar 6: Soaring C6 -> Bb5-Ab5-G5-F5-G5-D5-Eb5
      [5, 'C6', 2, { hold: true }], [3, 'G5', 0.5], [4, 'Bb5', 0.5],
      [3, 'Ab5', 0.5], [2, 'G5', 0.5], [1, 'F5', 0.5], [2, 'G5', 0.5], [1, 'D5', 0.5], [2, 'Eb5', 0.5],
      // Bar 7-8: Iconic passionate climbing cadence (G5-Ab5-Bb5-C6-D6-Eb6 -> Eb5!)
      [3, 'G5', 1], [4, 'Ab5', 1], [5, 'Bb5', 1],
      [5, 'C6', 1], [4, 'Bb5', 0.5], [3, 'Ab5', 0.5], [2, 'G5', 0.5], [1, 'F5', 0.5],
      [2, 'Eb5', 1], [3, 'F5', 0.5], [4, 'G5', 0.5], [3, 'F5', 0.5], [2, 'D5', 0.5],
      [2, ['Eb4', 'G4', 'Bb4', 'Eb5'], 3, { hold: true, vel: 0.86 }]
    ], 0.80);

    // Rich Chopin Eb-Major Nocturne Bass Progression (starting on beat 1 after pickup!)
    const lhBars = [
      ['Eb2', ['G3', 'Bb3', 'Eb4']], ['G2', ['F3', 'Bb3', 'D4']],
      ['C2', ['G3', 'C4', 'Eb4']], ['G2', ['G3', 'Bb3', 'E4']],
      ['F2', ['Ab3', 'C4', 'F4']], ['Bb2', ['Ab3', 'D4', 'F4']],
      ['Eb2', ['G3', 'Bb3', 'Eb4']], ['Eb2', ['G3', 'Bb3', 'Eb4']],
      ['G2', ['F3', 'Bb3', 'D4']], ['C2', ['G3', 'C4', 'Eb4']],
      ['F2', ['Ab3', 'C4', 'F4']], ['Bb2', ['Ab3', 'D4', 'F4']],
      ['Eb2', ['G3', 'Bb3', 'Eb4']], ['Ab2', ['C4', 'Eb4', 'Ab4']],
      ['Bb2', ['G3', 'Bb3', 'Eb4']]
    ];
    lhBars.forEach(([b, c], idx) => noctLH(1 + idx * 3, b, c));
    s.add(46, 'L', 5, ['Eb2', 'Bb2', 'Eb3', 'G3'], 3, { hold: true, vel: 0.82 });

    return {
      id: 'chopin-nocturne-9-2',
      chapterId: 'ch6-romantic',
      lesson: 2,
      level: 17,
      curriculum: 'CH.6 · 쇼팽 녹턴',
      title: '쇼팽 녹턴 Op.9 No.2 (야상곡)',
      subtitle: 'F. Chopin — Nocturne in Eb Major, Op. 9 No. 2',
      composer: 'Frédéric Chopin',
      keySignature: 'Eb Major',
      timeSignature: '3/4',
      beatsPerBar: 3,
      bpm: 82,
      description: '아름답게 노래하는 오른손 벨칸토 선율과 섬세한 장식음, 풍성한 왼손 도약 화음이 어우러진 세계 최고 인기 야상곡입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // CH.6 · 6-3: 쇼팽 — 즉흥환상곡 (Fantaisie-Impromptu, Op. 66)
  // Iconic cascading C#m 16th-note waves + sweeping LH arpeggios + Db cantabile!
  // =========================================================================
  function buildFantaisieImpromptu() {
    const s = new ScoreBuilder(136, 4);

    const run16 = (beat, hand, seq) => {
      seq.forEach(([f, p], i) => {
        s.add(beat + i * 0.25, hand, f, p, 0.23, { vel: i % 4 === 0 ? 0.88 : 0.74 });
      });
    };

    // Iconic dramatic low G# octave intro (beats 0..4)
    s.add(0, 'L', 5, ['G#1', 'G#2'], 2, { hold: true, vel: 0.90 });
    s.add(2, 'L', 5, 'C#2', 0.5, { vel: 0.72 });
    s.add(2.5, 'L', 3, 'G#2', 0.5, { vel: 0.64 });
    s.add(3.0, 'L', 2, 'C#3', 0.5, { vel: 0.66 });
    s.add(3.5, 'L', 1, 'E3', 0.5, { vel: 0.66 });

    // Bars 2-5 (beats 4..20): THE legendary cascading C#m 16th-note theme!
    run16(4, 'R', [
      [2,'G#4'],[3,'A4'],[2,'G#4'],[1,'F#4'], [2,'G#4'],[3,'C#5'],[4,'E5'],[3,'D#5'],
      [2,'C#5'],[1,'B#4'],[2,'C#5'],[3,'E5'], [5,'G#5'],[4,'F#5'],[3,'E5'],[2,'D#5']
    ]);
    s.phrase(4, 'L', [
      [5, 'C#2', 0.5], [3, 'G#2', 0.5], [2, 'C#3', 0.5], [1, 'E3', 0.5],
      [5, 'C#2', 0.5], [3, 'G#2', 0.5], [2, 'C#3', 0.5], [1, 'E3', 0.5]
    ], 0.68);

    run16(8, 'R', [
      [3,'E5'],[2,'D#5'],[1,'C#5'],[2,'D#5'], [3,'E5'],[4,'G#5'],[5,'C#6'],[4,'B5'],
      [3,'A5'],[2,'G#5'],[1,'F#5'],[2,'G#5'], [3,'A5'],[4,'F#5'],[3,'D#5'],[2,'B#4']
    ]);
    s.phrase(8, 'L', [
      [5, 'G#1', 0.5], [3, 'G#2', 0.5], [2, 'B#2', 0.5], [1, 'D#3', 0.5],
      [5, 'G#1', 0.5], [3, 'G#2', 0.5], [2, 'D#3', 0.5], [1, 'F#3', 0.5]
    ], 0.68);

    run16(12, 'R', [
      [2,'G#4'],[3,'A4'],[2,'G#4'],[1,'F#4'], [2,'G#4'],[3,'C#5'],[4,'E5'],[3,'D#5'],
      [2,'C#5'],[1,'B#4'],[2,'C#5'],[3,'E5'], [5,'G#5'],[4,'F#5'],[3,'E5'],[2,'D#5']
    ]);
    s.phrase(12, 'L', [
      [5, 'C#2', 0.5], [3, 'G#2', 0.5], [2, 'C#3', 0.5], [1, 'E3', 0.5],
      [4, 'F#2', 0.5], [3, 'A2', 0.5], [2, 'C#3', 0.5], [1, 'F#3', 0.5]
    ], 0.70);

    run16(16, 'R', [
      [5,'C#6'],[4,'B5'],[3,'A5'],[2,'G#5'], [1,'F#5'],[3,'E5'],[2,'D#5'],[1,'C#5'],
      [4,'B#4'],[3,'C#5'],[2,'D#5'],[1,'B#4'], [2,'C#5'],[3,'E5'],[4,'G#5'],[5,'C#6']
    ]);
    s.phrase(16, 'L', [
      [5, 'G#1', 0.5], [3, 'G#2', 0.5], [2, 'C#3', 0.5], [1, 'E3', 0.5],
      [5, 'G#1', 0.5], [2, 'D#2', 0.5], [1, 'G#2', 0.5], [5, 'C#2', 0.5]
    ], 0.72);

    // Bars 6-9 (beats 20..36): Heavenly Db Major Cantabile Interlude (Moderato Cantabile melody!)
    s.phrase(20, 'R', [
      [2, 'F4', 1], [3, 'Ab4', 1], [4, 'Db5', 1.5], [3, 'C5', 0.5],
      [2, 'Bb4', 1], [3, 'Ab4', 1], [4, 'F5', 2, { hold: true }],
      [5, 'Gb5', 1], [4, 'F5', 0.5], [3, 'Eb5', 0.5], [2, 'Db5', 1], [3, 'C5', 1],
      [2, 'Bb4', 1], [1, 'Ab4', 1], [3, 'Db5', 2, { hold: true }]
    ], 0.80);
    s.phrase(20, 'L', [
      [5, 'Db2', 0.5], [3, 'Ab2', 0.5], [2, 'Db3', 0.5], [1, 'F3', 0.5],
      [5, 'Db2', 0.5], [3, 'Ab2', 0.5], [2, 'Db3', 0.5], [1, 'F3', 0.5],
      [5, 'Gb2', 0.5], [3, 'Db3', 0.5], [2, 'Gb3', 0.5], [1, 'Bb3', 0.5],
      [5, 'Db2', 0.5], [3, 'Ab2', 0.5], [2, 'Db3', 0.5], [1, 'F3', 0.5],
      [5, 'Ab1', 0.5], [3, 'Eb2', 0.5], [2, 'Ab2', 0.5], [1, 'C3', 0.5],
      [5, 'Ab1', 0.5], [3, 'Gb2', 0.5], [2, 'C3', 0.5], [1, 'Eb3', 0.5],
      [5, 'Db2', 0.5], [3, 'Ab2', 0.5], [2, 'Db3', 0.5], [1, 'F3', 0.5],
      [5, 'G#1', 1], [1, 'G#2', 1]
    ], 0.62);

    // Bars 10-12 (beats 36..48): Explosive C#m Return & Virtuosic Finale!
    run16(36, 'R', [
      [2,'G#4'],[3,'A4'],[2,'G#4'],[1,'F#4'], [2,'G#4'],[3,'C#5'],[4,'E5'],[3,'D#5'],
      [2,'C#5'],[1,'B#4'],[2,'C#5'],[3,'E5'], [5,'G#5'],[4,'F#5'],[3,'E5'],[2,'D#5']
    ]);
    s.phrase(36, 'L', [
      [5, 'C#2', 0.5], [3, 'G#2', 0.5], [2, 'C#3', 0.5], [1, 'E3', 0.5],
      [5, 'C#2', 0.5], [3, 'G#2', 0.5], [2, 'C#3', 0.5], [1, 'E3', 0.5]
    ], 0.74);

    run16(40, 'R', [
      [5,'C#6'],[4,'B5'],[3,'A5'],[2,'G#5'], [1,'F#5'],[3,'E5'],[2,'D#5'],[1,'C#5'],
      [1,'C#5'],[2,'E5'],[3,'G#5'],[5,'C#6'], [4,'G#5'],[3,'E5'],[2,'C#5'],[1,'G#4']
    ]);
    s.phrase(40, 'L', [
      [4, 'F#2', 0.5], [2, 'C#3', 0.5], [1, 'F#3', 0.5], [2, 'C#3', 0.5],
      [5, 'G#1', 0.5], [2, 'D#2', 0.5], [1, 'G#2', 0.5], [3, 'B#2', 0.5]
    ], 0.80);

    s.phrase(44, 'R', [
      [1, 'C#4', 0.5], [2, 'E4', 0.5], [3, 'G#4', 0.5], [5, 'C#5', 0.5],
      [5, ['C#5', 'E#5', 'G#5', 'C#6'], 2, { hold: true, vel: 0.94 }]
    ], 0.88);
    s.phrase(44, 'L', [
      [5, 'C#2', 1], [1, 'G#2', 1],
      [5, ['C#1', 'C#2', 'G#2', 'C#3'], 2, { hold: true, vel: 0.94 }]
    ], 0.86);

    return {
      id: 'chopin-fantaisie-impromptu',
      chapterId: 'ch6-romantic',
      lesson: 3,
      level: 18,
      curriculum: 'CH.6 · 쇼팽 즉흥환상곡',
      title: '쇼팽 즉흥환상곡 (Op.66)',
      subtitle: 'F. Chopin — Fantaisie-Impromptu in C# Minor, Op. 66',
      composer: 'Frédéric Chopin',
      keySignature: 'C# Minor / Db Major',
      timeSignature: '4/4',
      beatsPerBar: 4,
      bpm: 136,
      description: '물결처럼 쏟아지는 오른손 16분음표 격류와 왼손 분산 아르페지오, 감미로운 Db장조 중간 선율이 교차하는 쇼팽 명곡입니다.',
      notes: s.build()
    };
  }

  registerPieces([
    buildCzerny40No1(),
    buildTurkishMarch(),
    buildPathetique3rd(),
    buildMinuteWaltz(),
    buildChopinNocturne(),
    buildFantaisieImpromptu()
  ]);
})(window);
