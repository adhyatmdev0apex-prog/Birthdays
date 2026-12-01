/**
 * Toybox & Storybook Audio Engine for Anugrah's 1st Birthday
 * Synthesizes sparkling music-box lullaby chords, playful xylophone taps,
 * cheerful balloon pop sounds, magical harp arpeggios, and Happy Birthday!
 */
export class AudioEngine {
  constructor() {
    this.unlocked = false;
    this.isMuted = false;
    this.ctx = null;
    this.masterGain = null;
    this.ambientTimer = null;
    this.melodyTimers = [];
    this.activeMode = "quiet";
  }

  setup() {}

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.42, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    this.ensureContext();
    this.startMusicBoxAmbient();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.42, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  playBell(freq, duration = 2.0, gainLevel = 0.13, type = "sine") {
    if (!this.ctx || this.isMuted) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2200, this.ctx.currentTime);

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(gainLevel, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + duration + 0.08);
    } catch {}
  }

  playPop() {
    if (!this.ctx || this.isMuted) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.065);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch {}
  }

  playSparkleRun() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playBell(f, 1.5, 0.12, "sine"), i * 95);
    });
  }

  startMusicBoxAmbient() {
    if (!this.ctx || this.ambientTimer) return;
    // Bright cheerful lullaby music-box chords (C major -> G -> Am -> F)
    const chords = [
      [523.25, 659.25, 783.99, 1046.5],
      [392.00, 493.88, 587.33, 783.99],
      [440.00, 523.25, 659.25, 880.00],
      [349.23, 440.00, 523.25, 698.46]
    ];
    let idx = 0;

    const loop = () => {
      if (this.activeMode !== "celebration" && !this.isMuted) {
        const notes = chords[idx % chords.length];
        notes.forEach((f, i) => {
          setTimeout(() => {
            if (!this.isMuted && this.activeMode !== "celebration") {
              this.playBell(f, 2.6, 0.065, "sine");
              this.playBell(f * 0.5, 3.0, 0.03, "triangle");
            }
          }, i * 260);
        });
        idx++;
      }
      this.ambientTimer = setTimeout(loop, 4400);
    };
    loop();
  }

  setMode(mode) {
    this.activeMode = mode;
    this.ensureContext();

    if (mode === "reveal") {
      [523.25, 587.33, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => this.playBell(f, 2.2, 0.14, "sine"), i * 105);
      });
    } else if (mode === "celebration") {
      this.playBirthdayMelody();
    } else if (mode === "finale") {
      this.stopMelody();
      [523.25, 659.25, 783.99].forEach((f, i) => {
        setTimeout(() => this.playBell(f, 3.4, 0.08, "sine"), 300 + i * 280);
      });
    } else {
      this.stopMelody();
    }
  }

  playBirthdayMelody() {
    this.ensureContext();
    this.stopMelody();
    if (!this.ctx || this.isMuted) return;

    const C5 = 523.25, D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99, A5 = 880.00, Bb5 = 932.33, C6 = 1046.50;
    const score = [
      [C5, 0.34, 0.0],  [C5, 0.24, 0.38], [D5, 0.58, 0.66], [C5, 0.58, 1.32], [F5, 0.58, 1.98], [E5, 1.05, 2.64],
      [C5, 0.34, 3.96], [C5, 0.24, 4.34], [D5, 0.58, 4.62], [C5, 0.58, 5.28], [G5, 0.58, 5.94], [F5, 1.05, 6.60],
      [C5, 0.34, 7.92], [C5, 0.24, 8.30], [C6, 0.58, 8.58], [A5, 0.58, 9.24], [F5, 0.58, 9.90], [E5, 0.58, 10.56], [D5, 1.05, 11.22],
      [Bb5, 0.34, 12.54],[Bb5, 0.24, 12.92],[A5, 0.58, 13.20],[F5, 0.58, 13.86],[G5, 0.58, 14.52],[F5, 1.5, 15.18]
    ];

    score.forEach(([freq, dur, delay]) => {
      const t = setTimeout(() => {
        if (!this.isMuted && this.activeMode === "celebration") {
          this.playBell(freq, dur * 1.4, 0.16, "sine");
          this.playBell(freq * 0.5, dur * 1.2, 0.055, "triangle");
        }
      }, delay * 1000);
      this.melodyTimers.push(t);
    });
  }

  stopMelody() {
    this.melodyTimers.forEach(t => clearTimeout(t));
    this.melodyTimers = [];
  }
}
