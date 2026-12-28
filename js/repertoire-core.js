// PIANO Academy Curriculum Core & Score Builder
// Defines the 10-finger piano lanes, 8-chapter academy structure, keyboard presets,
// and ScoreBuilder utility shared by chapter repertoire modules.

(function (global) {
  'use strict';

  const { noteNameToMidi, midiToNoteName } = global.PianoAudio;

  // Canonical 10-finger piano lane definitions (left to right on the 10-key grand piano)
  // Left Hand : Pinky(W), Ring(B), Middle(W), Index(B), Thumb(W)
  // Right Hand: Thumb(W), Index(B), Middle(W), Ring(B), Pinky(W)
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

  // 8-Chapter Korean Piano Academy Curriculum Roadmap
  const CHAPTERS = [
    {
      id: 'ch1-beyer',
      number: 1,
      code: 'CH.1',
      tier: '입문',
      title: '바이엘 과정 (Beyer Op. 101)',
      subtitle: '상·중·하권 단계별 5손가락 기초와 양손 독립',
      description: '피아노 입문의 정석 바이엘 교본을 기초 5손가락 → 양손 교대 → 하권 마무리 에튀드까지 3단계로 익힙니다.',
      accent: '#78c9ff',
      plannedTitles: ['바이엘 상권 · 5손가락 기초', '바이엘 중권 · 양손 교대 에튀드', '바이엘 하권 · 왈츠 마무리 에튀드']
    },
    {
      id: 'ch2-czerny100',
      number: 2,
      code: 'CH.2',
      tier: '초급',
      title: '체르니 100 & 초급 병행곡',
      subtitle: '체르니 100번 · 바흐 안나 막달레나 · 부르크뮐러 25',
      description: '실제 피아노 학원의 초급 핵심 조합! 체르니 100번 테크닉과 바흐 미뉴에트·부르크뮐러 아라베스크를 함께 연주합니다.',
      accent: '#8de0c8',
      plannedTitles: ['체르니 100번 Op.599 No.16', '바흐 미뉴에트 G장조', '부르크뮐러 아라베스크']
    },
    {
      id: 'ch3-sonatina',
      number: 3,
      code: 'CH.3',
      tier: '초중급',
      title: '소나티네 & 바흐 인벤션',
      subtitle: '클레멘티 · 쿨라우 소나티네 앨범 · 바흐 2성 인벤션',
      description: '고전파 소나타 형식의 명쾌한 아티큘레이션과 바흐 대위법(양손 독립 성부)을 본격적으로 다집니다.',
      accent: '#f5cb75',
      plannedTitles: ['클레멘티 소나티네 Op.36 No.1', '쿨라우 소나티네 Op.20 No.1', '바흐 인벤션 1번 (BWV 772)']
    },
    {
      id: 'ch4-czerny30',
      number: 4,
      code: 'CH.4',
      tier: '중급',
      title: '체르니 30 & 고전 명곡',
      subtitle: '체르니 30번(Op.299) 양손 속주 · 베토벤 명곡',
      description: '오른손 엄지 넘기기 스케일, 왼손 민첩성 스케일, 그리고 베토벤 엘리제를 위하여 완곡까지 중급의 벽을 넘습니다.',
      accent: '#ffa25b',
      plannedTitles: ['체르니 30번 Op.299 No.1', '체르니 30번 Op.299 No.2', '베토벤 엘리제를 위하여']
    },
    {
      id: 'ch5-czerny40',
      number: 5,
      code: 'CH.5',
      tier: '중상급',
      title: '체르니 40 & 고전 소나타',
      subtitle: '체르니 40번(Op.740) · 모차르트 · 베토벤 비창 소나타',
      description: '고난도 체르니 40번과 모차르트 터키 행진곡, 베토벤 비창 소나타 3악장으로 콘서트 레퍼토리에 진입합니다.',
      accent: '#ff7d78',
      plannedTitles: ['체르니 40번 Op.740 No.1 (2차 예정)', '모차르트 터키 행진곡 (K.331)', '베토벤 비창 소나타 3악장 (2차 예정)']
    },
    {
      id: 'ch6-romantic',
      number: 6,
      code: 'CH.6',
      tier: '상급',
      title: '낭만 명곡 · 쇼팽 레퍼토리',
      subtitle: '강아지 왈츠 · 녹턴 Op.9 No.2 · 즉흥환상곡',
      description: '서정적 루바토와 화려한 아르페지오가 교차하는 쇼팽 대표 낭만 명곡 3선입니다. (2차 업데이트 수록 예정)',
      accent: '#f48fb1',
      plannedTitles: ['쇼팽 강아지 왈츠 (Op.64 No.1)', '쇼팽 녹턴 (Op.9 No.2)', '쇼팽 즉흥환상곡 (Op.66)']
    },
    {
      id: 'ch7-pro',
      number: 7,
      code: 'CH.7',
      tier: '프로 · PRO',
      title: '전공 · 입시 PRO 관문',
      subtitle: '월광 소나타 3악장 · 쇼팽 혁명 · 쇼팽 추격 (Op.10 No.4)',
      description: '예고·음대 입시와 국제 콩쿠르 1차 예선 단골 지정곡으로 구성된 본격 프로 테크닉 챕터입니다.',
      accent: '#d682ff',
      plannedTitles: ['베토벤 월광 소나타 3악장', '쇼팽 혁명 에튀드 Op.10 No.12 (2차 예정)', '쇼팽 추격 에튀드 Op.10 No.4 (2차 예정)']
    },
    {
      id: 'ch8-master',
      number: 8,
      code: 'CH.8',
      tier: '마스터',
      title: '콩쿠르 · MASTER 파이널',
      subtitle: '쇼팽 겨울바람 · 리스트 라 캄파넬라 · 라흐마니노프 전주곡',
      description: '열 손가락의 한계를 시험하는 최정상급 비르투오소 마스터피스 챕터입니다. (2차 업데이트 수록 예정)',
      accent: '#ffd86b',
      plannedTitles: ['쇼팽 겨울바람 에튀드 (Op.25 No.11)', '리스트 라 캄파넬라 (S.141 No.3)', '라흐마니노프 전주곡 C#단조 (Op.3 No.2)']
    }
  ];

  // Musical ScoreBuilder working in beats -> seconds with real MIDI pitches & classical fingerings
  class ScoreBuilder {
    constructor(bpm, beatsPerBar = 4) {
      this.bpm = bpm;
      this.secPerBeat = 60 / bpm;
      this.beatsPerBar = beatsPerBar;
      this.raw = [];
    }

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
      this.raw.sort((a, b) => a.time - b.time || a.lane - b.lane);
      const cleaned = [];
      for (const n of this.raw) {
        const prev = cleaned.length ? cleaned[cleaned.length - 1] : null;
        if (prev && prev.lane === n.lane && Math.abs(prev.time - n.time) < 0.03) {
          n.chordMidi.forEach((m) => {
            if (!prev.chordMidi.includes(m)) prev.chordMidi.push(m);
          });
          continue;
        }
        cleaned.push(n);
      }
      cleaned.forEach((n, i) => {
        n.id = i;
      });
      return cleaned;
    }
  }

  // Keyboard presets (no 0..9 numbering system)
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

  const registeredPieces = [];

  function registerPieces(list) {
    list.forEach((p) => {
      const last = p.notes[p.notes.length - 1];
      p.durationSec = last ? last.time + Math.max(last.duration, last.holdDuration || 0) + 1.4 : 30;
      p.noteCount = p.notes.length;
      p.lhCount = p.notes.filter((n) => n.hand === 'L').length;
      p.rhCount = p.notes.filter((n) => n.hand === 'R').length;
      const ch = CHAPTERS.find((c) => c.id === p.chapterId);
      if (ch) {
        p.chapterNumber = ch.number;
        p.chapterCode = ch.code;
        p.chapterTitle = ch.title;
        if (!p.accent) p.accent = ch.accent;
        if (!p.tier) p.tier = ch.tier;
      }
      registeredPieces.push(p);
    });
    registeredPieces.sort((a, b) => (a.chapterNumber - b.chapterNumber) || (a.lesson - b.lesson));
  }

  global.PianoRepertoire = {
    FINGER_LANES,
    CHAPTERS,
    KEY_PRESETS,
    ScoreBuilder,
    formatKeyCodeLabel,
    registerPieces,
    pieces: registeredPieces
  };
})(window);
