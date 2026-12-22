/* Navagraha calculation engine. No page code here, so it also runs in Node for the tests.
 *
 * Thirukanitha: modern astronomy (Astronomy Engine) with the Lahiri ayanamsa and mean Rahu/Ketu.
 * Vakya: the older Aryabhata-school method. Mean motions are counted from the start of the Kali yuga, corrected with
 *        the traditional "sakabda" corrections, then adjusted with the manda and sighra epicycles.
 *        Printed Vakya almanacs use their own tables, so small differences from a printed page are normal.
 */
(function (root) {
  'use strict';
  const A = root.Astronomy || (typeof require === 'function' ? require('../vendor/astronomy.browser.min.js') : null);
  const KEYS = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const BODY = { Su: 'Sun', Mo: 'Moon', Ma: 'Mars', Me: 'Mercury', Ju: 'Jupiter', Ve: 'Venus', Sa: 'Saturn' };
  const norm = x => ((x % 360) + 360) % 360;
  const diff = (a, b) => ((a - b + 540) % 360 + 360) % 360 - 180;     // a - b, from -180 to 180
  const R = Math.PI / 180;
  const sin = d => Math.sin(d * R), cos = d => Math.cos(d * R);
  const jdOf = date => date.getTime() / 864e5 + 2440587.5;

  /* ---------- Thirukanitha ---------- */
  function ayanamsa(date) {   // Lahiri at J2000 carried by IAU 2006 precession
    const T = (jdOf(date) - 2451545) / 36525;
    return 23.857092353708822 + (5028.796195 * T + 1.1054348 * T * T) / 3600;
  }
  function meanNode(date) {
    const T = (jdOf(date) - 2451545) / 36525;
    return norm(125.04452 - 1934.136261 * T + 0.0020708 * T * T + T * T * T / 450000);
  }
  function tropical(k, date) {
    if (k === 'Ra') return meanNode(date);
    if (k === 'Ke') return norm(meanNode(date) + 180);
    const t = A.MakeTime(date);
    return k === 'Mo' ? A.EclipticGeoMoon(t).lon : A.Ecliptic(A.GeoVector(BODY[k], t, true)).elon;
  }
  function tropicalAsc(date, lat, lon) {
    const t = A.MakeTime(date), ramc = norm(A.SiderealTime(t) * 15 + lon), eps = A.e_tilt(t).tobl;
    return norm(Math.atan2(cos(ramc), -(sin(ramc) * cos(eps) + Math.tan(lat * R) * sin(eps))) / R);
  }

  /* ---------- Vakya ---------- */
  const V = {
    days: 1577917500,                     // civil days in a mahayuga of 4,320,000 years
    epoch: 588465.75 - 75.77 / 360,       // Kali yuga start: sunrise (6 am) on the Ujjain meridian, as a UT Julian day
    rev: { Su: 4320000, Mo: 57753336, Ma: 2296824, Me: 17937020, Ju: 364224, Ve: 7022388, Sa: 146564, apo: 488219, node: -232226 },
    sak: { Mo: -25 / 250, apo: -114 / 250, node: -96 / 235, Ma: 45 / 235, Me: 420 / 235, Ju: -47 / 235, Ve: -153 / 235, Sa: 20 / 235 },  // arc-minutes a year from Saka 444
    manda: { Su: [13.5, 13.5], Mo: [31.5, 31.5], Ma: [63, 81], Me: [31.5, 22.5], Ju: [31.5, 36], Ve: [18, 9], Sa: [40.5, 58.5] },
    sighra: { Ma: [238.5, 229.5], Me: [139.5, 130.5], Ju: [72, 67.5], Ve: [265.5, 256.5], Sa: [40.5, 36] },
    aph: { Su: 78, Ma: 118, Me: 210, Ju: 180, Ve: 90, Sa: 236 }
  };
  function vakyaLon(k, date) {
    const d = jdOf(date) - V.epoch, yr = d / 365.25868 - 3623;
    const mean = q => norm(V.rev[q] * 360 * (d / V.days) + (q === 'apo' ? 90 : q === 'node' ? 180 : 0) + (V.sak[q] || 0) * yr / 60);
    const size = (p, a) => (p[0] + (p[1] - p[0]) * Math.abs(sin(a))) / 360;
    const manda = (L, ap) => { const m = L - ap; return -Math.asin(size(V.manda[k], m) * sin(m)) / R; };
    if (k === 'Su') return norm(mean('Su') + manda(mean('Su'), V.aph.Su));
    if (k === 'Mo') return norm(mean('Mo') + manda(mean('Mo'), mean('apo')));
    if (k === 'Ra') return mean('node');
    if (k === 'Ke') return norm(mean('node') + 180);
    const inner = k === 'Me' || k === 'Ve', L = inner ? mean('Su') : mean(k), fast = inner ? mean(k) : mean('Su'), ap = V.aph[k];
    const sighra = x => { const a = fast - x, e = size(V.sighra[k], a); return Math.atan2(e * sin(a), 1 + e * cos(a)) / R; };
    if (inner) { const t = L + manda(L, ap - sighra(L) / 2); return norm(t + sighra(t)); }
    let x = L + manda(L, ap) / 2;
    x += sighra(x) / 2;
    const t = L + manda(x, ap);
    return norm(t + sighra(t));
  }

  /* ---------- Shared ---------- */
  const lonOf = (sys, k, date) => sys === 'vakya' ? vakyaLon(k, date) : norm(tropical(k, date) - ayanamsa(date));
  function detail(lon) {
    const nak = Math.floor(lon * 27 / 360) % 27;
    return { lon, sign: Math.floor(lon / 30) % 12, deg: lon % 30, nak, pada: Math.floor((lon * 27 / 360 - nak) * 4) + 1 };
  }
  /** Everything for one moment and place. up: true when the planet is above the horizon (by zodiac position). */
  function chart(sys, date, lat, lon) {
    const h = 36e5, planets = {};
    // The Vakya lagna keeps the same distance from the Sun as the real one.
    const shift = sys === 'vakya' ? tropical('Su', date) - vakyaLon('Su', date) : ayanamsa(date);
    const asc = detail(norm(tropicalAsc(date, lat, lon) - shift));
    for (const k of KEYS) {
      const p = detail(lonOf(sys, k, date));
      p.retro = k === 'Ra' || k === 'Ke' || diff(lonOf(sys, k, new Date(+date + h)), lonOf(sys, k, new Date(+date - h))) < 0;
      p.el = norm(asc.lon - p.lon);        // 0 east, 90 overhead, 180 west
      p.up = p.el < 180;
      planets[k] = p;
    }
    return { asc, planets, tithi: Math.floor(norm(planets.Mo.lon - planets.Su.lon) / 12) };
  }

  /* ---------- Vimshottari dasha ---------- */
  const ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
  const YEARS = { Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17 };
  const YEAR = 365.25 * 864e5;
  function split(lord, start, len) {
    let t = start;
    const i0 = ORDER.indexOf(lord);
    return ORDER.map((_, i) => {
      const k = ORDER[(i0 + i) % 9], l = len * YEARS[k] / 120, p = { lord: k, start: t, end: t + l };
      t += l;
      return p;
    });
  }
  /** Mahadashas from birth: [{lord, start, end, full}], where full is the start before birth of the first one. */
  function dashas(moonLon, birth) {
    const pos = moonLon * 27 / 360, nak = Math.floor(pos) % 27, gone = pos - Math.floor(pos), first = nak % 9;
    let t = +birth - gone * YEARS[ORDER[first]] * YEAR;
    return ORDER.map((_, i) => {
      const lord = ORDER[(first + i) % 9], full = t, end = t + YEARS[lord] * YEAR;
      t = end;
      return { lord, full, start: Math.max(full, +birth), end };
    });
  }
  const bukthis = d => split(d.lord, d.full, d.end - d.full);
  const antarams = b => split(b.lord, b.start, b.end - b.start);

  /* ---------- Clock ---------- */
  function offsetMin(tz, date) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(date).map(x => [x.type, x.value]));
    return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(+date / 1000) * 1000) / 6e4;
  }
  /** 'YYYY-MM-DD' and 'HH:MM' on the clock in tz, as a Date. */
  function moment(d, t, tz) {
    const wall = Date.parse(`${d}T${t}:00Z`);
    let u = wall - offsetMin(tz, new Date(wall)) * 6e4;
    u = wall - offsetMin(tz, new Date(u)) * 6e4;
    return new Date(u);
  }
  /** The date and time on the clock in tz. */
  function wall(date, tz) {
    const s = new Date(+date + offsetMin(tz, date) * 6e4).toISOString();
    return { d: s.slice(0, 10), t: s.slice(11, 16) };
  }

  const api = { KEYS, ORDER, YEARS, norm, diff, chart, lonOf, detail, dashas, bukthis, antarams, moment, wall, ayanamsa };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Engine = api;
})(typeof self !== 'undefined' ? self : globalThis);
