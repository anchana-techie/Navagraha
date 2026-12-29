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
  return { GLOW, src, defs, orb, icon, big, figure, rings };
})();
