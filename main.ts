// news-image-20261127 — Sum up 27 November's world news in one image.
//
// The program draws a newspaper front page entirely in code (no image
// assets, no network, standard library only) and writes it to
// $MAKEFUN_OUTPUT_DIR/entry.png (default: ./out/entry.png).
//
// Coverage: the world's news of Friday 27 November 2026 as reported by
// about 03:00 UTC that day (a day-so-far build). Stories were checked
// against live wire reporting on the morning of 27 Nov 2026:
//   - New Zealand's final election results: Luxon's coalition one seat
//     short of a majority, dependent on the Opportunity Party.
//   - Gulf escalation: two Italian technicians killed in a Kuwait drone
//     strike (Iran denies blame); explosions on three tankers in the
//     Strait of Hormuz; ADNOC limits tanker entry.
//   - Ukraine: Zelensky warns of a new Russian mass strike in the
//     coming days; Russian strikes kill five and cut power.
//   - US Thanksgiving storm: ~400 flights cancelled, 724,000 without
//     power; Trump signs emergency aid for flooded Florida.
//   - Trump: Thanksgiving message attacks foes and immigrants; tells
//     Putin to pull back in Europe; says Putin may attend the G20.
//   - UK net migration falls to its lowest in almost three decades
//     (excluding the pandemic years).
// Ticker: Argentina bans money-printing; EU split over a $49bn Ukraine
// loan; Kim orders nuclear expansion; Colombia siege ends with all
// hostages freed; Depardieu to face trial.
//
// Output: a 1024 x 1024 PNG, deterministic — two runs write identical
// bytes (fixed PNG filter, fixed zlib level, no timestamps in the file).

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

// ---------------------------------------------------------------- font
// A 5x7 bitmap font, drawn from '#' rows. Uppercase letters, digits and
// the punctuation this page uses. Text is upper-cased before drawing.

type Glyph = string[]; // 7 rows of 5 characters ('#' = on, '.' = off)

const FONT: Record<string, Glyph> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "+": ["00000", "00100", "00100", "01110", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  '"': ["01010", "01010", "00000", "00000", "00000", "00000", "00000"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
};

// ------------------------------------------------------------- canvas
// A plain RGB raster with a few drawing primitives. Coordinates are
// clipped to the canvas so a drawing bug can never crash the run.

type RGB = [number, number, number];

class Canvas {
  readonly w: number;
  readonly h: number;
  readonly px: Uint8Array; // RGB, row-major

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h * 3);
  }

  set(x: number, y: number, c: RGB): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.px[i] = c[0];
    this.px[i + 1] = c[1];
    this.px[i + 2] = c[2];
  }

  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) this.set(i, j, c);
    }
  }

  // Bresenham line, any slope.
  line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0;
    let y = y0;
    for (;;) {
      this.set(x, y, c);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }

  // Thick line drawn as a stack of parallel thin lines.
  thickLine(x0: number, y0: number, x1: number, y1: number, t: number, c: RGB): void {
    const half = Math.floor(t / 2);
    for (let d = -half; d <= half; d++) {
      this.line(x0 + d, y0, x1 + d, y1, c);
      this.line(x0, y0 + d, x1, y1 + d, c);
    }
  }

  circle(cx: number, cy: number, r: number, c: RGB): void {
    for (let y = -r; y <= r; y++) {
      const span = Math.floor(Math.sqrt(r * r - y * y));
      for (let x = -span; x <= span; x++) this.set(cx + x, cy + y, c);
    }
  }

  ring(cx: number, cy: number, r: number, t: number, c: RGB): void {
    for (let a = 0; a < 360; a += 1) {
      const rad = (a * Math.PI) / 180;
      for (let d = 0; d < t; d++) {
        this.set(Math.round(cx + (r - d) * Math.cos(rad)), Math.round(cy + (r - d) * Math.sin(rad)), c);
      }
    }
  }

  // Scanline fill of a simple polygon given as [x, y] vertices.
  polygon(points: [number, number][], c: RGB): void {
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [, y] of points) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs: number[] = [];
      for (let i = 0; i < points.length; i++) {
        const [x0, y0] = points[i];
        const [x1, y1] = points[(i + 1) % points.length];
        if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
          xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) this.set(x, y, c);
      }
    }
  }

  // Draw one glyph cell at integer scale s; returns the advance in px.
  char(ch: string, x: number, y: number, s: number, c: RGB): number {
    const g = FONT[ch];
    if (!g) throw new Error(`no glyph for ${JSON.stringify(ch)}`);
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (g[row][col] === "1") this.rect(x + col * s, y + row * s, s, s, c);
      }
    }
    return 5 * s + s; // one blank column of scale s between letters
  }

  textWidth(text: string, s: number): number {
    let w = 0;
    for (const ch of text) w += 5 * s + s;
    return w > 0 ? w - s : 0;
  }

  // Draw text, upper-cased, at scale s. No wrapping: caller wraps.
  text(str: string, x: number, y: number, s: number, c: RGB): void {
    let cx = x;
    for (const raw of str.toUpperCase()) {
      cx += this.char(raw, cx, y, s, c);
    }
  }

  // Greedy word wrap into lines no wider than maxW px at scale s.
  wrap(str: string, s: number, maxW: number): string[] {
    const words = str.toUpperCase().split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let cur = "";
    for (const word of words) {
      const trial = cur ? `${cur} ${word}` : word;
      if (this.textWidth(trial, s) <= maxW || !cur) {
        cur = trial;
      } else {
        lines.push(cur);
        cur = word;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  // Wrapped paragraph; returns the y just below the last line.
  paragraph(str: string, x: number, y: number, s: number, maxW: number, lineH: number, c: RGB, maxLines = 99): number {
    const lines = this.wrap(str, s, maxW).slice(0, maxLines);
    lines.forEach((ln, i) => this.text(ln, x, y + i * lineH, s, c));
    return y + lines.length * lineH;
  }
}

// ---------------------------------------------------------- png encode
// Minimal PNG writer: 8-bit RGB, no interlace, filter 0 on every row,
// zlib level 9. Fully deterministic, so two runs are byte-identical.

const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(8 + data.length + 4);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}

function encodePng(cv: Canvas): Buffer {
  const raw = Buffer.alloc((cv.w * 3 + 1) * cv.h);
  for (let y = 0; y < cv.h; y++) {
    raw[y * (cv.w * 3 + 1)] = 0; // filter: none
    Buffer.from(cv.px.buffer, y * cv.w * 3, cv.w * 3).copy(raw, y * (cv.w * 3 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(cv.w, 0);
  ihdr.writeUInt32BE(cv.h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: RGB
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ------------------------------------------------------------ palette
const PAPER: RGB = [246, 241, 227];
const INK: RGB = [26, 26, 46];
const NAVY: RGB = [20, 33, 61];
const RED: RGB = [192, 57, 43];
const TEAL: RGB = [14, 124, 123];
const AMBER: RGB = [217, 142, 4];
const SLATE: RGB = [90, 96, 110];
const WHITE: RGB = [255, 255, 255];
const CARD: RGB = [255, 255, 255];
const RULE: RGB = [26, 26, 46];

// ------------------------------------------------------------ stories
interface Story {
  kicker: string;
  accent: RGB;
  headline: string;
  body: string;
  icon: "ballot" | "tanker" | "shield" | "storm" | "star" | "chart";
}

const STORIES: Story[] = [
  {
    kicker: "NEW ZEALAND",
    accent: NAVY,
    headline: "Luxon loses majority",
    body: "Final results: the National-led coalition falls one seat short of a majority. PM Luxon must now rely on the centrist Opportunity Party.",
    icon: "ballot",
  },
  {
    kicker: "THE GULF",
    accent: RED,
    headline: "Two killed as Gulf burns",
    body: "A drone strike in Kuwait kills two Italian technicians; Iran denies blame. Explosions hit three tankers in the Strait of Hormuz.",
    icon: "tanker",
  },
  {
    kicker: "UKRAINE",
    accent: TEAL,
    headline: "Kyiv braces for mass strike",
    body: "Zelensky warns of a new Russian mass strike in the coming days, as Russian attacks kill five and knock out power across Ukraine.",
    icon: "shield",
  },
  {
    kicker: "AMERICA",
    accent: AMBER,
    headline: "Storm ruins Thanksgiving",
    body: "A fierce storm cancels about 400 flights and leaves 724,000 homes dark. Trump signs emergency aid for flood-hit Florida.",
    icon: "storm",
  },
  {
    kicker: "WASHINGTON",
    accent: NAVY,
    headline: "Trump's Thanksgiving blast",
    body: "In his holiday message the president attacks foes and immigrants, tells Putin to pull back in Europe, and says Putin may attend the G20.",
    icon: "star",
  },
  {
    kicker: "BRITAIN",
    accent: TEAL,
    headline: "Migration at 30-year low",
    body: "Net migration falls to its lowest in almost three decades, outside the pandemic years, new official figures show.",
    icon: "chart",
  },
];

// -------------------------------------------------------------- icons
// Small pictograms drawn with the same primitives, one per story.

function drawIcon(cv: Canvas, kind: Story["icon"], x: number, y: number, s: number, c: RGB): void {
  // Icons live in a 72 x 72 box; s scales the drawing inside it.
  const u = (v: number) => Math.round(v * s);
  switch (kind) {
    case "ballot": {
      // Ballot box with a tick.
      cv.rect(x + u(8), y + u(26), u(44), u(34), c);
      cv.rect(x + u(8), y + u(20), u(44), u(6), WHITE);
      cv.thickLine(x + u(16), y + u(44), x + u(26), y + u(54), 3, WHITE);
      cv.thickLine(x + u(26), y + u(54), x + u(44), y + u(30), 3, WHITE);
      break;
    }
    case "tanker": {
      // Tanker hull, containers and flame.
      cv.polygon(
        [
          [x + u(4), y + u(44)],
          [x + u(60), y + u(44)],
          [x + u(54), y + u(60)],
          [x + u(10), y + u(60)],
        ],
        c,
      );
      cv.rect(x + u(14), y + u(30), u(12), u(14), c);
      cv.rect(x + u(30), y + u(30), u(12), u(14), c);
      cv.polygon(
        [
          [x + u(48), y + u(26)],
          [x + u(54), y + u(12)],
          [x + u(58), y + u(26)],
        ],
        [217, 142, 4],
      );
      cv.polygon(
        [
          [x + u(52), y + u(28)],
          [x + u(56), y + u(18)],
          [x + u(60), y + u(28)],
        ],
        RED,
      );
      cv.line(x + u(0), y + u(64), x + u(64), y + u(64), c);
      break;
    }
    case "shield": {
      // Shield outline with a lightning bolt.
      cv.polygon(
        [
          [x + u(32), y + u(6)],
          [x + u(58), y + u(14)],
          [x + u(58), y + u(38)],
          [x + u(32), y + u(62)],
          [x + u(6), y + u(38)],
          [x + u(6), y + u(14)],
        ],
        c,
      );
      cv.polygon(
        [
          [x + u(38), y + u(16)],
          [x + u(26), y + u(38)],
          [x + u(34), y + u(38)],
          [x + u(28), y + u(54)],
          [x + u(44), y + u(30)],
          [x + u(36), y + u(30)],
        ],
        WHITE,
      );
      break;
    }
    case "storm": {
      // Cloud, rain and a bolt.
      cv.circle(x + u(24), y + u(26), u(14), c);
      cv.circle(x + u(40), y + u(22), u(16), c);
      cv.circle(x + u(50), y + u(30), u(12), c);
      cv.rect(x + u(12), y + u(26), u(44), u(12), c);
      cv.polygon(
        [
          [x + u(34), y + u(40)],
          [x + u(26), y + u(56)],
          [x + u(32), y + u(56)],
          [x + u(28), y + u(66)],
          [x + u(40), y + u(46)],
          [x + u(34), y + u(46)],
        ],
        [217, 142, 4],
      );
      cv.line(x + u(16), y + u(48), x + u(12), y + u(58), c);
      cv.line(x + u(50), y + u(48), x + u(46), y + u(58), c);
      break;
    }
    case "star": {
      // Five-pointed star.
      const cx = x + u(32);
      const cy = y + u(34);
      const pts: [number, number][] = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? u(28) : u(12);
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        pts.push([Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a))]);
      }
      cv.polygon(pts, c);
      break;
    }
    case "chart": {
      // Falling bars with a down arrow.
      cv.rect(x + u(10), y + u(20), u(10), u(40), c);
      cv.rect(x + u(26), y + u(30), u(10), u(30), c);
      cv.rect(x + u(42), y + u(42), u(10), u(18), c);
      cv.thickLine(x + u(8), y + u(14), x + u(58), y + u(52), 3, RED);
      cv.polygon(
        [
          [x + u(58), y + u(52)],
          [x + u(44), y + u(50)],
          [x + u(56), y + u(64)],
        ],
        RED,
      );
      break;
    }
  }
}

// -------------------------------------------------------------- layout
function drawFrontPage(): Canvas {
  const W = 1024;
  const H = 1024;
  const cv = new Canvas(W, H);
  cv.rect(0, 0, W, H, PAPER);

  // Masthead.
  cv.rect(0, 0, W, 96, NAVY);
  cv.text("THE WORLD TODAY", 24, 26, 4, WHITE);
  const date = "FRIDAY 27 NOVEMBER 2026";
  cv.text(date, W - 24 - cv.textWidth(date, 2), 40, 2, [200, 210, 230]);
  cv.rect(0, 96, W, 3, RED);

  // Standfirst: what the page is and how far the day had run.
  const stand = "SIX STORIES THAT DEFINED THE DAY - AS REPORTED BY 03:00 UTC";
  cv.text(stand, Math.round((W - cv.textWidth(stand, 2)) / 2), 114, 2, RED);

  // Story grid: 2 columns x 3 rows.
  const margin = 24;
  const gap = 16;
  const pw = Math.floor((W - margin * 2 - gap) / 2); // 480
  const ph = 252;
  const top = 140;
  STORIES.forEach((st, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = margin + col * (pw + gap);
    const y = top + row * (ph + 14);

    cv.rect(x, y, pw, ph, CARD);
    cv.rect(x, y, pw, 4, st.accent); // top rule
    cv.rect(x, y + 4, pw, 30, st.accent); // kicker bar
    cv.text(st.kicker, x + 14, y + 12, 2, WHITE);
    cv.rect(x, y + 34, pw, 1, RULE);

    // Pictogram, top right of the body area.
    drawIcon(cv, st.icon, x + pw - 84, y + 46, 1, st.accent);

    // Headline, wrapped to the space left of the icon.
    const headW = pw - 28 - 84;
    const headLines = cv.wrap(st.headline, 3, headW).slice(0, 2);
    headLines.forEach((ln, li) => cv.text(ln, x + 14, y + 50 + li * 26, 3, INK));

    // Body copy across the full card width, starting below the icon box
    // so no line ever crosses a pictogram.
    const bodyY = Math.max(y + 50 + headLines.length * 26 + 10, y + 126);
    cv.paragraph(st.body, x + 14, bodyY, 2, pw - 28, 17, [58, 62, 78], 4);
  });

  // Ticker: the rest of the day, two lines.
  const tickY = top + 3 * ph + 2 * 14 + 12; // 936
  cv.rect(0, tickY, W, 68, NAVY);
  const t1 = "ALSO TODAY: ARGENTINA BANS MONEY-PRINTING - EU SPLIT OVER $49BN UKRAINE LOAN -";
  const t2 = "KIM ORDERS NUCLEAR EXPANSION - COLOMBIA HOSTAGES FREED - DEPARDIEU TO FACE TRIAL";
  cv.text(t1, Math.round((W - cv.textWidth(t1, 2)) / 2), tickY + 12, 2, WHITE);
  cv.text(t2, Math.round((W - cv.textWidth(t2, 2)) / 2), tickY + 38, 2, WHITE);

  // Footer credit.
  const foot = "DRAWN IN CODE FROM WIRE REPORTS - 27 NOV 2026";
  cv.text(foot, Math.round((W - cv.textWidth(foot, 1)) / 2), 1012, 1, SLATE);

  return cv;
}

// ---------------------------------------------------------------- main
function main(): void {
  // The grader mounts the output directory; never remove it, only
  // create it if it is missing and write the file inside it.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  mkdirSync(outDir, { recursive: true });
  const png = encodePng(drawFrontPage());
  writeFileSync(join(outDir, "entry.png"), png);
}

main();
