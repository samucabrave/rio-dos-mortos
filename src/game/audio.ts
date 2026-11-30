import type { SimEvent, StageId } from './types';

export type MusicMode = 'none' | 'map' | 'action' | 'boss' | 'taktak';

interface StageMusicProfile {
  bpm: number;
  transpose: number; // frequency multiplier relative to Em
  agogoStyle: 'samba' | 'ijexa' | 'march' | 'reggae';
}

const STAGE_MUSIC_PROFILES: Record<StageId, StageMusicProfile> = {
  rj: { bpm: 128, transpose: 1.0, agogoStyle: 'samba' }, // Em Samba-Funk Carioca
  sp: { bpm: 132, transpose: 0.8909, agogoStyle: 'samba' }, // Dm Urban Paulista Funk-Rock
  mg: { bpm: 126, transpose: 1.3348, agogoStyle: 'march' }, // Am Baroque-Rock Mineiro
  ba: { bpm: 134, transpose: 1.0595, agogoStyle: 'ijexa' }, // Fm/Ijexá Axé Agogô Groove!
  ma: { bpm: 122, transpose: 1.1892, agogoStyle: 'reggae' }, // Gm Reggae-Boi de São Luís
  ac: { bpm: 130, transpose: 1.1225, agogoStyle: 'ijexa' }, // F#m Amazon Tribal Synth
  df: { bpm: 138, transpose: 0.8409, agogoStyle: 'march' }, // C#m Dramatic Brasília Political Action
};

/**
 * Authentic 8-Bit NES / Contra / Metal Slug Chiptune Gunfire & Arcade SFX
 * + Rich 64-Step Brazilian 16-Bit Soundtrack:
 *   Surdo + Agogô (2-tone Afro-Brazilian bell) + Caixa/Tamborim + Cuíca +
 *   Funky Octave Bass + 16-Bit Metal Slug Brass Stabs + Expressive A/B Lead!
 */
export class ArcadeAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lfsrNoiseBuffer: AudioBuffer | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private muted = false;

  private musicMode: MusicMode = 'none';
  private stageId: StageId = 'rj';
  private musicTimerId: number | null = null;
  private nextNoteTime = 0;
  private stepIdx = 0;

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(next: boolean): void {
    this.muted = next;
    this.syncBusGains();
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    this.syncBusGains();
    return this.muted;
  }

  setStageTheme(stageId: StageId): void {
    this.stageId = stageId;
  }

  private syncBusGains(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.sfxBus) {
      this.sfxBus.gain.setTargetAtTime(this.muted ? 0 : 0.82, now, 0.015);
    }
    if (this.musicBus) {
      const targetMusicVol =
        this.muted || this.musicMode === 'none'
          ? 0
          : this.musicMode === 'map'
            ? 0.17
            : 0.25;
      this.musicBus.gain.setTargetAtTime(targetMusicVol, now, 0.04);
    }
  }

  unlock(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
      this.lfsrNoiseBuffer = this.createLfsr8BitNoiseBuffer(this.ctx);

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-12, this.ctx.currentTime);
      comp.knee.setValueAtTime(14, this.ctx.currentTime);
      comp.ratio.setValueAtTime(6, this.ctx.currentTime);
      comp.attack.setValueAtTime(0.003, this.ctx.currentTime);
      comp.release.setValueAtTime(0.11, this.ctx.currentTime);
      comp.connect(this.ctx.destination);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = this.muted ? 0 : 0.82;
      this.sfxBus.connect(comp);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = this.muted || this.musicMode === 'none' ? 0 : 0.24;
      this.musicBus.connect(comp);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    this.syncBusGains();
    if (this.musicMode !== 'none' && this.musicTimerId === null) {
      this.startSequencer();
    }
  }

  setMusicMode(mode: MusicMode): void {
    if (this.musicMode === mode) return;
    this.musicMode = mode;
    this.stepIdx = 0;
    this.syncBusGains();

    if (mode === 'none') {
      this.stopSequencer();
    } else if (this.ctx) {
      if (this.musicTimerId === null) {
        this.startSequencer();
      }
    }
  }

  destroy(): void {
    this.stopSequencer();
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close().catch(() => {});
    }
    this.ctx = null;
  }

  private startSequencer(): void {
    if (!this.ctx || typeof window === 'undefined') return;
    this.stopSequencer();
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.musicTimerId = window.setInterval(() => this.schedulerTick(), 50);
  }

  private stopSequencer(): void {
    if (this.musicTimerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }
  }

  private schedulerTick(): void {
    if (!this.ctx || this.ctx.state !== 'running' || this.muted || this.musicMode === 'none') {
      return;
    }
    const lookahead = 0.16;
    const profile = STAGE_MUSIC_PROFILES[this.stageId] ?? STAGE_MUSIC_PROFILES.rj;
    const bpm =
      this.musicMode === 'boss'
        ? 146
        : this.musicMode === 'taktak'
          ? 138
          : this.musicMode === 'map'
            ? 104
            : profile.bpm;
    const sixteenth = 60 / bpm / 4;

    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      this.scheduleMusicStep(this.stepIdx, this.nextNoteTime);
      this.nextNoteTime += sixteenth;
      this.stepIdx = (this.stepIdx + 1) % 64;
    }
  }

  private scheduleMusicStep(step: number, t: number): void {
    if (!this.ctx || !this.musicBus) return;

    // 1. BRAZIL MAP SCREEN: Cool Brazilian Stealth-Bossa / Mission Briefing Groove!
    if (this.musicMode === 'map') {
      const barStep = step % 16;
      if (barStep === 0 || barStep === 6 || barStep === 10) {
        this.musicSurdo(t, barStep === 0 ? 96 : 114, 0.28);
      }
      if (barStep === 3 || barStep === 7 || barStep === 12 || barStep === 15) {
        this.musicAgogo(t, barStep === 3 || barStep === 12, 0.085);
      }
      if (barStep % 4 === 2) {
        this.musicHat(t, 0.055);
      }
      // Smooth Bossa Nova bass (Em9 -> Am7 -> D9 -> B7)
      const mapRoots = [82.4, 110.0, 73.4, 123.5];
      const root = mapRoots[Math.floor(step / 16) % 4];
      if (barStep === 0 || barStep === 6 || barStep === 10) {
        this.musicNote('triangle', barStep === 10 ? root * 1.5 : root, t, 0.22, 0.28, 900);
      }
      // Subtle Rhodes-like syncopated chord pluck
      if (barStep === 0 || barStep === 6 || barStep === 12) {
        this.musicBrassChord([root * 3, root * 3.57, root * 4.5], t, 0.18, 0.055, 1100);
      }
      const mapLead = [
        329.6, 0, 0, 392, 0, 0, 493.9, 0, 440, 0, 392, 0, 329.6, 0, 0, 0,
        293.7, 0, 329.6, 0, 0, 392, 0, 440, 493.9, 0, 0, 440, 392, 0, 293.7, 0,
      ];
      const lf = mapLead[step % 32];
      if (lf > 0) {
        this.musicNote('triangle', lf, t, 0.16, 0.14, 1800);
      }
      return;
    }

    // 2. SECRET TAKTAK DANCE BREAK: Hilarious Bouncy Brazilian Pop-Funk Viral Hook!
    if (this.musicMode === 'taktak') {
      const s16 = step % 16;
      if (s16 % 4 === 0) this.musicSurdo(t, 132, 0.45);
      if (s16 === 4 || s16 === 12) this.musicSnare(t, 0.26, 2300);
      if (s16 === 3 || s16 === 10 || s16 === 14) this.musicAgogo(t, s16 === 3, 0.12);
      if (s16 % 2 === 1) this.musicHat(t, 0.11);
      const popBass = [
        196, 0, 196, 220, 246.9, 0, 293.7, 0,
        261.6, 0, 261.6, 293.7, 329.6, 0, 246.9, 0,
      ];
      const bFreq = popBass[s16];
      if (bFreq > 0) this.musicNote('triangle', bFreq * 0.5, t, 0.11, 0.34, 1400);
      const popLead = [
        587.3, 0, 659.3, 587.3, 784, 0, 659.3, 0,
        523.3, 587.3, 659.3, 0, 784, 880, 784, 0,
        659.3, 0, 784, 659.3, 987.8, 0, 880, 0,
        784, 659.3, 587.3, 659.3, 784, 0, 0, 0,
      ];
      const lFreq = popLead[step % 32];
      if (lFreq > 0) this.musicNote('square', lFreq, t, 0.095, 0.17, 2500);
      return;
    }

    // 3. BRASÍLIA FINAL BOSS: Esplanada Political Showdown Rock (146 BPM, 64 steps)!
    if (this.musicMode === 'boss') {
      const s16 = step % 16;
      const kickSteps = [0, 3, 6, 8, 10, 13, 14];
      if (kickSteps.includes(s16)) this.musicSurdo(t, s16 === 0 ? 128 : 108, 0.5);
      if (s16 === 4 || s16 === 12 || step === 62 || step === 63) {
        this.musicSnare(t, 0.34, 1650);
      }
      if (s16 % 2 === 0) this.musicHat(t, 0.11);
      if (s16 === 2 || s16 === 6 || s16 === 11 || s16 === 15) {
        this.musicAgogo(t, s16 === 2 || s16 === 11, 0.095);
      }

      // Menacing chromatic minor riff bass
      const bossBass = [
        73.4, 73.4, 146.8, 73.4, 77.8, 73.4, 110, 87.3,
        73.4, 73.4, 146.8, 73.4, 98, 92.5, 87.3, 77.8,
        65.4, 65.4, 130.8, 65.4, 73.4, 65.4, 98, 82.4,
        69.3, 69.3, 138.6, 69.3, 82.4, 77.8, 73.4, 69.3,
      ];
      this.musicNote('sawtooth', bossBass[step % 32], t, 0.085, 0.25, 620);

      // Dramatic brass stabs on bar accents
      if (s16 === 0 || s16 === 6 || s16 === 12) {
        const root = step < 32 ? 146.8 : 130.8;
        this.musicBrassChord([root, root * 1.189, root * 1.498], t, 0.14, 0.095, 1650);
      }

      // Urgent Boss Lead A + B
      const bossLead = [
        293.7, 0, 311.1, 293.7, 349.2, 0, 440, 0,
        466.2, 440, 349.2, 0, 311.1, 0, 293.7, 0,
        587.3, 0, 523.3, 466.2, 440, 0, 349.2, 0,
        311.1, 349.2, 440, 0, 311.1, 293.7, 220, 0,
        587.3, 587.3, 0, 622.3, 587.3, 0, 523.3, 440,
        466.2, 0, 440, 349.2, 440, 0, 587.3, 0,
        698.5, 0, 659.3, 587.3, 523.3, 0, 466.2, 440,
        349.2, 311.1, 293.7, 349.2, 440, 0, 293.7, 0,
      ];
      const lf = bossLead[step];
      if (lf > 0) this.musicNote('square', lf, t, 0.105, 0.16, 2100);
      return;
    }

    // 4. MAIN GAMEPLAY SOUNDTRACK:
    // Authentic 64-Step Brazilian Samba-Funk × Afro-Brazilian Agogô × Metal Slug Brass Action!
    const profile = STAGE_MUSIC_PROFILES[this.stageId] ?? STAGE_MUSIC_PROFILES.rj;
    const tr = profile.transpose;
    const s16 = step % 16;
    const bar = Math.floor(step / 16); // 0, 1, 2, 3 (Em -> C -> Am -> B7)

    // A) Surdo (deep Brazilian bass drum — syncopated Funk Carioca / Samba-Rock pulse)
    if (s16 === 0 || s16 === 6 || s16 === 8 || s16 === 14 || (bar === 3 && s16 === 12)) {
      const pitch = s16 === 0 || s16 === 8 ? 116 : 94;
      this.musicSurdo(t, pitch, s16 === 0 ? 0.46 : 0.36);
    }

    // B) Caixa / Tamborim snare & ghost accents
    if (s16 === 4 || s16 === 12 || (s16 === 15 && bar % 2 === 1) || (bar === 3 && s16 === 14)) {
      this.musicSnare(t, s16 === 4 || s16 === 12 ? 0.27 : 0.15, 1950);
    }

    // C) Ganzá / Hi-Hat continuous Brazilian shaker swing
    if (s16 % 2 === 0 || s16 === 3 || s16 === 11) {
      this.musicHat(t, s16 % 4 === 2 ? 0.1 : 0.055);
    }

    // D) Authentic 2-Tone Afro-Brazilian Agogô Bell (honoring Marquin's Candomblé/Ijexá roots!)
    if (profile.agogoStyle === 'ijexa') {
      // Classic Ijexá rhythm: DUM - - DUM - dum - dum - DUM - - dum - - -
      if (s16 === 0 || s16 === 3 || s16 === 8) this.musicAgogo(t, true, 0.11);
      else if (s16 === 5 || s16 === 7 || s16 === 12) this.musicAgogo(t, false, 0.095);
    } else if (profile.agogoStyle === 'reggae') {
      if (s16 === 2 || s16 === 6 || s16 === 10 || s16 === 14) {
        this.musicAgogo(t, s16 === 2 || s16 === 10, 0.095);
      }
    } else if (profile.agogoStyle === 'march') {
      if (s16 === 0 || s16 === 4 || s16 === 7 || s16 === 10 || s16 === 13) {
        this.musicAgogo(t, s16 === 0 || s16 === 7, 0.09);
      }
    } else {
      // Classic Samba-Funk / Partido Alto syncopated agogô!
      if (s16 === 0 || s16 === 6 || s16 === 12) this.musicAgogo(t, true, 0.1);
      else if (s16 === 3 || s16 === 9 || s16 === 14) this.musicAgogo(t, false, 0.085);
    }

    // E) Playful Cuíca turnaround squeak at the end of Bar 2 & Bar 4!
    if ((step === 30 || step === 62) && (this.stageId === 'rj' || this.stageId === 'ba')) {
      this.musicCuica(t, 0.12);
    }

    // F) Funky Octave Bassline across 4-bar Brazilian Minor-Funk Progression (Em -> C -> Am -> B7)
    const bass64 = [
      // Bar 1 (Em)
      82.4, 0, 82.4, 164.8, 0, 82.4, 98.0, 110.0, 82.4, 0, 123.5, 0, 110.0, 98.0, 82.4, 0,
      // Bar 2 (C major7)
      65.4, 0, 65.4, 130.8, 0, 65.4, 82.4, 98.0, 65.4, 0, 98.0, 0, 82.4, 73.4, 65.4, 0,
      // Bar 3 (Am7)
      110.0, 0, 110.0, 220.0, 0, 110.0, 98.0, 82.4, 110.0, 0, 130.8, 0, 123.5, 110.0, 98.0, 0,
      // Bar 4 (B7 turnaround -> explosive pull back to Em!)
      123.5, 0, 123.5, 246.9, 0, 123.5, 110.0, 98.0, 123.5, 0, 146.8, 123.5, 110.0, 98.0, 92.5, 0,
    ];
    const bf = bass64[step] * tr;
    if (bf > 0) {
      this.musicNote('triangle', bf, t, 0.125, 0.34, 1100);
      this.musicNote('square', bf * 2, t, 0.06, 0.065, 760);
    }

    // G) Punchy 16-Bit Metal Slug × Tim Maia Brass Stabs on syncopated off-beats!
    if (s16 === 0 || s16 === 6 || s16 === 10) {
      const chords: number[][] = [
        [164.8, 196.0, 246.9], // Em
        [130.8, 164.8, 196.0], // C
        [164.8, 220.0, 261.6], // Am
        [155.6, 185.0, 246.9], // B7
      ];
      const ch = chords[bar].map((f) => f * tr);
      this.musicBrassChord(ch, t, s16 === 6 ? 0.14 : 0.09, 0.075, 1750);
    }

    // H) Memorable 64-Step Heroic Brazilian Action Lead Melody (Section A: Bars 1-2, Section B: Bars 3-4)
    const lead64 = [
      // Section A (Catchy syncopated Samba-Action motif)
      329.6, 0, 392.0, 440.0, 0, 493.9, 440.0, 392.0,
      329.6, 0, 293.7, 329.6, 0, 392.0, 329.6, 0,
      392.0, 0, 493.9, 523.3, 0, 493.9, 440.0, 392.0,
      329.6, 0, 392.0, 440.0, 392.0, 0, 293.7, 0,
      // Section B (Soaring heroic Brazilian climb & triumphant brassy resolution!)
      440.0, 0, 523.3, 587.3, 0, 659.3, 587.3, 523.3,
      493.9, 0, 440.0, 392.0, 440.0, 0, 523.3, 0,
      493.9, 0, 587.3, 659.3, 0, 740.0, 659.3, 587.3,
      493.9, 440.0, 392.0, 370.0, 329.6, 0, 246.9, 0,
    ];
    const lf = lead64[step] * tr;
    if (lf > 0) {
      this.musicNote('square', lf, t, 0.115, 0.135, 2450);
      // Warm harmonic 5th shadow on Section B climax!
      if (bar >= 2 && s16 % 4 === 0) {
        this.musicNote('triangle', lf * 0.5, t, 0.12, 0.09, 1500);
      }
    }
  }

  private musicBrassChord(
    freqs: number[],
    time: number,
    dur: number,
    volPerVoice: number,
    cutoff: number
  ): void {
    if (!this.ctx || !this.musicBus) return;
    for (const f of freqs) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, time);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, time);
      filter.frequency.exponentialRampToValueAtTime(Math.max(300, cutoff * 0.45), time + dur);
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(volPerVoice, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicBus);
      osc.start(time);
      osc.stop(time + dur + 0.015);
    }
  }

  private musicAgogo(time: number, high: boolean, vol: number): void {
    if (!this.ctx || !this.musicBus) return;
    const base = high ? 1180 : 860;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc1.type = 'triangle';
    osc2.type = 'square';
    osc1.frequency.setValueAtTime(base, time);
    osc2.frequency.setValueAtTime(base * 2.41, time); // metallic bell overtone
    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.22, time);

    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.075);

    osc1.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(this.musicBus);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + 0.085);
    osc2.stop(time + 0.085);
  }

  private musicCuica(time: number, vol: number): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, time);
    osc.frequency.exponentialRampToValueAtTime(640, time + 0.06);
    osc.frequency.exponentialRampToValueAtTime(420, time + 0.12);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + 0.14);
  }

  private musicNote(
    type: OscillatorType,
    freq: number,
    time: number,
    dur: number,
    vol: number,
    cutoff = 2600
  ): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + dur + 0.015);
  }

  private musicSurdo(time: number, startHz: number, vol: number): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, time);
    osc.frequency.exponentialRampToValueAtTime(40, time + 0.105);
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.125);
    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + 0.135);
  }

  private musicSnare(time: number, vol: number, freq: number): void {
    if (!this.ctx || !this.musicBus || !this.lfsrNoiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.lfsrNoiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, time);
    filter.Q.value = 1.1;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.075);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    src.start(time);
    src.stop(time + 0.085);
  }

  private musicHat(time: number, vol: number): void {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6400, time);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.032);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    src.start(time);
    src.stop(time + 0.04);
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 0.55);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Authentic NES APU 15-bit LFSR stepped 8-bit noise channel!
   */
  private createLfsr8BitNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 0.5);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let reg = 0x7fff;
    let hold = 0;
    let val = 1;
    const stepSamples = Math.max(3, Math.round(sampleRate / 9500));

    for (let i = 0; i < length; i++) {
      if (hold <= 0) {
        const bit = ((reg >> 0) ^ (reg >> 1)) & 1;
        reg = (reg >> 1) | (bit << 14);
        val = reg & 1 ? 0.95 : -0.95;
        hold = stepSamples;
      }
      hold -= 1;
      data[i] = val;
    }
    return buffer;
  }

  private jitter(base: number): number {
    return base * (0.95 + Math.random() * 0.1);
  }

  private tone(
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    duration: number,
    volume: number,
    delay = 0
  ): void {
    if (this.muted || !this.ctx || !this.sfxBus || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFreq), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + duration + 0.015);
  }

  private stepped8BitPulse(
    freqs: number[],
    stepSec: number,
    volumes: number[],
    delay = 0
  ): void {
    if (this.muted || !this.ctx || !this.sfxBus || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';

    for (let i = 0; i < freqs.length; i++) {
      const t = now + i * stepSec;
      osc.frequency.setValueAtTime(Math.max(35, freqs[i]), t);
      gain.gain.setValueAtTime(Math.max(0.001, volumes[i] ?? 0.1), t);
    }
    const endT = now + freqs.length * stepSec;
    gain.gain.setValueAtTime(0.001, endT);

    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(endT + 0.01);
  }

  private lfsrNoise(
    duration: number,
    volume: number,
    playbackRate: number,
    filterFreq: number,
    filterType: BiquadFilterType = 'bandpass',
    delay = 0
  ): void {
    if (
      this.muted ||
      !this.ctx ||
      !this.sfxBus ||
      !this.lfsrNoiseBuffer ||
      this.ctx.state !== 'running'
    ) {
      return;
    }
    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.lfsrNoiseBuffer;
    src.playbackRate.setValueAtTime(playbackRate, now);

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(0.9, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.setValueAtTime(volume * 0.68, now + duration * 0.35);
    gain.gain.setValueAtTime(volume * 0.32, now + duration * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    src.start(now);
    src.stop(now + duration + 0.015);
  }

  private noise(
    duration: number,
    volume: number,
    filterFreq: number,
    filterType: BiquadFilterType = 'bandpass',
    delay = 0,
    q = 1.0
  ): void {
    if (
      this.muted ||
      !this.ctx ||
      !this.sfxBus ||
      !this.noiseBuffer ||
      this.ctx.state !== 'running'
    ) {
      return;
    }
    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    src.start(now);
    src.stop(now + duration + 0.015);
  }

  private playGunshot(heavy: boolean): void {
    const j = 0.96 + Math.random() * 0.08;
    if (heavy) {
      this.stepped8BitPulse(
        [920 * j, 610 * j, 370 * j, 210 * j, 118 * j, 74 * j],
        0.014,
        [0.24, 0.22, 0.19, 0.15, 0.11, 0.06]
      );
      this.lfsrNoise(0.095, 0.38, 0.85 * j, 1550, 'bandpass', 0);
      this.lfsrNoise(0.115, 0.28, 0.55 * j, 620, 'lowpass', 0.012);
    } else {
      this.stepped8BitPulse(
        [1420 * j, 960 * j, 580 * j, 310 * j, 165 * j],
        0.011,
        [0.22, 0.2, 0.16, 0.11, 0.05]
      );
      this.lfsrNoise(0.068, 0.34, 1.25 * j, 2350, 'bandpass', 0);
      this.lfsrNoise(0.075, 0.18, 0.72 * j, 820, 'lowpass', 0.008);
    }
  }

  playTrophyFanfare(): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    this.stepped8BitPulse(
      [587.3, 740, 880, 1174.7, 1480, 1760],
      0.06,
      [0.18, 0.2, 0.2, 0.22, 0.22, 0.24]
    );
  }

  playEvent(ev: SimEvent): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;

    switch (ev.type) {
      case 'jump':
        this.stepped8BitPulse([260, 350, 460, 580], 0.018, [0.14, 0.14, 0.12, 0.08]);
        break;
      case 'double_jump':
        this.stepped8BitPulse([440, 587, 740, 920], 0.016, [0.15, 0.15, 0.13, 0.08]);
        this.lfsrNoise(0.045, 0.1, 1.5, 2200, 'highpass');
        break;
      case 'land':
        this.lfsrNoise(0.045, 0.12, 0.5, 340, 'lowpass');
        break;
      case 'roll':
        this.lfsrNoise(0.12, 0.14, 1.0, 980, 'bandpass');
        this.stepped8BitPulse([320, 240, 175, 130], 0.022, [0.12, 0.11, 0.09, 0.05]);
        break;
      case 'shoot_pistol':
        this.playGunshot(false);
        break;
      case 'shoot_heavy':
        this.playGunshot(true);
        break;
      case 'melee_swing': {
        const step = ev.comboStep ?? 0;
        const base = step === 2 ? 360 : 540 + step * 90;
        this.lfsrNoise(0.09, 0.2, 1.35, base * 2, 'bandpass');
        this.stepped8BitPulse([base, base * 0.72, base * 0.45], 0.02, [0.14, 0.11, 0.06]);
        break;
      }
      case 'melee_hit':
        this.lfsrNoise(0.08, 0.25, 0.9, 1300, 'bandpass');
        this.stepped8BitPulse([240, 155, 88], 0.022, [0.22, 0.18, 0.1]);
        break;
      case 'enemy_telegraph':
        this.stepped8BitPulse([520, 740, 960], 0.032, [0.09, 0.1, 0.1]);
        break;
      case 'enemy_finger_shot':
        this.stepped8BitPulse(
          [840 * this.jitter(1), 520, 280, 140],
          0.015,
          [0.18, 0.16, 0.12, 0.06]
        );
        this.lfsrNoise(0.06, 0.22, 1.1, 1850, 'bandpass');
        break;
      case 'boss_dance':
        this.stepped8BitPulse([587.3, 784, 987.8, 1174.7], 0.055, [0.18, 0.18, 0.18, 0.2]);
        break;
      case 'switch_hit':
        this.stepped8BitPulse([523.3, 784, 1046.5], 0.035, [0.16, 0.18, 0.16]);
        break;
      case 'sequence_fail':
        this.stepped8BitPulse([260, 195, 135], 0.06, [0.18, 0.18, 0.16]);
        break;
      case 'door_open':
        this.stepped8BitPulse([330, 440, 554.4, 659.3, 880], 0.055, [0.16, 0.18, 0.18, 0.2, 0.22]);
        this.lfsrNoise(0.18, 0.16, 0.55, 650, 'lowpass', 0.04);
        break;
      case 'keycard':
        this.stepped8BitPulse([659.3, 880, 1046.5, 1318.5], 0.045, [0.16, 0.18, 0.2, 0.22]);
        break;
      case 'relic':
        this.stepped8BitPulse([523.3, 659.3, 784, 1046.5, 1318.5, 1568], 0.055, [0.18, 0.2, 0.2, 0.22, 0.22, 0.24]);
        break;
      case 'collectible':
        this.stepped8BitPulse([659.3, 880, 1174.7, 1318.5, 1760], 0.048, [0.17, 0.19, 0.2, 0.21, 0.22]);
        break;
      case 'checkpoint':
        this.stepped8BitPulse([440, 554.4, 659.3, 880, 1108.7], 0.05, [0.16, 0.18, 0.2, 0.2, 0.22]);
        break;
      case 'laser_zap':
        this.stepped8BitPulse([1280, 320, 1180, 260], 0.02, [0.22, 0.2, 0.18, 0.12]);
        this.lfsrNoise(0.11, 0.22, 1.4, 2400, 'bandpass');
        break;
      case 'enemy_hit':
        this.lfsrNoise(0.05, 0.16, 1.1, 1450, 'bandpass');
        this.stepped8BitPulse([240, 130], 0.02, [0.16, 0.1]);
        break;
      case 'enemy_kill':
        this.lfsrNoise(0.2, 0.28, 0.65, 580, 'lowpass');
        this.stepped8BitPulse([280, 210, 145, 92, 58], 0.032, [0.22, 0.2, 0.16, 0.12, 0.07]);
        break;
      case 'crate_break':
        this.lfsrNoise(0.14, 0.22, 0.85, 860, 'bandpass');
        this.stepped8BitPulse([210, 135, 80], 0.025, [0.16, 0.14, 0.08]);
        break;
      case 'explosion':
        this.lfsrNoise(0.38, 0.42, 0.42, 420, 'lowpass');
        this.noise(0.16, 0.24, 1500, 'bandpass', 0.01);
        this.tone('square', 140, 36, 0.28, 0.24);
        break;
      case 'player_hurt':
        this.stepped8BitPulse([260, 185, 130, 88], 0.038, [0.24, 0.22, 0.18, 0.12]);
        this.lfsrNoise(0.14, 0.22, 0.6, 520, 'lowpass');
        break;
      case 'pickup':
        this.stepped8BitPulse([587.3, 880, 1174.7], 0.04, [0.15, 0.17, 0.18]);
        break;
      case 'sector_clear':
        this.stepped8BitPulse([440, 554.4, 659.3, 880], 0.065, [0.18, 0.18, 0.2, 0.22]);
        break;
      case 'victory':
        this.stepped8BitPulse([523.3, 659.3, 784, 1046.5, 784, 1046.5], 0.085, [0.2, 0.2, 0.22, 0.24, 0.2, 0.26]);
        break;
      case 'gameover':
        this.stepped8BitPulse([311.1, 277.2, 233.1, 185, 138.6], 0.11, [0.2, 0.19, 0.18, 0.16, 0.14]);
        break;
    }
  }
}
