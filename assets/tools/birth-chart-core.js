// Birth chart maths: tropical zodiac, geocentric positions, Placidus houses.
// Shared by the pages in assets/tools/birth-chart.js and by the build and test scripts (Node).
// Positions come from the local MIT-licensed Astronomy Engine bundle.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./vendor/astronomy-2.1.19.min.js'));
  else root.BirthChart = make(root.Astronomy);
})(this, function (A) {
  'use strict';
  const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
  const PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  const ASPECTS = [['conjunction', 0, 8], ['sextile', 60, 4], ['square', 90, 7], ['trine', 120, 7], ['opposition', 180, 8]];
  const HOUR = 3600000, RAD = Math.PI / 180;
  const norm = (deg) => ((deg % 360) + 360) % 360;
  const gap = (a, b) => { const d = norm(a - b); return d > 180 ? 360 - d : d; };
  const signOf = (lon) => SIGNS[Math.floor(norm(lon) / 30)];

  /** Apparent ecliptic longitude of date, in degrees. ms is a UTC timestamp. */
  function longitude(body, ms) {
    const t = new A.AstroTime(new Date(ms));
    if (body === 'sun') return A.SunPosition(t).elon;
    if (body === 'moon') return norm(A.EclipticGeoMoon(t).lon);
    if (body === 'node') { // mean ascending node of the Moon (Meeus, ch. 47)
      const T = t.tt / 36525;
      return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T * T * T / 467441);
    }
    return A.Ecliptic(A.GeoVector(body[0].toUpperCase() + body.slice(1), t, true)).elon;
  }
  const isRetrograde = (body, ms) => norm(longitude(body, ms + 6 * HOUR) - longitude(body, ms - 6 * HOUR)) > 180;

  /** Ascendant, midheaven and the twelve Placidus cusps (index 0 is the first house). */
  function houses(ms, lat, lon) {
    const t = new A.AstroTime(new Date(ms));
    const ramc = norm(A.SiderealTime(t) * 15 + lon), e = A.e_tilt(t).tobl * RAD, phi = lat * RAD, th = ramc * RAD;
    const asc = norm(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(e) + Math.tan(phi) * Math.sin(e))) / RAD);
    const fromRa = (ra) => norm(Math.atan2(Math.sin(ra * RAD), Math.cos(ra * RAD) * Math.cos(e)) / RAD);
    const mc = fromRa(ramc);
    // Each middle cusp sits at a third of the arc between the horizon and the meridian.
    function cusp(offset, part) {
      let ra = ramc + offset;
      for (let i = 0; i < 50; i++) {
        const dec = Math.asin(Math.sin(e) * Math.sin(fromRa(ra) * RAD));
        const next = ramc + offset + part * Math.asin(Math.tan(phi) * Math.tan(dec)) / RAD;
        if (Math.abs(next - ra) < 1e-9) break;
        ra = next;
      }
      return fromRa(ra);
    }
    const c11 = cusp(30, 1 / 3), c12 = cusp(60, 2 / 3), c2 = cusp(120, 2 / 3), c3 = cusp(150, 1 / 3);
    const flip = (x) => norm(x + 180);
    return { asc, mc, cusps: [asc, c2, c3, flip(mc), flip(c11), flip(c12), flip(asc), flip(c2), flip(c3), mc, c11, c12] };
  }
  const houseOf = (lon, cusps) => cusps.findIndex((c, i) => norm(lon - c) < norm(cusps[(i + 1) % 12] - c)) + 1;

  function aspects(points) {
    const out = [];
    for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
      const angle = gap(points[i].lon, points[j].lon);
      for (const [type, exact, orb] of ASPECTS) {
        const off = Math.abs(angle - exact);
        if (off <= orb) out.push({ a: points[i].id, b: points[j].id, type, off });
      }
    }
    return out.sort((x, y) => x.off - y.off);
  }

  /** The UTC instants at which a wall clock in `zone` showed this time: none when skipped, two when repeated. */
  function instants(date, time, zone) {
    const target = Date.parse(date + 'T' + time + ':00Z');
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    const wall = (ms) => {
      const p = Object.fromEntries(fmt.formatToParts(ms).map((v) => [v.type, v.value]));
      return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
    };
    const found = new Set();
    for (const shift of [-24 * HOUR, 0, 24 * HOUR]) {
      const probe = target + shift, utc = target - (wall(probe) - probe);
      if (wall(utc) === target) found.add(utc);
    }
    return [...found].sort((a, b) => a - b);
  }

  /** First and last instant of a calendar day in `zone`. */
  function dayBounds(date, zone) {
    const next = new Date(Date.parse(date + 'T00:00:00Z') + 24 * HOUR).toISOString().slice(0, 10);
    const start = (d) => (instants(d, '00:00', zone)[0] ?? instants(d, '01:00', zone)[0]);
    return [start(date), start(next) - 1000];
  }

  /** The signs a body passes through between two instants: [{ sign, from }], `from` being the entry time. */
  function signsBetween(body, start, end, step = 6 * HOUR) {
    const out = [{ sign: signOf(longitude(body, start)), from: start }];
    for (let t = start; t < end;) {
      const next = Math.min(t + step, end), sign = signOf(longitude(body, next));
      if (sign !== out[out.length - 1].sign) {
        let lo = t, hi = next;
        while (hi - lo > 1000) { const mid = (lo + hi) / 2; if (signOf(longitude(body, mid)) === sign) hi = mid; else lo = mid; }
        out.push({ sign, from: hi });
      }
      t = next;
    }
    return out;
  }

  /** Whole chart. Pass `place` only when the birth time is known; without it there are no houses. */
  function chart(ms, place) {
    const h = place && houses(ms, place.lat, place.lon);
    const points = [...PLANETS, 'node'].map((id) => {
      const lon = longitude(id, ms);
      return { id, lon, sign: signOf(lon), degree: norm(lon) % 30, retro: id !== 'sun' && id !== 'moon' && id !== 'node' && isRetrograde(id, ms), house: h ? houseOf(lon, h.cusps) : 0 };
    });
    return { points, houses: h || null, aspects: aspects(points.filter((p) => p.id !== 'node')) };
  }

  return { SIGNS, PLANETS, norm, gap, signOf, longitude, isRetrograde, houses, houseOf, aspects, instants, dayBounds, signsBetween, chart };
});
