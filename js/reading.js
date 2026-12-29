/* Rules for the Palan and Match pages. No words and no page code here, so it also runs in Node for the tests.
 * Gocharam: the classic good houses counted from the birth rasi. Porutham: the ten Tamil poruthams, counted from the girl to the boy.
 * Traditions differ on some of these, so every list can be edited here.
 */
(function (root) {
  'use strict';
  const E = root.Engine || require('./engine.js');
  const DAY = 864e5, HOUR = 36e5;
  const LORD = ['Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me', 'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju'];
  const house = (from, to) => (to - from + 12) % 12 + 1;
  const GOOD = { Su: [3, 6, 10, 11], Mo: [1, 3, 6, 7, 10, 11], Ma: [3, 6, 11], Me: [2, 4, 6, 8, 10, 11], Ju: [2, 5, 7, 9, 11], Ve: [1, 2, 3, 4, 5, 8, 9, 11, 12], Sa: [3, 6, 11] };
  const signAt = (sys, k, t) => Math.floor(E.lonOf(sys, k, new Date(t)) / 30) % 12;

  /** The stretch around t for which test() stays true. Looks in steps, then narrows to a minute. */
  function edge(test, t, step, limit) {
    let a = t, n = 0;
    while (test(a + step)) { a += step; if (++n > limit) return null; }
    let b = a + step;
    while (Math.abs(b - a) > 6e4) { const m = (a + b) / 2; if (test(m)) a = m; else b = m; }
    return b;
  }
  const STEP = { Mo: 6 * HOUR, Sa: 4 * DAY, Ju: 2 * DAY };
  /** When the planet leaves the rasi it is in now, and the rasi it goes to. */
  function leaves(sys, k, t) {
    const s = signAt(sys, k, t), end = edge(x => signAt(sys, k, x) === s, t, STEP[k] || DAY, 700);
    return { sign: s, end, next: end ? signAt(sys, k, end + 6e4) : null };
  }
  /** Chandran's present or next stay in a rasi: {start, end, now}. */
  function moonIn(sys, sign, t) {
    const at = x => signAt(sys, 'Mo', x) === sign;
    if (at(t)) return { start: edge(at, t, -6 * HOUR, 20), end: edge(at, t, 6 * HOUR, 20), now: true };
    const start = edge(x => !at(x), t, 6 * HOUR, 130);
    return { start, end: edge(at, start + 6e4, 6 * HOUR, 20), now: false };
  }

  /** The planets counted from a birth rasi. day and month are 'good', 'mixed' or 'care'. */
  function palan(rasi, signs) {
    const h = {}; for (const k of Object.keys(signs)) h[k] = house(rasi, signs[k]);
    const good = k => GOOD[k].includes(h[k]), n = ['Su', 'Ma', 'Me', 'Ve'].filter(good).length;
    return { h, good, day: h.Mo === 8 ? 'care' : good('Mo') ? 'good' : 'mixed', month: n > 2 ? 'good' : n === 2 ? 'mixed' : 'care', sani: { 12: 'e1', 1: 'e2', 2: 'e3', 4: 'a4', 7: 'k7', 8: 'a8' }[h.Sa] || null };
  }

  /* ---------- Two rasis ---------- */
  const VASYA = [[4, 7], [3, 6], [5], [7, 8], [6], [2, 11], [9, 5], [3], [11], [0, 10], [0], [9]];
  const vasya = (a, b) => VASYA[a].includes(b) || VASYA[b].includes(a);
  /** Points used by the 36-point southern method: rasi 7, rasi lord 5, vasyam 2. */
  function rasiPair(a, b, sees) {
    const d = Math.min((b - a + 12) % 12, (a - b + 12) % 12), la = LORD[a], lb = LORD[b];
    const ab = la === lb ? 'F' : sees[la][lb], ba = la === lb ? 'F' : sees[lb][la], both = [ab, ba].sort().join('');
    const lords = { FF: 5, FN: 4, NN: 3, EF: 2, EN: 1, EE: 0 }[both], close = la === lb || both === 'FF';
    const dist = [7, close ? 3 : 0, 5, 4, 7, close ? 3 : 0, 7][d], v = vasya(a, b), points = dist + lords + (v ? 2 : 0);
    return { d, dist, la, lb, ab, ba, lords, close, vasya: v, points, hearts: 1 + Math.round(points / 14 * 4) };
  }

  /* ---------- The ten poruthams (nakshatras from 0, Aswini) ---------- */
  const GANA = 'DMRMDMDDRRMMDRDRDRRMMDRRMMD';
  const YONI = ['horse', 'elephant', 'goat', 'snake', 'snake', 'dog', 'cat', 'goat', 'cat', 'rat', 'rat', 'cow', 'buffalo', 'tiger', 'buffalo', 'tiger', 'deer', 'deer', 'dog', 'monkey', 'mongoose', 'monkey', 'lion', 'horse', 'lion', 'cow', 'elephant'];
  const FOES = ['cow tiger', 'elephant lion', 'buffalo horse', 'deer dog', 'cat rat', 'goat monkey', 'mongoose snake'];
  const RAJJU = n => { const x = n % 9; return x < 5 ? x : 8 - x; };   // 0 feet, 1 hip, 2 navel, 3 neck, 4 head
  const VEDHAI = [[0, 17], [1, 16], [2, 15], [3, 14], [5, 21], [6, 20], [7, 19], [8, 18], [9, 26], [10, 25], [11, 24], [12, 23], [4, 13], [13, 22], [4, 22]];
  const DINAM = [2, 4, 6, 8, 9, 11, 13, 15, 18, 20, 24, 26], SAME = { Y: [3, 5, 9, 12, 15, 20, 21, 26], M: [0, 2, 4, 6, 7, 11, 13, 19] };
  /** girl and boy: {rasi, nak}. Results: Y matches, M partly, N does not. */
  function porutham(girl, boy, sees) {
    const c = (boy.nak - girl.nak + 27) % 27 + 1, r = house(girl.rasi, boy.rasi), g = GANA[girl.nak], b = GANA[boy.nak], ya = YONI[girl.nak], yb = YONI[boy.nak], p = rasiPair(girl.rasi, boy.rasi, sees);
    const out = {
      dinam: c === 1 ? (SAME.Y.includes(girl.nak) ? 'Y' : SAME.M.includes(girl.nak) ? 'M' : 'N') : DINAM.includes(c) ? 'Y' : 'N',
      ganam: g === b ? 'Y' : g === 'R' ? 'N' : 'M',
      mahendram: c > 1 && c % 3 === 1 ? 'Y' : 'N',
      deergham: c > 13 ? 'Y' : c > 7 ? 'M' : 'N',
      yoni: FOES.includes([ya, yb].sort().join(' ')) ? 'N' : 'Y',
      rasi: [1, 7, 9, 10, 11].includes(r) ? 'Y' : [3, 4, 5, 12].includes(r) || p.close ? 'M' : 'N',
      adhipathi: p.lords >= 4 ? 'Y' : p.lords >= 2 ? 'M' : 'N',
      vasyam: p.vasya ? 'Y' : 'N',
      rajju: RAJJU(girl.nak) === RAJJU(boy.nak) ? 'N' : 'Y',
      vedhai: VEDHAI.some(([x, y]) => (x === girl.nak && y === boy.nak) || (y === girl.nak && x === boy.nak)) ? 'N' : 'Y'
    };
    const v = Object.values(out);
    return { list: out, count: c, rasiCount: r, total: v.filter(x => x === 'Y').length + v.filter(x => x === 'M').length / 2 };
  }
  /** The nakshatras that touch a rasi. */
  const naksOf = rasi => [...new Set([0, 4, 8].map(q => Math.floor((rasi * 9 + q) / 4)))];

  /** Running dasha and bukthi, with the end of each. */
  function dashaNow(moonLon, birth, t) {
    const on = l => l.find(x => x.start <= t && t < x.end), m = on(E.dashas(moonLon, birth));
    if (!m) return null;
    const b = on(E.bukthis(m));
    return { maha: m.lord, end: m.end, start: m.full, bukthi: b.lord, bukthiEnd: b.end };
  }

  const api = { LORD, GOOD, GANA, YONI, RAJJU, VEDHAI, VASYA, house, signAt, leaves, moonIn, palan, rasiPair, porutham, naksOf, dashaNow };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Reading = api;
})(typeof self !== 'undefined' ? self : globalThis);
