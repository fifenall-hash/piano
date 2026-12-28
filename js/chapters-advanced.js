// PIANO Academy Repertoire — Chapters 5 to 8 (Advanced, Romantic, Pro & Master)
// Phase 1 preserves Turkish March (Ch.5) & Moonlight Sonata 3rd Mvt. (Ch.7);
// Phase 2 expands Ch.5~Ch.8 to 12 complete concert pieces (including Chopin Op. 10 No. 4 & La Campanella).

(function (global) {
  'use strict';

  const { ScoreBuilder, registerPieces } = global.PianoRepertoire;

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
        s.add(beat + i * 0.25, 'R', f, p, 0.23, {
          vel: 0.64 + (i / 12) * 0.26
        });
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
      curriculum: 'CH.7 · 전공 · 입시 PRO',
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

  registerPieces([
    buildTurkishMarch(),
    buildMoonlight3rd()
  ]);
})(window);
