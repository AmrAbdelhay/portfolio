/* Original, seamless ambient loop for the portfolio. Run with Node.js. */
const fs = require("node:fs");
const path = require("node:path");

const sampleRate = 22050;
const chordLength = 4;
const chords = [
  [48, 55, 60, 64, 67],
  [45, 52, 57, 60, 64],
  [41, 48, 53, 57, 60],
  [43, 50, 55, 59, 62],
  [48, 55, 60, 64, 67],
  [45, 52, 57, 60, 64],
  [41, 48, 53, 57, 64],
  [43, 50, 55, 60, 62],
];
const duration = chords.length * chordLength;
const frames = sampleRate * duration;
const samples = new Float32Array(frames);
const tau = 2 * Math.PI;
const frequency = note => 440 * 2 ** ((note - 69) / 12);

function addTone(start, length, note, amplitude, attack, release, overtone) {
  const startFrame = Math.round(start * sampleRate);
  const count = Math.round(length * sampleRate);
  const pitch = frequency(note);
  for (let i = 0; i < count; i++) {
    const time = i / sampleRate;
    const envelope = Math.min(1, time / attack, Math.max(0, (length - time) / release));
    const smooth = Math.sin(Math.PI * Math.min(1, envelope) / 2) ** 2;
    const phase = tau * pitch * time;
    const wave = Math.sin(phase) + overtone * Math.sin(phase * 2);
    samples[(startFrame + i) % frames] += amplitude * smooth * wave;
  }
}

chords.forEach((chord, index) => {
  const start = index * chordLength;
  chord.forEach((note, voice) => addTone(start, chordLength + 1.2, note, voice === 0 ? .052 : .023, 1.2, 1.4, .12));
  [2, 4, 3].forEach((voice, beat) => {
    const time = start + .5 + beat * 1.13;
    addTone(time, 1.75, chord[voice] + 12, .022, .025, 1.6, .23);
    addTone(time + .3, 1.5, chord[voice] + 12, .007, .06, 1.4, .12);
  });
});

const wav = Buffer.alloc(44 + frames * 2);
wav.write("RIFF", 0);
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(sampleRate, 24);
wav.writeUInt32LE(sampleRate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(frames * 2, 40);
let peak = 0;
for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
const normalization = .68 / peak;
for (let i = 0; i < frames; i++) wav.writeInt16LE(Math.round(samples[i] * normalization * 32767), 44 + i * 2);
fs.writeFileSync(path.join(__dirname, "..", "public", "portfolio-ambient.wav"), wav);

// Keep the original tone and timing. Scale the samples directly so mobile
// browsers also play the quiet mix, and taper the seam to prevent a click.
const quiet = Buffer.from(wav);
const fadeFrames = Math.round(sampleRate * .012);
for (let i = 0; i < frames; i++) {
  const offset = 44 + i * 2;
  const distance = Math.min(i, frames - 1 - i);
  const fade = Math.min(1, distance / fadeFrames);
  const sample = wav.readInt16LE(offset);
  quiet.writeInt16LE(Math.round(sample * .09 * fade), offset);
}
fs.writeFileSync(path.join(__dirname, "..", "public", "portfolio-ambient-clear.wav"), quiet);
