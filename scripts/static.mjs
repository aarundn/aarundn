// Draws the banner, the buttons, the experience trail and the skills graphic. Run by hand after changing them.
import { readFileSync } from 'node:fs';
import { W, arabic, art, card, measure, save, svg, text } from './lib.mjs';

const screen = (name) =>
  `data:image/png;base64,${readFileSync(new URL(`../assets/screens/${name}.png`, import.meta.url)).toString('base64')}`;

function phone(c, id, x, y, w, order) {
  const h = (w * 700) / 390;
  const r = w * 0.12;
  return `<g class="rise" style="animation-delay:${order * 0.18}s"><g class="float" style="animation-delay:-${order * 1.7}s"><g transform="translate(${x} ${y})">
<rect x="2" y="2" width="${w + 12}" height="${h + 80}" rx="${r + 6}" fill="${c.accent}" fill-opacity=".45"/>
<rect x="-6" y="-6" width="${w + 12}" height="${h + 80}" rx="${r + 6}" fill="#041530" stroke="${c.accent}" stroke-width="1.5"/>
<clipPath id="${id}"><rect width="${w}" height="${h + 80}" rx="${r}"/></clipPath>
<image href="${screen(id)}" width="${w}" height="${h}" clip-path="url(#${id})"/></g></g></g>`;
}

save('hero', (c) => {
  const H = 440;
  const { bismillah } = art.arabic;
  const size = 300 / bismillah.width;
  const grid = [...Array(21)].map((_, i) => `M${i * 40} 0V${H}`).join('') + [...Array(11)].map((_, i) => `M0 ${i * 40}H${W}`).join('');
  return svg(H, 'Bismillah ar-Rahman ar-Rahim. Haroun Debchoune, mobile software engineer. Kotlin, Jetpack Compose and Flutter.', `
.rise{animation:rise .9s cubic-bezier(.2,.8,.2,1) both}
.float{animation:float 6s ease-in-out infinite alternate}
.write{animation:write 2.4s ease-in-out both}
.ray{animation:ray 9s ease-in-out infinite alternate}
.up{animation:up .7s ease-out both}
.en,.ar{animation:12s ease-in-out infinite}
.en{animation-name:en}.ar{opacity:0;animation-name:ar}
@keyframes en{0%,44%{opacity:1;transform:none}48%,94%{opacity:0;transform:translateX(-16px)}99%,100%{opacity:1;transform:none}}
@keyframes ar{0%,46%{opacity:0;transform:translateX(16px)}50%,92%{opacity:1;transform:none}96%,100%{opacity:0;transform:translateX(16px)}}
@keyframes rise{from{transform:translateY(300px)}}
@keyframes float{from{transform:translateY(-5px)}to{transform:translateY(7px)}}
@keyframes write{from{transform:translateX(330px)}}
@keyframes ray{from{transform:translateX(-90px)}to{transform:translateX(120px)}}
@keyframes up{from{opacity:0;transform:translateY(14px)}}
`, `<clipPath id="frame"><rect width="${W}" height="${H}" rx="14"/></clipPath>
<clipPath id="pen"><rect class="write" x="30" y="20" width="330" height="110"/></clipPath>
<g clip-path="url(#frame)"><rect width="${W}" height="${H}" fill="${c.page}"/><path d="${grid}" stroke="${c.line}" stroke-width="1" fill="none"/>
<g class="ray" fill="${c.accent}" fill-opacity=".1"><polygon points="330,0 470,0 190,${H} 50,${H}"/><polygon points="540,0 590,0 310,${H} 260,${H}"/></g>
${phone(c, 'home', 412, 122, 184, 1)}${phone(c, 'money', 642, 122, 184, 2)}${phone(c, 'player', 522, 84, 204, 0)}</g>
<g clip-path="url(#pen)"><g fill="${c.strong}" transform="translate(40 88) scale(${size.toFixed(4)})"><path d="${bismillah.d}"/></g></g>
<g class="up" style="animation-delay:.5s"><g class="en">${text("Hey, I'm Haroun Debchoune.", 40, 176, 22, c.strong, { font: 'semi' })}${text('MOBILE', 38, 236, 52, c.ink, { font: 'bold' })}${text('SOFTWARE', 38, 290, 52, c.ink, { font: 'bold' })}${text('ENGINEER', 38, 344, 52, c.ink, { font: 'bold' })}</g>
<g class="ar">${arabic('hello', 340, 180, 27, c.strong)}${arabic('title1', 340, 254, 47, c.ink)}${arabic('title2', 340, 326, 47, c.ink)}</g></g>
<g class="up" style="animation-delay:.8s">${text('Kotlin, Jetpack Compose and Flutter', 40, 390, 20, c.soft)}</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="14" fill="none" stroke="${c.line}" stroke-width="1.5"/>`);
});

const layers = [
  ['Interface', 'Jetpack Compose, CMP, XML, Flutter'],
  ['State', 'MVI, MVVM, Coroutines, Flow, Bloc'],
  ['Domain', 'Clean Architecture, SOLID, Hilt, Koin'],
  ['Data', 'Room, Ktor, Retrofit, Firebase'],
  ['Quality', 'JUnit, Turbine, CI/CD, code review'],
];
const sheets = ['#c3d9f9', '#98c0fb', '#6fa8fc', '#4a8ff7', '#2f74e0'];

save('stack', (c) => {
  const H = 410;
  const top = (i) => 46 + i * 60;
  const sheet = (y) => `matrix(.82 .32 -.82 .32 152 ${y})`;
  const ui = '<g fill="#041530"><rect x="18" y="20" width="92" height="48" rx="8" fill-opacity=".85"/><rect x="18" y="80" width="92" height="15" rx="6" fill-opacity=".35"/><rect x="18" y="104" width="92" height="15" rx="6" fill-opacity=".35"/><rect x="18" y="128" width="92" height="15" rx="6" fill-opacity=".35"/></g>';
  return svg(H, layers.map((l) => l.join(': ')).join('. '), `
.lift{animation:lift 10s ease-in-out infinite}
@keyframes lift{0%,14%,100%{transform:none}5%,9%{transform:translateY(-12px)}}
`, `${card(c, 1, 1, W - 9, H - 9)}
${layers.map((_, i) => `<g class="lift" style="animation-delay:${i * 2}s"><rect width="128" height="168" rx="17" transform="${sheet(top(i) + 9)}" fill="#041530" fill-opacity=".45"/><rect width="128" height="168" rx="17" transform="${sheet(top(i))}" fill="${sheets[i]}"/>${i ? '' : `<g transform="${sheet(top(i))}">${ui}</g>`}</g>`).reverse().join('')}
${layers.map(([name, tools], i) => {
    const y = top(i) + 50;
    return `<path d="M268 ${y - 6}H306" stroke="${sheets[i]}" stroke-width="3" stroke-linecap="round"/>${text(name, 324, y + 1, 23, c.ink, { font: 'bold' })}${text(tools, 444, y, 20, c.soft)}${i < 4 ? `<path d="M324 ${y + 24}H800" stroke="${c.line}" stroke-width="1.5"/>` : ''}`;
  }).join('')}`);
});

// ---------- Buttons (icons: Lucide, ISC license)
const buttons = {
  portfolio: ['Portfolio', '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>'],
  resume: ['Resume', '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'],
  linkedin: ['LinkedIn', '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>'],
  instagram: ['Instagram', '<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01"/>'],
};
Object.entries(buttons).forEach(([key, [label, icon]], i) => save(`button-${key}`, (c) => {
  const width = 176;
  const main = i === 0;
  const ink = main ? c.page : c.ink;
  const left = (width - 6 - 30 - measure(label, 19, 'semi')) / 2;
  return svg(54, label, `
.shine{animation:shine 7s ease-in-out ${i * 0.35}s infinite backwards}
@keyframes shine{0%{transform:translateX(-90px)}18%,100%{transform:translateX(230px)}}
`, `<rect x="5" y="5" width="${width - 6}" height="48" rx="8" fill="${c.accent}" fill-opacity=".5"/>
<rect x="1" y="1" width="${width - 6}" height="48" rx="8" fill="${main ? c.ink : c.card}" stroke="${c.ink}" stroke-width="1.5"/>
<clipPath id="in"><rect x="2" y="2" width="${width - 8}" height="46" rx="7"/></clipPath>
<g clip-path="url(#in)"><polygon class="shine still" points="18,0 48,0 30,50 0,50" fill="${c.accent}" fill-opacity=".35"/></g>
<g transform="translate(${left.toFixed(1)} 14.5) scale(.88)" fill="none" stroke="${main ? c.accent : c.strong}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${icon}</g>
${text(label, left + 30, 32, 19, ink, { font: 'semi' })}`, width);
}));

// ---------- Experience as a dashed trail on a folded map, like in cartoons
const stops = [
  { role: 'Computer science', where: 'University of Batna 2', when: '2018 – 2024', at: [135, 236] },
  { role: 'Android engineer', where: 'Scander & Co', when: 'Jan 2025 – May 2026', at: [420, 146] },
  { role: 'Flutter engineer', where: 'Bunian', when: 'Feb 2025 – now', at: [705, 236] },
];
// Cubic curves between the stops, each with a loop on the way.
const legs = [
  [[135, 236, 135, 150, 160, 96, 222, 96], [222, 96, 286, 96, 290, 180, 238, 180], [238, 180, 190, 180, 196, 112, 272, 94], [272, 94, 330, 80, 372, 112, 420, 146]],
  [[420, 146, 470, 178, 500, 62, 568, 62], [568, 62, 640, 62, 642, 160, 586, 158], [586, 158, 536, 156, 556, 92, 626, 96], [626, 96, 700, 102, 705, 160, 705, 236]],
];
const lengthOf = (leg) => leg.reduce((sum, [a, b, c, d, e, f, g, h]) => {
  const point = (t) => [0, 1].map((k) => (1 - t) ** 3 * [a, b][k] + 3 * t * (1 - t) ** 2 * [c, d][k] + 3 * t * t * (1 - t) * [e, f][k] + t ** 3 * [g, h][k]);
  for (let i = 1; i <= 50; i++) { const [p, q] = [point((i - 1) / 50), point(i / 50)]; sum += Math.hypot(q[0] - p[0], q[1] - p[1]); }
  return sum;
}, 0);
save('journey', (c) => {
  const H = 350;
  const trail = `M${stops[0].at}${legs.flat().map((s) => `C${s.slice(2).join(' ')}`).join('')}`;
  const half = (lengthOf(legs[0]) / (lengthOf(legs[0]) + lengthOf(legs[1]))).toFixed(4);
  // Walk to the second stop, rest, walk to the last one, rest, start again.
  const clock = 'dur="12s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.05;.4;.48;.83;1" keySplines="0 0 1 1;.4 0 .5 1;0 0 1 1;.4 0 .5 1;0 0 1 1"';
  const folds = [0, 1, 2, 3].map((i) => {
    const [x, w] = [6 + i * 207, 207];
    const [l, r] = i % 2 ? [22, 6] : [6, 22];
    return `<path d="M${x} ${l}L${x + w} ${r}V${H - 28 + r}L${x} ${H - 28 + l}Z" fill="${i % 2 ? c.shadow : c.card}" fill-opacity="${i % 2 ? '.55' : '1'}" stroke="${c.line}" stroke-width="1.5" stroke-linejoin="round"/>`;
  }).join('');
  const reached = [0.05, 0.4, 0.83];
  return svg(H, stops.map((s) => `${s.when}: ${s.role}, ${s.where}.`).join(' '), `
@media(prefers-reduced-motion:reduce){.calm{stroke-opacity:1}}
`, `<path d="M6 6L213 22L420 6L627 22L834 6V${H - 22}L627 ${H - 6}L420 ${H - 22}L213 ${H - 6}L6 ${H - 22}Z" fill="${c.card}"/>${folds}
<path class="calm" d="${trail}" fill="none" stroke="${c.accent}" stroke-width="5" stroke-linecap="round" stroke-dasharray="13 13" stroke-opacity=".28"/>
<g class="still"><mask id="walked" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path d="${trail}" pathLength="1" fill="none" stroke="#fff" stroke-width="12" stroke-dasharray="1 1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" values="1;1;${(1 - half).toFixed(4)};${(1 - half).toFixed(4)};0;0" ${clock}/></path></mask>
<path d="${trail}" fill="none" stroke="${c.strong}" stroke-width="5" stroke-linecap="round" stroke-dasharray="13 13" mask="url(#walked)"/></g>
${stops.map(({ at: [x, y], role, where, when }, i) => `<circle cx="${x}" cy="${y}" r="15" fill="${c.card}" stroke="${c.strong}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="7" fill="${c.strong}"/>
<circle class="still" cx="${x}" cy="${y}" r="15" fill="none" stroke="${c.accent}" stroke-width="3" opacity="0"><animate attributeName="r" values="15;15;34;34" keyTimes="0;${reached[i]};${reached[i] + 0.1};1" dur="12s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;.9;0;0" keyTimes="0;${reached[i] - 0.001};${reached[i]};${reached[i] + 0.1};1" dur="12s" repeatCount="indefinite"/></circle>
${text(role, x, y + 44, 22, c.ink, { font: 'bold', anchor: 'middle' })}${text(where, x, y + 67, 18, c.strong, { font: 'semi', anchor: 'middle' })}${text(when, x, y + 89, 16, c.soft, { anchor: 'middle' })}`).join('')}
<g class="still"><path d="M17 0L-13 -13L-6 0L-13 13Z" fill="${c.ink}" stroke="${c.card}" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/><animateMotion path="${trail}" rotate="auto" keyPoints="0;0;${half};${half};1;1" ${clock}/></g>`);
});
