// Checks the birth chart maths. The default run is offline; reference longitudes were taken from
// NASA JPL Horizons (geocentric ObsEcLon, quantity 31). Refresh and re-check them with --jpl.
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
const B = createRequire(import.meta.url)('../assets/tools/birth-chart-core.js');
const file = new URL('./data/birth-chart-jpl.json', import.meta.url);
const BODIES = { sun: '10', moon: '301', mercury: '199', venus: '299', mars: '499', jupiter: '599', saturn: '699', uranus: '799', neptune: '899', pluto: '999' };
const DATES = ['1935-03-02T04:10', '1958-11-19T21:45', '1974-07-20T02:30', '1987-02-28T13:05', '1996-06-15T09:20', '1999-08-17T00:02', '2004-02-29T18:40', '2009-12-31T22:59', '2013-05-28T15:30', '2026-12-23T10:00'];
let failed = 0;
const check = (name, ok, info = '') => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${info ? ` ${info}` : ''}`); };

if (process.argv.includes('--jpl')) {
  const list = DATES.map((d) => `'${d.replace('T', ' ')}'`).join(' ');
  const rows = [];
  for (const [id, code] of Object.entries(BODIES)) { // one request at a time: Horizons refuses parallel ones
    const q = new URLSearchParams({ format: 'text', COMMAND: `'${code}'`, CENTER: "'500@399'", MAKE_EPHEM: 'YES', EPHEM_TYPE: 'OBSERVER', TLIST: list, TLIST_TYPE: 'CAL', TIME_TYPE: 'UT', QUANTITIES: "'31'" });
    const text = await (await fetch(`https://ssd.jpl.nasa.gov/api/horizons.api?${q}`)).text();
    const lons = text.split('$$SOE')[1]?.split('$$EOE')[0].trim().split('\n').map((l) => +l.trim().split(/\s+/).at(-2));
    if (lons?.length !== DATES.length || lons.some(Number.isNaN)) throw new Error(`${id}: ${text.slice(0, 600)}`);
    rows.push([id, lons]);
  }
  await writeFile(file, JSON.stringify({ source: 'NASA JPL Horizons, geocentric ObsEcLon, UT', dates: DATES, longitudes: Object.fromEntries(rows) }, null, 1) + '\n');
}
const ref = JSON.parse(await readFile(file, 'utf8'));
for (const [id, lons] of Object.entries(ref.longitudes)) {
  const worst = Math.max(...lons.map((lon, i) => B.gap(lon, B.longitude(id, Date.parse(ref.dates[i] + 'Z')))));
  check(`${id} matches JPL`, worst < 0.03, `max ${(worst * 60).toFixed(2)}′`);
}

// Placidus by definition: a cusp has covered its share of its own semi-arc, measured from the meridian.
const R = Math.PI / 180;
const A = createRequire(import.meta.url)('../assets/tools/vendor/astronomy-2.1.19.min.js');
let worst = 0, order = true, ascWorst = 0;
for (const d of ref.dates) for (const [lat, lon] of [[41.01, 28.98], [36.2, 36.16], [-33.87, 151.21], [64.15, -21.94], [25.2, 55.27]]) {
  const ms = Date.parse(d + 'Z'), h = B.houses(ms, lat, lon), t = new A.AstroTime(new Date(ms)), e = A.e_tilt(t).tobl * R;
  const ramc = B.norm(A.SiderealTime(t) * 15 + lon);
  const eq = (l) => ({ ra: B.norm(Math.atan2(Math.sin(l * R) * Math.cos(e), Math.cos(l * R)) / R), dec: Math.asin(Math.sin(e) * Math.sin(l * R)) });
  const semi = (l) => Math.acos(-Math.tan(lat * R) * Math.tan(eq(l).dec)) / R;
  for (const [i, share] of [[10, 1 / 3], [11, 2 / 3]]) worst = Math.max(worst, Math.abs(B.norm(eq(h.cusps[i]).ra - ramc) - share * semi(h.cusps[i])));
  for (const [i, share] of [[2, 1 / 3], [1, 2 / 3]]) worst = Math.max(worst, Math.abs(B.norm(ramc + 180 - eq(h.cusps[i]).ra) - share * (180 - semi(h.cusps[i]))));
  // The ascendant is on the eastern horizon: altitude 0, hour angle on the rising side.
  const a = eq(h.asc), ha = B.norm(ramc - a.ra) * R;
  ascWorst = Math.max(ascWorst, Math.abs(Math.asin(Math.sin(lat * R) * Math.sin(a.dec) + Math.cos(lat * R) * Math.cos(a.dec) * Math.cos(ha)) / R), Math.sin(ha) < 0 ? 0 : 99);
  const total = h.cusps.reduce((s, c, i) => s + B.norm(h.cusps[(i + 1) % 12] - c), 0);
  if (Math.abs(total - 360) > 1e-6) order = false;
  for (let l = 0.5; l < 360; l += 7) { const n = B.houseOf(l, h.cusps); if (n < 1 || n > 12) order = false; }
}
check('Placidus cusps divide the semi-arcs in thirds', worst < 1e-5, worst.toExponential(1));
check('ascendant is on the eastern horizon', ascWorst < 1e-6, ascWorst.toExponential(1));
check('houses follow each other around the circle', order);

// Clocks in Turkey: summer time, the 2016 change to permanent +03, skipped and repeated hours.
const iso = (d, t, z = 'Europe/Istanbul') => B.instants(d, t, z).map((x) => new Date(x).toISOString().slice(0, 16));
check('winter 2000 is UTC+2', iso('2000-01-15', '12:00').join() === '2000-01-15T10:00');
check('summer 2000 is UTC+3', iso('2000-07-15', '12:00').join() === '2000-07-15T09:00');
check('winter 2020 is UTC+3', iso('2020-01-15', '12:00').join() === '2020-01-15T09:00');
check('skipped hour has no instant', iso('2010-03-28', '03:30').length === 0, iso('2010-03-28', '03:30').join());
check('repeated hour has two instants', iso('2010-10-31', '03:30').length === 2, iso('2010-10-31', '03:30').join());
let days = 0, badDay = '';
for (let ms = Date.UTC(1930, 0, 1); ms < Date.UTC(2027, 0, 1); ms += 86400000 * 5) { const d = new Date(ms).toISOString().slice(0, 10), [s, e] = B.dayBounds(d, 'Europe/Istanbul'); days++; if (!(e - s > 22 * 3600000 && e - s < 26 * 3600000)) badDay = d; }
check(`day bounds are sane on ${days} days`, !badDay, badDay);

// Sign changes: entering a sign means being at one of its edges.
const venus = B.signsBetween('venus', Date.UTC(1990, 0, 1), Date.UTC(2010, 0, 1), 86400000);
check('Venus sign changes sit on sign borders', venus.slice(1).every((v) => { const x = B.longitude('venus', v.from) % 30; return Math.min(x, 30 - x) < 0.001; }), `${venus.length} periods`);
check('mean node on 1 Jan 2000', B.gap(B.longitude('node', Date.UTC(2000, 0, 1, 12)), 125.0445) < 0.001);
const mercury = [['2026-02-10T12:00', false], ['2026-03-10T12:00', true], ['2026-04-10T12:00', false]].every(([d, r]) => B.isRetrograde('mercury', Date.parse(d + 'Z')) === r);
check('Mercury runs backwards in early March 2026', mercury);
const c = B.chart(Date.UTC(1996, 5, 15, 9, 20), { lat: 41.01, lon: 28.98 });
check('chart has every point with a house', c.points.length === 11 && c.points.every((p) => p.house >= 1 && p.house <= 12) && c.aspects.length > 0);
if (failed) { console.error(`${failed} check(s) failed`); process.exit(1); }
console.log('Birth chart: all checks passed.');
