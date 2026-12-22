// Prints random moments for tests/compare.py
const E = require('../js/engine.js');
let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const out = [];
for (let i = 0; i < 300; i++) {
  const t = Date.UTC(1930, 0, 1) + rnd() * 120 * 365.25 * 864e5, lat = rnd() * 50 - 10, lon = rnd() * 200 - 60;
  const f = s => { const c = E.chart(s, new Date(t), lat, lon); return { asc: c.asc.lon, retro: E.KEYS.map(k => c.planets[k].retro), lons: E.KEYS.map(k => c.planets[k].lon) }; };
  out.push({ t, lat, lon, tk: f('tk'), vk: f('vakya') });
}
console.log(JSON.stringify(out));
