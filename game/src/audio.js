// WebAudio garden chimes for Sunny Hedge Maze, synthesised in code.
// No audio files and no network: short oscillator notes for key pickups,
// the gate opening, bee stings, dash whooshes and the win jingle.
// The context only starts after a real keyboard or mouse gesture.

export const soundSunny = {
  context: null,
  muted: false,
  ensure() {
    if (this.context === null) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.context = new AudioCtor();
    }
    if (this.context !== null && this.context.state === "suspended") {
      this.context.resume();
    }
  },
  tone(frequency, seconds, delay, type, volume) {
    if (this.muted || this.context === null) return;
    const startAt = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(volume, startAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + seconds);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + seconds + 0.02);
  },
  keyChime(keysHeld) {
    this.tone(880 + keysHeld * 160, 0.16, 0, "triangle", 0.16);
    this.tone(1320 + keysHeld * 160, 0.22, 0.07, "sine", 0.14);
    this.tone(1760, 0.26, 0.14, "sine", 0.08);
  },
  gateOpen() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((note, index) => {
      this.tone(note, 0.34, index * 0.11, "triangle", 0.15);
    });
  },
  sting() {
    this.tone(196, 0.2, 0, "sawtooth", 0.1);
    this.tone(147, 0.28, 0.08, "sawtooth", 0.09);
  },
  dashWhoosh() {
    this.tone(392, 0.12, 0, "sine", 0.07);
    this.tone(587, 0.14, 0.05, "sine", 0.06);
  },
  pinDrop() {
    this.tone(1175, 0.1, 0, "sine", 0.09);
  },
  closeCall() {
    this.tone(1568, 0.12, 0, "triangle", 0.1);
  },
  winJingle() {
    const notes = [659, 784, 988, 1319, 1568];
    notes.forEach((note, index) => {
      this.tone(note, 0.4, index * 0.13, "triangle", 0.15);
    });
  },
  timeoutTone() {
    this.tone(330, 0.3, 0, "triangle", 0.12);
    this.tone(262, 0.42, 0.18, "triangle", 0.12);
  },
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },
};
