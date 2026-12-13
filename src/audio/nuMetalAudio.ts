import type { TerrainType } from '../types.ts';

interface TrackPattern {
  name: string;
  bpm: number;
  crisisBpm: number;
  rootMidi: number; // e.g., 38 = D2
  steps: Array<{
    fret: number | null; // semitone offset from root, null = rest
    palmMute: boolean;
    kick: boolean;
    snare: boolean;
    hat: boolean;
    scratch?: boolean;
  }>;
}

const TRACKS: TrackPattern[] = [
  {
    name: '01. DROP-D HOT BLOOD (熱血主題曲)',
    bpm: 112,
    crisisBpm: 146,
    rootMidi: 38, // D2
    steps: [
      { fret: 0, palmMute: false, kick: true, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: false, snare: false, hat: false },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: true },
      { fret: 1, palmMute: false, kick: false, snare: false, hat: true },
      { fret: null, palmMute: true, kick: false, snare: true, hat: true },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: false },
      { fret: 3, palmMute: false, kick: false, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: true },
      { fret: 0, palmMute: false, kick: true, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: false, snare: false, hat: false },
      { fret: 6, palmMute: false, kick: true, snare: false, hat: true },
      { fret: 5, palmMute: false, kick: false, snare: false, hat: true },
      { fret: 3, palmMute: false, kick: false, snare: true, hat: true },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: false },
      { fret: 1, palmMute: false, kick: true, snare: false, hat: true, scratch: true },
      { fret: null, palmMute: true, kick: false, snare: true, hat: false },
    ],
  },
  {
    name: '02. RIVERBANK BOUNCE (宿敵街頭曲)',
    bpm: 118,
    crisisBpm: 152,
    rootMidi: 36, // C2
    steps: [
      { fret: 0, palmMute: false, kick: true, snare: false, hat: true },
      { fret: null, palmMute: true, kick: false, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: false },
      { fret: 0, palmMute: true, kick: false, snare: false, hat: true },
      { fret: 3, palmMute: false, kick: false, snare: true, hat: true },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: false },
      { fret: 5, palmMute: false, kick: true, snare: false, hat: true },
      { fret: 6, palmMute: false, kick: false, snare: false, hat: true },
      { fret: 0, palmMute: false, kick: true, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: false },
      { fret: 1, palmMute: false, kick: false, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: true },
      { fret: 7, palmMute: false, kick: false, snare: true, hat: true },
      { fret: 6, palmMute: false, kick: false, snare: false, hat: true },
      { fret: 5, palmMute: false, kick: true, snare: false, hat: false, scratch: true },
      { fret: 3, palmMute: true, kick: false, snare: true, hat: true },
    ],
  },
  {
    name: '03. INDUSTRIAL ARENA (世界遠征決戰)',
    bpm: 124,
    crisisBpm: 160,
    rootMidi: 40, // E2
    steps: [
      { fret: 0, palmMute: false, kick: true, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: false },
      { fret: 12, palmMute: false, kick: false, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: true },
      { fret: 0, palmMute: false, kick: false, snare: true, hat: true },
      { fret: 0, palmMute: true, kick: false, snare: false, hat: false },
      { fret: 7, palmMute: false, kick: true, snare: false, hat: true },
      { fret: 8, palmMute: false, kick: true, snare: false, hat: true },
      { fret: 0, palmMute: false, kick: true, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: false, snare: false, hat: true },
      { fret: 10, palmMute: false, kick: true, snare: false, hat: false },
      { fret: 0, palmMute: true, kick: false, snare: false, hat: true },
      { fret: 3, palmMute: false, kick: false, snare: true, hat: true },
      { fret: 1, palmMute: false, kick: true, snare: false, hat: false },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: true, scratch: true },
      { fret: 1, palmMute: false, kick: false, snare: true, hat: true },
    ],
  },
  {
    name: '04. SHADOW BREAKDOWN (最終魔王煉獄)',
    bpm: 132,
    crisisBpm: 168,
    rootMidi: 35, // B1
    steps: [
      { fret: 0, palmMute: false, kick: true, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: false },
      { fret: 1, palmMute: false, kick: false, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: false, snare: true, hat: true },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: false },
      { fret: 6, palmMute: false, kick: true, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: false, snare: false, hat: true },
      { fret: 1, palmMute: false, kick: true, snare: false, hat: true },
      { fret: 0, palmMute: true, kick: true, snare: false, hat: false },
      { fret: 3, palmMute: false, kick: false, snare: false, hat: true },
      { fret: 1, palmMute: false, kick: true, snare: false, hat: true },
      { fret: 0, palmMute: false, kick: false, snare: true, hat: true },
      { fret: 6, palmMute: false, kick: true, snare: false, hat: false },
      { fret: 7, palmMute: false, kick: true, snare: false, hat: true, scratch: true },
      { fret: 1, palmMute: false, kick: false, snare: true, hat: true },
    ],
  },
];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function makeDistortionCurve(amount = 140): Float32Array<ArrayBuffer> {
  const nSamples = 2048;
  const buffer = new ArrayBuffer(nSamples * 4);
  const curve = new Float32Array(buffer);
  const deg = Math.PI / 180;
  for (let i = 0; i < nSamples; ++i) {
    const x = (i * 2) / nSamples - 1;
    // Asymmetric heavy tube distortion for Nu Metal chug
    const bias = x > 0 ? 1.08 : 0.92;
    curve[i] = ((3 + amount) * x * 20 * deg * bias) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

class NuMetalAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private guitarBus: BiquadFilterNode | null = null;
  private distortionNode: WaveShaperNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private isPlayingBgm = false;
  private isMuted = false;
  private bgmVolume = 0.55;
  private sfxVolume = 0.78;
  private currentTrackIdx = 0;
  private crisisMode = false;

  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private stepIdx = 0;
  private barIdx = 0;

  // Custom imported audio files
  private customTracks: Array<{ name: string; url: string }> = [];
  private customAudioEl: HTMLAudioElement | null = null;
  private activeCustomIdx = -1; // -1 means built-in Nu Metal synth

  public unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

        // Build guitar distortion amp chain
        this.distortionNode = this.ctx.createWaveShaper();
        this.distortionNode.curve = makeDistortionCurve(175);
        this.distortionNode.oversample = '4x';

        const cabLowpass = this.ctx.createBiquadFilter();
        cabLowpass.type = 'lowpass';
        cabLowpass.frequency.value = 3200;
        cabLowpass.Q.value = 0.9;

        const midPunch = this.ctx.createBiquadFilter();
        midPunch.type = 'peaking';
        midPunch.frequency.value = 980;
        midPunch.Q.value = 1.4;
        midPunch.gain.value = 4.5;

        this.guitarBus = midPunch;
        this.guitarBus.connect(this.distortionNode);
        this.distortionNode.connect(cabLowpass);
        cabLowpass.connect(this.bgmGain);

        // Precompute white noise buffer for snare, hats, scratch, hits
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
      this.customAudioEl.playbackRate = active ? 1.14 : 1.0;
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
      this.barIdx = 0;
      this.nextStepTime = this.ctx.currentTime + 0.05;
      this.schedulerTimer = window.setInterval(() => this.scheduleLoop(), 25);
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
    this.customAudioEl.playbackRate = this.crisisMode ? 1.14 : 1.0;
    if (this.isPlayingBgm) {
      void this.customAudioEl.play().catch(() => {});
    }
  }

  private stopCustomAudio(): void {
    if (this.customAudioEl) {
      this.customAudioEl.pause();
    }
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
      this.stepIdx++;
      if (this.stepIdx >= pattern.steps.length) {
        this.stepIdx = 0;
        this.barIdx++;
      }
    }
  }

  private triggerStep(pattern: TrackPattern, stepIndex: number, time: number, stepDur: number): void {
    if (!this.ctx || !this.bgmGain || !this.guitarBus) return;
    const step = pattern.steps[stepIndex];

    // Guitar + Sub-Bass Drop-D power chord
    if (step.fret !== null) {
      const barTranspose = this.barIdx % 4 === 3 ? 2 : 0;
      const rootMidi = pattern.rootMidi + step.fret + barTranspose;
      const dur = step.palmMute ? Math.min(0.095, stepDur * 0.9) : stepDur * 2.1;
      const gainLevel = step.palmMute ? 0.14 : 0.21;

      this.playPowerChord(midiToFreq(rootMidi), time, dur, gainLevel, step.palmMute);
      this.playSubBass(midiToFreq(rootMidi - 12), time, dur * 1.1, step.palmMute ? 0.22 : 0.30);
    }

    // Double kick in crisis breakdown mode!
    const doKick = step.kick || (this.crisisMode && stepIndex % 2 === 0);
    if (doKick) {
      this.playKick(time, this.crisisMode ? 0.42 : 0.36);
    }
    if (step.snare) {
      this.playSnare(time, 0.32);
    }
    if (step.hat || (this.crisisMode && stepIndex % 2 === 1)) {
      this.playHat(time, stepIndex % 4 === 0 ? 0.11 : 0.06);
    }
    if (step.scratch && this.barIdx % 2 === 1) {
      this.playScratch(time, 0.16);
    }
  }

  private playPowerChord(freq: number, time: number, dur: number, vol: number, palmMute: boolean): void {
    if (!this.ctx || !this.guitarBus) return;
    const chordMults = [1, 1.498, 2]; // Root + 5th + Octave
    const env = this.ctx.createGain();
    const muteFilter = this.ctx.createBiquadFilter();
    muteFilter.type = 'lowpass';
    muteFilter.frequency.setValueAtTime(palmMute ? 1300 : 4200, time);
    muteFilter.frequency.exponentialRampToValueAtTime(palmMute ? 480 : 1800, time + dur);

    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(vol, time + 0.007);
    env.gain.exponentialRampToValueAtTime(0.001, time + dur);

    muteFilter.connect(env);
    env.connect(this.guitarBus);

    for (let i = 0; i < chordMults.length; i++) {
      const osc = this.ctx.createOscillator();
      osc.type = i === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(freq * chordMults[i], time);
      osc.detune.setValueAtTime(i === 1 ? 6 : i === 2 ? -5 : 0, time);
      osc.connect(muteFilter);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    }
  }

  private playSubBass(freq: number, time: number, dur: number, vol: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(vol, time + 0.01);
    env.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(env);
    env.connect(this.bgmGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private playKick(time: number, vol: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);
    env.gain.setValueAtTime(vol, time);
    env.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
    osc.connect(env);
    env.connect(this.bgmGain);
    osc.start(time);
    osc.stop(time + 0.17);
  }

  private playSnare(time: number, vol: number): void {
    if (!this.ctx || !this.bgmGain || !this.noiseBuffer) return;
    // Snare body
    const osc = this.ctx.createOscillator();
    const oscEnv = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, time);
    osc.frequency.exponentialRampToValueAtTime(115, time + 0.08);
    oscEnv.gain.setValueAtTime(vol * 0.7, time);
    oscEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    osc.connect(oscEnv);
    oscEnv.connect(this.bgmGain);
    osc.start(time);
    osc.stop(time + 0.11);

    // Snare snap noise
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2400;
    hp.Q.value = 0.8;
    const nEnv = this.ctx.createGain();
    nEnv.gain.setValueAtTime(vol, time);
    nEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
    noise.connect(hp);
    hp.connect(nEnv);
    nEnv.connect(this.bgmGain);
    noise.start(time);
    noise.stop(time + 0.15);
  }

  private playHat(time: number, vol: number): void {
    if (!this.ctx || !this.bgmGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7200;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(vol, time);
    env.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
    noise.connect(hp);
    hp.connect(env);
    env.connect(this.bgmGain);
    noise.start(time);
    noise.stop(time + 0.05);
  }

  private playScratch(time: number, vol: number): void {
    if (!this.ctx || !this.bgmGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 6.5;
    bp.frequency.setValueAtTime(900, time);
    bp.frequency.exponentialRampToValueAtTime(2800, time + 0.06);
    bp.frequency.exponentialRampToValueAtTime(650, time + 0.13);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(vol, time + 0.02);
    env.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
    noise.connect(bp);
    bp.connect(env);
    env.connect(this.bgmGain);
    noise.start(time);
    noise.stop(time + 0.15);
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
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isAir ? 1320 : 980, t);
    osc.frequency.exponentialRampToValueAtTime(isAir ? 1760 : 1280, t + 0.06);
    env.gain.setValueAtTime(0.12, t);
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
    // Laser + explosion whoosh
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.28);
    env.gain.setValueAtTime(0.32, t);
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
    nEnv.gain.setValueAtTime(0.38, t);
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
    // Punchy leather glove thump + skid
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
    // Heavy sub crunch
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

export const nuAudio = new NuMetalAudioEngine();

if (typeof window !== 'undefined') {
  const gestureUnlock = () => {
    nuAudio.unlock();
  };
  window.addEventListener('touchstart', gestureUnlock, { passive: true, once: true });
  window.addEventListener('pointerdown', gestureUnlock, { passive: true, once: true });
}

