// Shared drawing helpers. Colors come from the portfolio's design system.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

export const art = JSON.parse(readFileSync(new URL('./art.json', import.meta.url), 'utf8'));
export const W = 840;

export const themes = {
  light: {
    page: '#f8f9fa', card: '#ffffff', line: '#e5e7eb', ink: '#041530', soft: '#5d6b82',
    accent: '#6fa8fc', strong: '#2f74e0', shadow: '#e5e7eb',
    ramp: ['#e9edf3', '#c3d9f9', '#6fa8fc', '#2f74e0', '#041530'],
  },
  dark: {
    page: '#041530', card: '#0b2041', line: '#1a304d', ink: '#f8f9fa', soft: '#a3b3cc',
    accent: '#6fa8fc', strong: '#8fbcff', shadow: '#1a304d',
    ramp: ['#132a4b', '#234a80', '#3f7bd1', '#6fa8fc', '#d5e5ff'],
  },
};

export const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export const measure = (s, size, font = 'text') =>
  [...String(s)].reduce((x, ch) => x + Number((art[font][ch] ?? art[font]['?'])[0]), 0) * size / 1000;

/** Text as outlines, so it looks the same on every device. */
export function text(s, x, y, size, fill, { font = 'text', anchor = 'start' } = {}) {
  const width = measure(s, size, font);
  const left = anchor === 'end' ? x - width : anchor === 'middle' ? x - width / 2 : x;
  let at = 0;
  const glyphs = [...String(s)].map((ch) => {
    const [advance, d] = art[font][ch] ?? art[font]['?'];
    const path = d ? `<path transform="translate(${at})" d="${d}"/>` : '';
    at += Number(advance);
    return path;
  }).join('');
  return `<g fill="${fill}" transform="translate(${left.toFixed(1)} ${y}) scale(${size / 1000})">${glyphs}</g>`;
}

export function wrap(s, width, size, font = 'text') {
  const lines = [''];
  for (const word of s.split(' ')) {
    const next = `${lines.at(-1)} ${word}`.trim();
    if (measure(next, size, font) > width) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}

export const svg = (height, title, css, body, width = W) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t">
<title id="t">${escape(title)}</title>
<style>${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}.still{display:none}}</style>
${body}
</svg>
`;

/** Arabic is shaped ahead of time in art.json; x is its right edge. */
export const arabic = (key, right, y, size, fill) => {
  const { width, d } = art.arabic[key];
  return `<path fill="${fill}" transform="translate(${(right - (width * size) / 1000).toFixed(1)} ${y}) scale(${size / 1000})" d="${d}"/>`;
};

/** A card with the portfolio's hard shadow. */
export const card = (c, x, y, w, h) =>
  `<rect x="${x + 7}" y="${y + 7}" width="${w}" height="${h}" rx="10" fill="${c.shadow}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c.card}" stroke="${c.line}" stroke-width="1.5"/>`;

export function save(name, draw) {
  mkdirSync(new URL('../assets/', import.meta.url), { recursive: true });
  for (const [theme, colors] of Object.entries(themes)) {
    writeFileSync(new URL(`../assets/${name}-${theme}.svg`, import.meta.url), draw(colors));
  }
}
