// Draws the last year of contributions as an Android media player.
// Usage: GH_TOKEN=... node scripts/contributions.mjs
import { writeFileSync } from 'node:fs';

const login = process.env.PROFILE_LOGIN ?? 'aarundn';
const query = `query($login:String!){user(login:$login){
  contributionsCollection{contributionCalendar{totalContributions
    weeks{contributionDays{date contributionCount}}}}
  repositories(first:5,isFork:false,privacy:PUBLIC,ownerAffiliations:OWNER,
    orderBy:{field:PUSHED_AT,direction:DESC}){nodes{name}}}}`;

const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${process.env.GH_TOKEN}`, 'User-Agent': 'profile-readme' },
  body: JSON.stringify({ query, variables: { login } }),
});
const body = await response.json();
if (!response.ok || body.errors || !body.data?.user) {
  throw new Error(`GitHub API ${response.status}: ${JSON.stringify(body.errors ?? body.message)}`);
}

const { contributionsCollection, repositories } = body.data.user;
const calendar = contributionsCollection.contributionCalendar;
const weeks = calendar.weeks.map((w) => ({
  start: w.contributionDays[0].date,
  count: w.contributionDays.reduce((sum, d) => sum + d.contributionCount, 0),
}));
const days = calendar.weeks.flatMap((w) => w.contributionDays);
const activeDays = days.filter((d) => d.contributionCount > 0).length;
let streak = 0;
let longest = 0;
for (const d of days) {
  streak = d.contributionCount > 0 ? streak + 1 : 0;
  longest = Math.max(longest, streak);
}
const peak = weeks.reduce((best, w) => (w.count > best.count ? w : best));
const latest = repositories.nodes.find((r) => r.name !== login)?.name ?? login;

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const month = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });

const LEFT = 56;
const WIDTH = 1088;
const BASE = 330;
const TALL = 150;
const LOOP = 20; // seconds for one pass of the playhead
const START = 9; // open mid-play, so the chart is never empty at first sight
const step = WIDTH / weeks.length;

function draw(c) {
  const bars = weeks.map((w, i) => {
    const h = Math.max(6, (w.count / Math.max(1, peak.count)) * TALL);
    const at = `x="${(LEFT + i * step + step * 0.19).toFixed(1)}" y="${(BASE - h).toFixed(1)}" width="${(step * 0.62).toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(6, h / 2).toFixed(1)}"`;
    return `<rect ${at} fill="${c.rest}"/><rect class="b" style="animation-name:b${i}" ${at} fill="${c.accent}"/>`;
  }).join('');

  // Every bar shares one timeline and lights up when the playhead (0-90% of it) arrives.
  const frames = weeks.map((_, i) => {
    const at = ((i + 0.5) / weeks.length) * 90;
    return `@keyframes b${i}{0%,${at.toFixed(2)}%{opacity:0}${(at + 1).toFixed(2)}%,100%{opacity:1}}`;
  }).join('');

  let last = '';
  let lastX = -100;
  const months = weeks.map((w, i) => {
    const name = month(w.start);
    const x = LEFT + i * step;
    if (name === last) return '';
    last = name;
    if (x - lastX < 60 || x > LEFT + WIDTH - 40) return '';
    lastX = x;
    return `<text x="${x.toFixed(1)}" y="398" font-size="20" fill="${c.soft}">${name}</text>`;
  }).join('');

  const peakIndex = weeks.indexOf(peak);
  const peakX = Math.min(LEFT + WIDTH - 70, Math.max(LEFT + 70, LEFT + (peakIndex + 0.5) * step));
  const facts = [
    [calendar.totalContributions, 'contributions'],
    [activeDays, 'active days'],
    [longest, 'day best streak'],
  ].map(([n, label], i) => `<text x="${590 + i * 196}" y="82" font-size="44" font-weight="700" fill="${c.ink}">${n}</text><text x="${590 + i * 196}" y="112" font-size="20" fill="${c.soft}">${label}</text>`).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 430" role="img" aria-labelledby="t" font-family="Roboto,'Segoe UI',-apple-system,'Helvetica Neue',Arial,sans-serif">
<title id="t">${calendar.totalContributions} contributions in the last year, on ${activeDays} active days. Busiest week: ${peak.count}. Latest public project: ${escape(latest)}.</title>
<style>
.b{animation:${LOOP}s linear -${START}s infinite}
.head{animation:move ${LOOP}s linear -${START}s infinite}
.done{transform-origin:${LEFT}px 0;animation:fill ${LOOP}s linear -${START}s infinite}
${frames}
@keyframes move{0%{transform:translateX(-${WIDTH}px)}90%,100%{transform:none}}
@keyframes fill{0%{transform:scaleX(0)}90%,100%{transform:none}}
@media(prefers-reduced-motion:reduce){.b,.head,.done{animation:none!important}}
</style>
<rect width="1200" height="430" rx="36" fill="${c.card}"/>
<circle cx="96" cy="80" r="40" fill="${c.accent}"/>
<rect x="82" y="62" width="9" height="36" rx="3" fill="#fff"/><rect x="101" y="62" width="9" height="36" rx="3" fill="#fff"/>
<text x="156" y="76" font-size="34" font-weight="700" fill="${c.ink}">My year in commits</text>
<text x="156" y="110" font-size="22" fill="${c.soft}">Now building: ${escape(latest)}</text>
${facts}
${bars}
<text x="${peakX.toFixed(1)}" y="${BASE - TALL - 12}" font-size="20" font-weight="600" text-anchor="middle" fill="${c.ink}">${peak.count} in a week</text>
<rect x="${LEFT}" y="352" width="${WIDTH}" height="6" rx="3" fill="${c.rest}"/>
<rect class="done" x="${LEFT}" y="352" width="${WIDTH}" height="6" rx="3" fill="${c.accent}"/>
<circle class="head" cx="${LEFT + WIDTH}" cy="355" r="11" fill="${c.accent}"/>
${months}
</svg>
`;
}

const themes = {
  light: { card: '#eaf1ff', ink: '#0b1b3a', soft: '#4a5d80', rest: '#c3d6fb', accent: '#2f7bff' },
  dark: { card: '#0b1b3a', ink: '#ffffff', soft: '#a9bcdf', rest: '#24406f', accent: '#5b9bff' },
};
for (const [name, colors] of Object.entries(themes)) {
  writeFileSync(new URL(`../assets/contributions-${name}.svg`, import.meta.url), draw(colors));
}
console.log(`${calendar.totalContributions} contributions, ${activeDays} active days, streak ${longest}, latest ${latest}`);
