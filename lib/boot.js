// The AURA opening: its timeline, status wording and generated start-up music.

// Seconds until everything is on screen.
export const BUILD_SECONDS = 13;

// Seconds until the opening has settled into the home screen.
export const HOME_SECONDS = BUILD_SECONDS + 1;

// The compass and status line belong to the opening: they fade out before the
// home screen.
export function openingAlpha(t) {
  return Math.min(1, Math.max(0, HOME_SECONDS - t));
}

export function statusLabel(status) {
  if (status === "ok") return "AURA online";
  if (status === "error") return "AURA offline";
  return "Connecting…";
}

// Splits an upright line running from `from` down to `to` around the `holes`
// ([top, bottom] ranges), so that it passes behind text rather than through it.
export function uprightSegments(from, to, holes) {
  const segments = [];
  let start = from;
  for (const [top, bottom] of [...holes].sort((a, b) => a[0] - b[0])) {
    if (bottom <= start || top >= to) continue;
    if (top > start) segments.push([start, top]);
    start = bottom;
  }
  if (start < to) segments.push([start, to]);
  return segments;
}

const note = (frequency, at, length, volume, type = "sine", slideTo) => ({
  frequency,
  at,
  length,
  volume,
  type,
  slideTo,
});

export function soundPlan() {
  const scale = [220, 261.6, 329.6, 392, 440, 523.3, 659.3];
  return [
    // Low bed and power-up sweep
    note(55, 0, 13, 0.25),
    note(82.4, 2, 11, 0.12, "triangle"),
    note(120, 0, 2.2, 0.08, "sawtooth", 900),
    // A tick as each ring appears, and four more before the name
    ...[2.2, 2.8, 3.4, 4, 9.4, 9.9, 10.4, 10.9].map((at, i) =>
      note(440 + i * 70, at, 0.25, 0.12, "square", 220),
    ),
    // Climbing notes and a pulse while the model builds
    ...Array.from({ length: 30 }, (_, i) =>
      note(scale[i % 7] * (i > 20 ? 2 : 1), 4 + i * 0.25, 0.35, 0.07, "triangle"),
    ),
    ...Array.from({ length: 14 }, (_, i) => note(90, 4.5 + i * 0.5, 0.22, 0.25, "sine", 40)),
    // Closing chord
    ...[220, 277.2, 329.6, 440, 659.3].map((f) => note(f, 11.6, 3.2, 0.09, "triangle")),
  ];
}

// Schedules the plan on a Web Audio context.
export function playPlan(context, output) {
  for (const { frequency, at, length, volume, type, slideTo } of soundPlan()) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + at;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(0.4, length / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain);
    gain.connect(output);
    oscillator.start(start);
    oscillator.stop(start + length + 0.05);
  }
}
