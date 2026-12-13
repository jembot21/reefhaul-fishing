// Short envelopes and filtered noise supply every sound without downloaded assets.
export class SeaAudio {
  constructor() { this.context = null; this.muted = false; this.ambience = 0; }
  unlock() {
    if (!this.context) this.context = new window.AudioContext();
    this.context.resume().catch(() => {});
  }
  tone(frequency, duration = 0.12, waveform = 'sine', loudness = 0.035, pitchRatio = 1) {
    if (this.muted || !this.context) return;
    const engine = this.context, now = engine.currentTime;
    const oscillator = engine.createOscillator(), envelope = engine.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, frequency * pitchRatio), now + duration);
    envelope.gain.setValueAtTime(0.001, now);
    envelope.gain.linearRampToValueAtTime(loudness, now + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(envelope); envelope.connect(engine.destination);
    oscillator.start(now); oscillator.stop(now + duration + 0.02);
  }
  noise(duration, loudness, cutoff) {
    if (this.muted || !this.context) return;
    const engine = this.context, now = engine.currentTime;
    const buffer = engine.createBuffer(1, Math.floor(engine.sampleRate * duration), engine.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let sample = 0; sample < samples.length; sample += 1) samples[sample] = 2 * Math.random() - 1;
    const source = engine.createBufferSource(), lowpass = engine.createBiquadFilter(), envelope = engine.createGain();
    source.buffer = buffer; lowpass.type = 'lowpass'; lowpass.frequency.value = cutoff;
    envelope.gain.setValueAtTime(loudness, now);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + duration);
    source.connect(lowpass); lowpass.connect(envelope); envelope.connect(engine.destination); source.start(now);
  }
  play(cue) {
    switch (cue) {
      case 'cast': this.noise(0.3, 0.06, 1900); break;
      case 'plop': this.tone(260, 0.22, 'sine', 0.08, 0.3); this.noise(0.13, 0.05, 900); break;
      case 'nibble': this.tone(780, 0.06, 'triangle', 0.025, 0.7); break;
      case 'bite': this.noise(0.42, 0.15, 2300); this.tone(880, 0.18, 'sine', 0.07, 1.7); break;
      case 'hook': this.tone(540, 0.2, 'triangle', 0.06, 1.8); break;
      case 'reel': this.tone(175, 0.025, 'triangle', 0.018); break;
      case 'creak': this.tone(110, 0.1, 'sawtooth', 0.012, 0.7); break;
      case 'snap': this.noise(0.17, 0.09, 3600); break;
      case 'coin': case 'catch':
        [523, 659, 784, 1047].forEach((note, beat) => window.setTimeout(() => this.tone(note, 0.22, 'triangle', 0.05), beat * 90));
        break;
    }
  }
  update(seconds) {
    this.ambience += seconds;
    if (this.ambience <= 7) return;
    this.ambience = 0;
    this.noise(3, 0.016, 500); this.tone(1700, 0.17, 'sine', 0.008, 1.3);
  }
}
