// Palan and porutham checks. Published totals: newkerala.com porutham pages (Kerala rules, so half a point of difference is allowed).
const vm = require('vm'), fs = require('fs'), path = require('path');
global.Engine = require('../js/engine.js');
const E = global.Engine, R = require('../js/reading.js');
const { SEES } = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/data.js'), 'utf8') + ';({SEES})');
let bad = 0; const ok = (x, what) => { if (!x) { bad++; console.log('FAILED:', what); } };
// Aswini boy with each girl, then each boy with a Visakam girl
const A = [5, 7.5, 5.5, 6, 6.5, 5.5, 8, 6.5, 5.5, 7, 8.5, 5.5, 5, 5, 5.5, 7, 6.5, 4.5, 4.5, 6, 6, 6, 5, 4, 6.5, 4.5, 5];
const V = [7, 5.5, 6, 7, 7, 7, 6, 6, 6, 9, 6, 5, 7, 8, 7, 5, 4.5, 4.5, 6, 3, 5, 6, 7.5, 6.5, 4.5, 3.5, 3.5];
const rasis = n => [...Array(12).keys()].filter(r => R.naksOf(r).includes(n));
const off = (g, b, want) => Math.min(...rasis(g).flatMap(x => rasis(b).map(y => Math.abs(R.porutham({ rasi: x, nak: g }, { rasi: y, nak: b }, SEES).total - want))));
const d = [...A.map((w, g) => off(g, 0, w)), ...V.map((w, b) => off(15, b, w))], close = d.filter(x => x <= .5).length;
console.log(`Porutham totals within half a point of the published ones: ${close} of ${d.length}`);
ok(close >= 50 && Math.max(...d) <= 1, 'porutham totals');
// Every rasi pair and nakshatra pair gives a complete answer, and a rasi pair reads the same both ways
for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) {
  const p = R.rasiPair(a, b, SEES), q = R.rasiPair(b, a, SEES);
  ok(p.points === q.points && p.hearts >= 1 && p.hearts <= 5, `rasi pair ${a} ${b}`);
  for (const g of R.naksOf(a)) for (const n of R.naksOf(b)) { const t = R.porutham({ rasi: a, nak: g }, { rasi: b, nak: n }, SEES); ok(Object.values(t.list).length === 10 && Object.values(t.list).every(x => 'YMN'.includes(x)) && t.total >= 0, `porutham ${g} ${n}`); }
}
// Known peyarchi dates (Thirukanitha): Suriyan into Magaram 14 Jan 2027, Sani into Mesham 3 June 2027
const t = Date.parse('2026-12-29T16:00Z'), day = x => new Date(x + 5.5 * 36e5).toISOString().slice(0, 10);
ok(day(R.leaves('tk', 'Su', t).end) === '2027-01-14', 'Suriyan'); ok(day(R.leaves('tk', 'Sa', t).end) === '2027-06-03', 'Sani');
// Chandran: every stay is 2 to 3 days, the next one starts within 28 days, and exactly one rasi has chandrashtamam
for (const sys of ['tk', 'vakya']) for (let i = 0; i < 12; i++) { const m = R.moonIn(sys, i, t), l = (m.end - m.start) / 864e5; ok(l > 1.9 && l < 2.8 && m.end > t && m.start - t < 28 * 864e5, `Chandran ${sys} ${i}`); }
for (let q = 0; q < 400; q++) { const x = t + q * 864e5, s = Object.fromEntries(Object.keys(R.GOOD).map(k => [k, R.signAt('tk', k, x)])); ok([...Array(12).keys()].filter(i => R.palan(i, s).day === 'care').length === 1, 'one chandrashtamam'); }
console.log(bad ? 'FAILED' : 'All passed'); process.exit(bad ? 1 : 0);
