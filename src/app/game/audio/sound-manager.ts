import { Injectable } from '@angular/core';
import { Howl } from 'howler';

@Injectable({
  providedIn: 'root'
})
export class SoundManager {
  private audioCtx: AudioContext | null = null;
  private isMuted: boolean = false;
  private volume: number = 0.7;

  // Real Ambient Jungle Audio (Howler.js)
  private jungleAmbienceHowl: Howl | null = null;
  private riverStreamHowl: Howl | null = null;
  public isAmbienceActive: boolean = false;

  constructor() {
    this.initAudioContext();
    this.initAmbientAudio();
  }

  // Ambient Jungle Breeze & River Sound Generator
  private ambienceOsc: OscillatorNode | null = null;
  private ambienceGain: GainNode | null = null;

  private initAmbientAudio(): void {
    // Ambient sound synthesized natively via Web Audio API for 100% offline reliability without HTTP asset dependencies
  }

  public startAmbience(): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      if (!this.ambienceGain) {
        // Create subtle soothing ambient wind/stream resonance
        const bufferSize = this.audioCtx.sampleRate * 2;
        const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          output[i] = (b0 + b1 + b2) * 0.04;
        }

        const whiteNoise = this.audioCtx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = this.audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(320, this.audioCtx.currentTime);

        this.ambienceGain = this.audioCtx.createGain();
        this.ambienceGain.gain.setValueAtTime(this.volume * 0.15, this.audioCtx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(this.ambienceGain);
        this.ambienceGain.connect(this.audioCtx.destination);
        whiteNoise.start();
      }
      this.isAmbienceActive = true;
    } catch {}
  }

  public stopAmbience(): void {
    this.isAmbienceActive = false;
    if (this.ambienceGain && this.audioCtx) {
      try {
        this.ambienceGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
      } catch {}
    }
  }

  public toggleAmbience(): boolean {
    if (this.isAmbienceActive) {
      this.stopAmbience();
      return false;
    } else {
      this.startAmbience();
      return true;
    }
  }

  private initAudioContext(): void {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    } catch {
      // AudioContext fallback handled gracefully
    }
  }

  private ensureAudioContextRunning(): void {
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted) {
      this.jungleAmbienceHowl?.mute(true);
      this.riverStreamHowl?.mute(true);
    } else {
      this.jungleAmbienceHowl?.mute(false);
      this.riverStreamHowl?.mute(false);
      if (this.isAmbienceActive) {
        this.startAmbience();
      }
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    this.jungleAmbienceHowl?.volume(this.volume * 0.35);
    this.riverStreamHowl?.volume(this.volume * 0.25);
  }

  public getVolume(): number {
    return this.volume;
  }

  // 1. UI Click
  public playButtonClick(): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.06);

      gain.gain.setValueAtTime(this.volume * 0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.08);
    } catch {}
  }

  // 2. Dice Rolling (Rattling tumble)
  public playDiceRoll(): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const count = 6;
      for (let i = 0; i < count; i++) {
        const time = now + i * 0.07;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(240 + Math.random() * 220, time);
        osc.frequency.exponentialRampToValueAtTime(110, time + 0.05);

        gain.gain.setValueAtTime(this.volume * 0.28, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(time);
        osc.stop(time + 0.06);
      }
    } catch {}
  }

  // 3. Pawn Step (Hop sound)
  public playPawnStep(): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(560, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.08);

      gain.gain.setValueAtTime(this.volume * 0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.08);
    } catch {}
  }

  // ==========================================
  // UNIQUE SPECIAL TILE SOUND EFFECTS
  // ==========================================

  // 🐎 4. Horse: Wild Stallion Gallop (Neigh + rhythmic hooves)
  public playHorseSound(): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;

      // Galloping hooves: clip-clop clip-clop
      const hoofTimes = [0.0, 0.08, 0.22, 0.30, 0.44, 0.52, 0.66, 0.74, 0.88, 0.96];
      hoofTimes.forEach((t, idx) => {
        const time = now + t;
        const osc = this.audioCtx!.createOscillator();
        const gain = this.audioCtx!.createGain();

        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(idx % 2 === 0 ? 320 : 220, time);
        osc.frequency.exponentialRampToValueAtTime(120, time + 0.05);

        gain.gain.setValueAtTime(this.volume * 0.3, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);

        osc.connect(gain);
        gain.connect(this.audioCtx!.destination);

        osc.start(time);
        osc.stop(time + 0.06);
      });

      // Whinny vibrato
      const whinnyOsc = this.audioCtx.createOscillator();
      const whinnyGain = this.audioCtx.createGain();
      whinnyOsc.type = 'sawtooth';
      whinnyOsc.frequency.setValueAtTime(680, now + 0.2);
      whinnyOsc.frequency.linearRampToValueAtTime(1100, now + 0.5);
      whinnyOsc.frequency.linearRampToValueAtTime(800, now + 0.8);

      whinnyGain.gain.setValueAtTime(0.001, now);
      whinnyGain.gain.linearRampToValueAtTime(this.volume * 0.22, now + 0.3);
      whinnyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

      whinnyOsc.connect(whinnyGain);
      whinnyGain.connect(this.audioCtx.destination);
      whinnyOsc.start(now + 0.2);
      whinnyOsc.stop(now + 0.9);
    } catch {}
  }

  // 🚲 5. Bicycle: Bell chime "ting-ting!" + whirring gear spin
  public playBicycleSound(): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;

      // Bell chime 1
      const b1 = this.audioCtx.createOscillator();
      const g1 = this.audioCtx.createGain();
      b1.type = 'sine';
      b1.frequency.setValueAtTime(2093, now); // C7
      g1.gain.setValueAtTime(this.volume * 0.35, now);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      b1.connect(g1);
      g1.connect(this.audioCtx.destination);
      b1.start(now);
      b1.stop(now + 0.3);

      // Bell chime 2
      const b2 = this.audioCtx.createOscillator();
      const g2 = this.audioCtx.createGain();
      b2.type = 'sine';
      b2.frequency.setValueAtTime(2637, now + 0.12); // E7
      g2.gain.setValueAtTime(this.volume * 0.35, now + 0.12);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      b2.connect(g2);
      g2.connect(this.audioCtx.destination);
      b2.start(now + 0.12);
      b2.stop(now + 0.45);

      // Chain whir
      for (let i = 0; i < 8; i++) {
        const time = now + 0.2 + i * 0.05;
        const click = this.audioCtx.createOscillator();
        const cg = this.audioCtx.createGain();
        click.type = 'triangle';
        click.frequency.setValueAtTime(900 + i * 50, time);
        cg.gain.setValueAtTime(this.volume * 0.15, time);
        cg.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
        click.connect(cg);
        cg.connect(this.audioCtx.destination);
        click.start(time);
        click.stop(time + 0.03);
      }
    } catch {}
  }

  // ✈️ 6. Aeroplane: Jet engine spool-up & soaring flyby whoosh
  public playAeroplaneSound(): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;

      // Engine turbine rise
      const jet = this.audioCtx.createOscillator();
      const jg = this.audioCtx.createGain();
      jet.type = 'sawtooth';
      jet.frequency.setValueAtTime(140, now);
      jet.frequency.exponentialRampToValueAtTime(580, now + 0.8);
      jet.frequency.exponentialRampToValueAtTime(260, now + 1.8);

      jg.gain.setValueAtTime(0.001, now);
      jg.gain.linearRampToValueAtTime(this.volume * 0.32, now + 0.7);
      jg.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

      jet.connect(jg);
      jg.connect(this.audioCtx.destination);
      jet.start(now);
      jet.stop(now + 1.9);

      // Harmonized jet tone
      const harm = this.audioCtx.createOscillator();
      const hg = this.audioCtx.createGain();
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(280, now);
      harm.frequency.exponentialRampToValueAtTime(1160, now + 0.8);
      harm.frequency.exponentialRampToValueAtTime(520, now + 1.8);

      hg.gain.setValueAtTime(0.001, now);
      hg.gain.linearRampToValueAtTime(this.volume * 0.2, now + 0.7);
      hg.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

      harm.connect(hg);
      hg.connect(this.audioCtx.destination);
      harm.start(now);
      harm.stop(now + 1.9);
    } catch {}
  }

  // 🌀 7. Teleportation: Sci-fi vortex warp & crystalline shimmer
  public playTeleportSound(): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const notes = [440, 554, 659, 880, 1108, 1318, 1760]; // C# minor pentatonic warp
      notes.forEach((freq, idx) => {
        const time = now + idx * 0.06;
        const osc = this.audioCtx!.createOscillator();
        const gain = this.audioCtx!.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, time + 0.3);

        gain.gain.setValueAtTime(this.volume * 0.25, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);

        osc.connect(gain);
        gain.connect(this.audioCtx!.destination);

        osc.start(time);
        osc.stop(time + 0.35);
      });

      // Low warp hum
      const warp = this.audioCtx.createOscillator();
      const wg = this.audioCtx.createGain();
      warp.type = 'triangle';
      warp.frequency.setValueAtTime(150, now);
      warp.frequency.linearRampToValueAtTime(600, now + 0.5);
      warp.frequency.linearRampToValueAtTime(100, now + 1.1);

      wg.gain.setValueAtTime(this.volume * 0.22, now);
      wg.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

      warp.connect(wg);
      wg.connect(this.audioCtx.destination);
      warp.start(now);
      warp.stop(now + 1.1);
    } catch {}
  }

  // 🪤 8. Trap: Heavy metallic spring SNAP & clang
  public playTrapSound(): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;

      // Heavy metallic snap
      const snap = this.audioCtx.createOscillator();
      const sg = this.audioCtx.createGain();
      snap.type = 'sawtooth';
      snap.frequency.setValueAtTime(1200, now);
      snap.frequency.exponentialRampToValueAtTime(80, now + 0.08);

      sg.gain.setValueAtTime(this.volume * 0.45, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      snap.connect(sg);
      sg.connect(this.audioCtx.destination);
      snap.start(now);
      snap.stop(now + 0.12);

      // Iron jaw ring
      const iron = this.audioCtx.createOscillator();
      const ig = this.audioCtx.createGain();
      iron.type = 'triangle';
      iron.frequency.setValueAtTime(340, now + 0.04);
      iron.frequency.exponentialRampToValueAtTime(180, now + 0.3);

      ig.gain.setValueAtTime(this.volume * 0.35, now + 0.04);
      ig.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      iron.connect(ig);
      ig.connect(this.audioCtx.destination);
      iron.start(now + 0.04);
      iron.stop(now + 0.35);
    } catch {}
  }

  // 🏜️ 9. Quicksand: Bubbling wet mud & suction sink
  public playQuicksandSound(): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;

      // Mud suction slide
      const mud = this.audioCtx.createOscillator();
      const mg = this.audioCtx.createGain();
      mud.type = 'sawtooth';
      mud.frequency.setValueAtTime(380, now);
      mud.frequency.exponentialRampToValueAtTime(75, now + 0.9);

      mg.gain.setValueAtTime(this.volume * 0.3, now);
      mg.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

      mud.connect(mg);
      mg.connect(this.audioCtx.destination);
      mud.start(now);
      mud.stop(now + 1.0);

      // Mud bubbles: 4 popping bubbles
      [0.1, 0.25, 0.45, 0.65].forEach((t, i) => {
        const time = now + t;
        const b = this.audioCtx!.createOscillator();
        const bg = this.audioCtx!.createGain();
        b.type = 'sine';
        b.frequency.setValueAtTime(180 + i * 40, time);
        b.frequency.exponentialRampToValueAtTime(450, time + 0.08);

        bg.gain.setValueAtTime(this.volume * 0.25, time);
        bg.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

        b.connect(bg);
        bg.connect(this.audioCtx!.destination);
        b.start(time);
        b.stop(time + 0.09);
      });
    } catch {}
  }

  // 🌉 10. Broken Bridge: Timber creak + loud snap + gorge tumble
  public playBridgeSound(): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;

      // Creaking tension
      const creak = this.audioCtx.createOscillator();
      const cg = this.audioCtx.createGain();
      creak.type = 'sawtooth';
      creak.frequency.setValueAtTime(260, now);
      creak.frequency.linearRampToValueAtTime(420, now + 0.25);

      cg.gain.setValueAtTime(this.volume * 0.2, now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      creak.connect(cg);
      cg.connect(this.audioCtx.destination);
      creak.start(now);
      creak.stop(now + 0.28);

      // Sharp SNAP!
      const snap = this.audioCtx.createOscillator();
      const sg = this.audioCtx.createGain();
      snap.type = 'square';
      snap.frequency.setValueAtTime(800, now + 0.22);
      snap.frequency.exponentialRampToValueAtTime(90, now + 0.34);

      sg.gain.setValueAtTime(this.volume * 0.45, now + 0.22);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      snap.connect(sg);
      sg.connect(this.audioCtx.destination);
      snap.start(now + 0.22);
      snap.stop(now + 0.38);

      // River splash tumble
      const splash = this.audioCtx.createOscillator();
      const splashG = this.audioCtx.createGain();
      splash.type = 'triangle';
      splash.frequency.setValueAtTime(220, now + 0.45);
      splash.frequency.exponentialRampToValueAtTime(90, now + 0.85);

      splashG.gain.setValueAtTime(this.volume * 0.28, now + 0.45);
      splashG.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

      splash.connect(splashG);
      splashG.connect(this.audioCtx.destination);
      splash.start(now + 0.45);
      splash.stop(now + 0.9);
    } catch {}
  }

  // 💀 11. Danger Skull: Deep thunder gong + sinister cursed resonance
  public playSkullDanger(): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;

      // Low ominous gong
      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'square';

      osc1.frequency.setValueAtTime(110, now);
      osc1.frequency.exponentialRampToValueAtTime(38, now + 1.8);

      osc2.frequency.setValueAtTime(116, now);
      osc2.frequency.exponentialRampToValueAtTime(32, now + 1.8);

      gain.gain.setValueAtTime(this.volume * 0.5, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.9);
      osc2.stop(now + 1.9);

      // Eerie minor dissonance
      const dis = this.audioCtx.createOscillator();
      const dg = this.audioCtx.createGain();
      dis.type = 'sine';
      dis.frequency.setValueAtTime(370, now + 0.15); // F#
      dis.frequency.exponentialRampToValueAtTime(175, now + 1.5);

      dg.gain.setValueAtTime(this.volume * 0.3, now + 0.15);
      dg.gain.exponentialRampToValueAtTime(0.001, now + 1.6);

      dis.connect(dg);
      dg.connect(this.audioCtx.destination);
      dis.start(now + 0.15);
      dis.stop(now + 1.6);
    } catch {}
  }

  // 12. Arrival chime on destination landing
  public playArrivalChime(isAdvantage: boolean): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const notes = isAdvantage ? [523.25, 659.25, 783.99] : [392, 330, 261.63];
      notes.forEach((freq, idx) => {
        const time = now + idx * 0.08;
        const osc = this.audioCtx!.createOscillator();
        const gain = this.audioCtx!.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(this.volume * 0.22, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

        osc.connect(gain);
        gain.connect(this.audioCtx!.destination);

        osc.start(time);
        osc.stop(time + 0.16);
      });
    } catch {}
  }

  // Backward compatibility / general fallback aliases
  public playSetback(): void {
    this.playTrapSound();
  }

  public playAdvantage(): void {
    this.playHorseSound();
  }

  // 13. Victory Fanfare
  public playVictory(): void {
    if (this.isMuted) return;
    this.ensureAudioContextRunning();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const fanfare = [
        { f: 523.25, d: 0.12, t: 0.0 },
        { f: 523.25, d: 0.12, t: 0.14 },
        { f: 523.25, d: 0.12, t: 0.28 },
        { f: 659.25, d: 0.35, t: 0.44 },
        { f: 587.33, d: 0.16, t: 0.82 },
        { f: 659.25, d: 0.16, t: 1.0 },
        { f: 783.99, d: 0.16, t: 1.18 },
        { f: 1046.5, d: 0.7, t: 1.36 }
      ];

      fanfare.forEach(note => {
        const time = now + note.t;
        const osc = this.audioCtx!.createOscillator();
        const gain = this.audioCtx!.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note.f, time);

        gain.gain.setValueAtTime(this.volume * 0.35, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + note.d);

        osc.connect(gain);
        gain.connect(this.audioCtx!.destination);

        osc.start(time);
        osc.stop(time + note.d);
      });
    } catch {}
  }
}
