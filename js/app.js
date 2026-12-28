// PIANO Main Application Controller
// Manages Lobby, Repertoire Filtering, Interactive 10-Key Soundcheck, Settings & Key Rebinding,
// Score Persistence, PWA Install UI, and Game Lifecycle.

(function (global) {
  'use strict';

  const { PianoAudioEngine, midiToNoteName } = global.PianoAudio;
  const { FINGER_LANES, CHAPTERS, KEY_PRESETS, formatKeyCodeLabel, pieces } = global.PianoRepertoire;
  const PianoRhythmGame = global.PianoRhythmGame;
  const pwa = global.PianoPWA;

  const STORAGE_SETTINGS = 'piano_rhythm_settings_v1';
  const STORAGE_RECORDS = 'piano_rhythm_records_v1';

  const DEFAULT_SETTINGS = {
    presetId: 'pianoStagger',
    keyCodes: [...KEY_PRESETS.pianoStagger.codes],
    keyLabels: [...KEY_PRESETS.pianoStagger.labels],
    speed: 1.4,
    tempoRate: 1.0,
    handMode: 'both',
    autoPlay: false,
    noteLabelMode: 'pitch',
    keyLabelMode: 'both',
    muteOnMiss: true,
    volume: 82,
    reverb: 24,
    offsetMs: 0,
    bannerDismissed: false
  };

  // Pleasant C-major/chromatic 10-finger soundcheck pitches matching real C..A piano span!
  // LH: C3(W), C#3(B), D3(W), D#3(B), E3(W) | RH: F4(W), F#4(B), G4(W), G#4(B), A4(W)
  const SOUNDCHECK_MIDIS = [48, 49, 50, 51, 52, 65, 66, 67, 68, 69];

  const state = {
    settings: loadSettings(),
    records: loadRecords(),
    selectedPieceId: pieces[0].id,
    activeChapterFilter: 'all',
    collapsedChapters: new Set(),
    previewingPieceId: null,
    rebindingLane: null,
    inGame: false,
    userExitedFullscreen: false,
    fullscreenTransitionUntil: 0
  };

  // ==================== IMMERSIVE FULLSCREEN HELPERS ====================
  const isTouchDevice = () =>
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0;

  function isFullscreenSupported() {
    const el = document.documentElement;
    return Boolean(
      document.fullscreenEnabled ||
      document.webkitFullscreenEnabled ||
      el.requestFullscreen ||
      el.webkitRequestFullscreen
    );
  }

  function isFullscreenActive() {
    return Boolean(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      window.matchMedia('(display-mode: fullscreen)').matches
    );
  }

  function requestImmersiveFullscreen() {
    if (!isFullscreenSupported() || isFullscreenActive()) return;
    const el = document.documentElement;
    state.fullscreenTransitionUntil = performance.now() + 450;
    try {
      if (el.requestFullscreen) {
        const res = el.requestFullscreen({ navigationUI: 'hide' });
        if (res && typeof res.catch === 'function') {
          res.catch(() => {
            try { el.requestFullscreen().catch(() => {}); } catch (_) {}
          });
        }
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
    } catch (_) {}
  }

  function exitImmersiveFullscreen() {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) return;
    state.fullscreenTransitionUntil = performance.now() + 450;
    try {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    } catch (_) {}
  }

  function toggleImmersiveFullscreen() {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      state.userExitedFullscreen = true;
      exitImmersiveFullscreen();
    } else {
      state.userExitedFullscreen = false;
      requestImmersiveFullscreen();
    }
  }

  function updateFullscreenButtons() {
    const active = isFullscreenActive();
    const supported = isFullscreenSupported();
    ['btn-fullscreen-top', 'btn-fullscreen-hud'].forEach((id) => {
      const btn = $(id);
      if (!btn) return;
      btn.classList.toggle('hidden', !supported);
      btn.textContent = active ? '⤢' : '⛶';
      btn.title = active ? '전체화면 종료' : '전체화면 전환';
    });
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_SETTINGS);
      if (!raw) return { ...DEFAULT_SETTINGS, keyCodes: [...DEFAULT_SETTINGS.keyCodes], keyLabels: [...DEFAULT_SETTINGS.keyLabels] };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        keyCodes: Array.isArray(parsed.keyCodes) && parsed.keyCodes.length === 10
          ? parsed.keyCodes
          : [...DEFAULT_SETTINGS.keyCodes],
        keyLabels: Array.isArray(parsed.keyLabels) && parsed.keyLabels.length === 10
          ? parsed.keyLabels
          : [...DEFAULT_SETTINGS.keyLabels]
      };
    } catch (_) {
      return { ...DEFAULT_SETTINGS, keyCodes: [...DEFAULT_SETTINGS.keyCodes], keyLabels: [...DEFAULT_SETTINGS.keyLabels] };
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(state.settings));
    } catch (_) {}
  }

  function loadRecords() {
    try {
      const recs = JSON.parse(localStorage.getItem(STORAGE_RECORDS) || '{}');
      // Migrate legacy single-Beyer record gracefully into Ch.1 Lesson 2
      ['both', 'right', 'left'].forEach((m) => {
        if (recs[`beyer-101_${m}`] && !recs[`beyer-44_${m}`]) {
          recs[`beyer-44_${m}`] = recs[`beyer-101_${m}`];
        }
      });
      return recs;
    } catch (_) {
      return {};
    }
  }

  function isPieceCleared(pieceId) {
    return Boolean(
      state.records[`${pieceId}_both`] ||
      state.records[`${pieceId}_right`] ||
      state.records[`${pieceId}_left`]
    );
  }

  function saveRecord(result) {
    if (result.autoPlay) return;
    const key = `${result.pieceId}_${result.handMode}`;
    const prev = state.records[key];
    if (!prev || result.score > prev.score) {
      state.records[key] = {
        score: result.score,
        grade: result.grade,
        accuracy: Number(result.accuracy.toFixed(1)),
        fullCombo: result.fullCombo
      };
      try {
        localStorage.setItem(STORAGE_RECORDS, JSON.stringify(state.records));
      } catch (_) {}
    }
  }

  // DOM References
  const $ = (id) => document.getElementById(id);

  const audio = new PianoAudioEngine();
  audio.setVolume(state.settings.volume / 100);
  audio.setReverb(state.settings.reverb / 100);

  let game = null;

  function getSelectedPiece() {
    return pieces.find((p) => p.id === state.selectedPieceId) || pieces[0];
  }

  function showScreen(name) {
    $('lobby-screen').classList.toggle('hidden', name !== 'lobby');
    $('play-screen').classList.toggle('hidden', name !== 'play');
    $('result-screen').classList.toggle('hidden', name !== 'result');
    $('topbar').classList.toggle('hidden', name === 'play');
    state.inGame = name === 'play';
  }

  // ==================== MINI 10-KEY SOUNDCHECK PIANO ====================
  function renderMiniPiano() {
    const container = $('mini-piano-keys');
    container.innerHTML = '';

    // 6 White Keys first, then 4 Black Keys positioned at exact Steinway 10-track coordinates!
    FINGER_LANES.forEach((lane, idx) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `mini-key ${lane.keyType} ${lane.hand === 'L' ? 'lh' : 'rh'}${lane.whiteSlot === 2 ? ' hand-divider' : ''}`;
      el.dataset.lane = String(idx);

      if (lane.keyType === 'white') {
        el.style.left = `${(lane.whiteSlot / 6) * 100}%`;
        el.style.width = `${(1 / 6) * 100}%`;
      } else {
        el.style.left = `${(idx / 10) * 100}%`;
        el.style.width = `${(1 / 10) * 100}%`;
      }

      el.innerHTML = `<span class="mk-key">${state.settings.keyLabels[idx]}</span><span class="mk-finger">${lane.id}</span>`;

      const press = (e) => {
        e.preventDefault();
        try { el.setPointerCapture?.(e.pointerId); } catch (_) {}
        triggerSoundcheckLane(idx, true);
      };
      const release = (e) => {
        try {
          if (e && e.pointerId !== undefined && el.hasPointerCapture?.(e.pointerId)) {
            el.releasePointerCapture(e.pointerId);
          }
        } catch (_) {}
        triggerSoundcheckLane(idx, false);
      };

      el.addEventListener('pointerdown', press);
      el.addEventListener('pointerup', release);
      el.addEventListener('pointerleave', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('lostpointercapture', release);

      container.appendChild(el);
    });
  }

  function clearSoundcheckKeys() {
    document.querySelectorAll('#mini-piano-keys .mini-key.active').forEach((el) => {
      el.classList.remove('active');
    });
  }

  function triggerSoundcheckLane(laneIdx, isDown) {
    const el = document.querySelector(`#mini-piano-keys .mini-key[data-lane="${laneIdx}"]`);
    if (el) el.classList.toggle('active', isDown);
    if (isDown) {
      const midi = SOUNDCHECK_MIDIS[laneIdx];
      const lane = FINGER_LANES[laneIdx];
      audio.playMidi(midi, 0.78, 0.55);
      $('soundcheck-note').textContent = `${lane.fingerNameKo} (${lane.id}) · ${midiToNoteName(midi)} · [${state.settings.keyLabels[laneIdx]}]`;
    }
  }

  // ==================== PRESET PILLS (HERO) ====================
  function renderHeroPresets() {
    const wrap = $('hero-preset-pills');
    wrap.innerHTML = '';
    Object.values(KEY_PRESETS).forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `preset-pill${state.settings.presetId === preset.id ? ' active' : ''}`;
      btn.textContent = preset.name.split(' (')[0];
      btn.addEventListener('click', () => {
        applyKeyPreset(preset.id);
      });
      wrap.appendChild(btn);
    });
  }

  function applyKeyPreset(presetId) {
    const preset = KEY_PRESETS[presetId];
    if (!preset) return;
    state.settings.presetId = preset.id;
    state.settings.keyCodes = [...preset.codes];
    state.settings.keyLabels = [...preset.labels];
    saveSettings();
    renderHeroPresets();
    renderMiniPiano();
    renderSettingsKeys();
  }

  // ==================== ACADEMY CHAPTER CURRICULUM ====================
  function renderChapterTabs() {
    const bar = $('chapter-filter-tabs');
    if (!bar) return;
    bar.innerHTML = '';

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = `filter-btn${state.activeChapterFilter === 'all' ? ' active' : ''}`;
    allBtn.textContent = `전체 챕터 (${pieces.length}곡)`;
    allBtn.addEventListener('click', () => {
      state.activeChapterFilter = 'all';
      renderChapterTabs();
      renderRepertoire();
    });
    bar.appendChild(allBtn);

    CHAPTERS.forEach((ch) => {
      const chPieces = pieces.filter((p) => p.chapterId === ch.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `filter-btn${state.activeChapterFilter === ch.id ? ' active' : ''}`;
      btn.textContent = chPieces.length > 0
        ? `${ch.code} ${ch.tier} (${chPieces.length})`
        : `${ch.code} ${ch.tier} · 예정`;
      btn.addEventListener('click', () => {
        state.activeChapterFilter = ch.id;
        state.collapsedChapters.delete(ch.id);
        renderChapterTabs();
        renderRepertoire();
      });
      bar.appendChild(btn);
    });
  }

  function renderRepertoire() {
    const list = $('chapter-list');
    if (!list) return;
    list.innerHTML = '';

    // Overall academy progress
    const totalPlayable = pieces.length;
    const totalCleared = pieces.filter((p) => isPieceCleared(p.id)).length;
    const pct = totalPlayable > 0 ? Math.round((totalCleared / totalPlayable) * 100) : 0;
    const progText = $('academy-progress-text');
    const progFill = $('academy-progress-fill');
    if (progText) progText.textContent = `${totalCleared} / ${totalPlayable}곡 수료 (${pct}%)`;
    if (progFill) progFill.style.width = `${pct}%`;

    const visibleChapters = CHAPTERS.filter((ch) =>
      state.activeChapterFilter === 'all' ? true : ch.id === state.activeChapterFilter
    );

    visibleChapters.forEach((ch) => {
      const chPieces = pieces.filter((p) => p.chapterId === ch.id);
      const clearedCount = chPieces.filter((p) => isPieceCleared(p.id)).length;
      const isComplete = chPieces.length > 0 && clearedCount === chPieces.length && chPieces.length >= 3;
      const isCollapsed = state.activeChapterFilter === 'all' && state.collapsedChapters.has(ch.id);

      const section = document.createElement('section');
      section.className = `chapter-section${isComplete ? ' completed' : ''}${isCollapsed ? ' collapsed' : ''}`;

      let pillClass = 'chapter-progress-pill';
      let pillText = '';
      if (chPieces.length === 0) {
        pillClass += ' upcoming';
        pillText = '2차 업데이트 예정';
      } else if (isComplete) {
        pillClass += ' done';
        pillText = `★ 수료 완료 (${clearedCount}/${chPieces.length})`;
      } else {
        pillText = `${clearedCount} / ${chPieces.length}곡 수료`;
      }

      section.innerHTML = `
        <button type="button" class="chapter-header" aria-expanded="${!isCollapsed}">
          <div class="chapter-header-left">
            <div class="chapter-code-badge" style="color:${ch.accent}; border-color:${ch.accent}55;">
              <strong>${ch.code}</strong>
              <span>${ch.tier}</span>
            </div>
            <div class="chapter-title-block">
              <h3 class="chapter-title">${ch.title}</h3>
              <p class="chapter-subtitle">${ch.subtitle}</p>
            </div>
          </div>
          <div class="chapter-header-right">
            <span class="${pillClass}">${pillText}</span>
            <span class="chapter-chevron">▾</span>
          </div>
        </button>
        <div class="chapter-body">
          <p class="chapter-desc">${ch.description}</p>
          <div class="repertoire-grid"></div>
        </div>
      `;

      const headerBtn = section.querySelector('.chapter-header');
      headerBtn.addEventListener('click', () => {
        if (state.collapsedChapters.has(ch.id)) state.collapsedChapters.delete(ch.id);
        else state.collapsedChapters.add(ch.id);
        renderRepertoire();
      });

      const grid = section.querySelector('.repertoire-grid');

      // Render playable pieces in this chapter
      chPieces.forEach((piece) => {
        const card = document.createElement('article');
        const isSelected = piece.id === state.selectedPieceId;
        const isPreviewing = piece.id === state.previewingPieceId;
        const recKey = `${piece.id}_${state.settings.handMode}`;
        const rec = state.records[recKey];

        card.className = `piece-card${isSelected ? ' selected' : ''}`;
        card.innerHTML = `
          <div class="piece-top">
            <span class="piece-tier" style="color:${piece.accent}; border-color:${piece.accent}55;">
              ${ch.number}-${piece.lesson} · ${piece.tier}
            </span>
            <span class="piece-curriculum">${piece.curriculum}</span>
          </div>
          <h4 class="piece-title">${piece.title}</h4>
          <p class="piece-sub">${piece.subtitle}</p>
          <p class="piece-desc">${piece.description}</p>
          <div class="piece-meta">
            <span class="meta-tag">${piece.keySignature}</span>
            <span class="meta-tag">${piece.timeSignature}</span>
            <span class="meta-tag">${piece.bpm} BPM</span>
            <span class="meta-tag">${piece.noteCount} notes (LH ${piece.lhCount} · RH ${piece.rhCount})</span>
          </div>
          <div class="piece-footer">
            <div class="piece-best">
              ${rec ? `BEST <strong>${rec.grade}</strong> · ${rec.accuracy}%${rec.fullCombo ? ' · FC' : ''}` : '미연주'}
            </div>
            <button type="button" class="btn-preview${isPreviewing ? ' playing' : ''}" data-preview="${piece.id}">
              ${isPreviewing ? '■ 정지' : '▶ 미리듣기'}
            </button>
          </div>
        `;

        card.addEventListener('click', (e) => {
          if (e.target.closest('.btn-preview')) return;
          state.selectedPieceId = piece.id;
          renderRepertoire();
          updateLaunchDock();
        });

        const previewBtn = card.querySelector('.btn-preview');
        previewBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          togglePreview(piece);
        });

        grid.appendChild(card);
      });

      // Render upcoming Phase-2 roadmap slots if chapter has fewer than 3 playable pieces
      if (chPieces.length < 3 && Array.isArray(ch.plannedTitles)) {
        const existingLessons = new Set(chPieces.map((p) => p.lesson));
        ch.plannedTitles.forEach((plannedTitle, idx) => {
          const lessonNum = idx + 1;
          if (existingLessons.has(lessonNum)) return;
          const up = document.createElement('article');
          up.className = 'piece-card upcoming';
          up.innerHTML = `
            <div class="piece-top">
              <span class="upcoming-tag">${ch.number}-${lessonNum} · 2차 수록 예정</span>
              <span class="piece-curriculum">${ch.code}</span>
            </div>
            <h4 class="piece-title">${plannedTitle.replace(' (2차 예정)', '')}</h4>
            <p class="piece-desc">2차 커리큘럼 업데이트에서 원곡 악보와 실제 손가락 운지 채보로 추가될 예정입니다.</p>
          `;
          grid.appendChild(up);
        });
      }

      list.appendChild(section);
    });
  }

  function togglePreview(piece) {
    if (state.previewingPieceId === piece.id) {
      audio.stopPreview();
      state.previewingPieceId = null;
      renderRepertoire();
      return;
    }

    state.selectedPieceId = piece.id;
    state.previewingPieceId = piece.id;
    updateLaunchDock();
    renderRepertoire();

    audio.startPreview(
      piece,
      (note) => {
        const el = document.querySelector(`#mini-piano-keys .mini-key[data-lane="${note.lane}"]`);
        if (el) {
          el.classList.add('active');
          setTimeout(() => el.classList.remove('active'), 170);
        }
        $('soundcheck-note').textContent = `미리듣기: ${piece.title} · ${note.fullNoteName} (${note.laneId})`;
      },
      () => {
        state.previewingPieceId = null;
        renderRepertoire();
      }
    );
  }

  // ==================== LAUNCH DOCK ====================
  function updateLaunchDock() {
    const piece = getSelectedPiece();
    $('dock-tier-badge').textContent = `${piece.chapterCode || 'CH'} · ${piece.chapterNumber || 1}-${piece.lesson || 1}`;
    $('dock-song-title').textContent = piece.title;
    $('dock-song-meta').textContent = `${piece.keySignature} · ${piece.timeSignature} · ${Math.round(piece.bpm * state.settings.tempoRate)} BPM`;

    $('tempo-display').textContent = `${Math.round(state.settings.tempoRate * 100)}%`;
    $('speed-display').textContent = `${state.settings.speed.toFixed(1)}x`;

    const autoBtn = $('btn-autoplay-chip');
    autoBtn.textContent = `AUTO: ${state.settings.autoPlay ? 'ON' : 'OFF'}`;
    autoBtn.classList.toggle('active', state.settings.autoPlay);

    document.querySelectorAll('#hand-mode-group .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.hand === state.settings.handMode);
    });
  }

  // ==================== GAME LAUNCH & RESULT ====================
  function startSelectedPiece() {
    audio.stopPreview();
    state.previewingPieceId = null;
    if (isTouchDevice() && !state.userExitedFullscreen) {
      requestImmersiveFullscreen();
    }
    const piece = getSelectedPiece();

    const handLabel = { both: '양손 (10키)', right: '오른손 연습', left: '왼손 연습' }[state.settings.handMode];
    $('hud-title').textContent = `${piece.chapterNumber}-${piece.lesson} ${piece.title}`;
    $('hud-sub').textContent = `${piece.keySignature} · ${handLabel} · ${Math.round(state.settings.tempoRate * 100)}% 템포`;
    $('pause-piece-label').textContent = `${piece.title} (${piece.curriculum})`;
    $('pause-overlay').classList.add('hidden');

    showScreen('play');

    if (!game) {
      game = new PianoRhythmGame($('game-canvas'), audio, {
        onHudUpdate: updateHud,
        onPauseChange: (paused, reason) => {
          if (paused) {
            const p = getSelectedPiece();
            $('pause-piece-label').textContent =
              reason === 'background' || reason === 'blur'
                ? `${p.title} — 화면 전환으로 자동 일시정지되었습니다.`
                : `${p.title} (${p.curriculum})`;
          }
          $('pause-overlay').classList.toggle('hidden', !paused);
        },
        onFinish: showResultScreen
      });
    }

    game.start(piece, {
      speed: state.settings.speed,
      tempoRate: state.settings.tempoRate,
      handMode: state.settings.handMode,
      autoPlay: state.settings.autoPlay,
      offsetMs: state.settings.offsetMs,
      noteLabelMode: state.settings.noteLabelMode,
      keyLabelMode: state.settings.keyLabelMode,
      muteOnMiss: state.settings.muteOnMiss,
      keyCodes: [...state.settings.keyCodes],
      keyLabels: [...state.settings.keyLabels]
    });
  }

  function updateHud(hud) {
    $('hud-score').textContent = String(hud.score).padStart(6, '0');
    $('hud-acc').textContent = `${hud.accuracy.toFixed(1)}%`;
    $('hud-progress-fill').style.width = `${(hud.progress * 100).toFixed(1)}%`;
    $('hud-hp-fill').style.width = `${hud.hp.toFixed(1)}%`;
    $('hud-res-fill').style.width = `${hud.resonance.toFixed(1)}%`;
  }

  function showResultScreen(res) {
    saveRecord(res);
    showScreen('result');

    const handLabel = { both: '양손 10손가락', right: '오른손 집중', left: '왼손 집중' }[res.handMode];
    $('res-curriculum').textContent = res.curriculum;
    $('res-title').textContent = res.pieceTitle;
    $('res-meta').textContent = `${handLabel} · 템포 ${Math.round(res.tempoRate * 100)}%${res.autoPlay ? ' · AUTO PERFORMANCE' : ''}`;
    $('res-grade').textContent = res.autoPlay ? 'AUTO' : res.grade;

    const badges = $('res-badges');
    badges.innerHTML = '';
    if (!res.autoPlay) {
      if (res.allPerfect) badges.innerHTML += '<span class="res-badge">✦ ALL PERFECT</span>';
      else if (res.fullCombo) badges.innerHTML += '<span class="res-badge">✦ FULL COMBO</span>';
      if (res.tempoRate > 1.01) badges.innerHTML += `<span class="res-badge">⚡ ${Math.round(res.tempoRate * 100)}% SPEED</span>`;
    }

    $('res-score').textContent = res.score.toLocaleString();
    $('res-acc').textContent = `${res.accuracy.toFixed(1)}%`;
    $('res-combo').textContent = String(res.maxCombo);
    $('res-perfect').textContent = String(res.perfect);
    $('res-great').textContent = String(res.great);
    $('res-good').textContent = String(res.good);
    $('res-miss').textContent = String(res.miss);
    $('res-lh-acc').textContent = res.lhAcc !== null ? `${res.lhAcc}%` : '자동 반주';
    $('res-rh-acc').textContent = res.rhAcc !== null ? `${res.rhAcc}%` : '자동 반주';

    const curIdx = pieces.findIndex((p) => p.id === res.pieceId);
    const hasNext = curIdx >= 0 && curIdx < pieces.length - 1;
    $('btn-result-next').classList.toggle('hidden', !hasNext);
  }

  // ==================== SETTINGS MODAL & REBINDING ====================
  function renderSettingsKeys() {
    const presetList = $('settings-preset-list');
    presetList.innerHTML = '';
    Object.values(KEY_PRESETS).forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `preset-card${state.settings.presetId === preset.id ? ' active' : ''}`;
      btn.innerHTML = `<strong>${preset.name}</strong><span>${preset.desc}</span>`;
      btn.addEventListener('click', () => applyKeyPreset(preset.id));
      presetList.appendChild(btn);
    });

    const piano = $('rebind-piano');
    piano.innerHTML = '';
    FINGER_LANES.forEach((lane, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `rebind-key ${lane.keyType}${state.rebindingLane === idx ? ' listening' : ''}`;
      if (lane.keyType === 'white') {
        btn.style.left = `${(lane.whiteSlot / 6) * 100}%`;
        btn.style.width = `${(1 / 6) * 100}%`;
      } else {
        btn.style.left = `${(idx / 10) * 100}%`;
        btn.style.width = `${(1 / 10) * 100}%`;
      }
      btn.innerHTML = `<span class="mk-key">${state.rebindingLane === idx ? '...' : state.settings.keyLabels[idx]}</span><span class="mk-finger">${lane.id}</span>`;
      btn.addEventListener('click', () => {
        state.rebindingLane = idx;
        $('rebind-hint').textContent = `[${lane.fingerNameKo} (${lane.id})]에 할당할 키보드 키를 눌러주세요... (ESC 취소)`;
        renderSettingsKeys();
      });
      piano.appendChild(btn);
    });
  }

  function openSettings() {
    state.rebindingLane = null;
    $('sel-note-label').value = state.settings.noteLabelMode;
    $('sel-key-label').value = state.settings.keyLabelMode;
    $('chk-mute-miss').checked = state.settings.muteOnMiss;
    $('rng-volume').value = String(state.settings.volume);
    $('val-volume').textContent = `${state.settings.volume}%`;
    $('rng-reverb').value = String(state.settings.reverb);
    $('val-reverb').textContent = `${state.settings.reverb}%`;
    $('rng-offset').value = String(state.settings.offsetMs);
    $('val-offset').textContent = `${state.settings.offsetMs > 0 ? '+' : ''}${state.settings.offsetMs}ms`;
    renderSettingsKeys();
    $('settings-modal').classList.remove('hidden');
  }

  function closeSettings() {
    state.rebindingLane = null;
    $('settings-modal').classList.add('hidden');
  }

  // ==================== GLOBAL EVENT WIRING ====================
  function bindEvents() {
    // Lobby live keyboard soundcheck + settings key rebind listener
    window.addEventListener('keydown', (e) => {
      if (state.rebindingLane !== null) {
        e.preventDefault();
        if (e.code === 'Escape') {
          state.rebindingLane = null;
          $('rebind-hint').textContent = '키 변경이 취소되었습니다.';
          renderSettingsKeys();
          return;
        }
        const target = state.rebindingLane;
        const dupIdx = state.settings.keyCodes.indexOf(e.code);
        if (dupIdx !== -1 && dupIdx !== target) {
          // Swap with existing key cleanly
          const oldCode = state.settings.keyCodes[target];
          const oldLabel = state.settings.keyLabels[target];
          state.settings.keyCodes[dupIdx] = oldCode;
          state.settings.keyLabels[dupIdx] = oldLabel;
        }
        state.settings.keyCodes[target] = e.code;
        state.settings.keyLabels[target] = formatKeyCodeLabel(e.code);
        state.settings.presetId = 'custom';
        state.rebindingLane = null;
        saveSettings();
        $('rebind-hint').textContent = '새 키가 저장되었습니다!';
        renderHeroPresets();
        renderMiniPiano();
        renderSettingsKeys();
        return;
      }

      // Live soundcheck in lobby when no modal is open
      if (!state.inGame && $('settings-modal').classList.contains('hidden') && !e.repeat) {
        if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
        const laneIdx = state.settings.keyCodes.indexOf(e.code);
        if (laneIdx !== -1) {
          e.preventDefault();
          triggerSoundcheckLane(laneIdx, true);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (!state.inGame && state.rebindingLane === null) {
        const laneIdx = state.settings.keyCodes.indexOf(e.code);
        if (laneIdx !== -1) {
          triggerSoundcheckLane(laneIdx, false);
        }
      }
    });

    // Hand Mode Selector
    document.querySelectorAll('#hand-mode-group .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.handMode = btn.dataset.hand;
        saveSettings();
        updateLaunchDock();
        renderRepertoire();
      });
    });

    // Tempo & Speed Steppers
    $('tempo-minus').addEventListener('click', () => {
      state.settings.tempoRate = Math.max(0.7, Math.round((state.settings.tempoRate - 0.05) * 100) / 100);
      saveSettings();
      updateLaunchDock();
    });
    $('tempo-plus').addEventListener('click', () => {
      state.settings.tempoRate = Math.min(1.2, Math.round((state.settings.tempoRate + 0.05) * 100) / 100);
      saveSettings();
      updateLaunchDock();
    });

    $('speed-minus').addEventListener('click', () => {
      state.settings.speed = Math.max(0.9, Math.round((state.settings.speed - 0.1) * 10) / 10);
      saveSettings();
      updateLaunchDock();
    });
    $('speed-plus').addEventListener('click', () => {
      state.settings.speed = Math.min(2.5, Math.round((state.settings.speed + 0.1) * 10) / 10);
      saveSettings();
      updateLaunchDock();
    });

    $('btn-autoplay-chip').addEventListener('click', () => {
      state.settings.autoPlay = !state.settings.autoPlay;
      saveSettings();
      updateLaunchDock();
    });

    // Play & Pause Controls
    $('btn-play-main').addEventListener('click', startSelectedPiece);
    $('btn-pause').addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (game) game.togglePause();
    });
    $('btn-fullscreen-top')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      toggleImmersiveFullscreen();
    });
    $('btn-fullscreen-hud')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      toggleImmersiveFullscreen();
    });

    // Auto-enter fullscreen on first touch interaction on tablets/phones (hides system bottom bar)
    const onFirstTouchGesture = () => {
      if (isTouchDevice() && !state.userExitedFullscreen && !isFullscreenActive()) {
        requestImmersiveFullscreen();
      }
      window.removeEventListener('pointerdown', onFirstTouchGesture, true);
    };
    window.addEventListener('pointerdown', onFirstTouchGesture, { capture: true, passive: true });

    const onFullscreenChanged = () => {
      updateFullscreenButtons();
      if (game && game.running) {
        setTimeout(() => game.resize(), 80);
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChanged);
    document.addEventListener('webkitfullscreenchange', onFullscreenChanged);
    $('btn-resume').addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (game) game.resume();
    });
    $('btn-restart').addEventListener('click', startSelectedPiece);
    $('btn-quit').addEventListener('click', () => {
      if (game) game.stop();
      $('pause-overlay').classList.add('hidden');
      showScreen('lobby');
      renderRepertoire();
    });

    // Result Actions
    $('btn-result-retry').addEventListener('click', startSelectedPiece);
    $('btn-result-next').addEventListener('click', () => {
      const idx = pieces.findIndex((p) => p.id === state.selectedPieceId);
      if (idx >= 0 && idx < pieces.length - 1) {
        state.selectedPieceId = pieces[idx + 1].id;
        updateLaunchDock();
        startSelectedPiece();
      }
    });
    $('btn-result-lobby').addEventListener('click', () => {
      showScreen('lobby');
      renderRepertoire();
    });

    // Settings Modal
    $('btn-open-settings').addEventListener('click', openSettings);
    $('btn-close-settings').addEventListener('click', closeSettings);
    $('settings-modal').addEventListener('click', (e) => {
      if (e.target === $('settings-modal')) closeSettings();
    });

    $('sel-note-label').addEventListener('change', (e) => {
      state.settings.noteLabelMode = e.target.value;
      saveSettings();
    });
    $('sel-key-label').addEventListener('change', (e) => {
      state.settings.keyLabelMode = e.target.value;
      saveSettings();
    });
    $('chk-mute-miss').addEventListener('change', (e) => {
      state.settings.muteOnMiss = e.target.checked;
      saveSettings();
    });
    $('rng-volume').addEventListener('input', (e) => {
      state.settings.volume = parseInt(e.target.value, 10);
      $('val-volume').textContent = `${state.settings.volume}%`;
      audio.setVolume(state.settings.volume / 100);
      saveSettings();
    });
    $('rng-reverb').addEventListener('input', (e) => {
      state.settings.reverb = parseInt(e.target.value, 10);
      $('val-reverb').textContent = `${state.settings.reverb}%`;
      audio.setReverb(state.settings.reverb / 100);
      saveSettings();
    });
    $('rng-offset').addEventListener('input', (e) => {
      state.settings.offsetMs = parseInt(e.target.value, 10);
      $('val-offset').textContent = `${state.settings.offsetMs > 0 ? '+' : ''}${state.settings.offsetMs}ms`;
      saveSettings();
    });

    // App lifecycle safety: auto-pause & release all touch/key/focus state on screen off / background / blur
    const handleAppSuspend = (reason) => {
      clearSoundcheckKeys();

      if (state.rebindingLane !== null) {
        state.rebindingLane = null;
        const hint = $('rebind-hint');
        if (hint) hint.textContent = '화면 전환으로 키 변경이 취소되었습니다.';
        renderSettingsKeys();
      }

      if (state.previewingPieceId !== null) {
        audio.stopPreview();
        state.previewingPieceId = null;
        renderRepertoire();
      }

      if (document.activeElement && typeof document.activeElement.blur === 'function' && document.activeElement !== document.body) {
        document.activeElement.blur();
      }

      if (game && game.running) {
        game.pause(reason);
      } else {
        if (game) game.releaseAllInputs();
        audio.stopAllVoices();
        audio.suspend();
      }
    };

    const handleAppWake = () => {
      clearSoundcheckKeys();
      if (game) {
        game.releaseAllInputs();
        if (game.running) game.resize();
      }
      if (!state.inGame) {
        audio.resume();
      }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        handleAppSuspend('background');
      } else {
        handleAppWake();
      }
    });

    window.addEventListener('blur', () => {
      // Ignore transient focus flicker immediately during fullscreen transition
      if (performance.now() < state.fullscreenTransitionUntil) return;
      handleAppSuspend('blur');
    });

    window.addEventListener('pagehide', () => {
      handleAppSuspend('background');
    });

    window.addEventListener('focus', () => {
      handleAppWake();
    });

    window.addEventListener('pageshow', () => {
      handleAppWake();
    });

    // PWA Install Controls
    const handleInstallClick = async () => {
      const res = await pwa.triggerInstall();
      if (!res.prompted) {
        $('install-guide-text').innerHTML = res.isIOS
          ? 'Safari 하단의 <strong>공유(⎋)</strong> 버튼을 누른 뒤 <strong>홈 화면에 추가</strong>를 선택해 설치하세요.'
          : '브라우저 주소창 우측의 <strong>앱 설치(⊕)</strong> 아이콘을 클릭하거나 메뉴에서 <strong>앱 설치</strong>를 선택해 설치하세요.';
        $('ios-install-modal').classList.remove('hidden');
      }
    };

    $('btn-install-top').addEventListener('click', handleInstallClick);
    $('btn-install-banner').addEventListener('click', handleInstallClick);
    $('btn-dismiss-banner').addEventListener('click', () => {
      state.settings.bannerDismissed = true;
      saveSettings();
      $('install-banner').classList.add('hidden');
    });
    $('btn-close-ios').addEventListener('click', () => $('ios-install-modal').classList.add('hidden'));
    $('btn-ok-ios').addEventListener('click', () => $('ios-install-modal').classList.add('hidden'));

    pwa.onChange((st) => {
      $('btn-install-top').classList.toggle('hidden', st.isInstalled);
      const showBanner = !st.isInstalled && !state.settings.bannerDismissed && (st.canPrompt || st.isIOS);
      $('install-banner').classList.toggle('hidden', !showBanner);
    });
  }

  // ==================== INIT ====================
  renderHeroPresets();
  renderMiniPiano();
  renderChapterTabs();
  renderRepertoire();
  updateLaunchDock();
  updateFullscreenButtons();
  bindEvents();
  showScreen('lobby');
})(window);
