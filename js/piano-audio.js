// Concert Grand Piano Web Audio Synthesizer Engine
// Multi-harmonic acoustic piano model with hammer felt transient, inharmonic string stretch,
// register-dependent decay, stereo keyboard panning, and procedural concert hall reverb.

(function (global) {
  'use strict';

  const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const NOTE_INDEX_MAP = {
    C: 0, 'C#': 1, Db: 1,
    D: 2, 'D#': 3, Eb: 3,
    E: 4, Fb: 4, 'E#': 5,
    F: 5, 'F#': 6, Gb: 6,
    G: 7, 'G#': 8, Ab: 8,
    A: 9, 'A#': 10, Bb: 10,
    B: 11, Cb: 11, 'B#': 0
  };

  function noteNameToMidi(name) {
    if (typeof name === 'number') return name;
    const match = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(String(name).trim());
    if (!match) return 60;
    const letter = match[1].toUpperCase();
    const accidental = match[2] || '';
    const octave = parseInt(match[3], 10);
    const key = letter + accidental;
    const semitone = NOTE_INDEX_MAP[key];
    if (semitone === undefined) return 60;
    return (octave + 1) * 12 + semitone;
  }

  function midiToNoteName(midi, includeOctave = true) {
    const m = Math.max(0, Math.min(127, Math.round(midi)));
    const name = NOTE_NAMES[m % 12];
    if (!includeOctave) return name;
    const oct = Math.floor(m / 12) - 1;
    return `${name}${oct}`;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  class PianoAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.dryGain = null;
      this.wetGain = null;
      this.convolver = null;
      this.compressor = null;
      this.hammerBuffer = null;

      this.volume = 0.82;
      this.reverbMix = 0.24;
      this.activeVoices = [];
      this.maxVoices = 36;

      this.previewTimer = null;
      this.previewState = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx({ latencyHint: 'interactive' });

        // Warm acoustic soundboard EQ
        const lowBody = this.ctx.createBiquadFilter();
        lowBody.type = 'lowshelf';
        lowBody.frequency.value = 165;
        lowBody.gain.value = 2.4;

        const presence = this.ctx.createBiquadFilter();
        presence.type = 'peaking';
        presence.frequency.value = 2300;
        presence.Q.value = 0.9;
        presence.gain.value = 1.1;

        const airCut = this.ctx.createBiquadFilter();
        airCut.type = 'lowpass';
        airCut.frequency.value = 11500;
        airCut.Q.value = 0.5;

        // Mastering compressor to keep fortissimo chords silky & unclipped
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -12;
        this.compressor.knee.value = 14;
        this.compressor.ratio.value = 4;
        this.compressor.attack.value = 0.004;
        this.compressor.release.value = 0.16;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume;

        this.dryGain = this.ctx.createGain();
        this.dryGain.gain.value = 1.0;

        this.wetGain = this.ctx.createGain();
        this.wetGain.gain.value = this.reverbMix;

        this.convolver = this.ctx.createConvolver();
        this.convolver.buffer = this._createConcertHallImpulse(1.75);

        // Routing: voices -> voiceBus -> (dry + convolver*wet) -> EQ -> compressor -> master -> out
        this.voiceBus = this.ctx.createGain();
        this.voiceBus.gain.value = 0.9;

        this.voiceBus.connect(this.dryGain);
        this.voiceBus.connect(this.convolver);
        this.convolver.connect(this.wetGain);

        this.dryGain.connect(lowBody);
        this.wetGain.connect(lowBody);

        lowBody.connect(presence);
        presence.connect(airCut);
        airCut.connect(this.compressor);
        this.compressor.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this.hammerBuffer = this._createHammerNoiseBuffer(0.032);
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    _createConcertHallImpulse(durationSec) {
      const ctx = this.ctx;
      const sampleRate = ctx.sampleRate;
      const length = Math.floor(sampleRate * durationSec);
      const buffer = ctx.createBuffer(2, length, sampleRate);

      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < length; i++) {
          const t = i / sampleRate;
          // Early reflections + warm exponential tail
          const decay = Math.pow(1 - i / length, 2.7) * Math.exp(-t * 2.4);
          const white = Math.random() * 2 - 1;
          // Progressive high-frequency absorption like wood & velvet hall
          const alpha = Math.max(0.04, 0.34 * Math.exp(-t * 1.6));
          lp += alpha * (white - lp);
          data[i] = lp * decay * 0.52;
        }
        // Subtle early hall reflections
        const reflections = ch === 0 ? [0.017, 0.031, 0.052] : [0.021, 0.037, 0.059];
        reflections.forEach((delay, idx) => {
          const sampleIdx = Math.floor(delay * sampleRate);
          if (sampleIdx < length) {
            data[sampleIdx] += (0.24 / (idx + 1)) * (ch === 0 ? 1 : -1);
          }
        });
      }
      return buffer;
    }

    _createHammerNoiseBuffer(durationSec) {
      const ctx = this.ctx;
      const len = Math.max(64, Math.floor(ctx.sampleRate * durationSec));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 2.2);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      return buf;
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, v));
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
      }
    }

    setReverb(mix) {
      this.reverbMix = Math.max(0, Math.min(0.6, mix));
      if (this.wetGain && this.ctx) {
        this.wetGain.gain.setTargetAtTime(this.reverbMix, this.ctx.currentTime, 0.03);
      }
    }

    getCurrentTime() {
      const ctx = this.ensureContext();
      return ctx ? ctx.currentTime : 0;
    }

    stopAllVoices() {
      if (!this.ctx) {
        this.activeVoices = [];
        return;
      }
      const now = this.ctx.currentTime;
      const voices = this.activeVoices.splice(0, this.activeVoices.length);
      voices.forEach((v) => {
        try {
          v.env.gain.cancelScheduledValues(now);
          v.env.gain.setValueAtTime(Math.max(0.0001, v.env.gain.value), now);
          v.env.gain.linearRampToValueAtTime(0.0001, now + 0.025);
          v.stopAt(now + 0.03);
        } catch (_) {}
      });
    }

    suspend() {
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }

    resume() {
      if (this.ctx && (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted')) {
        this.ctx.resume().catch(() => {});
      }
    }

    _pruneVoices() {
      const now = this.ctx ? this.ctx.currentTime : 0;
      this.activeVoices = this.activeVoices.filter((v) => v.endTime > now);
      while (this.activeVoices.length >= this.maxVoices) {
        const oldest = this.activeVoices.shift();
        try {
          oldest.env.gain.cancelScheduledValues(now);
          oldest.env.gain.setValueAtTime(oldest.env.gain.value, now);
          oldest.env.gain.linearRampToValueAtTime(0.0001, now + 0.04);
          oldest.stopAt(now + 0.045);
        } catch (_) {}
      }
    }

    /**
     * Play a realistic Concert Grand Piano note at `when` (AudioContext time).
     */
    playMidi(midi, velocity = 0.78, duration = 0.65, when = null, options = {}) {
      const ctx = this.ensureContext();
      if (!ctx) return null;

      this._pruneVoices();

      const startTime = when !== null ? Math.max(ctx.currentTime, when) : ctx.currentTime;
      const clampedMidi = Math.max(21, Math.min(108, midi));
      const freq = midiToFreq(clampedMidi);
      const vel = Math.max(0.08, Math.min(1.0, velocity));
      const velCurve = Math.pow(vel, 1.35);

      // Register factor: 0 = bass (A0), 1 = treble (C8)
      const reg = (clampedMidi - 21) / 87;
      // Natural string ring time by register
      const naturalDecay = 3.2 - reg * 2.15;
      const holdDur = Math.max(0.12, Math.min(duration, 4.5));
      const releaseDur = options.staccato ? 0.09 : (0.24 + (1 - reg) * 0.24);
      const stopTime = startTime + holdDur + releaseDur + 0.06;

      // Inharmonicity stretch factor (real steel piano strings)
      const B = 0.00018 + reg * 0.00045;
      const stretched = (n) => freq * n * Math.sqrt(1 + B * n * n);

      // Dynamic filter (bright at attack, warmer as string decays)
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      const peakCutoff = Math.min(12500, freq * (3.2 + vel * 8.2 - reg * 2.4));
      const sustainCutoff = Math.max(380, freq * (1.85 + vel * 1.1));
      filter.Q.value = 0.7;
      filter.frequency.setValueAtTime(peakCutoff, startTime);
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(200, sustainCutoff),
        startTime + Math.min(0.85, naturalDecay * 0.45)
      );

      // Amplitude envelope
      const env = ctx.createGain();
      const baseAmp = (0.31 - reg * 0.07) * velCurve * (options.gainScale || 1.0);
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(baseAmp, startTime + 0.0045);
      // Fast hammer-bounce drop into singing sustain
      env.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, baseAmp * 0.58),
        startTime + 0.14
      );
      // Natural string decay during note hold
      const endHoldAmp = Math.max(
        0.0002,
        baseAmp * 0.58 * Math.exp(-holdDur / naturalDecay)
      );
      env.gain.exponentialRampToValueAtTime(endHoldAmp, startTime + holdDur);
      // Damper felt release
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + holdDur + releaseDur);

      // Stereo keyboard panning (bass left -> treble right)
      let outputNode = filter;
      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.value = Math.max(-0.46, Math.min(0.46, ((clampedMidi - 60) / 36) * 0.42));
        filter.connect(env);
        env.connect(panner);
        panner.connect(this.voiceBus);
        outputNode = panner;
      } else {
        filter.connect(env);
        env.connect(this.voiceBus);
      }

      const nodesToStop = [];

      // Partial 1: Fundamental (warm sine + slight detuned unison chorus string)
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);
      const g1 = ctx.createGain();
      g1.gain.value = 0.64;
      osc1.connect(g1);
      g1.connect(filter);
      osc1.start(startTime);
      osc1.stop(stopTime);
      nodesToStop.push(osc1);

      // Partial 2: Octave overtone (triangle adds delicate odd-harmonic woodiness)
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(stretched(2), startTime);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.26 * (1.15 - reg * 0.35), startTime);
      g2.gain.exponentialRampToValueAtTime(0.04, startTime + Math.min(1.6, naturalDecay));
      osc2.connect(g2);
      g2.connect(filter);
      osc2.start(startTime);
      osc2.stop(stopTime);
      nodesToStop.push(osc2);

      // Partial 3: Singing 12th harmonic (with slight unison shimmer)
      if (freq * 3 < 13000) {
        const osc3 = ctx.createOscillator();
        osc3.type = 'sine';
        osc3.frequency.setValueAtTime(stretched(3), startTime);
        const g3 = ctx.createGain();
        g3.gain.setValueAtTime(0.13 * (1.0 - reg * 0.3), startTime);
        g3.gain.exponentialRampToValueAtTime(0.008, startTime + Math.min(1.1, naturalDecay * 0.7));
        osc3.connect(g3);
        g3.connect(filter);
        osc3.start(startTime);
        osc3.stop(stopTime);
        nodesToStop.push(osc3);
      }

      // Partial 4 (rich bass steel string punch for low/mid registers)
      if (clampedMidi < 64 && freq * 4 < 11000) {
        const osc4 = ctx.createOscillator();
        osc4.type = 'sawtooth';
        osc4.frequency.setValueAtTime(stretched(1), startTime);
        osc4.detune.value = 1.4; // Subtle multi-string piano unison warmth
        const g4 = ctx.createGain();
        g4.gain.setValueAtTime(0.11 * (1 - reg * 0.5), startTime);
        g4.gain.exponentialRampToValueAtTime(0.006, startTime + 0.45);
        osc4.connect(g4);
        g4.connect(filter);
        osc4.start(startTime);
        osc4.stop(stopTime);
        nodesToStop.push(osc4);
      }

      // Felt Hammer Transient
      if (this.hammerBuffer && !options.noHammer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.hammerBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = Math.min(5500, Math.max(420, freq * 2.4));
        bp.Q.value = 1.4;
        const ng = ctx.createGain();
        ng.gain.value = 0.14 * velCurve;
        noise.connect(bp);
        bp.connect(ng);
        ng.connect(filter);
        noise.start(startTime);
        noise.stop(startTime + 0.035);
        nodesToStop.push(noise);
      }

      const voiceHandle = {
        endTime: stopTime,
        env,
        outputNode,
        stopAt: (t) => {
          nodesToStop.forEach((n) => {
            try { n.stop(t); } catch (_) {}
          });
        }
      };
      this.activeVoices.push(voiceHandle);
      return voiceHandle;
    }

    /**
     * Play one or multiple MIDI notes as a balanced grand piano chord.
     */
    playChord(midis, velocity = 0.78, duration = 0.65, when = null, options = {}) {
      if (!Array.isArray(midis) || midis.length === 0) return;
      const scale = 1 / Math.pow(midis.length, 0.32);
      const baseTime = when !== null ? when : this.getCurrentTime();
      const roll = options.rollSec || 0;
      midis.forEach((m, idx) => {
        this.playMidi(m, velocity, duration, baseTime + idx * roll, {
          ...options,
          gainScale: (options.gainScale || 1.0) * scale
        });
      });
    }

    /**
     * Subtle wooden concert metronome tick for count-in.
     */
    playMetronome(accent = false, when = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = when !== null ? Math.max(ctx.currentTime, when) : ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(accent ? 1320 : 920, t);
      osc.frequency.exponentialRampToValueAtTime(accent ? 640 : 480, t + 0.025);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(accent ? 0.24 : 0.15, t + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.05);
    }

    /**
     * Soft muted thud when player misses or hits an empty key (optional subtle feedback).
     */
    playSoftKeyTap(midi) {
      this.playMidi(midi, 0.28, 0.22, null, { staccato: true, noHammer: true });
    }

    /**
     * Live preview of a repertoire piece in the lobby.
     */
    startPreview(piece, onTickVisual, onEnded) {
      this.stopPreview();
      const ctx = this.ensureContext();
      if (!ctx || !piece || !piece.notes || piece.notes.length === 0) return;

      const maxPreviewSec = 18;
      const notes = piece.notes.filter((n) => n.time <= maxPreviewSec);
      if (notes.length === 0) return;

      const startAudioTime = ctx.currentTime + 0.08;
      const state = {
        pieceId: piece.id,
        startAudioTime,
        nextIdx: 0,
        notes,
        maxEnd: Math.min(maxPreviewSec + 1.5, (notes[notes.length - 1].time || 0) + 1.4),
        onTickVisual,
        onEnded
      };
      this.previewState = state;

      const scheduleAhead = 0.18;
      const tick = () => {
        if (this.previewState !== state) return;
        const now = ctx.currentTime;
        const elapsed = now - state.startAudioTime;

        while (
          state.nextIdx < state.notes.length &&
          state.notes[state.nextIdx].time <= elapsed + scheduleAhead
        ) {
          const note = state.notes[state.nextIdx];
          const playAt = state.startAudioTime + note.time;
          const midis = note.chordMidi && note.chordMidi.length ? note.chordMidi : [note.midi];
          this.playChord(midis, note.velocity || 0.72, Math.max(0.24, note.duration || 0.36), playAt, {
            staccato: note.staccato
          });
          if (state.onTickVisual) {
            const delayMs = Math.max(0, (playAt - now) * 1000);
            setTimeout(() => {
              if (this.previewState === state) {
                state.onTickVisual(note);
              }
            }, delayMs);
          }
          state.nextIdx++;
        }

        if (elapsed >= state.maxEnd) {
          const cb = state.onEnded;
          this.stopPreview();
          if (cb) cb();
          return;
        }
        this.previewTimer = setTimeout(tick, 45);
      };

      tick();
    }

    stopPreview() {
      if (this.previewTimer) {
        clearTimeout(this.previewTimer);
        this.previewTimer = null;
      }
      this.previewState = null;
    }
  }

  global.PianoAudio = {
    PianoAudioEngine,
    noteNameToMidi,
    midiToNoteName,
    midiToFreq
  };
})(window);
