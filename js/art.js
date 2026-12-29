/* Drawings: the planets and the rasi figures. Planet pictures are in img/. */
const Art = (() => {
  const f1 = x => Math.round(x * 10) / 10;
  const GLOW = { Su: '#FF7A1A', Mo: '#C9D6FF', Ma: '#FF3D5E', Me: '#19E08A', Ju: '#FFC81F', Ve: '#FF7AD0', Sa: '#5B78FF', Ra: '#A47BFF', Ke: '#1FE0D0' };
  const lordOf = sign => Object.keys(P).find(k => P[k].rules.includes(sign));
  const defs = () => '<defs>' + Object.entries(P).map(([k, { c }]) => `<radialGradient id="g${k}" cx=".32" cy=".26" r=".95"><stop stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient><radialGradient id="h${k}"><stop stop-color="${GLOW[k]}" stop-opacity=".6"/><stop offset=".5" stop-color="${GLOW[k]}" stop-opacity=".2"/><stop offset="1" stop-color="${GLOW[k]}" stop-opacity="0"/></radialGradient><linearGradient id="b${k}" x2=".4" y2="1"><stop stop-color="${GLOW[k]}"/><stop offset="1" stop-color="${GLOW[k]}" stop-opacity=".62"/></linearGradient>`).join('') + '</defs>';
  const orb = (k, x, y, r, plain) => (plain ? '' : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 1.8)}" fill="url(#h${k})"/>`) + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#g${k})"/>`;
  // Give a changed picture a new file name, so phones don't keep showing the old one
  const src = k => `img/${{ Ra: 'Ra-shadow' }[k] || k}.webp`;
  const photo = (k, size) => `<img class="orb" src="${src(k)}" width="${size}" height="${size}" alt="" decoding="async">`;
  /** Small planet mark. From 20 px up it is the picture; below that a plain coloured ball reads better. */
  const icon = (k, size = 20) => size >= 20 ? photo(k, Math.round(size * 1.35)) : `<svg class="orb" width="${size}" height="${size}" viewBox="-51 -51 102 102" aria-hidden="true">${orb(k, 0, 0, 50, true)}</svg>`;
  const big = photo;
  /** A rasi figure in the colour of its lord. */
  function figure(i, size) {
    const g = FIGURES[i], k = lordOf(i), thin = size > 130;
    return `<svg class="fig" ${size ? `width="${size}" height="${size}"` : ''} viewBox="-70 -70 652 652" aria-hidden="true"><circle cx="256" cy="256" r="326" fill="url(#h${k})"/><path d="${g.d}" fill="url(#b${k})"/><g stroke="#fff" stroke-opacity=".34" stroke-width="${thin ? 1.8 : 2.6}">${g.s.map((d, v) => d && `<path d="${d}" fill="${v > 4 ? '#fff' : '#04062A'}" fill-opacity="${(v > 4 ? (v - 4) * .07 : (5 - v) * .075).toFixed(2)}"/>`).join('')}</g><path d="${g.d}" fill="none" stroke="${GLOW[k]}" stroke-width="${thin ? 3 : 5}"/>${g.c ? `<path d="${g.c}" fill="none" stroke="#070A38" stroke-width="9" stroke-linecap="round"/><path d="${g.e}" fill="#070A38"/>` : ''}<path d="${g.n}" fill="#fff"/></svg>`;
  }
  /** Rings for the share of dasha, bukthi and antaram already over. list: [{lord, part}] from outside in. */
  function rings(list, centre) {
    let s = '<svg class="rings" viewBox="0 0 300 300" aria-hidden="true">';
    list.forEach(({ lord, part }, j) => {
      const r = 128 - j * 27, l = 2 * Math.PI * r, d = `stroke-dasharray="${f1(l * part)} ${f1(l + 1)}"`;
      s += `<circle cx="150" cy="150" r="${r}" fill="none" stroke="#1B2478" stroke-width="15"/><g transform="rotate(-90 150 150)" fill="none" stroke="${GLOW[lord]}" stroke-linecap="round"><circle cx="150" cy="150" r="${r}" stroke-width="27" opacity=".22" ${d}/><circle cx="150" cy="150" r="${r}" stroke-width="15" ${d}/></g>`;
    });
    return s + `<text x="150" y="147" text-anchor="middle" font-size="25" font-weight="700" fill="#fff">${centre[0]}</text><text x="150" y="171" text-anchor="middle" font-size="18" font-weight="600" fill="#B9C1F2">${centre[1]}</text></svg>`;
  }
  /* Gems, drawn for this app: cut stones are built from facets, lit from the top left. */
  const mixc = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  function cut(pts, [light, main, dark], table = .56) {
    const n = pts.length, c = pts.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), inn = pts.map(p => [c[0] + (p[0] - c[0]) * table, c[1] + (p[1] - c[1]) * table]), at = l => l.map(p => p.map(f1).join(' ')).join('L');
    const tone = (x, y, j) => { const v = ((x - c[0]) * -.6 + (y - c[1]) * -.8) / 26 + (j % 2 ? .16 : -.1); return v > 0 ? mixc(main, light, Math.min(.85, v)) : mixc(main, dark, Math.min(.9, -v)); };
    let s = '';
    pts.forEach((p, i) => { const q = pts[(i + 1) % n], a = inn[i], b = inn[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; s += `<path d="M${at([p, m, a])}z" fill="${tone(...p, 0)}"/><path d="M${at([m, q, b, a])}z" fill="${tone(...m, 1)}"/>`; });
    return s + `<path d="M${at(inn)}z" fill="${mixc(main, light, .3)}"/><path d="M${at([inn[0], inn[Math.floor(n / 2)], ...inn.slice(Math.floor(n / 2) + 1)])}z" fill="#fff" opacity=".2"/><path d="M${at(pts)}z" fill="none" stroke="${light}" stroke-width="1.6" stroke-linejoin="round"/>`;
  }
  const ring = (n, rx, ry, turn = 0) => Array.from({ length: n }, (_, i) => { const a = (i + turn) / n * 2 * Math.PI - Math.PI / 2; return [32 + rx * Math.cos(a), 32 + ry * Math.sin(a)]; });
  const shine = (x, y) => `<path d="M${x} ${y - 7}l1.7 5.300 5.300 1.700-5.300 1.700-1.700 5.300-1.700-5.300-5.300-1.700 5.300-1.700z" fill="#fff"/>`;
  const GEM = {
    Su: () => cut(ring(8, 25, 25, .5), ['#FF9AA8', '#E3123F', '#6E0020']) + shine(20, 17),
    Mo: () => `<radialGradient id="gmMo" cx=".35" cy=".3" r=".8"><stop stop-color="#fff"/><stop offset=".55" stop-color="#EDE9F7"/><stop offset=".85" stop-color="#B9B4DA"/><stop offset="1" stop-color="#E9D9EA"/></radialGradient><circle cx="32" cy="32" r="24" fill="url(#gmMo)"/><ellipse cx="24" cy="21" rx="7" ry="4.500" fill="#fff" transform="rotate(-35 24 21)"/>`,
    Ma: () => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#A81616" stroke-width="10"><path d="M32 59V34M32 42L17 28V15M32 36L46 25V11M17 28L8 24M46 25L56 27M32 34L30 9"/></g><g stroke="#F2452E" stroke-width="7"><path d="M32 59V34M32 42L17 28V15M32 36L46 25V11M17 28L8 24M46 25L56 27M32 34L30 9"/></g><g stroke="#FFA38C" stroke-width="1.800"><path d="M30 56V44M15.500 26V16M44.500 23V12M29 28L28.500 11"/></g></g>`,
    Me: () => cut([[20, 6], [44, 6], [54, 16], [54, 48], [44, 58], [20, 58], [10, 48], [10, 16]], ['#A5FFD0', '#0FAE62', '#00472A'], .62) + shine(20, 17),
    Ju: () => cut(ring(12, 21, 27), ['#FFF6B0', '#FFC61A', '#B86A00']) + shine(23, 16),
    Ve: () => { const d = (p, f) => `<path d="M${p}z" fill="${f}"/>`; return d('16 12L26 12L20 25L5 25', '#D9F2FF') + d('26 12L38 12L44 25L20 25', '#FFFFFF') + d('38 12L48 12L59 25L44 25', '#A9D6F5') + d('5 25L20 25L32 56', '#BFE6FF') + d('20 25L44 25L32 56', '#EAF8FF') + d('44 25L59 25L32 56', '#84B9E6') + d('26 12L32 25L20 25', '#C6E9FF') + d('32 25L38 12L44 25', '#D2EDFF') + d('32 25L44 25L32 56', '#C9E8FC') + '<path d="M16 12H48L59 25L32 56L5 25z" fill="none" stroke="#fff" stroke-width="1.600" stroke-linejoin="round"/>' + shine(50, 11); },
    Sa: () => cut(ring(10, 27, 22), ['#8FB4FF', '#1C3FE0', '#07104F']) + shine(20, 20),
    Ra: () => cut([[14, 9], [50, 9], [56, 15], [56, 49], [50, 55], [14, 55], [8, 49], [8, 15]], ['#FFCF94', '#B4561A', '#4A1B06'], .5) + shine(19, 18),
    Ke: () => `<radialGradient id="gmKe" cx=".4" cy=".32" r=".8"><stop stop-color="#F3EFA0"/><stop offset=".5" stop-color="#A8A63C"/><stop offset="1" stop-color="#4B4A12"/></radialGradient><ellipse cx="32" cy="32" rx="21" ry="26" fill="url(#gmKe)" stroke="#E9E7A0" stroke-width="1.500"/><path d="M32 7q4.500 25 0 50q-4.500-25 0-50z" fill="#fff"/><path d="M32 7q10 25 0 50q-10-25 0-50z" fill="#fff" opacity=".3"/>`
  };
  const gem = (k, size) => `<svg class="gem" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${GEM[k]()}</svg>`;
  return { gem, GLOW, src, defs, orb, icon, big, figure, rings };
})();
