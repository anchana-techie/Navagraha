// Vakya check: Sani's entry dates as observed at Thirunallar (jagannathhora.com/sani-peyarchi-2027-2028/).
const E = require('../js/engine.js');
let bad = 0;
for (const [sign, day] of [[9, '2020-12-27'], [10, '2023-12-20'], [11, '2026-03-06']]) {
  const t0 = Date.parse(day + 'T03:00Z'), f = t => E.diff(E.lonOf('vakya', 'Sa', new Date(t)), sign * 30);
  let best = null;
  for (let h = -60 * 24; h < 60 * 24; h++) if (f(t0 + h * 36e5) < 0 && f(t0 + (h + 1) * 36e5) >= 0 && (best === null || Math.abs(h) < Math.abs(best))) best = h;
  const off = best === null ? NaN : best / 24;
  console.log(`Sani into rasi ${sign + 1}: published ${day}, calculated ${off > 0 ? '+' : ''}${off.toFixed(1)} days`);
  if (!(Math.abs(off) < 4)) bad++;
}
// The known example: dasha years add up, and the first dasha matches the nakshatra lord
const b = new Date('1995-08-15T05:00Z'), d = E.dashas(350, b);
if (Math.abs((d[8].end - d[0].full) / 864e5 / 365.25 - 120) > 1e-6 || d[0].lord !== 'Me') bad++;
for (const x of d) { const k = E.bukthis(x); if (Math.abs(k[8].end - x.end) > 1000 || k[0].lord !== x.lord) bad++; }
console.log(bad ? 'FAILED' : 'All passed'); process.exit(bad ? 1 : 0);
