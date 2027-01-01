// Draws the banner, the buttons, the experience map and the skills graphic. Run by hand after changing them.
import { readFileSync } from 'node:fs';
import { W, arabic, art, card, measure, save, svg, text, themes, wrap } from './lib.mjs';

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

// ---------- Experience as a route on a real map of Batna, where the university is.
// Streets and route: OpenStreetMap, prepared in map.json. The credit must stay on the map.
const map = JSON.parse(readFileSync(new URL('./map.json', import.meta.url), 'utf8'));
const stops = [
  { when: '2018 – 2024', role: 'Computer science', where: 'University of Batna 2', about: "Bachelor's in Information Systems, Master's in Cryptography and Security.", box: [284, 26, 340] },
  { when: 'Jan 2025 – May 2026', role: 'Android engineer', where: 'Scander & Co', about: 'Moved 5 major features to Ktor and Koin, ready for multiplatform. Refactored MVVM to MVI, cutting ViewModel bloat 60–70%.', box: [466, 326, 350] },
  { when: 'Feb 2025 – now', role: 'Flutter engineer', where: 'Bunian, non-profit', about: 'Building a free learning app with gamified competitions for children.', box: [24, 290, 298], here: true },
];
const mapColors = {
  light: { land: '#eef1f5', built: '#e2e7ef', green: '#cfe8d2', water: '#a9d0fa', campus: '#f3e3c3', lane: '#ffffff', road: '#ffffff', edge: '#c9d1de', trunk: '#ffd98a', trunkEdge: '#e3b04f', label: '#3c4a61', halo: '#eef1f5', route: '#2f74e0', routeEdge: '#ffffff' },
  dark: { land: '#0a1a33', built: '#10264a', green: '#12382f', water: '#1c4f8a', campus: '#3a3424', lane: '#1f3a63', road: '#35558a', edge: '#0a1a33', trunk: '#8a7440', trunkEdge: '#0a1a33', label: '#c9d6ea', halo: '#0a1a33', route: '#6fa8fc', routeEdge: '#041530' },
};
save('journey', (c) => {
  const m = mapColors[c === themes.dark ? 'dark' : 'light'];
  const H = map.height;
  const line = (d, color, width, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
  const label = (key, name, size, ar, bold, dx = 0, dy = 0) => {
    const x = map.places[key][0] + dx;
    const y = map.places[key][1] + dy;
    const right = ar && x + (art.arabic[ar].width * size * 1.1) / 2000;
    const body = text(name, x, y, size, m.label, { font: bold ? 'semi' : 'text', anchor: 'middle' }) + (ar ? arabic(ar, right, y + size * 1.25, size * 1.1, m.label) : '');
    return `<g stroke="${m.halo}" stroke-width="230" stroke-linejoin="round">${body}</g>${body}`;
  };
  const km = 2000 / map.metersPerPixel;
  const boxes = stops.map((s) => ({ ...s, lines: wrap(s.about, s.box[2] - 32, 16.5) }));
  return svg(H, stops.map((s) => `${s.when}: ${s.role}, ${s.where}. ${s.about}`).join(' '), `
.go{stroke-dasharray:1;animation:go 9s ease-in-out infinite}
@keyframes go{0%{stroke-dashoffset:1}55%,100%{stroke-dashoffset:0}}
.ring{transform-box:fill-box;transform-origin:center;animation:ring 2.2s ease-out infinite}
@keyframes ring{from{transform:scale(1);opacity:.7}to{transform:scale(3);opacity:0}}
.pin{animation:pin .6s cubic-bezier(.3,1.5,.6,1) both}
@keyframes pin{from{opacity:0;transform:translateY(-26px)}}
`, `<clipPath id="map"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14"/></clipPath>
<g clip-path="url(#map)"><rect width="${W}" height="${H}" fill="${m.land}"/>
<path d="${map.built}" fill="${m.built}"/><path d="${map.green}" fill="${m.green}"/><path d="${map.water}" fill="${m.water}"/><path d="${map.campus}" fill="${m.campus}"/>
${line(map.stream, m.water, 1.6)}${line(map.lane, m.lane, 1)}${line(map.rail, m.label, 1, ' stroke-opacity=".5" stroke-dasharray="6 3"')}
${line(map.street, m.edge, 2.8)}${line(map.main, m.edge, 4.6)}${line(map.trunk, m.trunkEdge, 5.4)}
${line(map.street, m.road, 1.7)}${line(map.main, m.road, 3)}${line(map.trunk, m.trunk, 3.6)}
${label('batna', 'Batna', 22, 'batna', true)}${label('fesdis', 'Fesdis', 14, 'fesdis', false, 62, 12)}${label('bouzourane', 'Bouzourane', 13)}${label('kasro', 'Kasro', 13, '', false, -46, 4)}
${line(map.route, m.routeEdge, 10)}${line(map.route, m.route, 6.5, ' stroke-opacity=".4"')}${line(map.route, m.route, 6.5, ' class="go" pathLength="1"')}
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="none" stroke="${c.line}" stroke-width="1.5"/>
${boxes.map((s, i) => {
    const [x, y, w] = s.box;
    const h = 84 + s.lines.length * 21;
    const [px, py] = map.stops[i];
    return `${card(c, x, y, w, h)}
${text(s.role, x + 16, y + 31, 20, c.ink, { font: 'bold' })}${text(s.when, x + w - 14, y + 30, 15, c.soft, { anchor: 'end' })}
${text(s.where, x + 16, y + 55, 17, c.strong, { font: 'semi' })}
${s.lines.map((l, n) => text(l, x + 16, y + 79 + n * 21, 16.5, c.soft)).join('')}
<circle cx="${x}" cy="${y}" r="13" fill="${s.here ? '#e5484d' : m.route}" stroke="${c.card}" stroke-width="2.5"/>${text(i + 1, x, y + 5.5, 15, '#fff', { font: 'bold', anchor: 'middle' })}
${s.here ? `<circle class="ring still" cx="${px}" cy="${py}" r="10" fill="${m.route}"/>` : ''}
<g class="pin" style="animation-delay:${0.3 + i * 0.35}s"><ellipse cx="${px}" cy="${py + 1}" rx="8" ry="3" fill="#041530" fill-opacity=".35"/><path d="M${px} ${py}C${px - 7} ${py - 12} ${px - 19} ${py - 17} ${px - 19} ${py - 31}a19 19 0 0 1 38 0C${px + 19} ${py - 17} ${px + 7} ${py - 12} ${px} ${py}Z" fill="${s.here ? '#e5484d' : m.route}" stroke="#fff" stroke-width="2.5"/><g>${text(i + 1, px, py - 24, 19, '#fff', { font: 'bold', anchor: 'middle' })}</g></g>`;
  }).join('')}
<path d="M24 ${H - 28}v8H${(24 + km).toFixed(1)}v-8" fill="none" stroke="${c.ink}" stroke-width="2"/>${text('2 km', 24 + km / 2, H - 28, 14, c.ink, { anchor: 'middle' })}
<rect x="${W - 234}" y="${H - 30}" width="222" height="20" rx="4" fill="${c.card}" fill-opacity=".85"/>${text('Map data: OpenStreetMap contributors', W - 18, H - 15.5, 12, c.soft, { anchor: 'end' })}`);
});
