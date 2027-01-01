// Draws everything with live numbers: contributions, visitors and projects.
// Usage: GH_TOKEN=... node scripts/live.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { W, card, escape, measure, save, svg, text, themes, wrap } from './lib.mjs';

const login = process.env.PROFILE_LOGIN ?? 'aarundn';

// Newest first. The text is fixed; dates and commit counts come from GitHub.
const projects = [
  { repo: 'Quran', slug: 'quran', title: 'Quran', open: true, about: 'Mushaf reader and audio player with offline recitations and a liquid glass shader.', tools: 'Kotlin · Compose · Media3 · Room · Ktor · Hilt' },
  { repo: 'PersonalFinanceTracker', slug: 'finance', title: 'Personal Finance Tracker', about: 'Offline-first budgets and currency conversion. Five modules, over 90 unit tests.', tools: 'Kotlin · Compose · MVI · WorkManager · Koin' },
  { repo: 'SmartFactoryMAS', slug: 'factory', title: 'Smart Factory', about: 'Desktop dashboard for a multi-agent scheduling simulator.', tools: 'Compose Multiplatform · Kotlin · C++' },
  { repo: 'abeeda', slug: 'abeeda', title: 'Abeeda', about: 'Keep notes and quotes from books, videos and articles, and share them as images.', tools: 'Flutter · Dart · Bloc · Hive' },
  { repo: 'RickAndMorty', slug: 'rickandmorty', title: 'Rick and Morty Explorer', about: 'Searchable, paged character browser.', tools: 'Kotlin · Compose · Ktor · Hilt' },
  { repo: 'chargilysdk1', slug: 'chargily', title: 'Chargily SDK', about: 'Android library for payments through the Algerian gateway Chargily, on JitPack.', tools: 'Kotlin · Retrofit · JitPack' },
];

const query = `query($login:String!){user(login:$login){
  contributionsCollection{contributionCalendar{totalContributions
    weeks{contributionDays{date weekday contributionCount contributionLevel}}}}
  ${projects.map((p, i) => `p${i}:repository(name:"${p.repo}"){createdAt pushedAt stargazerCount
    defaultBranchRef{target{...on Commit{history{totalCount}}}}}`).join('\n')}}}`;
const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${process.env.GH_TOKEN}`, 'User-Agent': 'profile-readme' },
  body: JSON.stringify({ query, variables: { login } }),
});
const body = await response.json();
if (!response.ok || body.errors || !body.data?.user) {
  throw new Error(`GitHub API ${response.status}: ${JSON.stringify(body.errors ?? body.message)}`);
}
const { user } = body.data;

// ---------- Arabic letters on a 7-row board, the height of GitHub's calendar
const letters = {
  ha: ['.........', '...###...', '..#...#..', '.#..####.', '.#.#...#.', '#########', '.........'],
  alefJoined: ['#.', '#.', '#.', '#.', '#.', '##', '..'],
  alef: ['#', '#', '#', '#', '#', '#', '.'],
  ra: ['.....', '.....', '....#', '....#', '....#', '...##', '####.'],
  zay: ['...#.', '.....', '....#', '....#', '....#', '...##', '####.'],
  waw: ['......', '..####', '..#..#', '..####', '.....#', '....##', '#####.'],
  noon: ['....#....', '.........', '#.......#', '#.......#', '#.......#', '##.....##', '.#######.'],
};
const digits = {
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'], 1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'], 3: ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'], 5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'], 7: ['#####', '....#', '...#.', '..#..', '..#..', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'], 9: ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
};
/** Places glyphs left to right and returns levels[column][row], centered. */
function board(glyphs, columns, gap = 2) {
  const width = glyphs.reduce((sum, [g, joined]) => sum + g[0].length + (joined ? 0 : gap), -gap);
  const levels = Array.from({ length: columns }, () => Array(7).fill(0));
  let x = Math.floor((columns - width) / 2);
  for (const [g, joined] of glyphs) {
    for (let col = 0; col < g[0].length; col++) {
      for (let row = 0; row < 7; row++) if (g[row][col] === '#') levels[x + col][row] = 3 + ((col * 3 + row * 5) % 7 === 0 ? 1 : 0);
    }
    x += g[0].length + (joined ? 0 : gap);
  }
  return levels;
}

// ---------- Two boards in one grid, crossing over in a wave
const LOOP = 14;
const flip = `
.a,.b{animation:${LOOP}s ease-in-out infinite}
.a{animation-name:a}.b{animation-name:b}
@keyframes a{0%,34%{opacity:1}38%,94%{opacity:0}98%,100%{opacity:1}}
@keyframes b{0%,34%{opacity:0}38%,94%{opacity:1}98%,100%{opacity:0}}
@media(prefers-reduced-motion:reduce){.a{opacity:0}}
`;
// Used by the full-page version, where the pointer does reach the drawing.
const hover = `
.a,.b{transition:opacity .35s ease}.b{opacity:0}
svg:hover .a{opacity:0}svg:hover .b{opacity:1}
.a{pointer-events:none}.cell:hover{stroke:#6fa8fc;stroke-width:2}
`;
const cell = (x, y, size, fill, title = '') =>
  `<rect class="cell" x="${x}" y="${y}" width="${size}" height="${size}" rx="2.5" fill="${fill}"${title ? `><title>${escape(title)}</title></rect>` : '/>'}`;
const column = (kind, i, live, cells) =>
  `<g class="${kind}" style="${live ? `transition-delay:${i * 8}ms` : `animation-delay:${(-i * 0.025).toFixed(3)}s`}">${cells}</g>`;

// ---------- Contributions
const calendar = user.contributionsCollection.contributionCalendar;
const weeks = calendar.weeks;
const days = weeks.flatMap((w) => w.contributionDays);
const streaks = days.reduce((all, d) => [...all, d.contributionCount ? (all.at(-1) ?? 0) + 1 : 0], []);
const longest = Math.max(...streaks);
const current = streaks.at(-1) || streaks.at(-2) || 0; // today may still be empty
const active = days.filter((d) => d.contributionCount).length;
const best = days.reduce((a, d) => (d.contributionCount > a.contributionCount ? d : a));
const level = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const show = (date, options) => new Date(date.length > 10 ? date : `${date}T00:00:00Z`).toLocaleString('en-US', { timeZone: 'UTC', ...options });
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const name = board([[letters.noon], [letters.waw], [letters.ra], [letters.alefJoined, true], [letters.ha]], weeks.length, 3);

function contributions(c, live = false) {
  const H = 300;
  const pitch = 15;
  const left = Math.round((W - 8 - weeks.length * pitch) / 2) + 1;
  const top = 96;
  const grid = weeks.map((w, i) => {
    const x = left + i * pitch;
    const blank = w.contributionDays.map((d) => cell(x, top + d.weekday * pitch, 12, c.ramp[0], live ? `${plural(d.contributionCount, 'contribution')} on ${show(d.date, { month: 'long', day: 'numeric', year: 'numeric' })}` : '')).join('');
    const a = name[i].map((l, row) => (l ? cell(x, top + row * pitch, 12, c.ramp[l]) : '')).join('');
    const b = w.contributionDays.filter((d) => d.contributionCount).map((d) => cell(x, top + d.weekday * pitch, 12, c.ramp[level[d.contributionLevel]], live ? `${plural(d.contributionCount, 'contribution')} on ${show(d.date, { month: 'long', day: 'numeric', year: 'numeric' })}` : '')).join('');
    return blank + (b ? column('b', i, live, b) : '') + (a ? column('a', i, live, a) : '');
  }).join('');
  let previous = '';
  let lastX = -99;
  const months = weeks.map((w, i) => {
    const month = show(w.contributionDays[0].date, { month: 'short' });
    const x = left + i * pitch;
    if (month === previous) return '';
    previous = month;
    if (x - lastX < 40 || i > weeks.length - 3) return '';
    lastX = x;
    return text(month, x, 86, 15, c.soft);
  }).join('');
  const facts = [[current, 'day streak now'], [longest, 'day best streak'], [active, 'active days'], [best.contributionCount, `on ${show(best.date, { month: 'short', day: 'numeric' })}, best day`]]
    .map(([n, label], i) => {
      const x = left + i * 196;
      return text(n, x, 260, 32, c.ink, { font: 'bold' }) + text(label, x + measure(n, 32, 'bold') + 8, 259, 17, c.soft);
    }).join('');
  return svg(H, `${calendar.totalContributions} contributions in the last year on ${active} active days. Current streak ${current}, best streak ${longest}.`, live ? hover : flip, `${card(c, 1, 1, W - 9, H - 9)}
<g class="a">${text('Haroun, written in commits', left, 46, 24, c.ink, { font: 'bold' })}</g>
<g class="b">${text(`${calendar.totalContributions} contributions in the last year`, left, 46, 24, c.ink, { font: 'bold' })}</g>
<g class="b">${months}</g>${grid}${facts}`);
}
save('contributions', (c) => contributions(c));
for (const [theme, c] of Object.entries(themes)) {
  writeFileSync(new URL(`../assets/contributions-hover-${theme}.svg`, import.meta.url), contributions(c, true));
}

// ---------- Visitors
// The badge in the README does the counting; this reads it once a day.
const store = new URL('./visitors.json', import.meta.url);
let views = existsSync(store) ? JSON.parse(readFileSync(store, 'utf8')).views : 0;
try {
  const badge = await fetch(`https://komarev.com/ghpvc/?username=${login}`, { signal: AbortSignal.timeout(15000) });
  const found = (await badge.text()).match(/>([\d,]+)<\/text>\s*<\/g>/);
  if (badge.ok && found) views = Math.max(views, Number(found[1].replaceAll(',', '')));
  else console.warn('Visitor badge had no number, keeping the last one');
} catch (error) {
  console.warn(`Visitor count not available, keeping the last one: ${error.message}`);
}
writeFileSync(store, `${JSON.stringify({ views })}\n`);

save('visitors', (c) => {
  const H = 170;
  const columns = 35;
  const pitch = 15;
  const left = W - 8 - columns * pitch - 20;
  const top = 32;
  const word = board([[letters.ra], [letters.alef], [letters.waw], [letters.zay]], columns, 3);
  const count = board([...String(views)].map((d) => [digits[d]]), columns, 1);
  const grid = word.map((_, i) => {
    const x = left + i * pitch;
    const draw = (levels) => levels.map((l, row) => (l ? cell(x, top + row * pitch, 12, c.ramp[l]) : '')).join('');
    return [...Array(7)].map((__, row) => cell(x, top + row * pitch, 12, c.ramp[0])).join('') + column('b', i, false, draw(count[i])) + column('a', i, false, draw(word[i]));
  }).join('');
  return svg(H, `${plural(views, 'profile view')}`, flip, `${card(c, 1, 1, W - 9, H - 9)}
${text('Visitors', 24, 78, 30, c.ink, { font: 'bold' })}${text('Profile views so far,', 24, 108, 17, c.soft)}${text('updated every day', 24, 130, 17, c.soft)}${grid}`);
});

// ---------- Projects as a git graph, one linked image per branch
const TRUNK = 34;
const LANE = 88;
projects.forEach((p, i) => {
  const data = user[`p${i}`];
  const commits = data.defaultBranchRef.target.history.totalCount;
  const first = i === 0;
  const last = i === projects.length - 1;
  const from = show(data.createdAt, { month: 'short', year: 'numeric' });
  const to = p.open ? 'now' : show(data.pushedAt, { month: 'short', year: 'numeric' });
  const period = from === to ? from : `${from} – ${to}`;
  save(`project-${p.slug}`, (c) => {
    const pad = first ? 46 : 0;
    const H = pad + 156 + (last ? 50 : 0);
    const end = pad + 156;
    const mid = pad + 74;
    const up = `M${TRUNK} ${end - 4}C${TRUNK} ${end - 34} ${LANE} ${end - 22} ${LANE} ${end - 50}V${p.open ? mid - 30 : pad + 48}`;
    const branch = p.open ? up : `${up}C${LANE} ${pad + 18} ${TRUNK} ${pad + 34} ${TRUNK} ${pad + 4}`;
    const about = wrap(p.about, 500, 19);
    const stars = data.stargazerCount > 1 ? ` · ${data.stargazerCount} stars` : '';
    return svg(H, `${p.title}, ${period}, ${commits} commits. ${p.about} ${p.tools}`, `
.ring{transform-origin:${LANE}px ${mid - 30}px;animation:ring 2.2s ease-out infinite}
@keyframes ring{from{transform:scale(1);opacity:.8}to{transform:scale(2.6);opacity:0}}
.flow{stroke-dasharray:5 11;animation:flow 1.6s linear infinite}
@keyframes flow{to{stroke-dashoffset:-16}}
`, `<path d="M${TRUNK} ${first ? 30 : 0}V${last ? H - 26 : H}" stroke="${c.ink}" stroke-width="4"/>
${first ? `<rect x="${TRUNK - 30}" y="2" width="68" height="28" rx="6" fill="${c.ink}"/>${text('main', TRUNK + 4, 22, 17, c.page, { font: 'semi', anchor: 'middle' })}` : ''}
<path d="${branch}" fill="none" stroke="${c.accent}" stroke-width="4" stroke-linecap="round"/>
<path class="flow still" d="${branch}" fill="none" stroke="${c.card}" stroke-width="2" stroke-linecap="round"/>
<path d="M${LANE} ${mid}H128" stroke="${c.accent}" stroke-width="2"/>
${p.open ? `<circle class="ring still" cx="${LANE}" cy="${mid - 30}" r="8" fill="none" stroke="${c.accent}" stroke-width="2"/><circle cx="${LANE}" cy="${mid - 30}" r="8" fill="${c.strong}"/>` : ''}
<circle cx="${LANE}" cy="${mid}" r="8" fill="${c.card}" stroke="${c.strong}" stroke-width="3.5"/>
<circle cx="${LANE}" cy="${mid + 28}" r="5" fill="${c.accent}"/>
<circle cx="${TRUNK}" cy="${end - 6}" r="6" fill="${c.card}" stroke="${c.ink}" stroke-width="3"/>
${last ? `<circle cx="${TRUNK}" cy="${H - 22}" r="8" fill="${c.ink}"/>${text('Building mobile apps since 2022', TRUNK + 22, H - 16, 17, c.soft)}` : ''}
${card(c, 128, pad + 6, W - 128 - 9, 134)}
${text(p.title, 148, pad + 42, 25, c.ink, { font: 'bold' })}
${text(period, W - 30, pad + 40, 17, c.soft, { anchor: 'end' })}
${about.map((l, n) => text(l, 148, pad + 71 + n * 24, 19, c.soft)).join('')}
${text(p.tools, 148, pad + 126, 16.5, c.strong, { font: 'semi' })}
${text(`${plural(commits, 'commit')}${stars}`, W - 30, pad + 126, 16.5, c.ink, { font: 'semi', anchor: 'end' })}`);
  });
});

console.log(`${calendar.totalContributions} contributions, streak ${current}/${longest}, ${views} views`);
