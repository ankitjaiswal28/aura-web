// Draws one frame of the AURA opening on a canvas, `t` seconds after start.
// Colours and the font come from the theme tokens, passed in by the caller.

import { openingAlpha, uprightSegments } from "./boot";

// The scene is laid out on 680 x 400 and centred; its edges stretch to the screen.
const WIDTH = 680;
const HEIGHT = 400;
const PHONE_WIDTH = 400; // narrow screens show only the centre
const CX = 340;
const CY = 195;
const TAU = Math.PI * 2;

const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);

// Points spread evenly over a sphere, linked to their close neighbours.
const NODES = Array.from({ length: 110 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 110;
  const r = Math.sqrt(1 - y * y);
  return [Math.cos(i * 2.39996) * r, y, Math.sin(i * 2.39996) * r];
});
const LINKS = NODES.flatMap((p, i) =>
  NODES.slice(i + 1).flatMap((q, k) =>
    Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.42 ? [[i, i + 1 + k]] : [],
  ),
);

const WIRES = [
  [[0, 330], [90, 330], [130, 290], [200, 290], [245, 245], [292, 224]],
  [[680, 70], [590, 70], [550, 110], [480, 110], [430, 160], [390, 172]],
  [[0, 60], [70, 60], [120, 110], [215, 110], [260, 150], [292, 168]],
];

export function drawBoot(g, t, { colors, font, label, width, height, holes = [] }) {
  const { bg, ink, dim, sky, blue, red, yellow, good } = colors;
  const wireColors = [red, yellow, good];
  const narrow = width < 640;
  const scale = Math.min(width / (narrow ? PHONE_WIDTH : WIDTH), height / HEIGHT);
  const viewWidth = width / scale;
  const viewHeight = height / scale;
  const ox = (viewWidth - WIDTH) / 2;
  const oy = (viewHeight - HEIGHT) / 2;
  const left = -ox;
  const right = WIDTH + ox;
  // Power lines start at the real screen edges.
  const wires = WIRES.map(([[x, y], ...rest]) => [[x ? right : left, y], ...rest]);

  // Draws the first `fraction` of a path and returns where it ends.
  function path(points, fraction, color, width) {
    const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    let left = lengths.reduce((a, b) => a + b, 0) * clamp(fraction);
    let head = points[0];
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(...head);
    for (let i = 0; i < lengths.length && left > 0; i++) {
      const u = Math.min(1, left / lengths[i]);
      const [from, to] = [points[i], points[i + 1]];
      head = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u];
      g.lineTo(...head);
      left -= lengths[i];
    }
    g.stroke();
    return head;
  }

  function dot(x, y, radius, color, glow = 0) {
    g.fillStyle = color;
    g.shadowColor = color;
    g.shadowBlur = glow;
    g.beginPath();
    g.arc(x, y, radius, 0, TAU);
    g.fill();
    g.shadowBlur = 0;
  }

  function arc(radius, from, sweep, color, width) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.arc(CX, CY, radius, from, from + sweep);
    g.stroke();
  }

  function text(value, x, y, size, color, align = "center") {
    g.fillStyle = color;
    g.font = `${size}px ${font}`;
    g.textAlign = align;
    g.fillText(value, x, y);
  }

  g.save();
  g.scale(scale, scale);
  g.fillStyle = bg;
  g.fillRect(0, 0, viewWidth, viewHeight);
  g.translate(ox, oy);

  for (let i = 0; i < 220; i++) {
    g.globalAlpha = 0.2 + 0.25 * Math.abs(Math.sin(t + i));
    dot(left + ((i * 97.3) % viewWidth), ((i * 53.7 + i * i * 1.9) % viewHeight) - oy, i % 7 ? 0.6 : 1.2, ink);
  }
  g.globalAlpha = 1;

  // How far the opening has turned into the home screen.
  const opening = openingAlpha(t);
  const home = 1 - opening;

  // On the home screen two upright lines run from the top and bottom edges to
  // the rings, breaking where text sits over them.
  if (home) {
    // Text positions arrive in screen pixels.
    const gaps = holes.map(([a, b]) => [a / scale - oy, b / scale - oy]);
    g.globalAlpha = home;
    [
      [-oy, CY - 110],
      [CY + 110, HEIGHT + oy],
    ].forEach(([from, to]) => {
      for (const [a, b] of uprightSegments(from, to, gaps)) path([[CX, a], [CX, b]], 1, blue, 1.5);
    });
    g.globalAlpha = 1;
  }

  // Red, yellow and green power lines run in, then keep carrying pulses.
  wires.forEach((wire, k) => {
    const f = (t - k * 0.6) / 2;
    if (f <= 0) return;
    const head = path(wire, f, wireColors[k], k ? 1.5 : 2.5);
    if (f < 1) {
      dot(head[0], head[1], 4, ink, 18);
      return;
    }
    const u = (t * 0.5 + k * 0.3) % 1;
    const s = Math.floor(u * (wire.length - 1));
    const v = u * (wire.length - 1) - s;
    dot(
      wire[s][0] + (wire[s + 1][0] - wire[s][0]) * v,
      wire[s][1] + (wire[s + 1][1] - wire[s][1]) * v,
      2.5,
      wireColors[k],
      10,
    );
  });

  if (t > 1.8) dot(CX, CY, 3 + 5 * ease(t - 1.8), yellow, 30);

  [
    [62, sky, 3, 0.9, 2.2],
    [74, blue, 7, -0.6, 2.8],
    [90, sky, 2, 0.4, 3.4],
    [104, yellow, 2, -0.3, 4],
  ].forEach(([radius, color, width, speed, at], k) => {
    const f = ease((t - at) / 1.2);
    if (!f) return;
    if (k === 1) {
      g.setLineDash([2, 4]);
      arc(radius, t * speed, TAU * f, color, width);
      g.setLineDash([]);
      return;
    }
    for (let n = 0; n < 3; n++) {
      arc(radius, t * speed + (n * TAU) / 3, (TAU / 3) * (k === 3 ? 0.3 : 0.72) * f, color, width);
    }
  });

  // The neural model builds node by node and turns.
  const count = Math.floor(NODES.length * clamp((t - 4) / 3.5));
  if (count) {
    const cos = Math.cos(t * 0.5);
    const sin = Math.sin(t * 0.5);
    const points = NODES.slice(0, count).map(([x, y, z]) => [
      CX + (x * cos - z * sin) * 54,
      CY + y * 54,
      x * sin + z * cos,
    ]);
    g.lineWidth = 0.6;
    g.strokeStyle = blue;
    for (const [i, j] of LINKS) {
      const a = points[i];
      const b = points[j];
      if (!a || !b) continue;
      g.globalAlpha = 0.18 + (0.25 * (a[2] + 1)) / 2;
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }
    points.forEach(([x, y, z], i) => {
      g.globalAlpha = 0.35 + (0.65 * (z + 1)) / 2;
      dot(x, y, 1.6, i % 11 ? blue : yellow, i % 11 ? 0 : 8);
    });
    g.globalAlpha = 1;
  }

  // Bursts of dots around the core
  const burst = ease((t - 7.4) / 1.4);
  if (burst) {
    for (let a = 0; a < 12; a++) {
      for (let k = 0; k < 4; k++) {
        const distance = 116 + k * 13 * burst;
        const angle = (a * TAU) / 12 + t * 0.12;
        g.globalAlpha = burst * (1 - k * 0.2) * (0.6 + 0.4 * Math.sin(t * 5 - k));
        dot(
          CX + Math.cos(angle) * distance,
          CY + Math.sin(angle) * distance,
          2.6 - k * 0.4,
          (Math.floor(t / 1.5) + a) % 2 ? sky : blue,
          8,
        );
      }
    }
    g.globalAlpha = 1;
  }

  // Frame line and compass scale
  const frame = ease(t - 8.8);
  if (frame) {
    const low = HEIGHT + oy - 28;
    path([[left + 20, low], [220, low], [240, low + 12], [440, low + 12], [460, low], [right - 20, low]], frame, blue, 2);
    if (opening) {
      g.globalAlpha = opening;
      const high = 22 - oy;
      path([[180, high], [500, high]], frame, blue, 1);
      for (let i = 0; i <= 29 * frame; i++) {
        const x = 180 + i * 11;
        path([[x, high], [x, high + (i % 5 ? 5 : 10)]], 1, blue, 1);
      }
      text("N", CX, high - 6, 10, dim);
      g.globalAlpha = 1;
    }
  }

  // Home only: small yellow and blue dots blink all over the screen, each at its
  // own slow pace. The two multipliers spread them evenly.
  if (home) {
    for (let i = 0; i < 90; i++) {
      const blink = Math.abs(Math.sin(t * (0.8 + (i % 5) * 0.25) + i * 2.4));
      g.globalAlpha = home * (0.1 + 0.9 * blink ** 3);
      dot(
        left + ((i * 0.754877) % 1) * viewWidth,
        ((i * 0.569840) % 1) * viewHeight - oy,
        i % 4 ? 1.1 : 1.8,
        i % 2 ? blue : yellow,
        8,
      );
    }
    g.globalAlpha = 1;
  }

  // Home only: the yellow core keeps breathing, and its light travels out over
  // the whole screen as ripples and drifting sparks.
  if (home) {
    const breath = 0.5 + 0.5 * Math.sin(t * 2.4);
    g.globalAlpha = home * (0.25 + 0.2 * breath);
    dot(CX, CY, 10 + 6 * breath, yellow, 40);
    const reach = Math.hypot(viewWidth, viewHeight) / 2;
    for (let k = 0; k < 3; k++) {
      const u = (t * 0.16 + k / 3) % 1;
      g.globalAlpha = home * 0.55 * (1 - u);
      arc(15 + reach * u, 0, TAU, yellow, 1);
    }
    for (let i = 0; i < 28; i++) {
      // The golden angle spreads the sparks evenly; each keeps its own pace.
      const angle = i * 2.39996;
      const u = (t * (0.07 + (i % 5) * 0.015) + i * 0.137) % 1;
      const distance = 18 + reach * u;
      g.globalAlpha = home * Math.sin(u * Math.PI);
      dot(CX + Math.cos(angle) * distance, CY + Math.sin(angle) * distance, i % 3 ? 1 : 1.6, yellow, 10);
    }
    g.globalAlpha = 1;
  }

  // The name and the real backend status, with one yellow shockwave.
  const on = clamp((t - 11.6) / 0.8);
  if (on) {
    g.globalAlpha = on * 0.8;
    g.fillStyle = bg;
    g.fillRect(CX - 46, CY - 17, 92, 32);
    g.globalAlpha = on;
    g.shadowColor = yellow;
    g.shadowBlur = 16;
    text("AURA", CX, CY + 8, 26, ink);
    g.shadowBlur = 0;
    // The home screen shows the status as an icon instead.
    g.globalAlpha = on * opening;
    text(label, CX, 360, 14, ink);
    const wave = clamp((t - 11.6) / 1.6);
    if (wave < 1) {
      g.globalAlpha = 1 - wave;
      arc(60 + wave * 280, 0, TAU, yellow, 2);
    }
    g.globalAlpha = 1;
  }
  g.restore();
}
