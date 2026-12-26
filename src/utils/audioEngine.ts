// Procedural Web Audio API synthesizer for FM Radio & In-Car Music Player
// Avoids external broken audio URLs and gives immediate responsive audio feedback

class CarAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private activeMode: 'none' | 'music' | 'radio' = 'none';
  private step = 0;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.28;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setVolume(volumePercent: number) {
    if (!this.masterGain || !this.ctx) return;
    const clamped = Math.max(0, Math.min(100, volumePercent));
    this.masterGain.gain.setTargetAtTime((clamped / 100) * 0.45, this.ctx.currentTime, 0.04);
  }

  public playClickBeep(freq = 660) {
    try {
      this.ensureContext();
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.065);
    } catch {
      // Audio context blocked before gesture
    }
  }

  public startMusic(rootHz: number, bpm: number, volumePercent: number) {
    this.stop();
    this.ensureContext();
    this.setVolume(volumePercent);
    this.activeMode = 'music';
    this.step = 0;

    const intervalMs = Math.max(180, Math.round((60 / bpm / 2) * 1000));
    const scale = [1, 1.2, 1.5, 1.8, 2, 1.5, 1.33, 1.2];

    const triggerNote = () => {
      if (this.activeMode !== 'music' || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const mult = scale[this.step % scale.length];

      // Bass pulse on even beats
      if (this.step % 2 === 0) {
        const bass = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bass.type = 'triangle';
        bass.frequency.setValueAtTime(rootHz * 0.5, now);
        bassGain.gain.setValueAtTime(0.32, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        bass.connect(bassGain);
        bassGain.connect(this.masterGain);
        bass.start(now);
        bass.stop(now + 0.25);
      }

      // Warm synth arpeggio
      const arp = this.ctx.createOscillator();
      const arpFilter = this.ctx.createBiquadFilter();
      const arpGain = this.ctx.createGain();
      arp.type = 'sawtooth';
      arp.frequency.setValueAtTime(rootHz * mult * 2, now);
      arpFilter.type = 'lowpass';
      arpFilter.frequency.setValueAtTime(950, now);
      arpGain.gain.setValueAtTime(0.11, now);
      arpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      arp.connect(arpFilter);
      arpFilter.connect(arpGain);
      arpGain.connect(this.masterGain);
      arp.start(now);
      arp.stop(now + 0.22);

      this.step++;
    };

    triggerNote();
    this.loopTimer = window.setInterval(triggerNote, intervalMs);
  }

  public startRadio(baseHz: number, volumePercent: number) {
    this.stop();
    this.ensureContext();
    this.setVolume(volumePercent);
    this.activeMode = 'radio';
    this.step = 0;

    // Brief analog FM tuning static burst
    if (this.ctx && this.masterGain) {
      const bufferSize = this.ctx.sampleRate * 0.14;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.25;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      nGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.14);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start();
    }

    const chords = [
      [1, 1.25, 1.5],
      [1.125, 1.33, 1.66],
      [0.89, 1.125, 1.33],
      [1, 1.25, 1.5],
    ];

    const playPad = () => {
      if (this.activeMode !== 'radio' || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const chord = chords[this.step % chords.length];
      chord.forEach((ratio) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseHz * ratio, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.09, now + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 1.4);
      });
      this.step++;
    };

    playPad();
    this.loopTimer = window.setInterval(playPad, 1400);
  }

  public stop() {
    this.activeMode = 'none';
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }
}

export const carAudio = new CarAudioEngine();
