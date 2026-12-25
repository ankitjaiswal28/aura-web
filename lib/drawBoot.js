// Draws one frame of the AURA opening on a canvas, `t` seconds after start.
// Colours and the font come from the theme tokens, passed in by the caller.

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

export function drawBoot(g, t, { colors, font, label, width, height }) {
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
    const high = 22 - oy;
    path([[180, high], [500, high]], frame, blue, 1);
    for (let i = 0; i <= 29 * frame; i++) {
      const x = 180 + i * 11;
      path([[x, high], [x, high + (i % 5 ? 5 : 10)]], 1, blue, 1);
    }
    text("N", CX, high - 6, 10, dim);
  }

  // Side panels: decoration, not real data.
  function panel(x, y, at, title, body) {
    const f = ease((t - at) / 0.6);
    if (!f) return;
    g.globalAlpha = f;
    g.strokeStyle = blue;
    g.lineWidth = 0.5;
    g.strokeRect(x, y + (1 - f) * 30, 148, 84 * f);
    if (f > 0.8) {
      text(title, x + 8, y + 14, 10, dim, "left");
      body(x, y);
    }
    g.globalAlpha = 1;
  }

  if (!narrow) {
    panel(left + 18, 88, 9.4, "Activity", (x, y) => {
      g.fillStyle = good;
      for (let i = 0; i < 12; i++) {
        const h = 14 + 36 * Math.abs(Math.sin(t * 2 + i * 0.8));
        g.fillRect(x + 10 + i * 11, y + 76 - h, 5, h);
      }
    });
    panel(left + 18, 200, 9.9, "Signal", (x, y) => {
      g.fillStyle = yellow;
      for (let i = 0; i < 64; i++) {
        const h = 2 + 28 * Math.abs(Math.sin(t * 6 + i * 0.55) * Math.sin(i * 0.11 + t));
        g.fillRect(x + 10 + i * 2, y + 48 - h / 2, 1, h);
      }
    });
    panel(right - 166, 88, 10.4, "Radar", (x, y) => {
      const [rx, ry] = [x + 74, y + 50];
      g.strokeStyle = blue;
      for (const r of [12, 22, 30]) {
        g.beginPath();
        g.arc(rx, ry, r, 0, TAU);
        g.stroke();
      }
      path([[rx, ry], [rx + Math.cos(t * 2) * 30, ry + Math.sin(t * 2) * 30]], 1, ink, 1.5);
      dot(rx + 14, ry - 9, 2.5, yellow, 8);
    });
    panel(right - 166, 200, 10.9, "Data flow", (x, y) => {
      [sky, blue, yellow].forEach((color, k) => {
        const points = Array.from({ length: 21 }, (_, i) => [
          x + 10 + i * 6.4,
          y + 34 + k * 16 + Math.sin(i * 0.7 + t * 3 + k * 2) * 7,
        ]);
        path(points, 1, color, 1.2);
      });
    });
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
