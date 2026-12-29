/**
 * Line drawings for the cards, the article headers and the social images.
 * Each one shows the idea of its article and carries no text, so the same
 * drawing works at 300 px and at 1200 px. Canvas: 640 x 400.
 */
const GREEN = '#86C79B';
const LIGHT = '#EDF1EE';
const DIM = '#46524B';

const f = (n: number) => Number(n.toFixed(1));

/** Same sequence at every build, so the drawings do not change on their own. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

type Style = { stroke?: string; width?: number; fill?: string; dash?: string; opacity?: number };
const style = ({ stroke = LIGHT, width = 1.5, fill = 'none', dash, opacity }: Style = {}) =>
  `fill="${fill}" stroke="${stroke}" stroke-width="${width}"` +
  (dash ? ` stroke-dasharray="${dash}"` : '') +
  (opacity ? ` opacity="${opacity}"` : '');

const path = (d: string, s?: Style) => `<path d="${d}" stroke-linecap="round" stroke-linejoin="round" ${style(s)}/>`;
const line = (x1: number, y1: number, x2: number, y2: number, s?: Style) =>
  path(`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`, s);
const box = (x: number, y: number, w: number, h: number, s?: Style, r = 4) =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" ${style(s)}/>`;
const ring = (x: number, y: number, r: number, s?: Style) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" ${style(s)}/>`;
const dot = (x: number, y: number, r: number, fill = GREEN, opacity = 1) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" opacity="${opacity}"/>`;
const curve = (fn: (x: number) => number, from: number, to: number, step: number) => {
  let d = '';
  for (let x = from; x <= to; x += step) d += `${d ? 'L' : 'M'}${f(x)} ${f(fn(x))}`;
  return d;
};
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Text lines on a page, the last one short. */
const textLines = (x: number, y: number, w: number, n: number, gap: number, s: Style = { stroke: DIM, width: 2 }) =>
  range(n)
    .map((i) => line(x, y + i * gap, x + w * (i === n - 1 ? 0.55 : 1), y + i * gap, s))
    .join('');

const bubble = (x: number, y: number, w: number, h: number, side: 'left' | 'right', s?: Style) => {
  const tail =
    side === 'left' ? `L${x + 34} ${y + h}L${x + 14} ${y + h + 20}L${x + 14} ${y + h}` : `L${x + w - 14} ${y + h}L${x + w - 14} ${y + h + 20}L${x + w - 34} ${y + h}`;
  return path(`M${x + 14} ${y}H${x + w - 14}Q${x + w} ${y} ${x + w} ${y + 14}V${y + h - 14}Q${x + w} ${y + h} ${x + w - 14} ${y + h}${tail}Q${x} ${y + h} ${x} ${y + h - 14}V${y + 14}Q${x} ${y} ${x + 14} ${y}Z`, s);
};

const drawings: Record<string, () => string> = {
  // A question splits: the cheap model takes most of it, the expensive one the rest.
  'cost-optimized-rag-agent': () =>
    [
      box(64, 142, 92, 116, { stroke: DIM }),
      box(76, 130, 92, 116, { stroke: DIM, fill: '#0E100F' }),
      box(88, 118, 92, 116, { fill: '#0E100F' }),
      textLines(104, 142, 60, 5, 17),
      line(180, 200, 268, 200),
      path('M300 168L332 200L300 232L268 200Z', { stroke: GREEN, width: 2 }),
      ...range(7).map((i) =>
        path(`M332 200C390 200 400 ${126 + i * 6} 470 ${126 + i * 6}`, { stroke: GREEN, opacity: 0.45 + i * 0.08 }),
      ),
      path('M332 200C390 200 400 284 470 284', { dash: '4 6' }),
      box(470, 104, 106, 80, { stroke: GREEN, width: 2 }),
      box(470, 252, 106, 64),
      ...range(3).map((i) => dot(501 + i * 22, 144, 4)),
      dot(523, 284, 4, LIGHT),
    ].join(''),

  // Reason, act, observe, again: five turns at most.
  'ai-file-operations-agent': () => {
    const angle = (i: number) => (-90 + i * 72) * (Math.PI / 180);
    return [
      ring(320, 200, 128, { stroke: DIM }),
      ring(320, 200, 128, { stroke: GREEN, width: 2, dash: '120 41' }),
      ...range(5).map((i) => {
        const x = 320 + 128 * Math.cos(angle(i));
        const y = 200 + 128 * Math.sin(angle(i));
        return ring(x, y, 17, { stroke: GREEN, width: 2, fill: '#0E100F' }) + dot(x, y, 4);
      }),
      path('M262 166H300L312 180H378V240H262Z', { width: 2 }),
      textLines(280, 202, 78, 2, 16),
      ...range(3).map((i) => box(70, 128 + i * 52, 84, 36, { stroke: DIM })),
      ...range(3).map((i) => line(84, 146 + i * 52, 128 - i * 10, 146 + i * 52, { stroke: DIM, width: 2 })),
      ...range(3).map((i) => box(486, 128 + i * 52, 84, 36, { stroke: DIM })),
      ...range(3).map((i) => line(500, 146 + i * 52, 536 + i * 8, 146 + i * 52, { stroke: DIM, width: 2 })),
    ].join('');
  },

  // Two spinning tops, their boxes and the path each one has travelled.
  'beyblade-detection-tracking': () => {
    const top = (x: number, y: number, color: string) =>
      [48, 36, 24, 11].map((r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * 0.62)}" ${style({ stroke: color, width: r === 48 ? 2 : 1.3 })}/>`).join('') + dot(x, y, 3, color);
    const corners = (x: number, y: number, w: number, h: number, color: string) =>
      path(`M${x} ${y + 16}V${y}H${x + 16}M${x + w - 16} ${y}H${x + w}V${y + 16}M${x + w} ${y + h - 16}V${y + h}H${x + w - 16}M${x + 16} ${y + h}H${x}V${y + h - 16}`, { stroke: color, width: 2 });
    return [
      `<ellipse cx="320" cy="212" rx="262" ry="150" ${style({ stroke: DIM })}/>`,
      `<ellipse cx="320" cy="212" rx="228" ry="126" ${style({ stroke: DIM, dash: '3 7' })}/>`,
      path('M112 262C150 340 252 330 262 262S180 130 244 178', { stroke: GREEN, dash: '2 8', width: 2 }),
      path('M520 150C470 92 392 100 402 168S500 268 418 252', { dash: '2 8', width: 2 }),
      top(262, 196, GREEN),
      top(394, 236, LIGHT),
      corners(204, 154, 116, 84, GREEN),
      corners(336, 194, 116, 84, LIGHT),
    ].join('');
  },

  // Relaxation curves, one per patient; two groups that overlap.
  'ml-nmr-imaging': () =>
    [
      line(80, 330, 570, 330, { stroke: DIM }),
      line(80, 70, 80, 330, { stroke: DIM }),
      ...range(21).map((i) => path(curve((x) => 330 - 236 * Math.exp(-(x - 80) / (92 + i * 9)), 80, 566, 9), { stroke: DIM, width: 1.2 })),
      ...range(12).map((i) => path(curve((x) => 330 - 236 * Math.exp(-(x - 80) / (120 + i * 15)), 80, 566, 9), { stroke: GREEN, width: 1.2, opacity: 0.8 })),
      ...range(9).map((i) => {
        const x = 104 + i * 52;
        return dot(x, 330 - 236 * Math.exp(-(x - 80) / 190), 4, LIGHT);
      }),
    ].join(''),

  // The Lennard-Jones potential over a box of particles.
  'lennard-jones-molecular-dynamics': () => {
    const next = random(11);
    const lj = (r: number) => 4 * (r ** -12 - r ** -6);
    return [
      ...range(8).flatMap((row) =>
        range(14).map((col) => ring(74 + col * 38 + (next() - 0.5) * 20, 62 + row * 38 + (next() - 0.5) * 20, 6, { stroke: DIM, width: 1.3 })),
      ),
      line(70, 214, 574, 214, { dash: '3 7', opacity: 0.6 }),
      path(curve((x) => 214 - 124 * lj(0.985 + (x - 118) / 250), 118, 574, 3), { stroke: GREEN, width: 3 }),
      dot(118 + (2 ** (1 / 6) - 0.985) * 250, 338, 6, LIGHT),
    ].join('');
  },

  // Tracks from a collision, and a second vertex a little further on.
  'jet-flavor-tagging': () => {
    const next = random(5);
    const fan = (x: number, y: number, n: number, from: number, to: number, length: number, s: Style) =>
      range(n)
        .map((i) => {
          const a = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180;
          const l = length * (0.75 + next() * 0.35);
          const bend = (next() - 0.5) * 46;
          return path(`M${x} ${y}Q${f(x + (l / 2) * Math.cos(a) - bend * Math.sin(a))} ${f(y + (l / 2) * Math.sin(a) + bend * Math.cos(a))} ${f(x + l * Math.cos(a))} ${f(y + l * Math.sin(a))}`, s);
        })
        .join('');
    return [
      ...[70, 120, 170].map((r) => ring(190, 210, r, { stroke: DIM, dash: r === 120 ? '3 7' : undefined })),
      fan(190, 210, 14, 40, 325, 150, { stroke: DIM, width: 1.3 }),
      line(190, 210, 292, 180, { dash: '5 6', width: 2 }),
      fan(292, 180, 9, -36, 10, 280, { stroke: GREEN, width: 1.8 }),
      dot(190, 210, 7, LIGHT),
      dot(292, 180, 6),
    ].join('');
  },

  // The U of the U-Net, with its skip connections.
  'lung-ct-scan-segmentation': () => {
    const sizes = [200, 150, 104, 64];
    return [
      ...sizes.flatMap((h, i) => {
        const y = 60 + i * 46;
        const left = 92 + i * 56;
        const right = 548 - i * 56;
        const last = i === sizes.length - 1;
        return [
          ...range(2).map((k) => box(left + k * 13, y, 9, h, { stroke: LIGHT })),
          ...range(2).map((k) => box(right - 9 - k * 13, y, 9, h, { stroke: GREEN, fill: k === 0 && i === 0 ? '#1F3B29' : 'none' })),
          last ? '' : line(left + 34, y + 18, right - 34, y + 18, { stroke: DIM, dash: '4 6' }),
        ];
      }),
      box(306, 288, 28, 34, { stroke: GREEN, width: 2 }),
      path('M288 268L304 284M336 284L352 268', { stroke: GREEN }),
    ].join('');
  },

  // An overhead crane carries a finished report.
  'lifting-equipment-inspections-ab-group': () =>
    [
      line(80, 350, 560, 350, { stroke: DIM }),
      ...[112, 512].map((x) => box(x, 92, 16, 258, { stroke: DIM }, 1)),
      box(88, 62, 464, 30, { width: 2 }, 2),
      ...range(14).map((i) => line(104 + i * 32, i % 2 ? 66 : 88, 136 + i * 32, i % 2 ? 88 : 66, { stroke: DIM })),
      box(286, 50, 68, 54, { stroke: GREEN, width: 2, fill: '#0E100F' }),
      ring(304, 77, 7, { stroke: GREEN }),
      ring(336, 77, 7, { stroke: GREEN }),
      line(312, 104, 312, 142),
      line(328, 104, 328, 142),
      box(304, 142, 32, 18, { width: 2 }),
      path('M320 160V170L264 196M320 170L376 196', { width: 1.5 }),
      box(256, 196, 128, 124, { stroke: GREEN, width: 2 }),
      line(272, 216, 330, 216, { width: 3 }),
      ...range(3).map((i) => box(272, 234 + i * 26, 14, 14, { stroke: GREEN }, 2) + path(`M275 ${241 + i * 26}l3 3l5 -6`, { stroke: GREEN }) + line(298, 241 + i * 26, 366 - (i % 2) * 18, 241 + i * 26, { stroke: DIM, width: 2 })),
    ].join(''),

  // A voice note becomes a filled-in report.
  'whatsapp-reporting-buildup-fm': () =>
    [
      bubble(72, 126, 236, 92, 'left', { stroke: GREEN, width: 2 }),
      path('M96 158L112 172L96 186Z', { stroke: GREEN, width: 2 }),
      ...range(23).map((i) => {
        const h = 6 + 20 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37));
        return line(130 + i * 7, 172 - h, 130 + i * 7, 172 + h, { stroke: i < 14 ? GREEN : DIM, width: 2.5 });
      }),
      path('M330 190H392M380 178L392 190L380 202', { width: 2 }),
      box(416, 72, 152, 252),
      line(436, 104, 506, 104, { width: 3 }),
      ...range(4).map((i) => box(436, 130 + i * 32, 14, 14, { stroke: GREEN }, 2) + path(`M439 ${137 + i * 32}l3 3l5 -6`, { stroke: GREEN }) + line(462, 137 + i * 32, 546 - (i % 2) * 22, 137 + i * 32, { stroke: DIM, width: 2 })),
      box(436, 266, 50, 40, { stroke: DIM }),
      path('M440 302L454 284L464 294L471 287L482 302', { stroke: DIM }),
      box(498, 266, 50, 40, { stroke: DIM }),
    ].join(''),

  // A stack of papers, one keyword, one page out.
  'scientific-newsletter-agent': () =>
    [
      ...range(6).map((i) => box(70 + i * 15, 88 + i * 12, 122, 158, { stroke: i === 5 ? LIGHT : DIM, fill: '#0E100F' })),
      textLines(162, 172, 86, 7, 16),
      line(162, 204, 214, 204, { stroke: GREEN, width: 5 }),
      path('M284 226H352M340 214L352 226L340 238', { stroke: GREEN, width: 2 }),
      box(378, 66, 188, 268, { stroke: GREEN, width: 2 }),
      line(398, 96, 520, 96, { width: 4 }),
      box(398, 116, 148, 74, { stroke: DIM }),
      path('M398 180L438 146L466 168L490 150L546 184', { stroke: DIM }),
      textLines(398, 212, 66, 6, 17),
      textLines(480, 212, 66, 6, 17),
    ].join(''),

  // An eye, with the iris drawn as a dial.
  'santa-lucia-eye-clinic': () =>
    [
      path('M90 200C170 92 470 92 550 200C470 308 170 308 90 200Z', { width: 2 }),
      path('M120 158C200 66 440 66 520 158', { stroke: DIM }),
      ring(320, 200, 78, { stroke: GREEN, width: 2 }),
      ...range(48).map((i) => {
        const a = (i / 48) * 2 * Math.PI;
        const inner = i % 4 === 0 ? 40 : 52;
        return line(320 + inner * Math.cos(a), 200 + inner * Math.sin(a), 320 + 70 * Math.cos(a), 200 + 70 * Math.sin(a), { stroke: GREEN, opacity: 0.75, width: 1.3 });
      }),
      dot(320, 200, 28, LIGHT),
      dot(330, 190, 7, '#0E100F'),
    ].join(''),

  // One hundred companies, six of them profit.
  'only-6-percent-of-companies-profit-from-ai': () =>
    range(100)
      .map((i) => {
        const x = 176 + (i % 10) * 32;
        const y = 56 + Math.floor(i / 10) * 32;
        return [14, 27, 43, 58, 71, 86].includes(i)
          ? dot(x, y, 10) + ring(x, y, 15, { stroke: GREEN, opacity: 0.45 })
          : ring(x, y, 7, { stroke: DIM });
      })
      .join(''),

  // A ladder that has lost its first rungs.
  'if-ai-does-junior-work-where-will-seniors-come-from': () =>
    [
      line(130, 350, 510, 350, { stroke: DIM }),
      line(262, 350, 292, 44, { width: 2.5 }),
      line(378, 350, 348, 44, { width: 2.5 }),
      ...range(9).map((i) => {
        const y = 322 - i * 32;
        const inset = ((350 - y) / 306) * 30;
        const missing = i > 0 && i < 5;
        return missing
          ? line(262 + inset, y, 378 - inset, y, { stroke: DIM, dash: '3 7' })
          : line(262 + inset, y, 378 - inset, y, { stroke: i === 0 ? LIGHT : GREEN, width: 2.5 });
      }),
      ring(320, 26, 9, { stroke: GREEN, width: 2 }),
      ...range(3).map((i) => ring(170 + i * 26, 338, 9, { stroke: LIGHT, width: 1.8 })),
    ].join(''),

  // Many tasks reach a gate: most pass straight through, a few are stopped and looked at one by one.
  'how-much-can-you-trust-ai-at-work': () =>
    [
      ...range(7).map((i) => box(62, 74 + i * 38, 44, 24, { stroke: DIM })),
      ...range(7).map((i) => line(72, 86 + i * 38, 96, 86 + i * 38, { stroke: DIM, width: 2 })),
      ...[0, 1, 3, 4, 6].map((i) => line(114, 86 + i * 38, 566, 86 + i * 38, { stroke: DIM, dash: '3 7' })),
      ...[0, 1, 3, 4, 6].map((i) => dot(572, 86 + i * 38, 4, LIGHT)),
      line(300, 52, 300, 348, { width: 1.5 }),
      ...[2, 5].flatMap((i) => {
        const y = 86 + i * 38;
        return [
          line(114, y, 262, y, { stroke: GREEN, width: 2 }),
          ring(300, y, 34, { stroke: GREEN, width: 2.5, fill: '#0E100F' }),
          path(`M324 ${y + 24}L350 ${y + 50}`, { stroke: GREEN, width: 2.5 }),
          i === 2
            ? path(`M286 ${y}L297 ${y + 11}L316 ${y - 11}`, { stroke: GREEN, width: 2.5 })
            : path(`M289 ${y - 11}L311 ${y + 11}M311 ${y - 11}L289 ${y + 11}`, { width: 2.5 }),
        ];
      }),
      line(342, 162, 566, 162, { stroke: GREEN, width: 2 }),
      dot(572, 162, 6),
    ].join(''),

  // A contract and an invoice, compared line by line: one line comes back shorter than agreed.
  'how-much-money-is-lost-between-contract-and-invoice': () =>
    [
      box(92, 56, 184, 288, { width: 2 }),
      box(364, 56, 184, 288, { width: 2 }),
      line(114, 86, 186, 86, { width: 4 }),
      line(386, 86, 442, 86, { width: 4 }),
      ...range(6).map((i) => {
        const y = 124 + i * 32;
        const wrong = i === 3;
        const s = wrong ? { stroke: GREEN, width: 3 } : { stroke: DIM, width: 2 };
        return (
          line(114, y, 254, y, s) +
          line(386, y, wrong ? 468 : 526, y, s) +
          (wrong ? line(478, y, 526, y, { stroke: GREEN, width: 2, dash: '2 7' }) : '') +
          line(286, y, 354, y, wrong ? { stroke: GREEN, width: 2 } : { stroke: DIM, dash: '3 7' })
        );
      }),
      ring(320, 220, 17, { stroke: GREEN, width: 2, fill: '#0E100F' }),
      path('M311 216H329M311 224H329M326 210L314 230', { stroke: GREEN, width: 2 }),
      path('M114 322C128 304 136 336 150 318S170 326 182 316', { width: 1.8 }),
    ].join(''),

  // Twelve laptops handed out: most are closed, three are open and in use.
  'why-employees-dont-use-the-ai-you-bought': () =>
    range(12)
      .map((i) => {
        const x = 86 + (i % 4) * 126;
        const y = 62 + Math.floor(i / 4) * 104;
        const used = [2, 5, 11].includes(i);
        return used
          ? box(x + 10, y, 70, 50, { stroke: GREEN, width: 2.5 }) +
              line(x, y + 60, x + 90, y + 60, { stroke: GREEN, width: 2.5 }) +
              textLines(x + 23, y + 15, 44, 3, 11, { stroke: GREEN, width: 2 })
          : box(x + 10, y + 50, 70, 6, { stroke: DIM }, 2) + line(x, y + 60, x + 90, y + 60, { stroke: DIM, width: 2 });
      })
      .join(''),

  // Scattered notes on the left; one green thread links the ones that matter and ends in a short, ordered list.
  'can-ai-keep-track-of-company-projects': () =>
    [
      ...[[70, 70], [176, 48], [62, 180], [190, 158], [82, 290], [204, 272]].map(([x, y], i) =>
        box(x, y, 78, 62, { stroke: i % 2 ? LIGHT : DIM }) + textLines(x + 13, y + 18, 50, 3, 13),
      ),
      path('M148 101C164 101 160 79 176 79M254 79C300 84 268 150 190 189C150 208 150 211 140 211M140 211C190 236 150 300 204 303M282 303C350 303 318 200 398 200', { stroke: GREEN, width: 2.5 }),
      ...[[148, 101], [176, 79], [254, 79], [190, 189], [140, 211], [204, 303], [282, 303]].map(([x, y]) => dot(x, y, 4.5)),
      box(398, 92, 172, 216, { stroke: GREEN, width: 2 }),
      ...range(4).map((i) => ring(426, 130 + i * 47, 8, { stroke: i === 3 ? LIGHT : GREEN, width: 2 }) + line(448, 130 + i * 47, 542 - (i % 2) * 22, 130 + i * 47, { stroke: i === 3 ? LIGHT : GREEN, width: 2 })),
    ].join(''),

  // Many analyses arrive at one point: a single road goes on, the others stop there.
  'decisions-a-ceo-cannot-delegate-to-ai': () =>
    [
      ...range(5).flatMap((i) => {
        const y = 48 + i * 64;
        return [
          box(64, y, 76, 48, { stroke: LIGHT }),
          textLines(76, y + 14, 50, 3, 10),
          path(`M140 ${y + 24}C216 ${y + 24} 228 200 288 200`, { stroke: DIM }),
        ];
      }),
      ...[84, 142, 258, 316].flatMap((y) => [
        path(`M344 200C392 200 396 ${y} 444 ${y}`, { dash: '4 7', opacity: 0.6 }),
        line(452, y - 9, 452, y + 9, { width: 2 }),
      ]),
      line(344, 200, 556, 200, { stroke: GREEN, width: 3 }),
      path('M542 188L556 200L542 212', { stroke: GREEN, width: 3 }),
      ring(316, 200, 28, { stroke: GREEN, width: 2, fill: '#0E100F' }),
      dot(316, 200, 7),
    ].join(''),

  // A company seen from outside: the lit windows are what is public, the dark ones are not.
  'what-can-ai-find-out-about-a-company': () =>
    [
      line(70, 344, 570, 344, { stroke: DIM }),
      box(110, 84, 210, 260, { width: 2 }, 2),
      ...range(20).map((i) => {
        const lit = [1, 4, 6, 11, 14].includes(i);
        return box(130 + (i % 4) * 45, 106 + Math.floor(i / 4) * 38, 30, 22, { stroke: lit ? GREEN : DIM, fill: lit ? '#1F3B29' : 'none', width: lit ? 2 : 1.3 }, 1);
      }),
      box(198, 304, 34, 40, { stroke: DIM }, 1),
      ...[117, 155, 193, 231].map((y, i) => line([205, 250, 295, 250][i], y, 444, 176 + i * 12, { stroke: DIM, dash: '3 7' })),
      ring(480, 194, 56, { stroke: GREEN, width: 2.5 }),
      ring(480, 194, 46, { stroke: DIM }),
      line(521, 235, 560, 274, { stroke: GREEN, width: 6 }),
      line(456, 182, 504, 182, { width: 3 }),
      line(456, 196, 496, 196, { stroke: DIM, width: 2 }),
      line(456, 208, 502, 208, { stroke: DIM, width: 2 }),
    ].join(''),

  // Money spent on a project goes down until a gate: from there one path climbs back above zero, the other keeps sinking and gets cut.
  'is-your-ai-project-creating-value': () =>
    [
      line(70, 190, 574, 190, { stroke: DIM, dash: '3 7' }),
      ...range(9).map((i) => line(96 + i * 56, 186, 96 + i * 56, 194, { stroke: DIM })),
      path('M84 190C120 200 128 262 236 286', { width: 2.5 }),
      line(236, 70, 236, 268, { stroke: DIM }),
      line(236, 304, 236, 346, { stroke: DIM }),
      path('M222 70H250M222 346H250', { stroke: DIM, width: 2 }),
      ring(236, 286, 18, { stroke: GREEN, opacity: 0.5 }),
      dot(236, 286, 7),
      path('M254 280C340 256 420 190 556 78', { stroke: GREEN, width: 3 }),
      dot(556, 78, 6),
      ring(416, 190, 7, { stroke: GREEN, width: 2, fill: '#0E100F' }),
      path('M254 292C310 304 350 312 396 320', { dash: '5 7', width: 2 }),
      path('M408 308V336M396 320H408', { width: 2 }),
      path('M424 326C470 332 520 338 566 344', { stroke: DIM, dash: '3 9' }),
    ].join(''),

  // The list of what a company does with AI: three uses are ticked, one goes to a person who decides, one is struck out.
  'ai-gdpr-and-ai-act-how-to-adopt-ai-safely': () =>
    [
      box(84, 62, 268, 276, { fill: '#0E100F' }, 6),
      line(108, 92, 196, 92, { width: 3 }),
      ...range(5).map((i) => box(108, 122 + i * 40, 22, 22, { stroke: i < 3 ? GREEN : i === 3 ? LIGHT : DIM, width: 2 })),
      ...range(3).map((i) => path(`M113 ${133 + i * 40}L118 ${138 + i * 40}L126 ${127 + i * 40}`, { stroke: GREEN, width: 2.5 })),
      ...[150, 118, 164, 132, 146].map((w, i) => line(148, 133 + i * 40, 148 + w, 133 + i * 40, { stroke: i === 3 ? LIGHT : DIM, width: 2.5 })),
      path('M114 288L124 298M124 288L114 298', { stroke: DIM, width: 2 }),
      path('M296 253C370 253 366 206 436 206', { stroke: GREEN, width: 2.5, dash: '5 7' }),
      ring(510, 200, 74, { stroke: GREEN, opacity: 0.5 }),
      ring(510, 176, 24, { width: 2.5 }),
      path('M464 246C468 214 552 214 556 246', { width: 2.5 }),
      dot(436, 206, 6),
    ].join(''),

  // Routes across the globe, started from a chat.
  'whatsapp-agent-travel-agency': () =>
    [
      ring(400, 206, 134, { stroke: DIM }),
      ...[46, 94].map((rx) => `<ellipse cx="400" cy="206" rx="${rx}" ry="134" ${style({ stroke: DIM })}/>`),
      ...[-68, 0, 68].map((dy) => {
        const half = Math.sqrt(134 ** 2 - dy ** 2);
        return line(400 - half, 206 + dy, 400 + half, 206 + dy, { stroke: DIM });
      }),
      path('M206 164C260 60 420 60 466 168', { stroke: GREEN, width: 2.5 }),
      path('M206 164C300 128 340 190 366 268', { stroke: GREEN, width: 2, dash: '5 7' }),
      path('M206 164C320 90 470 190 494 246', { stroke: GREEN, width: 2, dash: '5 7' }),
      dot(466, 168, 7),
      dot(366, 268, 6, LIGHT),
      dot(494, 246, 6, LIGHT),
      bubble(68, 126, 138, 76, 'left', { width: 2 }),
      ...range(3).map((i) => dot(112 + i * 25, 164, 5, i === 0 ? GREEN : LIGHT)),
    ].join(''),

  // A schedule: the works get shorter, the phases before them do not.
  'can-ai-shorten-a-building-project': () =>
    [
      ...[96, 162, 228, 294].map((y) => line(72, y, 568, y, { stroke: DIM })),
      box(72, 108, 210, 34, { width: 2.5 }),
      box(282, 174, 74, 34, { width: 2.5 }),
      box(356, 240, 190, 34, { stroke: DIM, width: 2, dash: '5 7' }),
      box(356, 240, 124, 34, { stroke: GREEN, width: 2.5 }),
      dot(480, 257, 6),
    ].join(''),
};

/** For articles without a drawing or a cover: a plain wave field. */
const fallback = (seed: string) => {
  const phase = [...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 40;
  return range(13)
    .map((i) =>
      path(curve((x) => 80 + i * 20 + 22 * Math.sin((x + phase * 9) / (46 + i * 3)) * Math.exp(-(((x - 320) / 190) ** 2)), 70, 570, 6), {
        stroke: i === 6 ? GREEN : DIM,
        width: i === 6 ? 2.5 : 1.3,
      }),
    )
    .join('');
};

/** Inner markup of the drawing, to be placed in an SVG with viewBox 0 0 640 400. */
export const coverArt = (slug: string): string => (drawings[slug] ?? (() => fallback(slug)))();
