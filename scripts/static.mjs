// Draws the banner and the skills graphic. Run by hand after changing them.
import { readFileSync } from 'node:fs';
import { W, art, card, save, svg, text } from './lib.mjs';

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
<g class="up" style="animation-delay:.5s">${text("Hey, I'm Haroun Debchoune.", 40, 176, 22, c.strong, { font: 'semi' })}</g>
<g class="up" style="animation-delay:.65s">${text('MOBILE', 38, 236, 52, c.ink, { font: 'bold' })}${text('SOFTWARE', 38, 290, 52, c.ink, { font: 'bold' })}${text('ENGINEER', 38, 344, 52, c.ink, { font: 'bold' })}</g>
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
