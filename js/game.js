// 10-Finger Grand Piano Rhythm Action Canvas Engine
// Renders: Live 88-Key Concert Overview Strip, 10-Lane Piano Highway (aligned 1:1 with Steinway proportions),
// Realistic 3D Ivory & Ebony Piano Keyboard, Crimson Felt Hit-Line, Particles, Multitouch & Keyboard Input.

(function (global) {
  'use strict';

  const { FINGER_LANES } = global.PianoRepertoire;
  const { midiToNoteName } = global.PianoAudio;

  const TIMING = {
    perfect: 0.055,
    great: 0.105,
    good: 0.155,
    miss: 0.175
  };

  // Color palette per hand & key type (Left = Sapphire/Cobalt, Right = Champagne Gold/Burnished Copper)
  const LANE_STYLES = FINGER_LANES.map((lane) => {
    const isLeft = lane.hand === 'L';
    const isBlack = lane.keyType === 'black';
    if (isLeft && !isBlack) {
      return {
        top: '#9ee0ff',
        bottom: '#3a8ee6',
        border: '#d6f2ff',
        glow: 'rgba(104, 196, 255, 0.85)',
        beam: 'rgba(104, 196, 255, 0.22)',
        text: '#091829'
      };
    }
    if (isLeft && isBlack) {
      return {
        top: '#4e82f5',
        bottom: '#1c3c96',
        border: '#99d5ff',
        glow: 'rgba(92, 148, 255, 0.90)',
        beam: 'rgba(72, 130, 255, 0.26)',
        text: '#eef6ff'
      };
    }
    if (!isLeft && !isBlack) {
      return {
        top: '#ffe6a3',
        bottom: '#df9c2c',
        border: '#fff4d4',
        glow: 'rgba(247, 198, 96, 0.88)',
        beam: 'rgba(247, 198, 96, 0.22)',
        text: '#241505'
      };
    }
    return {
      top: '#e37a42',
      bottom: '#913414',
      border: '#ffd394',
      glow: 'rgba(236, 128, 64, 0.90)',
      beam: 'rgba(232, 124, 62, 0.26)',
      text: '#fff6ea'
    };
  });

  function roundedRect(ctx, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  class PianoRhythmGame {
    constructor(canvas, audioEngine, callbacks = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.audio = audioEngine;
      this.callbacks = callbacks;

      this.running = false;
      this.paused = false;
      this.rafId = null;
      this.lastFrameTs = 0;

      // Active piece & gameplay config
      this.piece = null;
      this.notes = [];
      this.config = {
        speed: 1.45,        // scroll speed multiplier (1.0 .. 2.5)
        tempoRate: 1.0,     // 0.75 .. 1.15
        handMode: 'both',   // 'both' | 'right' | 'left'
        autoPlay: false,
        offsetMs: 0,
        noteLabelMode: 'pitch',    // 'pitch' | 'finger' | 'none'
        keyLabelMode: 'both',      // 'both' | 'keys' | 'finger' | 'none'
        muteOnMiss: true,
        keyCodes: [],
        keyLabels: []
      };

      // Timing state
      this.leadInSec = 2.0;
      this.startAudioTime = 0;
      this.pauseStartAudioTime = 0;
      this.pausedAccumSec = 0;
      this.songTime = -2.0;
      this.songEndTime = 30;
      this.lastCountBeat = -1;

      // Live key states (10 fingers)
      this.keyDown = new Array(10).fill(false);
      this.keyPressAnim = new Array(10).fill(0); // 0..1 smooth physical key dip
      this.keyFlash = new Array(10).fill(0);     // 0..1 hit flare
      this.activePointers = new Map();           // pointerId -> laneIdx

      // Active 88-key visualization strip (midi -> { hand, intensity })
      this.active88 = new Map();

      // Scoring & Stats
      this.stats = this._createEmptyStats();
      this.judgeBanner = null;
      this.particles = [];

      // Cached responsive geometry
      this.geom = {
        w: 960,
        h: 640,
        boardX: 30,
        boardW: 900,
        laneW: 90,
        whiteW: 150,
        stripY: 8,
        stripH: 26,
        highwayTop: 42,
        hitY: 460,
        pianoY: 472,
        pianoH: 156,
        blackH: 96
      };

      this._bindInputs();
      this.resize();
    }

    _createEmptyStats() {
      return {
        score: 0,
        combo: 0,
        maxCombo: 0,
        hp: 100,
        resonance: 0,
        virtuosoActive: false,
        perfect: 0,
        great: 0,
        good: 0,
        miss: 0,
        lhTotal: 0,
        lhHit: 0,
        rhTotal: 0,
        rhHit: 0,
        totalPlayable: 0,
        judgedCount: 0,
        accuracySum: 0
      };
    }

    _bindInputs() {
      this._onKeyDown = (e) => {
        if (!this.running || this.paused) return;
        if (e.code === 'Escape') {
          e.preventDefault();
          this.togglePause();
          return;
        }
        if (e.repeat) return;
        const laneIdx = this.config.keyCodes.indexOf(e.code);
        if (laneIdx !== -1) {
          e.preventDefault();
          this._handleLanePress(laneIdx);
        }
      };

      this._onKeyUp = (e) => {
        if (!this.running) return;
        const laneIdx = this.config.keyCodes.indexOf(e.code);
        if (laneIdx !== -1) {
          e.preventDefault();
          this._handleLaneRelease(laneIdx);
        }
      };

      this._onPointerDown = (e) => {
        if (!this.running || this.paused) return;
        const laneIdx = this._hitTestCanvas(e.clientX, e.clientY);
        if (laneIdx !== -1) {
          e.preventDefault();
          this.canvas.setPointerCapture?.(e.pointerId);
          this.activePointers.set(e.pointerId, laneIdx);
          this._handleLanePress(laneIdx);
        }
      };

      this._onPointerMove = (e) => {
        if (!this.running || this.paused) return;
        if (!this.activePointers.has(e.pointerId)) return;
        const prevLane = this.activePointers.get(e.pointerId);
        const nextLane = this._hitTestCanvas(e.clientX, e.clientY);
        if (nextLane !== -1 && nextLane !== prevLane) {
          this._handleLaneRelease(prevLane);
          this.activePointers.set(e.pointerId, nextLane);
          this._handleLanePress(nextLane);
        }
      };

      this._onPointerUp = (e) => {
        if (!this.activePointers.has(e.pointerId)) return;
        const laneIdx = this.activePointers.get(e.pointerId);
        this.activePointers.delete(e.pointerId);
        try {
          if (this.canvas.hasPointerCapture?.(e.pointerId)) {
            this.canvas.releasePointerCapture(e.pointerId);
          }
        } catch (_) {}
        this._handleLaneRelease(laneIdx);
      };

      this._onResize = () => this.resize();
      this._onOrientationChange = () => setTimeout(() => this.resize(), 120);

      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
      window.addEventListener('resize', this._onResize);
      window.addEventListener('orientationchange', this._onOrientationChange);
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', this._onResize);
      }
      this.canvas.addEventListener('pointerdown', this._onPointerDown);
      this.canvas.addEventListener('pointermove', this._onPointerMove);
      this.canvas.addEventListener('pointerup', this._onPointerUp);
      this.canvas.addEventListener('pointercancel', this._onPointerUp);
      this.canvas.addEventListener('lostpointercapture', this._onPointerUp);
    }

    destroy() {
      this.stop();
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('orientationchange', this._onOrientationChange);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', this._onResize);
      }
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
      this.canvas.removeEventListener('pointermove', this._onPointerMove);
      this.canvas.removeEventListener('pointerup', this._onPointerUp);
      this.canvas.removeEventListener('pointercancel', this._onPointerUp);
      this.canvas.removeEventListener('lostpointercapture', this._onPointerUp);
    }

    resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(360, Math.floor(rect.height));

      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      this.canvas.style.width = `${w}px`;
      this.canvas.style.height = `${h}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cheekPad = w < 560 ? 6 : 20;
      const maxBoardW = w < 700 ? w - cheekPad * 2 : Math.min(w - cheekPad * 2, 920);
      const boardW = Math.floor(maxBoardW / 30) * 30; // cleanly divisible by 6 and 10!
      const boardX = Math.floor((w - boardW) / 2);

      const stripY = 8;
      const stripH = w < 520 ? 22 : 28;
      const highwayTop = stripY + stripH + 8;

      const basePianoH = Math.max(122, Math.min(205, Math.floor(h * 0.255)));
      const isPortrait = window.innerHeight > window.innerWidth;
      const maxPortraitPianoH = Math.max(basePianoH, h - highwayTop - 165);
      const pianoH = isPortrait
        ? Math.min(Math.round(basePianoH * 2.5), maxPortraitPianoH)
        : basePianoH;

      const bottomPad = isPortrait ? 6 : 10;
      const pianoY = h - pianoH - bottomPad;
      const feltH = 12;
      const hitY = pianoY - feltH * 0.5;
      const blackH = Math.floor(pianoH * 0.615);

      this.geom = {
        w,
        h,
        boardX,
        boardW,
        laneW: boardW / 10,
        whiteW: boardW / 6,
        stripY,
        stripH,
        highwayTop,
        feltH,
        hitY,
        pianoY,
        pianoH,
        blackH
      };
    }

    /**
     * Realistic piano key hit-testing:
     * 1. Check elevated black keys first (exact Steinway rectangles)
     * 2. Check full-width white keys below/around black keys
     * 3. Allow tapping in the lower highway zone (maps to 10 vertical lanes)
     */
    _hitTestCanvas(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const g = this.geom;

      if (x < g.boardX || x > g.boardX + g.boardW) return -1;
      const relX = x - g.boardX;

      // Inside realistic piano keyboard area
      if (y >= g.pianoY - 24 && y <= g.pianoY + g.pianoH + 10) {
        // 1. Check Black Keys first (they sit physically above white keys!)
        if (y >= g.pianoY - 12 && y <= g.pianoY + g.blackH + 4) {
          for (let i = 0; i < FINGER_LANES.length; i++) {
            if (FINGER_LANES[i].keyType !== 'black') continue;
            const bx = i * g.laneW;
            if (relX >= bx - 2 && relX <= bx + g.laneW + 2) {
              return i;
            }
          }
        }
        // 2. Check 6 White Keys across full white-key width
        const whiteSlot = Math.max(0, Math.min(5, Math.floor(relX / g.whiteW)));
        const foundWhite = FINGER_LANES.findIndex((l) => l.whiteSlot === whiteSlot);
        if (foundWhite !== -1) return foundWhite;
      }

      // Lower highway touch strip fallback for fast tablet play
      if (y >= g.hitY - 110 && y < g.pianoY - 24) {
        return Math.max(0, Math.min(9, Math.floor(relX / g.laneW)));
      }

      return -1;
    }

    start(piece, config) {
      this.stop();
      this.audio.stopPreview();
      const ctx = this.audio.ensureContext();
      this.piece = piece;
      this.config = { ...this.config, ...config };

      const rate = this.config.tempoRate || 1.0;
      const effectiveBpm = piece.bpm * rate;
      const secPerBeat = 60 / effectiveBpm;
      this.leadInSec = Math.max(1.5, piece.beatsPerBar * secPerBeat);

      // Build runtime note list scaled by tempoRate
      this.notes = piece.notes.map((n) => {
        const isPlayable =
          !this.config.autoPlay &&
          (this.config.handMode === 'both' ||
            (this.config.handMode === 'right' && n.hand === 'R') ||
            (this.config.handMode === 'left' && n.hand === 'L'));

        return {
          ...n,
          time: n.time / rate,
          duration: n.duration / rate,
          holdDuration: (n.holdDuration || 0) / rate,
          playable: isPlayable,
          state: 'pending', // 'pending' | 'holding' | 'hit' | 'missed' | 'autoDone'
          holdEndTime: (n.time + (n.holdDuration || 0)) / rate,
          autoReleaseAt: -1
        };
      });

      this.stats = this._createEmptyStats();
      this.notes.forEach((n) => {
        if (n.playable) {
          this.stats.totalPlayable++;
          if (n.hand === 'L') this.stats.lhTotal++;
          else this.stats.rhTotal++;
        }
      });

      const last = this.notes[this.notes.length - 1];
      this.songEndTime = last
        ? last.time + Math.max(last.duration, last.holdDuration || 0) + 1.5
        : 10;

      this.keyDown.fill(false);
      this.keyPressAnim.fill(0);
      this.keyFlash.fill(0);
      this.activePointers.clear();
      this.active88.clear();
      this.particles = [];
      this.judgeBanner = null;
      this.lastCountBeat = -1;

      this.startAudioTime = (ctx ? ctx.currentTime : performance.now() / 1000) + this.leadInSec;
      this.pausedAccumSec = 0;
      this.paused = false;
      this.running = true;
      this.songTime = -this.leadInSec;

      this.resize();
      this._emitHud();
      this.lastFrameTs = performance.now();
      this.rafId = requestAnimationFrame((ts) => this._loop(ts));
    }

    /**
     * Safely release all active touch pointers, pointer captures, and keyboard states.
     * Prevents stuck keys/touches when the screen locks, app backgrounds, or focus is lost.
     */
    releaseAllInputs() {
      for (const pointerId of this.activePointers.keys()) {
        try {
          if (this.canvas.hasPointerCapture?.(pointerId)) {
            this.canvas.releasePointerCapture(pointerId);
          }
        } catch (_) {}
      }
      this.activePointers.clear();

      for (let i = 0; i < this.keyDown.length; i++) {
        this.keyDown[i] = false;
        this.keyPressAnim[i] = 0;
        this.keyFlash[i] = 0;
      }

      if (this.notes && this.notes.length) {
        for (let i = 0; i < this.notes.length; i++) {
          if (this.notes[i].state === 'holding') {
            this.notes[i].state = 'hit';
          }
        }
      }
    }

    stop() {
      this.running = false;
      this.paused = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.releaseAllInputs();
    }

    pause(reason = 'manual') {
      this.releaseAllInputs();
      if (!this.running || this.paused) return false;
      this.paused = true;
      this.pauseStartAudioTime = this._nowAudio();
      this.audio.stopAllVoices?.();
      if (reason === 'background' || reason === 'blur') {
        this.audio.suspend?.();
      }
      if (this.callbacks.onPauseChange) this.callbacks.onPauseChange(true, reason);
      return true;
    }

    resume() {
      if (!this.running || !this.paused) return false;
      this.releaseAllInputs();
      this.audio.resume?.();
      const now = this._nowAudio();
      this.pausedAccumSec += Math.max(0, now - this.pauseStartAudioTime);
      this.paused = false;
      this.lastFrameTs = performance.now();
      this.resize();
      if (this.callbacks.onPauseChange) this.callbacks.onPauseChange(false, 'resume');
      return true;
    }

    togglePause() {
      if (!this.running) return;
      if (!this.paused) {
        this.pause('manual');
      } else {
        this.resume();
      }
    }

    _nowAudio() {
      return this.audio.ctx ? this.audio.ctx.currentTime : performance.now() / 1000;
    }

    _getSongTime() {
      const now = this.paused ? this.pauseStartAudioTime : this._nowAudio();
      const offsetSec = (this.config.offsetMs || 0) / 1000;
      return now - this.startAudioTime - this.pausedAccumSec + offsetSec;
    }

    _triggerNoteSound(note, velocityScale = 1.0) {
      const midis = note.chordMidi && note.chordMidi.length ? note.chordMidi : [note.midi];
      const dur = Math.max(0.22, note.holdDuration || note.duration);
      this.audio.playChord(midis, (note.velocity || 0.78) * velocityScale, dur, null, {
        staccato: note.staccato
      });
      midis.forEach((m) => {
        this.active88.set(m, { hand: note.hand, intensity: 1.0 });
      });
    }

    _handleLanePress(laneIdx) {
      this.keyDown[laneIdx] = true;
      if (this.config.autoPlay) return;

      const t = this._getSongTime();
      // Find closest pending playable note in this lane within hit window
      let best = null;
      let bestAbs = Infinity;
      for (let i = 0; i < this.notes.length; i++) {
        const n = this.notes[i];
        if (!n.playable || n.state !== 'pending' || n.lane !== laneIdx) continue;
        const diff = t - n.time; // negative = early (FAST), positive = late (SLOW)
        const abs = Math.abs(diff);
        if (abs <= TIMING.good && abs < bestAbs) {
          best = n;
          bestAbs = abs;
        }
        if (n.time - t > TIMING.good + 0.05) break;
      }

      if (best) {
        const diff = t - best.time;
        let kind = 'GOOD';
        let velScale = 0.85;
        if (bestAbs <= TIMING.perfect) {
          kind = 'PERFECT';
          velScale = 1.05;
        } else if (bestAbs <= TIMING.great) {
          kind = 'GREAT';
          velScale = 0.96;
        }

        if (best.holdDuration > 0.15) {
          best.state = 'holding';
        } else {
          best.state = 'hit';
        }

        this._triggerNoteSound(best, velScale);
        this._registerJudgement(kind, diff, best);
        this.keyFlash[laneIdx] = 1.0;
        this._spawnHitParticles(laneIdx, kind);
      } else {
        // Free-play tactile feedback if pressed outside a note window (gentle scale note)
        const fallbackMidis = [48, 50, 52, 53, 55, 60, 62, 64, 65, 67];
        this.audio.playSoftKeyTap(fallbackMidis[laneIdx]);
        this.keyFlash[laneIdx] = 0.35;
      }
    }

    _handleLaneRelease(laneIdx) {
      this.keyDown[laneIdx] = false;
      if (this.config.autoPlay) return;

      const t = this._getSongTime();
      // Complete any holding note on this lane
      for (let i = 0; i < this.notes.length; i++) {
        const n = this.notes[i];
        if (n.state === 'holding' && n.lane === laneIdx) {
          n.state = 'hit';
          // Small bonus if released close to the end of hold
          if (Math.abs(t - n.holdEndTime) <= 0.22) {
            this.stats.score += 150 * (this.stats.virtuosoActive ? 2 : 1);
          }
        }
      }
    }

    _registerJudgement(kind, diffSec, note) {
      const st = this.stats;
      st.judgedCount++;

      const timingTag =
        kind === 'PERFECT' || kind === 'MISS'
          ? ''
          : diffSec < 0
            ? 'FAST'
            : 'SLOW';

      if (kind === 'MISS') {
        st.miss++;
        st.combo = 0;
        st.hp = Math.max(0, st.hp - 6.5);
        st.resonance = Math.max(0, st.resonance - 12);
        if (st.resonance < 15) st.virtuosoActive = false;
      } else {
        if (note.hand === 'L') st.lhHit++;
        else st.rhHit++;

        st.combo++;
        if (st.combo > st.maxCombo) st.maxCombo = st.combo;

        let basePts = 1000;
        let accWeight = 1.0;
        let hpDelta = 2.0;
        let resDelta = 4.5;

        if (kind === 'PERFECT') {
          st.perfect++;
        } else if (kind === 'GREAT') {
          st.great++;
          basePts = 750;
          accWeight = 0.80;
          hpDelta = 1.2;
          resDelta = 3.0;
        } else {
          st.good++;
          basePts = 420;
          accWeight = 0.50;
          hpDelta = 0.4;
          resDelta = 1.2;
        }

        st.accuracySum += accWeight;
        st.hp = Math.min(100, st.hp + hpDelta);

        if (!st.virtuosoActive) {
          st.resonance = Math.min(100, st.resonance + resDelta);
          if (st.resonance >= 100) {
            st.virtuosoActive = true;
          }
        }

        const comboMult = 1 + Math.min(0.6, Math.floor(st.combo / 15) * 0.1);
        const virtuosoMult = st.virtuosoActive ? 2 : 1;
        st.score += Math.round(basePts * comboMult * virtuosoMult);
      }

      this.judgeBanner = {
        kind,
        timingTag,
        age: 0,
        combo: st.combo
      };
      this._emitHud();
    }

    _spawnHitParticles(laneIdx, kind) {
      const g = this.geom;
      const cx = g.boardX + (laneIdx + 0.5) * g.laneW;
      const cy = g.hitY;
      const style = LANE_STYLES[laneIdx];
      const count = kind === 'PERFECT' ? 14 : kind === 'GREAT' ? 9 : 5;

      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.12 - Math.random() * Math.PI * 0.76;
        const spd = 70 + Math.random() * (kind === 'PERFECT' ? 210 : 140);
        this.particles.push({
          x: cx + (Math.random() - 0.5) * g.laneW * 0.55,
          y: cy,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          size: 2.2 + Math.random() * 3.4,
          life: 1.0,
          decay: 1.7 + Math.random() * 1.1,
          color: kind === 'PERFECT' && i % 3 === 0 ? '#fff3cc' : style.top
        });
      }
    }

    _emitHud() {
      if (!this.callbacks.onHudUpdate) return;
      const st = this.stats;
      const acc = st.judgedCount > 0 ? (st.accuracySum / st.judgedCount) * 100 : 100;
      const progress = Math.max(0, Math.min(1, this.songTime / Math.max(1, this.songEndTime - 0.8)));
      this.callbacks.onHudUpdate({
        score: st.score,
        combo: st.combo,
        maxCombo: st.maxCombo,
        accuracy: acc,
        hp: st.hp,
        resonance: st.resonance,
        virtuosoActive: st.virtuosoActive,
        progress
      });
    }

    _finishSong() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      const st = this.stats;
      const total = Math.max(1, st.judgedCount);
      const accuracy = st.judgedCount > 0 ? (st.accuracySum / total) * 100 : 100;
      let grade = 'D';
      if (accuracy >= 97 && st.miss === 0) grade = 'S+';
      else if (accuracy >= 93) grade = 'S';
      else if (accuracy >= 86) grade = 'A';
      else if (accuracy >= 76) grade = 'B';
      else if (accuracy >= 65) grade = 'C';

      const result = {
        pieceId: this.piece.id,
        pieceTitle: this.piece.title,
        curriculum: this.piece.curriculum,
        handMode: this.config.handMode,
        tempoRate: this.config.tempoRate,
        autoPlay: this.config.autoPlay,
        score: st.score,
        maxCombo: st.maxCombo,
        accuracy,
        grade,
        perfect: st.perfect,
        great: st.great,
        good: st.good,
        miss: st.miss,
        fullCombo: st.miss === 0 && st.totalPlayable > 0,
        allPerfect: st.miss === 0 && st.great === 0 && st.good === 0 && st.totalPlayable > 0,
        lhAcc: st.lhTotal > 0 ? Math.round((st.lhHit / st.lhTotal) * 100) : null,
        rhAcc: st.rhTotal > 0 ? Math.round((st.rhHit / st.rhTotal) * 100) : null
      };

      if (this.callbacks.onFinish) this.callbacks.onFinish(result);
    }

    _loop(ts) {
      if (!this.running) return;
      const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastFrameTs) / 1000));
      this.lastFrameTs = ts;

      if (!this.paused) {
        this._update(dt);
      }
      this._render();

      if (this.running) {
        this.rafId = requestAnimationFrame((nextTs) => this._loop(nextTs));
      }
    }

    _update(dt) {
      const t = this._getSongTime();
      this.songTime = t;

      // Count-in concert metronome ticks during lead-in
      if (t < 0 && this.piece) {
        const effectiveBpm = this.piece.bpm * (this.config.tempoRate || 1.0);
        const secPerBeat = 60 / effectiveBpm;
        const beatsLeft = Math.ceil(-t / secPerBeat);
        if (beatsLeft !== this.lastCountBeat && beatsLeft >= 1 && beatsLeft <= this.piece.beatsPerBar) {
          this.lastCountBeat = beatsLeft;
          this.audio.playMetronome(beatsLeft === this.piece.beatsPerBar);
        }
      }

      // Virtuoso resonance drain while active
      if (this.stats.virtuosoActive && t >= 0) {
        this.stats.resonance = Math.max(0, this.stats.resonance - dt * 11.5);
        if (this.stats.resonance <= 0) {
          this.stats.virtuosoActive = false;
        }
      }

      // Process notes (auto-play, duet accompaniment hand, hold completion, misses)
      for (let i = 0; i < this.notes.length; i++) {
        const n = this.notes[i];

        // Auto-played notes (Auto Play mode OR non-selected accompaniment hand)
        if (!n.playable && n.state === 'pending' && t >= n.time) {
          n.state = 'autoDone';
          this._triggerNoteSound(n, this.config.autoPlay ? 1.0 : 0.86);
          this.keyFlash[n.lane] = this.config.autoPlay ? 0.95 : 0.65;
          n.autoReleaseAt = t + Math.min(0.32, Math.max(0.11, n.holdDuration || n.duration * 0.7));
          if (this.config.autoPlay) {
            this._spawnHitParticles(n.lane, 'PERFECT');
          }
          continue;
        }

        // Complete sustained hold notes automatically when their tail passes the hit line
        if (n.state === 'holding') {
          if (this.keyDown[n.lane]) {
            this.keyFlash[n.lane] = Math.max(this.keyFlash[n.lane], 0.55);
          }
          if (t >= n.holdEndTime) {
            n.state = 'hit';
            this.stats.score += 180 * (this.stats.virtuosoActive ? 2 : 1);
            this._spawnHitParticles(n.lane, 'PERFECT');
          }
          continue;
        }

        // Missed playable notes
        if (n.playable && n.state === 'pending' && t - n.time > TIMING.miss) {
          n.state = 'missed';
          if (!this.config.muteOnMiss) {
            this._triggerNoteSound(n, 0.34);
          }
          this._registerJudgement('MISS', TIMING.miss, n);
        }
      }

      // Smooth key press animations (including visual press during auto-play / accompaniment)
      const autoPressed = new Array(10).fill(false);
      for (let i = 0; i < this.notes.length; i++) {
        const n = this.notes[i];
        if (n.state === 'autoDone' && t <= n.autoReleaseAt) {
          autoPressed[n.lane] = true;
        }
      }

      for (let i = 0; i < 10; i++) {
        const targetPress = this.keyDown[i] || autoPressed[i] ? 1 : 0;
        this.keyPressAnim[i] += (targetPress - this.keyPressAnim[i]) * Math.min(1, dt * 28);
        this.keyFlash[i] = Math.max(0, this.keyFlash[i] - dt * 3.4);
      }

      // Decay 88-key live overview strip
      for (const [midi, info] of this.active88.entries()) {
        info.intensity -= dt * 2.1;
        if (info.intensity <= 0) this.active88.delete(midi);
      }

      // Update judgement banner
      if (this.judgeBanner) {
        this.judgeBanner.age += dt;
        if (this.judgeBanner.age > 0.72) this.judgeBanner = null;
      }

      // Update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 420 * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      this._emitHud();

      if (t >= this.songEndTime) {
        this._finishSong();
      }
    }

    _render() {
      const ctx = this.ctx;
      const g = this.geom;

      // Concert Hall Dark Ebony Background
      const bgGrad = ctx.createLinearGradient(0, 0, 0, g.h);
      bgGrad.addColorStop(0, '#0a090f');
      bgGrad.addColorStop(0.65, '#13101a');
      bgGrad.addColorStop(1, '#09080c');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, g.w, g.h);

      // Subtle warm golden stage aura behind the piano
      const stageGlow = ctx.createRadialGradient(
        g.w * 0.5, g.hitY, 20,
        g.w * 0.5, g.hitY, g.boardW * 0.65
      );
      stageGlow.addColorStop(
        0,
        this.stats.virtuosoActive ? 'rgba(245, 198, 92, 0.16)' : 'rgba(220, 174, 96, 0.08)'
      );
      stageGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = stageGlow;
      ctx.fillRect(0, 0, g.w, g.h);

      this._render88KeyStrip(ctx, g);
      this._renderHighway(ctx, g);
      this._renderNotes(ctx, g);
      this._renderFallboardAndFelt(ctx, g);
      this._renderRealisticPianoKeyboard(ctx, g);
      this._renderParticles(ctx);
      this._renderOverlays(ctx, g);
    }

    /**
     * Sleek 88-Key Concert Grand Pitch Visualizer at top of playfield
     * Shows the REAL classical pitches sounding across A0..C8!
     */
    _render88KeyStrip(ctx, g) {
      const x0 = g.boardX;
      const y0 = g.stripY;
      const w = g.boardW;
      const h = g.stripH;

      // Ebony bezel
      roundedRect(ctx, x0 - 2, y0 - 2, w + 4, h + 4, 6);
      ctx.fillStyle = '#18151f';
      ctx.fill();
      ctx.strokeStyle = 'rgba(232, 188, 102, 0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // 52 white keys across A0 (21) .. C8 (108)
      const whiteCount = 52;
      const ww = w / whiteCount;
      const isBlackPitch = [false, true, false, true, false, false, true, false, true, false, true, false];

      let whiteIdx = 0;
      const whitePosByMidi = {};

      // Draw white mini-keys
      for (let m = 21; m <= 108; m++) {
        if (isBlackPitch[m % 12]) continue;
        const kx = x0 + whiteIdx * ww;
        whitePosByMidi[m] = kx;
        const act = this.active88.get(m);
        if (act) {
          ctx.fillStyle = act.hand === 'L'
            ? `rgba(110, 200, 255, ${0.4 + act.intensity * 0.6})`
            : `rgba(255, 212, 118, ${0.4 + act.intensity * 0.6})`;
        } else {
          ctx.fillStyle = m === 60 ? '#e6decb' : '#cfc7b6';
        }
        ctx.fillRect(kx + 0.4, y0, Math.max(1, ww - 0.8), h);
        whiteIdx++;
      }

      // Draw black mini-keys on top
      const bh = h * 0.62;
      const bw = ww * 0.64;
      for (let m = 21; m <= 108; m++) {
        if (!isBlackPitch[m % 12]) continue;
        const prevWhiteX = whitePosByMidi[m - 1];
        if (prevWhiteX === undefined) continue;
        const kx = prevWhiteX + ww - bw * 0.5;
        const act = this.active88.get(m);
        if (act) {
          ctx.fillStyle = act.hand === 'L'
            ? `rgba(74, 140, 255, ${0.5 + act.intensity * 0.5})`
            : `rgba(238, 130, 62, ${0.5 + act.intensity * 0.5})`;
        } else {
          ctx.fillStyle = '#14131a';
        }
        ctx.fillRect(kx, y0, bw, bh);
      }
    }

    /**
     * 10-Lane Piano Highway with recessed black-key tracks, measure barlines & center hand split
     */
    _renderHighway(ctx, g) {
      const top = g.highwayTop;
      const bottom = g.hitY;
      const height = bottom - top;

      // Wooden piano cheek frames on left & right edges
      const cheekW = Math.min(12, Math.max(6, (g.w - g.boardW) * 0.25));
      ctx.fillStyle = '#1b141a';
      ctx.fillRect(g.boardX - cheekW, top, cheekW, g.pianoY + g.pianoH - top);
      ctx.fillRect(g.boardX + g.boardW, top, cheekW, g.pianoY + g.pianoH - top);

      // Gold edge trim
      ctx.fillStyle = 'rgba(232, 188, 102, 0.35)';
      ctx.fillRect(g.boardX - 1.5, top, 1.5, height);
      ctx.fillRect(g.boardX + g.boardW, top, 1.5, height);

      // Lane backgrounds (matching White vs Black key tactile contrast!)
      for (let i = 0; i < 10; i++) {
        const lane = FINGER_LANES[i];
        const lx = g.boardX + i * g.laneW;
        const isBlack = lane.keyType === 'black';

        ctx.fillStyle = isBlack
          ? 'rgba(8, 8, 13, 0.88)'
          : 'rgba(255, 248, 232, 0.045)';
        ctx.fillRect(lx, top, g.laneW, height);

        // Subtle lane divider
        ctx.fillStyle = 'rgba(255, 245, 224, 0.06)';
        ctx.fillRect(lx, top, 1, height);

        // Spotlight beam when key is pressed or flashed
        const glowAmt = Math.max(this.keyPressAnim[i] * 0.85, this.keyFlash[i]);
        if (glowAmt > 0.02) {
          const st = LANE_STYLES[i];
          const beamGrad = ctx.createLinearGradient(0, bottom, 0, top + height * 0.12);
          beamGrad.addColorStop(0, st.beam);
          beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.save();
          ctx.globalAlpha = Math.min(1, glowAmt);
          ctx.fillStyle = beamGrad;
          ctx.fillRect(lx + 1, top, g.laneW - 2, height);
          ctx.restore();
        }
      }

      // Golden Center Hand Divider (between Left Thumb L1 and Right Thumb R1)
      const midX = g.boardX + g.boardW * 0.5;
      const midGrad = ctx.createLinearGradient(0, top, 0, bottom);
      midGrad.addColorStop(0, 'rgba(232, 188, 102, 0.14)');
      midGrad.addColorStop(0.5, 'rgba(232, 188, 102, 0.45)');
      midGrad.addColorStop(1, 'rgba(232, 188, 102, 0.72)');
      ctx.fillStyle = midGrad;
      ctx.fillRect(midX - 1, top, 2, height);

      // Subtle LH / RH watermarks near top of highway
      ctx.save();
      ctx.font = '600 11px "Pretendard", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(130, 206, 255, 0.36)';
      ctx.fillText('LEFT HAND · 왼손', g.boardX + g.boardW * 0.25, top + 18);
      ctx.fillStyle = 'rgba(255, 214, 128, 0.36)';
      ctx.fillText('RIGHT HAND · 오른손', g.boardX + g.boardW * 0.75, top + 18);
      ctx.restore();

      // Scrolling Measure & Beat Grid Lines
      if (this.piece) {
        const pxPerSec = this._getPxPerSec();
        const effectiveBpm = this.piece.bpm * (this.config.tempoRate || 1.0);
        const secPerBeat = 60 / effectiveBpm;
        const bpb = this.piece.beatsPerBar || 4;

        const minBeat = Math.max(0, Math.floor((this.songTime - 0.3) / secPerBeat));
        const maxBeat = Math.ceil((this.songTime + height / pxPerSec + 0.3) / secPerBeat);

        for (let b = minBeat; b <= maxBeat; b++) {
          const bt = b * secPerBeat;
          const y = bottom - (bt - this.songTime) * pxPerSec;
          if (y < top || y > bottom) continue;
          const isBar = b % bpb === 0;
          ctx.fillStyle = isBar
            ? 'rgba(240, 206, 134, 0.20)'
            : 'rgba(255, 255, 255, 0.05)';
          ctx.fillRect(g.boardX, Math.round(y), g.boardW, isBar ? 1.5 : 1);
        }
      }
    }

    _getPxPerSec() {
      const highwayH = Math.max(200, this.geom.hitY - this.geom.highwayTop);
      return highwayH * 0.56 * (this.config.speed || 1.45);
    }

    _renderNotes(ctx, g) {
      const top = g.highwayTop;
      const bottom = g.hitY;
      const pxPerSec = this._getPxPerSec();
      const noteH = Math.max(16, Math.min(26, g.laneW * 0.32));

      ctx.save();
      ctx.beginPath();
      ctx.rect(g.boardX, top, g.boardW, bottom - top + 6);
      ctx.clip();

      for (let i = 0; i < this.notes.length; i++) {
        const n = this.notes[i];
        if (n.state === 'hit' || n.state === 'autoDone') continue;

        const headY = bottom - (n.time - this.songTime) * pxPerSec;
        const tailLen = n.holdDuration > 0.15 ? n.holdDuration * pxPerSec : 0;
        const topY = headY - tailLen - noteH;

        if (headY < top - 40) break; // sorted chronologically; remaining notes are above viewport
        if (topY > bottom + 30) continue;

        const lane = FINGER_LANES[n.lane];
        const isBlack = lane.keyType === 'black';
        const style = LANE_STYLES[n.lane];

        const padX = isBlack ? g.laneW * 0.11 : g.laneW * 0.07;
        const nx = g.boardX + n.lane * g.laneW + padX;
        const nw = g.laneW - padX * 2;

        const isGhostAccomp = !this.config.autoPlay && !n.playable;
        const alpha = n.state === 'missed' ? 0.28 : (isGhostAccomp ? 0.40 : 1.0);
        ctx.globalAlpha = alpha;

        // Sustain / Hold ribbon tail
        if (tailLen > 4) {
          const clampedBottom = n.state === 'holding' ? Math.min(headY, bottom) : headY;
          const tailTop = headY - tailLen;
          const ribbonH = Math.max(0, clampedBottom - tailTop);
          if (ribbonH > 0) {
            const rw = nw * 0.56;
            const rx = nx + (nw - rw) * 0.5;
            const rGrad = ctx.createLinearGradient(rx, tailTop, rx, clampedBottom);
            rGrad.addColorStop(0, style.bottom);
            rGrad.addColorStop(1, style.top);
            roundedRect(ctx, rx, tailTop, rw, ribbonH, rw * 0.35);
            ctx.fillStyle = rGrad;
            ctx.fill();
            ctx.strokeStyle = style.border;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }

        // Sculpted Piano Note Head
        const drawY = n.state === 'holding' ? bottom - noteH * 0.5 : headY - noteH;
        const nGrad = ctx.createLinearGradient(nx, drawY, nx, drawY + noteH);
        nGrad.addColorStop(0, style.top);
        nGrad.addColorStop(1, style.bottom);

        roundedRect(ctx, nx, drawY, nw, noteH, 6);
        ctx.fillStyle = nGrad;
        ctx.fill();

        // Crisp border & glossy specular highlight
        ctx.strokeStyle = style.border;
        ctx.lineWidth = isBlack ? 1.6 : 1.1;
        ctx.stroke();

        // Black-key subtle top dark crown strip so players immediately spot raised black-key notes!
        if (isBlack) {
          roundedRect(ctx, nx + 4, drawY + 2.5, nw - 8, 3.2, 1.5);
          ctx.fillStyle = 'rgba(10, 10, 18, 0.55)';
          ctx.fill();
        } else {
          roundedRect(ctx, nx + 4, drawY + 2.5, nw - 8, 3, 1.5);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
          ctx.fill();
        }

        // Note label (Real Musical Pitch or Classical Finger 1..5)
        if (this.config.noteLabelMode !== 'none' && nw >= 22) {
          const label = this.config.noteLabelMode === 'pitch'
            ? n.noteName
            : String(n.finger);
          ctx.fillStyle = style.text;
          ctx.font = `700 ${Math.max(10, Math.min(13, Math.floor(nw * 0.28)))}px "Pretendard", system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, nx + nw * 0.5, drawY + noteH * 0.56);
        }
      }

      ctx.restore();
    }

    /**
     * Ebony Fallboard Lip + Crimson Velvet Felt Strip (Hit Judgment Line)
     */
    _renderFallboardAndFelt(ctx, g) {
      const feltTop = g.pianoY - g.feltH;

      // Subtle glowing judgment bar right along the crimson felt
      const feltGrad = ctx.createLinearGradient(0, feltTop, 0, g.pianoY + 2);
      feltGrad.addColorStop(0, '#4f0c18');
      feltGrad.addColorStop(0.45, '#a81e34');
      feltGrad.addColorStop(1, '#5d0d1c');
      ctx.fillStyle = feltGrad;
      ctx.fillRect(g.boardX, feltTop, g.boardW, g.feltH + 2);

      // Burnished gold judgment hairline
      ctx.fillStyle = this.stats.virtuosoActive ? '#ffe694' : 'rgba(242, 200, 114, 0.85)';
      ctx.fillRect(g.boardX, feltTop - 1, g.boardW, 2);

      // Active lane flare sparks right on the judgment felt
      for (let i = 0; i < 10; i++) {
        if (this.keyFlash[i] <= 0.04) continue;
        const lx = g.boardX + i * g.laneW;
        const st = LANE_STYLES[i];
        ctx.save();
        ctx.globalAlpha = this.keyFlash[i];
        ctx.fillStyle = st.top;
        ctx.shadowColor = st.glow;
        ctx.shadowBlur = 14;
        ctx.fillRect(lx + 2, feltTop - 2, g.laneW - 4, g.feltH + 3);
        ctx.restore();
      }
    }

    /**
     * Museum-Grade Realistic 3D Grand Piano Keyboard
     * 6 Ivory White Keys + 4 Ebony Black Keys in exact Steinway proportions:
     *   LH: White(L5) [Black(L4)] White(L3) [Black(L2)] White(L1)
     *   RH: White(R1) [Black(R2)] White(R3) [Black(R4)] White(R5)
     */
    _renderRealisticPianoKeyboard(ctx, g) {
      const y0 = g.pianoY;
      const h = g.pianoH;
      const blackH = g.blackH;
      const whiteGap = 2.2;

      // Dark keybed shadow beneath keys
      ctx.fillStyle = '#070609';
      ctx.fillRect(g.boardX - 2, y0, g.boardW + 4, h + 6);

      // --- 1. Draw 6 Ivory White Keys ---
      FINGER_LANES.forEach((lane, laneIdx) => {
        if (lane.keyType !== 'white') return;
        const press = this.keyPressAnim[laneIdx];
        const flash = this.keyFlash[laneIdx];
        const style = LANE_STYLES[laneIdx];

        const wx = g.boardX + lane.whiteSlot * g.whiteW + whiteGap * 0.5;
        const ww = g.whiteW - whiteGap;
        const dip = press * 5.5;
        const lipH = Math.max(4, 11 - press * 5);
        const bodyH = h - lipH;

        // 3D Front vertical face (ivory underside lip)
        roundedRect(ctx, wx, y0 + dip + bodyH - 4, ww, lipH + 4, 5);
        ctx.fillStyle = press > 0.2 ? '#b8ae9b' : '#cfc5b0';
        ctx.fill();

        // Main Ivory Key Top Surface
        const wGrad = ctx.createLinearGradient(wx, y0 + dip, wx, y0 + dip + bodyH);
        if (press > 0.08 || flash > 0.08) {
          const tint = lane.hand === 'L' ? '#dff2ff' : '#fff2d2';
          wGrad.addColorStop(0, '#eae3d2');
          wGrad.addColorStop(0.28, tint);
          wGrad.addColorStop(1, lane.hand === 'L' ? '#cbe7ff' : '#fce3b0');
        } else {
          wGrad.addColorStop(0, '#ebe5d7');
          wGrad.addColorStop(0.08, '#fdfbf6');
          wGrad.addColorStop(0.86, '#f6f1e6');
          wGrad.addColorStop(1, '#e6decb');
        }
        roundedRect(ctx, wx, y0 + dip, ww, bodyH, 5);
        ctx.fillStyle = wGrad;
        ctx.fill();

        // Subtle shadow from crimson fallboard onto top of white key
        const topSh = ctx.createLinearGradient(0, y0 + dip, 0, y0 + dip + 14);
        topSh.addColorStop(0, 'rgba(0, 0, 0, 0.26)');
        topSh.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = topSh;
        ctx.fillRect(wx + 1, y0 + dip, ww - 2, 14);

        // Colored accent glow strip at bottom edge when hit
        if (flash > 0.05 || press > 0.1) {
          ctx.save();
          ctx.globalAlpha = Math.max(flash * 0.8, press * 0.5);
          ctx.fillStyle = style.top;
          roundedRect(ctx, wx + 4, y0 + dip + bodyH - 8, ww - 8, 5, 2.5);
          ctx.fill();
          ctx.restore();
        }

        // Subtle hairline border
        roundedRect(ctx, wx, y0 + dip, ww, bodyH, 5);
        ctx.strokeStyle = 'rgba(80, 72, 60, 0.24)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Clean label in lower white-key apron (never 0..9!)
        this._renderKeyCapLabel(ctx, laneIdx, wx + ww * 0.5, y0 + dip + blackH + (bodyH - blackH) * 0.52, false, press);
      });

      // Subtle Center Hand Seam Accent between White 2 (L1) and White 3 (R1)
      const centerX = g.boardX + g.boardW * 0.5;
      ctx.fillStyle = 'rgba(220, 174, 86, 0.45)';
      ctx.fillRect(centerX - 1, y0, 2, h);

      // --- 2. Draw 4 Ebony Black Keys ON TOP (exact Steinway lane alignment!) ---
      FINGER_LANES.forEach((lane, laneIdx) => {
        if (lane.keyType !== 'black') return;
        const press = this.keyPressAnim[laneIdx];
        const flash = this.keyFlash[laneIdx];
        const style = LANE_STYLES[laneIdx];

        const bx = g.boardX + laneIdx * g.laneW + 1.5;
        const bw = g.laneW - 3;
        const dip = press * 4.5;
        const bh = blackH;
        const bevelBottom = Math.max(6, 14 - press * 5);

        // Cast drop shadow onto neighboring white keys
        roundedRect(ctx, bx + 2.5, y0 + 2, bw + 2, bh + 5 - press * 2, 5);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
        ctx.fill();

        // Outer Ebony Block Body
        const outerGrad = ctx.createLinearGradient(bx, y0 + dip, bx, y0 + dip + bh);
        outerGrad.addColorStop(0, '#191820');
        outerGrad.addColorStop(0.75, '#0f0e14');
        outerGrad.addColorStop(1, '#262530');
        roundedRect(ctx, bx, y0 + dip, bw, bh, 5);
        ctx.fillStyle = outerGrad;
        ctx.fill();

        // Inner Raised Satin Top Facet (signature 3D grand piano black key look!)
        const inset = Math.max(3.5, bw * 0.11);
        const topH = bh - bevelBottom;
        const topGrad = ctx.createLinearGradient(bx, y0 + dip, bx, y0 + dip + topH);
        if (press > 0.08 || flash > 0.08) {
          topGrad.addColorStop(0, lane.hand === 'L' ? '#2c4c96' : '#853c1e');
          topGrad.addColorStop(1, lane.hand === 'L' ? '#1b2c5c' : '#522210');
        } else {
          topGrad.addColorStop(0, '#363542');
          topGrad.addColorStop(0.18, '#23222b');
          topGrad.addColorStop(0.85, '#17161d');
          topGrad.addColorStop(1, '#2a2934');
        }
        roundedRect(ctx, bx + inset, y0 + dip + 2, bw - inset * 2, topH - 2, 3.5);
        ctx.fillStyle = topGrad;
        ctx.fill();

        // Glossy top-edge sheen along the angled front slope
        ctx.fillStyle = flash > 0.08 ? style.top : 'rgba(255, 255, 255, 0.13)';
        ctx.fillRect(bx + inset + 1, y0 + dip + topH - 2, bw - inset * 2 - 2, 2);

        // Glowing rim on press / hit
        roundedRect(ctx, bx, y0 + dip, bw, bh, 5);
        ctx.strokeStyle = (flash > 0.08 || press > 0.15)
          ? style.border
          : 'rgba(255, 245, 224, 0.14)';
        ctx.lineWidth = (flash > 0.08 || press > 0.15) ? 1.6 : 1;
        ctx.stroke();

        // Label cleanly inside black key face
        this._renderKeyCapLabel(ctx, laneIdx, bx + bw * 0.5, y0 + dip + topH * 0.62, true, press);
      });
    }

    _renderKeyCapLabel(ctx, laneIdx, cx, cy, isBlack, press) {
      const mode = this.config.keyLabelMode;
      if (mode === 'none') return;

      const lane = FINGER_LANES[laneIdx];
      const keyChar = this.config.keyLabels[laneIdx] || '';
      const fingerLabel = `${lane.hand}${lane.finger}`;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (mode === 'both') {
        ctx.font = `800 ${isBlack ? 13 : 15}px "Pretendard", system-ui, sans-serif`;
        ctx.fillStyle = isBlack
          ? (press > 0.2 ? '#ffffff' : 'rgba(246, 240, 228, 0.90)')
          : (press > 0.2 ? '#1c140a' : '#2f2922');
        ctx.fillText(keyChar, cx, cy - 7);

        ctx.font = `600 ${isBlack ? 9.5 : 10.5}px "Pretendard", system-ui, sans-serif`;
        ctx.fillStyle = lane.hand === 'L'
          ? (isBlack ? 'rgba(148, 212, 255, 0.85)' : '#2d6ea8')
          : (isBlack ? 'rgba(255, 206, 130, 0.88)' : '#a66b18');
        ctx.fillText(fingerLabel, cx, cy + 9);
      } else if (mode === 'keys') {
        ctx.font = `800 ${isBlack ? 13 : 16}px "Pretendard", system-ui, sans-serif`;
        ctx.fillStyle = isBlack ? 'rgba(246, 240, 228, 0.90)' : '#2f2922';
        ctx.fillText(keyChar, cx, cy);
      } else if (mode === 'finger') {
        ctx.font = `700 ${isBlack ? 12 : 14}px "Pretendard", system-ui, sans-serif`;
        ctx.fillStyle = lane.hand === 'L'
          ? (isBlack ? '#9cd8ff' : '#2567a3')
          : (isBlack ? '#ffd28a' : '#9c6212');
        ctx.fillText(fingerLabel, cx, cy);
      }

      ctx.restore();
    }

    _renderParticles(ctx) {
      if (!this.particles.length) return;
      ctx.save();
      for (const p of this.particles) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _renderOverlays(ctx, g) {
      const centerX = g.boardX + g.boardW * 0.5;
      const midY = g.highwayTop + (g.hitY - g.highwayTop) * 0.44;

      // Count-in Display
      if (this.songTime < 0 && this.piece) {
        const effectiveBpm = this.piece.bpm * (this.config.tempoRate || 1.0);
        const secPerBeat = 60 / effectiveBpm;
        const beatNum = Math.ceil(-this.songTime / secPerBeat);
        if (beatNum >= 1 && beatNum <= this.piece.beatsPerBar) {
          ctx.save();
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = '800 58px "Cinzel", Georgia, serif';
          ctx.fillStyle = 'rgba(250, 224, 152, 0.92)';
          ctx.shadowColor = 'rgba(240, 188, 86, 0.55)';
          ctx.shadowBlur = 22;
          ctx.fillText(String(beatNum), centerX, midY);

          ctx.shadowBlur = 0;
          ctx.font = '600 13px "Pretendard", system-ui, sans-serif';
          ctx.fillStyle = 'rgba(245, 236, 218, 0.72)';
          ctx.fillText(this.piece.title, centerX, midY + 46);
          ctx.restore();
        }
        return;
      }

      // Auto-Play Badge
      if (this.config.autoPlay) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = '700 12px "Pretendard", system-ui, sans-serif';
        ctx.fillStyle = 'rgba(245, 206, 120, 0.78)';
        ctx.fillText('AUTO PERFORMANCE · 자동 연주 감상 중', centerX, g.highwayTop + 36);
        ctx.restore();
      }

      // Live Judgement & Combo Display
      if (this.judgeBanner && !this.config.autoPlay) {
        const jb = this.judgeBanner;
        const alpha = Math.max(0, 1 - Math.max(0, jb.age - 0.36) / 0.36);
        const popScale = jb.age < 0.08 ? 0.82 + (jb.age / 0.08) * 0.24 : 1.0 + Math.max(0, 0.06 - (jb.age - 0.08) * 0.5);

        const colors = {
          PERFECT: '#ffe28c',
          GREAT: '#8ad4ff',
          GOOD: '#9be8b8',
          MISS: '#ff6e7f'
        };

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(centerX, midY);
        ctx.scale(popScale, popScale);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.font = '800 30px "Cinzel", Georgia, serif';
        ctx.fillStyle = colors[jb.kind] || '#ffffff';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
        ctx.shadowBlur = 12;
        ctx.fillText(jb.kind, 0, 0);

        if (jb.timingTag) {
          ctx.font = '700 11px "Pretendard", system-ui, sans-serif';
          ctx.fillStyle = jb.timingTag === 'FAST' ? '#7dd4ff' : '#ffb87a';
          ctx.fillText(jb.timingTag, 0, 22);
        }

        if (jb.combo >= 3) {
          ctx.font = '800 34px "Cinzel", Georgia, serif';
          ctx.fillStyle = this.stats.virtuosoActive ? '#ffe28c' : '#f7f3e8';
          ctx.fillText(`${jb.combo}`, 0, -42);
          ctx.font = '600 10px "Pretendard", system-ui, sans-serif';
          ctx.fillStyle = 'rgba(240, 206, 134, 0.80)';
          ctx.fillText(this.stats.virtuosoActive ? 'VIRTUOSO COMBO ×2' : 'COMBO', 0, -64);
        }

        ctx.restore();
      }
    }
  }

  global.PianoRhythmGame = PianoRhythmGame;
})(window);
