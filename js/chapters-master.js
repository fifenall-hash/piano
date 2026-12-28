// PIANO Academy Repertoire — Chapters 7 & 8 (Pro / Conservatory & Competition Masterpieces)
// 6 complete virtuosic pieces including Beethoven Moonlight 3rd, Chopin Revolutionary,
// Chopin Etude Op. 10 No. 4 (Torrent), Chopin Winter Wind, Liszt La Campanella, & Rachmaninoff Prelude.

(function (global) {
  'use strict';

  const { ScoreBuilder, registerPieces } = global.PianoRepertoire;

  // =========================================================================
  // CH.7 · 7-1: 베토벤 — 월광 소나타 3악장 (Presto Agitato, Op. 27 No. 2)
  // =========================================================================
  function buildMoonlight3rd() {
    const s = new ScoreBuilder(146, 4);

    const surgeArp = (beat, chord3, topSf, bassRoot, bassOct) => {
      const [n1, n2, n3, n4, n5, n6, n7, n8, n9, n10, n11, n12] = chord3;
      const seq = [
        [1, n1], [2, n2], [3, n3], [5, n4],
        [1, n5], [2, n6], [3, n7], [5, n8],
        [1, n9], [2, n10], [3, n11], [5, n12]
      ];
      seq.forEach(([f, p], i) => {
        s.add(beat + i * 0.25, 'R', f, p, 0.23, { vel: 0.64 + (i / 12) * 0.26 });
      });
      s.add(beat + 3.0, 'R', 5, topSf, 0.28, { staccato: true, vel: 0.98 });
      s.add(beat + 3.5, 'R', 5, topSf, 0.30, { staccato: true, vel: 1.0 });

      for (let i = 0; i < 6; i++) {
        const lf = i % 2 === 0 ? 5 : 1;
        s.add(beat + i * 0.5, 'L', lf, i % 2 === 0 ? bassRoot : bassOct, 0.30, {
          staccato: true,
          vel: i === 0 ? 0.80 : 0.64
        });
      }
      s.add(beat + 3.0, 'L', 5, [bassRoot, bassOct], 0.30, { staccato: true, vel: 0.96 });
      s.add(beat + 3.5, 'L', 5, [bassRoot, bassOct], 0.32, { staccato: true, vel: 0.98 });
    };

    surgeArp(0, ['G#3','C#4','E4','G#4','C#5','E5','G#5','C#5','E5','G#5','C#6','G#5'], ['E5','G#5','C#6'], 'C#2', 'C#3');
    surgeArp(4, ['A3','C#4','F#4','A4','C#5','F#5','A5','C#5','F#5','A5','C#6','A5'], ['F#5','A5','C#6'], 'C#2', 'C#3');
    surgeArp(8, ['G#3','B#3','D#4','F#4','G#4','B#4','D#5','F#5','G#5','B#5','D#6','G#5'], ['F#5','G#5','B#5','D#6'], 'C#2', 'C#3');
    surgeArp(12, ['G#3','C#4','E4','G#4','C#5','E5','G#5','C#6','G#5','E5','C#5','G#4'], ['E5','G#5','C#6'], 'C#2', 'C#3');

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

    surgeArp(32, ['G#3','C#4','E4','G#4','C#5','E5','G#5','C#5','E5','G#5','C#6','G#5'], ['E5','G#5','C#6'], 'C#2', 'C#3');
    surgeArp(36, ['G#3','B#3','D#4','F#4','G#4','B#4','D#5','F#5','G#5','B#5','D#6','G#5'], ['F#5','G#5','B#5','D#6'], 'G#1', 'G#2');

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
      chapterId: 'ch7-pro',
      lesson: 1,
      level: 19,
      curriculum: 'CH.7 · 베토벤 PRO',
      title: '월광 소나타 3악장 (Presto Agitato)',
      subtitle: 'L. v. Beethoven — Piano Sonata No. 14, Op. 27 No. 2 (3rd Mvt.)',
      composer: 'Ludwig van Beethoven',
      keySignature: 'C# Minor',
      timeSignature: '4/4',
      beatsPerBar: 4,
      bpm: 146,
      description: '몰아치는 16분음표 C#단조 아르페지오(R1-R2-R3-R5)와 폭발적인 sf 강타로 구성된 전공 관문 프로 마스터 곡입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // CH.7 · 7-2: 쇼팽 — 혁명 에튀드 (Etude Op. 10 No. 12, "Revolutionary")
  // Relentless Left-Hand 16th-note storm + heroic Right-Hand octave proclamations!
  // =========================================================================
  function buildChopinRevolutionary() {
    const s = new ScoreBuilder(138, 4);

    const lhStorm = (beat, seq) => {
      seq.forEach(([f, p], i) => {
        s.add(beat + i * 0.25, 'L', f, p, 0.23, { vel: i % 4 === 0 ? 0.86 : 0.72 });
      });
    };

    // Bar 1-2 (beats 0..8): Iconic opening G7 crashing chord + plummeting LH storm cascade!
    s.add(0, 'R', 5, ['G4', 'B4', 'D5', 'F5', 'G5'], 1.5, { hold: true, vel: 0.98 });
    lhStorm(0.25, [
      [1,'F4'],[2,'D4'],[3,'B3'],[4,'G3'], [1,'F3'],[2,'D3'],[3,'B2'],[4,'G2'],
      [1,'F2'],[2,'D2'],[3,'B1'],[5,'G1'], [3,'B1'],[2,'D2'],[1,'G2']
    ]);

    s.add(4, 'R', 5, ['G4', 'B4', 'D5', 'F5', 'G5'], 1.5, { hold: true, vel: 0.98 });
    lhStorm(4.25, [
      [1,'F4'],[2,'D4'],[3,'B3'],[4,'G3'], [1,'F3'],[2,'D3'],[3,'B2'],[4,'G2'],
      [3,'C2'],[2,'Eb2'],[1,'G2'],[2,'C3'], [3,'Eb3'],[2,'G3'],[1,'C4']
    ]);

    // Bars 3-6 (beats 8..24): Heroic RH dotted-rhythm octave melody over churning C-minor LH storm!
    s.phrase(8, 'R', [
      [4, ['G4', 'G5'], 1.5], [5, ['Ab4', 'Ab5'], 0.5], [4, ['G4', 'G5'], 2, { hold: true }],
      [5, ['C5', 'C6'], 1.5], [4, ['B4', 'B5'], 0.5], [5, ['C5', 'C6'], 1], [3, ['G4', 'G5'], 1],
      [4, ['Ab4', 'Ab5'], 1.5], [3, ['G4', 'G5'], 0.5], [2, ['F4', 'F5'], 1], [1, ['Eb4', 'Eb5'], 1],
      [2, ['D4', 'D5'], 1.5], [1, ['C4', 'C5'], 0.5], [2, ['D4', 'D5'], 2, { hold: true }]
    ], 0.94);

    lhStorm(8, [
      [5,'C2'],[3,'G2'],[2,'C3'],[1,'Eb3'], [2,'D3'],[3,'C3'],[4,'B2'],[3,'C3'],
      [5,'C2'],[3,'G2'],[2,'C3'],[1,'Eb3'], [2,'F3'],[1,'G3'],[2,'F3'],[3,'Eb3']
    ]);
    lhStorm(12, [
      [5,'C2'],[3,'G2'],[2,'C3'],[1,'Eb3'], [2,'D3'],[3,'C3'],[4,'B2'],[3,'C3'],
      [4,'Eb2'],[2,'Bb2'],[1,'Eb3'],[2,'G3'], [3,'F3'],[2,'Eb3'],[3,'D3'],[4,'C3']
    ]);
    lhStorm(16, [
      [5,'F2'],[3,'C3'],[2,'F3'],[1,'Ab3'], [2,'G3'],[3,'F3'],[4,'Eb3'],[3,'D3'],
      [5,'F2'],[3,'C3'],[2,'F3'],[1,'Ab3'], [2,'G3'],[3,'F3'],[4,'Eb3'],[5,'C3']
    ]);
    lhStorm(20, [
      [5,'G1'],[3,'D2'],[2,'G2'],[1,'B2'], [2,'C3'],[1,'D3'],[2,'F3'],[1,'G3'],
      [2,'F3'],[3,'D3'],[4,'B2'],[5,'G2'], [4,'F2'],[3,'D2'],[4,'B1'],[5,'G1']
    ]);

    // Bars 7-10 (beats 24..40): Dramatic Climax & C-Major Picardy Triumph Coda!
    s.phrase(24, 'R', [
      [5, ['G4', 'G5'], 1.5], [4, ['Ab4', 'Ab5'], 0.5], [5, ['G4', 'G5'], 1], [3, ['Eb4', 'Eb5'], 1],
      [4, ['F4', 'F5'], 1.5], [3, ['Eb4', 'Eb5'], 0.5], [2, ['D4', 'D5'], 1], [1, ['C4', 'C5'], 1],
      [5, ['C5', 'Eb5', 'G5', 'C6'], 1], [4, ['B4', 'D5', 'F5', 'G5'], 1],
      [5, ['C5', 'Eb5', 'G5', 'C6'], 1], [3, ['Ab4', 'C5', 'F5', 'Ab5'], 1],
      [4, ['G4', 'B4', 'D5', 'G5'], 1], [3, ['F4', 'Ab4', 'D5', 'F5'], 1],
      [5, ['C5', 'E5', 'G5', 'C6'], 2, { hold: true, vel: 1.0 }]
    ], 0.96);

    lhStorm(24, [
      [5,'C2'],[3,'G2'],[2,'C3'],[1,'Eb3'], [2,'D3'],[3,'C3'],[4,'B2'],[3,'C3'],
      [5,'Ab1'],[3,'Eb2'],[2,'Ab2'],[1,'C3'], [2,'Bb2'],[3,'Ab2'],[4,'G2'],[5,'F2']
    ]);
    lhStorm(28, [
      [5,'F2'],[3,'C3'],[2,'F3'],[1,'Ab3'], [2,'G3'],[3,'F3'],[4,'Eb3'],[5,'D3'],
      [5,'G1'],[3,'D2'],[2,'G2'],[1,'B2'], [2,'D3'],[1,'F3'],[2,'D3'],[3,'B2']
    ]);
    lhStorm(32, [
      [5,'C2'],[3,'G2'],[2,'C3'],[1,'Eb3'], [5,'G1'],[3,'D2'],[2,'G2'],[1,'B2'],
      [5,'C2'],[3,'G2'],[2,'C3'],[1,'Eb3'], [4,'F2'],[2,'C3'],[1,'F3'],[2,'Ab3']
    ]);
    lhStorm(36, [
      [5,'G1'],[3,'D2'],[2,'G2'],[1,'B2'], [2,'D3'],[3,'B2'],[4,'G2'],[5,'G1']
    ]);
    s.add(38, 'L', 5, ['C1', 'C2', 'G2', 'C3'], 2, { hold: true, vel: 1.0 });

    return {
      id: 'chopin-revolutionary',
      chapterId: 'ch7-pro',
      lesson: 2,
      level: 20,
      curriculum: 'CH.7 · 쇼팽 혁명 에튀드',
      title: '쇼팽 혁명 에튀드 (Op.10 No.12)',
      subtitle: 'F. Chopin — Étude in C Minor, Op. 10 No. 12 ("Revolutionary")',
      composer: 'Frédéric Chopin',
      keySignature: 'C Minor',
      timeSignature: '4/4',
      beatsPerBar: 4,
      bpm: 138,
      description: '폭풍처럼 휘몰아치는 왼손 16분음표 격류 위로 영웅적인 오른손 옥타브 선언이 울려 퍼지는 쇼팽의 불멸의 혁명 에튀드입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // CH.7 · 7-3: 쇼팽 — 추격 에튀드 (Etude Op. 10 No. 4, "Torrent", Presto)
  // Blistering 16th-note runs trading seamlessly between RH & LH with razor sf accents!
  // =========================================================================
  function buildChopinOp10No4() {
    const s = new ScoreBuilder(152, 4);

    const run16 = (beat, hand, seq, baseVel = 0.80) => {
      seq.forEach(([f, p], i) => {
        s.add(beat + i * 0.25, hand, f, p, 0.21, {
          vel: i % 4 === 0 ? Math.min(1.0, baseVel + 0.12) : baseVel
        });
      });
    };

    // Bar 1-2 (beats 0..8): ICONIC Opening RH Torrent -> Punctuated by razor LH sf staccato chords!
    run16(0, 'R', [
      [1,'G#4'],[2,'C#5'],[3,'E5'],[2,'D#5'], [1,'C#5'],[2,'B#4'],[3,'C#5'],[1,'A4'],
      [2,'G#4'],[3,'F#4'],[2,'E4'],[1,'D#4'], [2,'C#4'],[1,'B#3'],[2,'C#4'],[3,'E4']
    ], 0.82);
    s.phrase(0, 'L', [
      [5, ['C#2', 'C#3'], 0.5, { staccato: true, vel: 0.90 }], [null, null, 0.5],
      [1, ['E3', 'G#3', 'C#4'], 0.5, { staccato: true, vel: 0.78 }], [null, null, 0.5],
      [4, ['F#2', 'C#3', 'F#3'], 0.5, { staccato: true, vel: 0.86 }], [null, null, 0.5],
      [5, ['G#2', 'D#3', 'G#3'], 0.5, { staccato: true, vel: 0.88 }], [null, null, 0.5]
    ]);

    run16(4, 'R', [
      [1,'G#4'],[2,'C#5'],[4,'F#5'],[3,'E5'], [2,'D#5'],[1,'C#5'],[3,'B#4'],[4,'D#5'],
      [5,'G#5'],[4,'F#5'],[3,'E5'],[2,'D#5'], [1,'C#5'],[3,'B4'],[2,'A4'],[1,'G#4']
    ], 0.84);
    s.phrase(4, 'L', [
      [5, ['C#2', 'G#2', 'C#3'], 0.5, { staccato: true, vel: 0.88 }], [null, null, 0.5],
      [3, ['A2', 'C#3', 'F#3'], 0.5, { staccato: true, vel: 0.84 }], [null, null, 0.5],
      [5, ['G#1', 'G#2', 'D#3'], 0.5, { staccato: true, vel: 0.90 }], [null, null, 0.5],
      [1, ['G#2', 'B#2', 'D#3'], 0.5, { staccato: true, vel: 0.86 }], [null, null, 0.5]
    ]);

    // Bar 3-4 (beats 8..16): INSTANT HAND-OFF — LH takes over the exact blistering 16th-note Torrent!
    run16(8, 'L', [
      [5,'G#2'],[4,'C#3'],[2,'E3'],[3,'D#3'], [4,'C#3'],[5,'B#2'],[4,'C#3'],[3,'A2'],
      [2,'G#2'],[3,'F#2'],[4,'E2'],[5,'D#2'], [4,'C#2'],[5,'B#1'],[4,'C#2'],[2,'E2']
    ], 0.82);
    s.phrase(8, 'R', [
      [5, ['E5', 'G#5', 'C#6'], 0.5, { staccato: true, vel: 0.92 }], [null, null, 0.5],
      [4, ['D#5', 'F#5', 'B#5'], 0.5, { staccato: true, vel: 0.88 }], [null, null, 0.5],
      [3, ['C#5', 'E5', 'A5'], 0.5, { staccato: true, vel: 0.88 }], [null, null, 0.5],
      [4, ['D#5', 'G#5', 'B#5'], 0.5, { staccato: true, vel: 0.92 }], [null, null, 0.5]
    ]);

    run16(12, 'L', [
      [5,'G#2'],[3,'B2'],[2,'D#3'],[1,'G#3'], [2,'F#3'],[3,'E3'],[4,'D#3'],[5,'C#3'],
      [4,'B2'],[3,'A#2'],[2,'B2'],[1,'D#3'], [2,'F#3'],[1,'A3'],[2,'G#3'],[3,'F#3']
    ], 0.84);
    s.phrase(12, 'R', [
      [5, ['G#5', 'B5', 'D#6'], 0.5, { staccato: true, vel: 0.92 }], [null, null, 0.5],
      [4, ['F#5', 'A#5', 'C#6'], 0.5, { staccato: true, vel: 0.88 }], [null, null, 0.5],
      [3, ['D#5', 'F#5', 'B5'], 0.5, { staccato: true, vel: 0.90 }], [null, null, 0.5],
      [5, ['E5', 'G#5', 'B5', 'E6'], 0.5, { staccato: true, vel: 0.94 }], [null, null, 0.5]
    ]);

    // Bar 5-6 (beats 16..24): Dramatic Chromatic Pursuit — Rapid 2-beat hand trades!
    run16(16, 'R', [[1,'E5'],[2,'F#5'],[3,'G#5'],[4,'A5'], [5,'B5'],[4,'A5'],[3,'G#5'],[2,'F#5']], 0.86);
    s.add(16, 'L', 5, ['E2', 'B2', 'E3'], 0.5, { staccato: true, vel: 0.88 });
    s.add(17, 'L', 1, ['G#3', 'B3', 'E4'], 0.5, { staccato: true, vel: 0.82 });
    run16(18, 'L', [[1,'E3'],[2,'D#3'],[3,'C#3'],[4,'B2'], [5,'A2'],[4,'B2'],[3,'C#3'],[2,'D#3']], 0.86);
    s.add(18, 'R', 5, ['G#5', 'B5', 'E6'], 0.5, { staccato: true, vel: 0.92 });
    s.add(19, 'R', 4, ['F#5', 'A5', 'D#6'], 0.5, { staccato: true, vel: 0.90 });

    run16(20, 'R', [[1,'C#5'],[2,'D#5'],[3,'E5'],[4,'F#5'], [5,'G#5'],[4,'A5'],[5,'B5'],[3,'G#5']], 0.88);
    s.add(20, 'L', 5, ['A1', 'A2', 'E3'], 0.5, { staccato: true, vel: 0.88 });
    s.add(21, 'L', 3, ['F#2', 'C#3', 'F#3'], 0.5, { staccato: true, vel: 0.88 });
    run16(22, 'L', [[1,'G#3'],[2,'F#3'],[3,'E3'],[4,'D#3'], [5,'C#3'],[4,'B#2'],[3,'C#3'],[2,'D#3']], 0.88);
    s.add(22, 'R', 5, ['G#5', 'C#6', 'E6'], 0.5, { staccato: true, vel: 0.94 });
    s.add(23, 'R', 4, ['F#5', 'B#5', 'D#6'], 0.5, { staccato: true, vel: 0.94 });

    // Bar 7-8 (beats 24..32): Iconic Diminished Seventh Firestorm (climbing to climax!)
    run16(24, 'R', [
      [1,'E5'],[2,'G5'],[3,'A#5'],[5,'C#6'], [4,'A#5'],[3,'G5'],[2,'E5'],[1,'C#5'],
      [1,'F#5'],[2,'A5'],[3,'C6'],[5,'D#6'], [4,'C6'],[3,'A5'],[2,'F#5'],[1,'D#5']
    ], 0.90);
    s.phrase(24, 'L', [
      [5, ['E2', 'A#2', 'C#3'], 0.5, { staccato: true, vel: 0.92 }], [1, ['G3', 'A#3', 'C#4'], 0.5, { staccato: true }],
      [5, ['E2', 'G2', 'A#2'], 0.5, { staccato: true }], [1, ['G3', 'C#4'], 0.5, { staccato: true }],
      [4, ['F#2', 'C3', 'D#3'], 0.5, { staccato: true, vel: 0.94 }], [1, ['A3', 'C4', 'D#4'], 0.5, { staccato: true }],
      [4, ['F#2', 'A2', 'C3'], 0.5, { staccato: true }], [1, ['A3', 'D#4'], 0.5, { staccato: true }]
    ], 0.86);

    // Bar 9-12 (beats 28..44): Blazing Recapitulation + Famous Descending-Ascending Torrent Coda!
    run16(28, 'R', [
      [1,'G#4'],[2,'C#5'],[3,'E5'],[2,'D#5'], [1,'C#5'],[2,'B#4'],[3,'C#5'],[1,'A4'],
      [2,'G#4'],[3,'F#4'],[2,'E4'],[1,'D#4'], [2,'C#4'],[3,'E4'],[4,'G#4'],[5,'C#5']
    ], 0.90);
    s.phrase(28, 'L', [
      [5, ['C#2', 'C#3'], 0.5, { staccato: true, vel: 0.94 }], [1, ['E3', 'G#3', 'C#4'], 0.5, { staccato: true }],
      [4, ['F#2', 'C#3', 'F#3'], 0.5, { staccato: true, vel: 0.92 }], [1, ['A3', 'C#4'], 0.5, { staccato: true }],
      [5, ['G#1', 'G#2'], 0.5, { staccato: true, vel: 0.94 }], [2, ['D#3', 'G#3', 'B#3'], 0.5, { staccato: true }],
      [5, ['C#2', 'G#2'], 0.5, { staccato: true, vel: 0.94 }], [1, ['E3', 'G#3', 'C#4'], 0.5, { staccato: true }]
    ], 0.88);

    run16(32, 'R', [
      [5,'C#6'],[4,'B#5'],[3,'C#6'],[2,'G#5'], [3,'A5'],[2,'G#5'],[1,'F#5'],[2,'E5'],
      [3,'D#5'],[2,'C#5'],[1,'B#4'],[2,'C#5'], [3,'E5'],[4,'G#5'],[5,'C#6'],[3,'G#5']
    ], 0.92);
    run16(32, 'L', [
      [5,'C#2'],[3,'G#2'],[2,'C#3'],[1,'E3'], [4,'F#2'],[3,'A2'],[2,'C#3'],[1,'F#3'],
      [5,'G#1'],[3,'D#2'],[2,'G#2'],[1,'B#2'], [5,'C#2'],[3,'G#2'],[2,'C#3'],[1,'E3']
    ], 0.84);

    // Explosive Con Fuoco Final Cadence!
    s.phrase(36, 'R', [
      [5, ['E5', 'G#5', 'C#6'], 0.5, { staccato: true, vel: 0.98 }],
      [4, ['D#5', 'F#5', 'B#5'], 0.5, { staccato: true, vel: 0.98 }],
      [5, ['E5', 'G#5', 'C#6'], 0.5, { staccato: true, vel: 1.0 }],
      [4, ['D#5', 'G#5', 'B#5'], 0.5, { staccato: true, vel: 1.0 }],
      [5, ['C#5', 'E5', 'G#5', 'C#6'], 2, { hold: true, vel: 1.0 }]
    ], 0.98);
    s.phrase(36, 'L', [
      [5, ['C#2', 'C#3'], 0.5, { staccato: true, vel: 0.96 }],
      [4, ['G#1', 'G#2'], 0.5, { staccato: true, vel: 0.96 }],
      [5, ['C#2', 'C#3'], 0.5, { staccato: true, vel: 0.98 }],
      [4, ['G#1', 'G#2'], 0.5, { staccato: true, vel: 0.98 }],
      [5, ['C#1', 'C#2', 'G#2', 'C#3'], 2, { hold: true, vel: 1.0 }]
    ], 0.96);

    return {
      id: 'chopin-torrent-10-4',
      chapterId: 'ch7-pro',
      lesson: 3,
      level: 21,
      curriculum: 'CH.7 · 쇼팽 추격 (Op.10 No.4)',
      title: '쇼팽 추격 에튀드 (Op.10 No.4)',
      subtitle: 'F. Chopin — Étude in C# Minor, Op. 10 No. 4 ("Torrent" · Presto)',
      composer: 'Frédéric Chopin',
      keySignature: 'C# Minor',
      timeSignature: '4/4',
      beatsPerBar: 4,
      bpm: 152,
      description: '국제 콩쿠르 1차 예선 최고의 인기 지정곡! 오른손과 왼손이 초고속 16분음표 격류를 쉴 새 없이 주고받는 열 손가락 극한 에튀드입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // CH.8 · 8-1: 쇼팽 — 겨울바람 에튀드 (Etude Op. 25 No. 11, "Winter Wind")
  // Quiet solemn opening -> Erupting chromatic blizzard RH + heroic striding LH march!
  // =========================================================================
  function buildChopinWinterWind() {
    const s = new ScoreBuilder(136, 4);

    const blizzard = (beat, seq) => {
      seq.forEach(([f, p], i) => {
        s.add(beat + i * 0.25, 'R', f, p, 0.20, { vel: i % 4 === 0 ? 0.90 : 0.74 });
      });
    };

    // Bars 1-2 (beats 0..8): Iconic haunting Lento-feel warning motif (E4-C5-B4-A4-E4!)
    s.phrase(0, 'R', [
      [1, 'E4', 1], [5, 'C5', 1.5], [4, 'B4', 0.5], [3, 'A4', 1],
      [1, 'E4', 1], [4, 'B4', 1.5], [3, 'A4', 0.5], [2, 'G#4', 1]
    ], 0.66);
    s.phrase(0, 'L', [
      [5, ['A2', 'E3'], 2, { hold: true }], [3, ['A2', 'C3', 'E3'], 2, { hold: true }],
      [5, ['E2', 'E3'], 2, { hold: true }], [4, ['E2', 'G#2', 'B2'], 2, { hold: true }]
    ], 0.54);

    // Bars 3-10 (beats 8..40): SUDDEN WINTER WIND BLIZZARD!
    // RH chromatic-arpeggio gusts swirling down while LH strides the heroic A-minor theme!
    blizzard(8, [
      [5,'E6'],[4,'D#6'],[5,'E6'],[3,'C6'], [4,'B5'],[3,'C6'],[2,'A5'],[1,'G#5'],
      [2,'A5'],[1,'E5'],[2,'D#5'],[1,'E5'], [3,'C5'],[2,'B4'],[3,'C5'],[1,'A4']
    ]);
    s.phrase(8, 'L', [
      [5, ['A1', 'A2'], 1, { vel: 0.94 }], [1, ['E3', 'A3', 'C4'], 1, { vel: 0.88 }],
      [2, ['D3', 'F3', 'B3'], 1, { vel: 0.88 }], [3, ['C3', 'E3', 'A3'], 1, { vel: 0.90 }]
    ]);

    blizzard(12, [
      [5,'E6'],[4,'D#6'],[5,'E6'],[3,'B5'], [4,'A#5'],[3,'B5'],[2,'G#5'],[1,'F##5'],
      [2,'G#5'],[1,'E5'],[2,'D#5'],[1,'E5'], [3,'B4'],[2,'A4'],[3,'G#4'],[1,'E4']
    ]);
    s.phrase(12, 'L', [
      [5, ['E1', 'E2'], 1, { vel: 0.94 }], [1, ['E3', 'G#3', 'B3'], 1, { vel: 0.88 }],
      [2, ['D3', 'F3', 'G#3'], 1, { vel: 0.88 }], [4, ['B2', 'E3', 'G#3'], 1, { vel: 0.90 }]
    ]);

    blizzard(16, [
      [5,'F6'],[4,'E6'],[5,'F6'],[3,'D6'], [4,'C#6'],[3,'D6'],[2,'A5'],[1,'G#5'],
      [2,'A5'],[1,'F5'],[2,'E5'],[1,'F5'], [3,'D5'],[2,'C#5'],[3,'D5'],[1,'A4']
    ]);
    s.phrase(16, 'L', [
      [4, ['D2', 'D3'], 1, { vel: 0.94 }], [1, ['F3', 'A3', 'D4'], 1, { vel: 0.88 }],
      [2, ['E3', 'G3', 'C4'], 1, { vel: 0.88 }], [3, ['D3', 'F3', 'B3'], 1, { vel: 0.90 }]
    ]);

    blizzard(20, [
      [5,'E6'],[4,'D#6'],[3,'E6'],[2,'C6'], [3,'B5'],[2,'A5'],[1,'G#5'],[2,'A5'],
      [3,'B5'],[4,'C6'],[5,'D6'],[4,'C6'], [3,'B5'],[2,'A5'],[1,'G#5'],[2,'F#5']
    ]);
    s.phrase(20, 'L', [
      [5, ['C2', 'C3'], 1, { vel: 0.92 }], [3, ['E2', 'E3'], 1, { vel: 0.92 }],
      [4, ['F2', 'F3'], 1, { vel: 0.94 }], [5, ['E2', 'E3', 'G#3', 'B3'], 1, { vel: 0.96 }]
    ]);

    // Bars 7-9 (beats 24..36): Roaring Twin-Hand Blizzard Summit!
    blizzard(24, [
      [5,'A6'],[4,'G#6'],[5,'A6'],[3,'E6'], [4,'D#6'],[3,'E6'],[2,'C6'],[1,'B5'],
      [2,'C6'],[1,'A5'],[2,'G#5'],[1,'A5'], [3,'E5'],[2,'D#5'],[3,'E5'],[1,'C5']
    ]);
    s.phrase(24, 'L', [
      [5, 'A1', 0.5], [1, 'A2', 0.5], [3, 'C3', 0.5], [1, 'E3', 0.5],
      [4, 'D2', 0.5], [1, 'D3', 0.5], [2, 'F3', 0.5], [1, 'A3', 0.5]
    ], 0.88);

    blizzard(28, [
      [1,'A4'],[2,'B4'],[3,'C5'],[1,'D5'], [2,'E5'],[3,'F5'],[4,'G#5'],[5,'A5'],
      [4,'B5'],[3,'C6'],[4,'D6'],[5,'E6'], [4,'D6'],[3,'C6'],[2,'B5'],[1,'A5']
    ]);
    s.phrase(28, 'L', [
      [5, ['E1', 'E2'], 1, { vel: 0.96 }], [2, ['G#2', 'B2', 'E3'], 1, { vel: 0.92 }],
      [5, ['E1', 'E2'], 1, { vel: 0.96 }], [1, ['E3', 'G#3', 'B3', 'D4'], 1, { vel: 0.94 }]
    ]);

    s.phrase(32, 'R', [
      [5, ['A5', 'C6', 'E6'], 0.5, { staccato: true, vel: 0.98 }],
      [4, ['G#5', 'B5', 'E6'], 0.5, { staccato: true, vel: 0.98 }],
      [5, ['A5', 'C6', 'E6', 'A6'], 2, { hold: true, vel: 1.0 }]
    ], 0.98);
    s.phrase(32, 'L', [
      [5, ['A1', 'A2'], 0.5, { staccato: true, vel: 0.96 }],
      [4, ['E1', 'E2'], 0.5, { staccato: true, vel: 0.96 }],
      [5, ['A1', 'A2', 'E3', 'A3'], 2, { hold: true, vel: 1.0 }]
    ], 0.98);

    return {
      id: 'chopin-winter-wind',
      chapterId: 'ch8-master',
      lesson: 1,
      level: 22,
      curriculum: 'CH.8 · 쇼팽 겨울바람',
      title: '쇼팽 겨울바람 에튀드 (Op.25 No.11)',
      subtitle: 'F. Chopin — Étude in A Minor, Op. 25 No. 11 ("Winter Wind")',
      composer: 'Frédéric Chopin',
      keySignature: 'A Minor',
      timeSignature: '4/4',
      beatsPerBar: 4,
      bpm: 136,
      description: '고요한 서주 뒤 갑작스레 몰아치는 오른손 반음계 눈보라와 왼손 행진곡 주제가 장엄하게 충돌하는 콩쿠르 파이널 명곡입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // CH.8 · 8-2: 리스트 — 라 캄파넬라 (La Campanella, S.141 No.3)
  // Shimmering high D#6 bell leaps (R5 alternating with R1/R2/R3 melody) + Paganini bass!
  // =========================================================================
  function buildLaCampanella() {
    const s = new ScoreBuilder(134, 3);

    const bellLH = (beat, bass, chord) => {
      s.add(beat + 0.0, 'L', 5, bass, 0.42, { staccato: true, vel: 0.72 });
      s.add(beat + 1.5, 'L', 1, chord, 0.36, { staccato: true, vel: 0.60 });
    };

    // Intro: Iconic solitary silver bell tolling high D#6!
    s.phrase(0, 'R', [
      [5, 'D#6', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }], [null, null, 0.5],
      [5, 'D#6', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }], [null, null, 0.5]
    ], 0.78);

    // Bars 1-8 (beats 3..27): THE Iconic Paganini-Liszt Bell Leap Theme!
    // Every other 8th-note leaps up to ringing high D#6 (R5)!
    s.phrase(3, 'R', [
      // Bar 1-2: D#5-D#6-D#5-D#6-C#5-D#6 | B4-D#6-B4-D#6-A#4-D#6
      [1, 'D#5', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }], [1, 'D#5', 0.5, { staccato: true }],
      [5, 'D#6', 0.5, { staccato: true }], [2, 'C#5', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }],
      [1, 'B4', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }], [1, 'B4', 0.5, { staccato: true }],
      [5, 'D#6', 0.5, { staccato: true }], [2, 'A#4', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }],
      // Bar 3-4: G#4-D#6-F##4-D#6-G#4-D#6 | A#4-D#6-D#5-D#6-D#5-D#6
      [1, 'G#4', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }], [2, 'F#4', 0.5, { staccato: true }],
      [5, 'D#6', 0.5, { staccato: true }], [1, 'G#4', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }],
      [2, 'A#4', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }], [1, 'D#5', 0.5, { staccato: true }],
      [5, 'D#6', 0.5, { staccato: true }], [1, 'D#5', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }],
      // Bar 5-6: Second half rising to E5-D#6-D#5-D#6-C#5-D#6 | B4-D#6-A#4-D#6-G#4-D#6
      [2, 'E5', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }], [1, 'D#5', 0.5, { staccato: true }],
      [5, 'D#6', 0.5, { staccato: true }], [2, 'C#5', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }],
      [1, 'B4', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }], [2, 'A#4', 0.5, { staccato: true }],
      [5, 'D#6', 0.5, { staccato: true }], [1, 'G#4', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }],
      // Bar 7-8: Crisp cadence into G# minor!
      [2, 'F#4', 0.5, { staccato: true }], [5, 'D#6', 0.5, { staccato: true }], [1, 'G#4', 0.5, { staccato: true }],
      [3, 'B4', 0.5, { staccato: true }], [2, 'A#4', 0.5, { staccato: true }], [1, 'G#4', 0.5, { staccato: true }],
      [1, 'G#4', 1.5, { staccato: true }], [5, 'D#6', 1.5, { staccato: true }]
    ], 0.86);

    const bellBars = [
      ['G#2', ['G#3', 'B3', 'D#4']], ['G#2', ['G#3', 'B3', 'D#4']],
      ['D#2', ['F#3', 'A#3', 'D#4']], ['G#2', ['G#3', 'B3', 'D#4']],
      ['C#2', ['G#3', 'C#4', 'E4']], ['G#2', ['G#3', 'B3', 'D#4']],
      ['D#2', ['F#3', 'A#3', 'D#4']], ['G#2', ['G#3', 'B3', 'D#4']]
    ];
    bellBars.forEach(([b, c], idx) => bellLH(3 + idx * 3, b, c));

    // Bars 9-16 (beats 27..51): Virtuoso Variation — Sparkling 16th-note Bell Trills & Chromatic Fireworks!
    const bellRun = (beat, seq) => {
      seq.forEach(([f, p], i) => {
        s.add(beat + i * 0.25, 'R', f, p, 0.20, { staccato: true, vel: i % 2 === 0 ? 0.88 : 0.78 });
      });
    };

    bellRun(27, [[5,'D#6'],[4,'C#6'],[5,'D#6'],[1,'D#5'], [5,'D#6'],[4,'C#6'],[5,'D#6'],[2,'C#5'], [5,'D#6'],[4,'C#6'],[5,'D#6'],[1,'B4']]);
    bellRun(30, [[5,'D#6'],[4,'C#6'],[5,'D#6'],[1,'B4'], [5,'D#6'],[4,'C#6'],[5,'D#6'],[2,'A#4'], [5,'D#6'],[4,'C#6'],[5,'D#6'],[1,'G#4']]);
    bellRun(33, [[1,'G#4'],[2,'A#4'],[3,'B4'],[4,'C#5'], [1,'D#5'],[2,'E5'],[3,'F#5'],[4,'G#5'], [1,'A#5'],[2,'B5'],[3,'C#6'],[5,'D#6']]);
    bellRun(36, [[5,'D#6'],[4,'D6'],[3,'C#6'],[2,'C6'], [1,'B5'],[4,'A#5'],[3,'A5'],[2,'G#5'], [1,'G5'],[3,'F#5'],[2,'E5'],[1,'D#5']]);

    // LH Virtuoso Stride during Variation
    const strideLH = (beat, b1, c1, b2, c2) => {
      s.add(beat + 0.0, 'L', 5, b1, 0.35, { staccato: true, vel: 0.82 });
      s.add(beat + 0.75, 'L', 1, c1, 0.32, { staccato: true, vel: 0.72 });
      s.add(beat + 1.5, 'L', 5, b2, 0.35, { staccato: true, vel: 0.82 });
      s.add(beat + 2.25, 'L', 1, c2, 0.32, { staccato: true, vel: 0.72 });
    };
    strideLH(27, 'G#2', ['G#3', 'B3', 'D#4'], 'D#2', ['G#3', 'B3', 'D#4']);
    strideLH(30, 'G#2', ['G#3', 'B3', 'D#4'], 'D#2', ['F#3', 'A#3', 'D#4']);
    strideLH(33, 'G#2', ['G#3', 'B3', 'D#4'], 'C#2', ['G#3', 'C#4', 'E4']);
    strideLH(36, 'D#2', ['F#3', 'A#3', 'D#4'], 'D#2', ['G#3', 'B3', 'D#4']);

    // Explosive G# Minor Liszt Finale!
    s.phrase(39, 'R', [
      [1, ['G#4', 'G#5'], 0.5, { staccato: true }], [5, ['D#5', 'D#6'], 0.5, { staccato: true }],
      [3, ['B4', 'B5'], 0.5, { staccato: true }], [5, ['D#5', 'D#6'], 0.5, { staccato: true }],
      [4, ['C#5', 'C#6'], 0.5, { staccato: true }], [2, ['A#4', 'A#5'], 0.5, { staccato: true }],
      [5, ['G#5', 'B5', 'D#6', 'G#6'], 3, { hold: true, vel: 1.0 }]
    ], 0.96);
    s.phrase(39, 'L', [
      [5, ['G#1', 'G#2'], 0.5, { staccato: true }], [1, ['G#2', 'B2', 'D#3'], 0.5, { staccato: true }],
      [4, ['D#2', 'D#3'], 0.5, { staccato: true }], [1, ['F#2', 'A#2', 'D#3'], 0.5, { staccato: true }],
      [5, ['D#1', 'D#2'], 0.5, { staccato: true }], [2, ['F#2', 'A#2', 'D#3'], 0.5, { staccato: true }],
      [5, ['G#1', 'G#2', 'D#3', 'G#3'], 3, { hold: true, vel: 1.0 }]
    ], 0.94);

    return {
      id: 'liszt-la-campanella',
      chapterId: 'ch8-master',
      lesson: 2,
      level: 23,
      curriculum: 'CH.8 · 리스트 라 캄파넬라',
      title: '리스트 라 캄파넬라 (La Campanella)',
      subtitle: 'F. Liszt — Grandes Études de Paganini No. 3 in G# Minor, S. 141',
      composer: 'Franz Liszt',
      keySignature: 'G# Minor',
      timeSignature: '3/4',
      beatsPerBar: 3,
      bpm: 134,
      description: '높은 종소리(D#6 · R5)를 쉴 새 없이 오가는 극한의 도약 테크닉과 반음계 불꽃 트릴이 빛나는 리스트 초절기교 명곡입니다.',
      notes: s.build()
    };
  }

  // =========================================================================
  // CH.8 · 8-3: 라흐마니노프 — 전주곡 C#단조 (Prelude Op. 3 No. 2, "Bells of Moscow")
  // Iconic colossal cathedral bell motif -> Agitato interlocking storm -> Massive fff bells!
  // =========================================================================
  function buildRachmaninoffPrelude() {
    const s = new ScoreBuilder(114, 4);

    // Part A (beats 0..16): ICONIC Cathedral Bell Opening (A1 - G#1 - C#1 -> solemn C#m chords!)
    s.phrase(0, 'L', [
      [4, ['A1', 'A2'], 1, { vel: 0.96 }], [3, ['G#1', 'G#2'], 1, { vel: 0.96 }],
      [5, ['C#1', 'C#2'], 2, { hold: true, vel: 1.0 }],
      [4, ['A1', 'A2'], 1, { vel: 0.92 }], [3, ['G#1', 'G#2'], 1, { vel: 0.92 }],
      [5, ['C#1', 'C#2'], 2, { hold: true, vel: 0.98 }],
      [4, ['F#1', 'F#2'], 1, { vel: 0.90 }], [3, ['G#1', 'G#2'], 1, { vel: 0.92 }],
      [5, ['C#1', 'C#2'], 2, { hold: true, vel: 0.98 }],
      [2, ['E2', 'E3'], 1], [3, ['D#2', 'D#3'], 1],
      [5, ['G#1', 'G#2'], 2, { hold: true, vel: 0.94 }]
    ], 0.92);

    s.phrase(0, 'R', [
      [null, null, 2], [3, ['C#4', 'E4', 'G#4'], 1, { vel: 0.72 }], [2, ['B#3', 'D#4', 'G#4'], 1, { vel: 0.70 }],
      [null, null, 2], [4, ['C#4', 'E4', 'A4'], 1, { vel: 0.74 }], [3, ['C#4', 'E4', 'G#4'], 1, { vel: 0.72 }],
      [null, null, 2], [4, ['A3', 'C#4', 'F#4'], 1, { vel: 0.74 }], [3, ['B#3', 'D#4', 'G#4'], 1, { vel: 0.76 }],
      [4, ['E4', 'G#4', 'C#5'], 1, { vel: 0.80 }], [3, ['D#4', 'F#4', 'B#4'], 1, { vel: 0.80 }],
      [2, ['C#4', 'E4', 'G#4'], 2, { hold: true, vel: 0.84 }]
    ], 0.78);

    // Part B (beats 16..36): AGITATO! Rapid interlocking chromatic chord-triplets storm!
    const agitatoBar = (beat, rhSeq, lhSeq) => {
      rhSeq.forEach(([f, p], i) => {
        s.add(beat + i * 0.5, 'R', f, p, 0.34, { vel: 0.84 + (i % 4 === 0 ? 0.10 : 0) });
      });
      lhSeq.forEach(([f, p], i) => {
        s.add(beat + i * 0.5 + 0.25, 'L', f, p, 0.30, { vel: 0.78 });
      });
    };

    agitatoBar(
      16,
      [[5,'G#5'],[4,'F#5'],[3,'E5'],[2,'D#5'], [5,'A5'],[4,'G#5'],[3,'F#5'],[2,'E5']],
      [[1,'C#4'],[2,'B#3'],[3,'C#4'],[4,'G#3'], [1,'D#4'],[2,'C#4'],[3,'B#3'],[4,'G#3']]
    );
    agitatoBar(
      20,
      [[5,'B5'],[4,'A5'],[3,'G#5'],[2,'F#5'], [5,'C#6'],[4,'B5'],[3,'A5'],[2,'G#5']],
      [[1,'E4'],[2,'D#4'],[3,'C#4'],[4,'B3'], [1,'F#4'],[2,'E4'],[3,'D#4'],[4,'C#4']]
    );
    agitatoBar(
      24,
      [[5,'D#6'],[4,'C#6'],[3,'B#5'],[2,'A5'], [5,'E6'],[4,'D#6'],[3,'C#6'],[2,'B#5']],
      [[1,'G#4'],[2,'F#4'],[3,'D#4'],[4,'C#4'], [1,'G#4'],[2,'F#4'],[3,'D#4'],[5,'G#2']]
    );

    // Dramatic Descending Chromatic Avalanche into Tempo I (beats 28..32)!
    const avalancheR = [
      [5,'G#5'],[4,'G5'],[3,'F#5'],[2,'F5'], [5,'E5'],[4,'D#5'],[3,'D5'],[2,'C#5'],
      [5,'C5'],[4,'B4'],[3,'A#4'],[2,'A4'], [4,'G#4'],[3,'F#4'],[2,'E4'],[1,'D#4']
    ];
    avalancheR.forEach(([f, p], i) => {
      s.add(28 + i * 0.25, 'R', f, p, 0.22, { vel: 0.86 + (i / 16) * 0.14 });
    });
    s.phrase(28, 'L', [
      [5, ['G#1', 'G#2'], 1, { vel: 0.94 }], [4, ['F#1', 'F#2'], 1, { vel: 0.94 }],
      [3, ['E1', 'E2'], 1, { vel: 0.96 }], [2, ['D#1', 'D#2'], 1, { vel: 0.98 }]
    ]);

    // Part A' Climax (beats 32..44): COLOSSAL fff MOSCOW BELLS FINALE!
    s.phrase(32, 'R', [
      [5, ['A4', 'C#5', 'E5', 'A5'], 1, { vel: 1.0 }],
      [4, ['G#4', 'B#4', 'D#5', 'G#5'], 1, { vel: 1.0 }],
      [5, ['C#5', 'E5', 'G#5', 'C#6'], 2, { hold: true, vel: 1.0 }],
      [4, ['A4', 'C#5', 'F#5', 'A5'], 1, { vel: 0.98 }],
      [3, ['G#4', 'B#4', 'D#5', 'G#5'], 1, { vel: 0.98 }],
      [5, ['C#5', 'E5', 'G#5', 'C#6'], 2, { hold: true, vel: 1.0 }],
      [4, ['F#4', 'A4', 'C#5', 'F#5'], 1, { vel: 0.92 }],
      [3, ['G#4', 'B#4', 'D#5', 'G#5'], 1, { vel: 0.94 }],
      [5, ['C#4', 'E4', 'G#4', 'C#5'], 2, { hold: true, vel: 0.96 }]
    ], 0.98);

    s.phrase(32, 'L', [
      [4, ['A1', 'A2', 'E3'], 1, { vel: 1.0 }],
      [3, ['G#1', 'G#2', 'D#3'], 1, { vel: 1.0 }],
      [5, ['C#1', 'C#2', 'G#2', 'C#3'], 2, { hold: true, vel: 1.0 }],
      [4, ['F#1', 'F#2', 'C#3'], 1, { vel: 0.98 }],
      [3, ['G#1', 'G#2', 'D#3'], 1, { vel: 0.98 }],
      [5, ['C#1', 'C#2', 'G#2', 'C#3'], 2, { hold: true, vel: 1.0 }],
      [4, ['A1', 'A2'], 1, { vel: 0.92 }],
      [3, ['G#1', 'G#2'], 1, { vel: 0.94 }],
      [5, ['C#1', 'C#2', 'G#2', 'C#3'], 2, { hold: true, vel: 0.98 }]
    ], 0.98);

    return {
      id: 'rachmaninoff-prelude',
      chapterId: 'ch8-master',
      lesson: 3,
      level: 24,
      curriculum: 'CH.8 · 라흐마니노프 전주곡',
      title: '라흐마니노프 전주곡 C#단조 (Op.3 No.2)',
      subtitle: 'S. Rachmaninoff — Prelude in C# Minor, Op. 3 No. 2 ("Bells of Moscow")',
      composer: 'Sergei Rachmaninoff',
      keySignature: 'C# Minor',
      timeSignature: '4/4',
      beatsPerBar: 4,
      bpm: 114,
      description: '장엄한 모스크바 대성당의 종소리(A-G#-C#)로 시작해 양손이 교차하는 아지타토 폭풍과 장대한 fff 피날레로 막을 내리는 최종 파이널 곡입니다.',
      notes: s.build()
    };
  }

  registerPieces([
    buildMoonlight3rd(),
    buildChopinRevolutionary(),
    buildChopinOp10No4(),
    buildChopinWinterWind(),
    buildLaCampanella(),
    buildRachmaninoffPrelude()
  ]);
})(window);
