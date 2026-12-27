/* Render the portfolio's original, quiet stereo background loop with Node.js. */
const fs = require("node:fs");
const path = require("node:path");

const sampleRate = 24000;
const seconds = 48;
const frames = sampleRate * seconds;
const left = new Float64Array(frames);
const right = new Float64Array(frames);
const tau = 2 * Math.PI;

// Long, overlapping notes and a few soft, widely spaced piano-like accents.
const notes = [
  [0, 18, 57, .62, -.2],
  [1, 15, 64, .45, .35],
  [5, 16, 71, .32, -.4],
  [9, 13, 61, .48, .1],
  [14, 17, 68, .39, .3],
  [16, 19, 54, .56, -.2],
  [22, 14, 64, .42, -.35],
  [26, 16, 59, .49, .18],
  [29, 16, 66, .34, -.12],
  [35, 15, 62, .42, .32],
  [37, 19, 57, .49, -.28],
  [41, 14, 64, .41, .12],
  [44, 13, 69, .29, .35],
];
const accents = [
  [3.2, 76, -.28], [11.8, 73, .24], [19.5, 71, -.16],
  [24.8, 76, .26], [33.6, 73, -.32], [42.3, 69, .18],
];

function render(start, duration, pitch, level, pan, accent) {
  const frequency = 440 * 2 ** ((pitch - 69) / 12);
  const startFrame = Math.round(start * sampleRate);
  const count = Math.round(duration * sampleRate);
  for (let index = 0; index < count; index++) {
    const time = index / sampleRate;
    const frame = (startFrame + index) % frames;
    const phase = tau * frequency * time;
    const envelope = accent
      ? (1 - Math.exp(-time * 22)) * Math.exp(-time / 1.45) * Math.sin(Math.PI * Math.min(1, (duration - time) / 2) / 2) ** 2
      : Math.sin(Math.PI * time / duration) ** 2;
    const tone = Math.sin(phase) + (accent ? .14 : .045) * Math.sin(2 * phase);
    const sample = level * envelope * tone;
    left[frame] += sample * (1 - pan);
    right[frame] += sample * (1 + pan);
  }
}

for (const note of notes) render(...note, false);
for (const [time, pitch, pan] of accents) render(time, 7, pitch, .34, pan, true);

let peak = 0;
for (let i = 0; i < frames; i++) peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
const gain = .025 / peak;
const wav = Buffer.alloc(44 + frames * 4);
wav.write("RIFF", 0);
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(sampleRate, 24);
wav.writeUInt32LE(sampleRate * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(frames * 4, 40);
for (let i = 0; i < frames; i++) {
  wav.writeInt16LE(Math.round(left[i] * gain * 32767), 44 + i * 4);
  wav.writeInt16LE(Math.round(right[i] * gain * 32767), 46 + i * 4);
}
fs.writeFileSync(path.join(__dirname, "..", "public", "portfolio-quiet.wav"), wav);
