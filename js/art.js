/* Drawings: the planets, the temple and the sky. */
const Art = (() => {
  const f1 = x => Math.round(x * 10) / 10;
  const defs = () => '<defs>' + Object.entries(P).map(([k, { c }]) => `<radialGradient id="g${k}" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`).join('')
    + [['Su', '#FF9A2E'], ['Sa', '#6C7BFF'], ['Ve', '#F2B9D8']].map(([k, c]) => `<radialGradient id="h${k}"><stop offset=".45" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')
    + '<linearGradient id="ring" x2="1" y2=".3"><stop stop-color="#8A6430"/><stop offset=".5" stop-color="#FFE9B0"/><stop offset="1" stop-color="#B98A45"/></linearGradient><linearGradient id="tail"><stop stop-color="#FF6B81" stop-opacity="0"/><stop offset=".45" stop-color="#FFCC66" stop-opacity=".7"/><stop offset="1" stop-color="#46D6A4"/></linearGradient></defs>';

  function orb(k, x, y, r, plain) {
    let s = `<g transform="translate(${f1(x)} ${f1(y)})">`;
    if (!plain && 'SuSaVe'.includes(k)) s += `<circle r="${f1(r * 1.8)}" fill="url(#h${k})"/>`;
    const ring = half => `<g transform="rotate(-16)" fill="none" stroke="url(#ring)"><path d="M${f1(-r * 1.75)} 0A${f1(r * 1.75)} ${f1(r * .42)} 0 0 ${half} ${f1(r * 1.75)} 0" stroke-width="${f1(r * .17)}"/><path d="M${f1(-r * 1.42)} 0A${f1(r * 1.42)} ${f1(r * .32)} 0 0 ${half} ${f1(r * 1.42)} 0" stroke-width="${f1(r * .1)}"/></g>`;
    if (k === 'Sa' && !plain) s += ring(1);
    if (k === 'Ke' && !plain) s += `<path d="M${f1(-r * .2)} ${f1(-r * .95)}Q${f1(-r * 1.8)} ${f1(-r * 1.2)} ${f1(-r * 3)} ${f1(-r * 1.8)}Q${f1(-r * 2)} ${f1(-r * .1)} ${f1(-r * .3)} ${f1(r * .95)}Z" fill="url(#tail)"/>`;
    s += `<circle r="${f1(r)}" fill="url(#g${k})"/>`;
    if (k === 'Mo') s += [[-.35, .1, .17], [.25, -.4, .13], [.3, .35, .22], [-.1, .6, .1]].map(([a, b, c]) => `<circle cx="${f1(r * a)}" cy="${f1(r * b)}" r="${f1(r * c)}" fill="#9BA2B8" opacity=".6"/>`).join('');
    if (k === 'Ma') s += `<path d="M${f1(-r * .7)} ${f1(r * .1)}q${f1(r * .4)} ${f1(-r * .35)} ${f1(r * .7)} 0t${f1(r * .6)} ${f1(r * .1)}q${f1(-r * .5)} ${f1(r * .35)} ${f1(-r * .8)} ${f1(r * .15)}z" fill="#8C1D18" opacity=".55"/><ellipse cy="${f1(-r * .86)}" rx="${f1(r * .36)}" ry="${f1(r * .09)}" fill="#FFE9E0"/>`;
    if (k === 'Ju') {
      for (const [yy, h] of [[-.5, .13], [-.12, .18], [.32, .13]]) { const w = Math.sqrt(1 - yy * yy) * r * .97; s += `<path d="M${f1(-w)} ${f1(yy * r)}Q0 ${f1((yy + .14) * r)} ${f1(w)} ${f1(yy * r)}" stroke="#A8630F" stroke-width="${f1(h * r)}" fill="none" opacity=".5"/>`; }
      s += `<ellipse cx="${f1(r * .35)}" cy="${f1(r * .14)}" rx="${f1(r * .17)}" ry="${f1(r * .1)}" fill="#B8431C"/>`;
    }
    if (k === 'Sa' && !plain) s += ring(0);
    if (k === 'Ra') s += `<path d="M${f1(-r * .55)} ${f1(r * .5)}C${f1(-r * .1)} ${f1(r * .9)} ${f1(r * .7)} ${f1(r * .5)} ${f1(r * .2)} ${f1(r * .1)}S${f1(-r * .5)} ${f1(-r * .3)} ${f1(r * .1)} ${f1(-r * .5)}" fill="none" stroke="#1E2433" stroke-width="${f1(r * .17)}" stroke-linecap="round"/><circle cx="${f1(r * .13)}" cy="${f1(-r * .5)}" r="${f1(r * .17)}" fill="#1E2433"/><circle cx="${f1(r * .16)}" cy="${f1(-r * .54)}" r="${f1(r * .06)}" fill="#FFCC66"/>`;
    return s + '</g>';
  }
  const icon = (k, size = 20) => `<svg class="orb" width="${size}" height="${size}" viewBox="-51 -51 102 102" aria-hidden="true">${orb(k, 0, 0, 50, true)}</svg>`;
  const big = (k, size) => `<svg width="${size}" height="${size}" viewBox="-${k === 'Ke' ? 130 : 96} -96 192 192" aria-hidden="true">${orb(k, k === 'Ke' ? -10 : 0, 0, k === 'Ke' ? 46 : 52)}</svg>`;

  /* ---- The sky changes with the height of the Sun ---- */
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  //            sky, top to horizon                              water, top to bottom              temple    side temples  windows
  const NIGHT = ['#061522', '#0F2138', '#27305A', '#5A4468', '#2C2747', '#13203A', '#081826', '#1A1024', '#2B1B3A', '#FFC765'];
  const DUSK = ['#0D3B4F', '#7A3B5E', '#E8704A', '#FFC765', '#8A3A4A', '#3C2243', '#0B2836', '#3A1530', '#5A2145', '#FFC765'];
  const DAWN = ['#12405A', '#80547F', '#EE8A76', '#FFD9A0', '#8E5068', '#3A3357', '#0B2836', '#432040', '#6B3358', '#FFC765'];
  const DAY = ['#155A75', '#2F87A0', '#8CC7C8', '#FCE6B4', '#2F7C88', '#17556A', '#0B2F40', '#8C3B2E', '#A9573F', '#3A1530'];
  function palette(el) {
    const h = Math.sin(el * Math.PI / 180) * 90, low = el < 90 || el > 270 ? DAWN : DUSK;
    const blend = (a, b, t) => a.map((c, i) => mix(c, b[i], Math.max(0, Math.min(1, t))));
    return h <= 6 ? blend(NIGHT, low, (h + 20) / 20) : blend(low, DAY, (h - 6) / 24);
  }

  function gopuram(x, y, H, col, line, win, lamp) {
    const t = 7, hh = H / (t + 1.6), w = i => H * .36 * (1 - i * .105);
    let g = `<g transform="translate(${f1(x)} ${f1(y)})">`;
    for (let i = 0; i < t; i++) {
      g += `<path d="M${f1(-w(i))} ${f1(-i * hh)}L${f1(-w(i + 1) - 2)} ${f1(-(i + 1) * hh + 2)}H${f1(w(i + 1) + 2)}L${f1(w(i))} ${f1(-i * hh)}Z" fill="${col}"/><path d="M${f1(-w(i) - 3)} ${f1(-i * hh - 1)}H${f1(w(i) + 3)}" stroke="${line}" stroke-width="${f1(Math.max(1.2, H / 90))}"/>`;
      if (i) for (const j of [-1.5, -.75, 0, .75, 1.5]) g += `<rect x="${f1(j * w(i) * .42 - H * .012)}" y="${f1(-i * hh - hh * .72)}" width="${f1(H * .024)}" height="${f1(hh * .55)}" rx="${f1(H * .012)}" fill="${win}"/>`;
    }
    const top = -t * hh, r = H * .05;
    g += `<path d="M${-f1(r)} 0V${f1(-hh * .65)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(r)} ${f1(-hh * .65)}V0Z" fill="${win}"/><path d="M${f1(-w(t) - 2)} ${f1(top + 2)}Q0 ${f1(top - hh * 1.5)} ${f1(w(t) + 2)} ${f1(top + 2)}Z" fill="${col}"/>`;
    for (const j of [-1.4, -.7, 0, .7, 1.4]) g += `<path d="M${f1(j * w(t) * .38)} ${f1(top - hh * .5)}v${f1(-hh * .6)}" stroke="#FFD58A" stroke-width="${f1(H / 60)}" stroke-linecap="round"/>`;
    return g + '</g>';
  }

  /** The whole scene. chart comes from Engine.chart. Returns {svg, height, horizon, dayTop}. */
  function sky(W, chart, L, controls, side = 0) {
    const wide = W >= 1240, phone = W < 700;
    const R = wide ? Math.min(390, (W - side) / 2 - 75) : Math.min(300, (W - (phone ? 66 : 120)) / 2);
    const bw = phone ? 32 : 60, top = controls + 14, hy = top + R + bw / 2 + 12, H = hy + (wide ? 282 : phone ? 172 : 240);
    const cx = (W - side) / 2, ry = phone ? 92 : wide ? 165 : 140, rad = phone ? 12 : Math.max(20, R * .068), fs = phone ? 13.5 : 17;
    const c = palette(chart.planets.Su.el), night = Math.max(0, Math.min(1, -Math.sin(chart.planets.Su.el * Math.PI / 180) * 4));
    const pt = (el, r) => { const t = el * Math.PI / 180, y = Math.sin(t); return [cx - r * Math.cos(t), hy - r * y * (y < 0 ? ry / R : 1)]; };
    let s = `<svg width="${W}" height="${f1(H)}" viewBox="0 0 ${W} ${f1(H)}" role="img" aria-label="${L.alt}"><defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset=".42" stop-color="${c[1]}"/><stop offset=".78" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient><linearGradient id="wt" x2="0" y2="1"><stop stop-color="${c[4]}"/><stop offset=".35" stop-color="${c[5]}"/><stop offset="1" stop-color="#0B2836"/></linearGradient></defs><rect width="${W}" height="${f1(hy)}" fill="url(#sk)"/><rect y="${f1(hy)}" width="${W}" height="${f1(H - hy)}" fill="url(#wt)"/>`;
    if (night) { let q = 5; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647; s += `<g fill="#fff" opacity="${f1(night)}">`; for (let i = 0; i < W / 9; i++) s += `<circle cx="${f1(rnd() * W)}" cy="${f1(rnd() * hy * .9)}" r="${f1(.6 + rnd())}" opacity="${f1(.4 + rnd() * .6)}"/>`; s += '</g>'; }
    const arc = r => `M${f1(cx - r)} ${f1(hy)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(cx + r)} ${f1(hy)}`;
    s += `<path d="${arc(R)}" fill="none" stroke="#2A1230" stroke-opacity=".72" stroke-width="${bw}"/><path d="${arc(R - bw / 2)}${arc(R + bw / 2)}" fill="none" stroke="#FFD58A" stroke-width="1.5"/><path d="M${f1(cx - R)} ${f1(hy)}A${f1(R)} ${ry} 0 0 0 ${f1(cx + R)} ${f1(hy)}" fill="none" stroke="#FFE3B0" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="3 7"/>`;
    for (let i = 0; i < 12; i++) {
      const e = Engine.norm(chart.asc.lon - i * 30), m = Engine.norm(e - 15);
      if (e < 180) { const a = pt(e, R - bw / 2), b = pt(e, R + bw / 2); s += `<path d="M${a.map(f1)}L${b.map(f1)}" stroke="#FFD58A" stroke-width="1.5"/>`; }
      if (m > 7 && m < 173) { const [x, y] = pt(m, R); s += `<text transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(m - 90)})" text-anchor="middle" dy=".35em" font-size="${phone ? 12.5 : 19}" font-weight="700" fill="#FFF1D6">${RASI[i][1]}</text>`; }
    }
    if (!phone) for (const d of [-1, 1]) s += gopuram(cx + d * R * .5, hy, R * .3, c[8], c[4], c[9]);
    s += gopuram(cx, hy, R * (phone ? .6 : .52), c[7], '#FFD58A', c[9]);
    s += `<path d="M0 ${f1(hy)}H${W}" stroke="#2A1230" stroke-width="${phone ? 5 : 8}"/><path d="M0 ${f1(hy + 9)}H${W}M0 ${f1(hy + 17)}H${W}" stroke="#FFC765" stroke-opacity=".3" stroke-width="2"/>`;
    // Planets: keep each one's angle, and move it inwards when it would cover another.
    const size = { Su: 1.35, Ju: 1.25, Mo: .95, Me: .75, Ke: .75, Ra: .85, Ma: .85, Ve: .85, Sa: 1 }, placed = [];
    const order = ['Su', 'Mo', 'Ju', 'Sa', 'Ve', 'Ma', 'Me', 'Ra', 'Ke'];
    for (const k of order) {
      const p = chart.planets[k], r = rad * size[k], half = Math.max(r, [...P[k].n[1]].length * fs * .33);
      const lanes = p.up ? [0, 1, 2, 3].map(i => R - bw / 2 - rad * 1.9 - i * rad * 3) : [R, R * .74, R * .5, R * .26];
      let best = null;
      for (const lane of lanes) {
        const [x, y] = pt(p.el, Math.max(lane, rad));
        const tx = Math.max(half + 4, Math.min(W - half - 4, x));   // keep the name on the screen
        const box = [Math.min(tx - half, x - r), y - r, Math.max(tx + half, x + r), y + r + fs * 1.3];
        const over = placed.reduce((n, b) => n + Math.max(0, Math.min(box[2], b[2]) - Math.max(box[0], b[0])) * Math.max(0, Math.min(box[3], b[3]) - Math.max(box[1], b[1])), 0);
        if (!best || over < best.over - 1) best = { over, x, y, tx, box };
        if (!over) break;
      }
      placed.push(best.box);
      best.k = k; best.r = r; placed[placed.length - 1].o = best;
    }
    for (const { o } of placed) s += orb(o.k, o.x, o.y, o.r);
    for (const { o } of placed) s += `<text x="${f1(o.tx)}" y="${f1(o.y + o.r + fs * 1.1)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#FFF6E4" stroke="#2A1230" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${P[o.k].n[1]}</text>`;
    s += `<g font-size="${phone ? 13 : 18}" font-weight="700" fill="#FFF6E4" stroke="#2A1230" stroke-width="4" stroke-linejoin="round" paint-order="stroke"><text x="${phone ? 8 : 24}" y="${f1(wide ? hy + 42 : H - (phone ? 8 : 24))}">${L.east}</text><text x="${W - side - (phone ? 8 : 24)}" y="${f1(wide ? hy + 42 : H - (phone ? 8 : 24))}" text-anchor="end">${L.west}</text></g></svg>`;
    return { svg: s, height: H, horizon: hy, wide };
  }
  return { defs, orb, icon, big, sky, gopuram };
})();
