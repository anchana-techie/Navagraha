/* Pages and controls. Calculations are in engine.js, words in data.js, drawings in art.js. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('navagraha.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('navagraha.' + k, JSON.stringify(v)); } catch { /* private window */ } } };
  let ta = store.get('lang', 'en') === 'ta';
  const L = (en, t) => ta ? t : en;
  const T = a => a[ta ? 1 : 0];
  const st = { place: store.get('place', CITIES[0]), sys: store.get('sys', 'tk'), d: '', t: '', birth: null, sel: null, planet: 'Su', from: 'Su', pair: ['Sa', 'Su'] };
  const SYS = { tk: ['Thirukanitha', 'திருக்கணிதம்'], vakya: ['Vakya', 'வாக்கியம்'] };
  const setNow = () => Object.assign(st, Engine.wall(new Date(), st.place.tz));
  setNow();

  const dm = x => { const m = Math.floor(x * 60 + 1e-6); return `${Math.floor(m / 60)}° ${String(m % 60).padStart(2, '0')}′`; };
  const fmt = (t, tz) => new Intl.DateTimeFormat(ta ? 'ta-IN' : 'en-IN', { timeZone: tz, day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(t));
  const name = k => T(P[k].n);
  const star = p => `${T(NAK[p.nak])} ${p.pada}`;
  const tithi = i => i === 29 ? L('Amavasai', 'அமாவாசை') : i === 14 ? T(TITHI[14]) : `${i < 15 ? L('Valarpirai', 'வளர்பிறை') : L('Theipirai', 'தேய்பிறை')} ${T(TITHI[i % 15])}`;
  const sysTabs = () => `<div class="tabs" role="group" aria-label="${L('Panchangam', 'பஞ்சாங்கம்')}">${Object.keys(SYS).map(k => `<button type="button" class="tab" data-sys="${k}" aria-pressed="${st.sys === k}">${T(SYS[k])}</button>`).join('')}</div>`;
  function bindSys(again) { $$('[data-sys]').forEach(b => b.onclick = () => { st.sys = b.dataset.sys; store.set('sys', st.sys); again(); $(`[data-sys=${st.sys}]`)?.focus(); }); }

  const AREA = ['1/2', '1/3', '1/4', '2/4', '3/4', '4/4', '4/3', '4/2', '4/1', '3/1', '2/1', '1/1'];
  /* ---------- Planet places and the rasi popup ---------- */
  const PLACE = { U: ['Uchcham', 'உச்சம்'], O: ['Aatchi', 'ஆட்சி'], F: ['Natpu', 'நட்பு'], N: ['Samam', 'சமம்'], E: ['Pagai', 'பகை'], D: ['Neecham', 'நீசம்'] };
  const MEANS = { U: ['exalted, strongest', 'மிக வலிமை'], O: ['own house', 'சொந்த வீடு'], F: ['friend’s house', 'நட்பு வீடு'], N: ['neutral house', 'சம வீடு'], E: ['enemy’s house', 'பகை வீடு'], D: ['debilitated, weakest', 'வலிமை குறைவு'] };
  const MARK = { U: '▲', O: '■', F: '+', N: '=', E: '−', D: '▼' };
  const mark = p => `<em aria-hidden="true">${MARK[p]}</em>`;
  const lordOf = sign => Object.keys(P).find(k => P[k].rules.includes(sign));
  /** What kind of place a rasi is for a planet. Uchcham and neecham come first, then own house, then friendship with the lord. */
  function placeOf(k, sign) {
    const p = P[k];
    return p.exalt && p.exalt[0] === sign ? 'U' : p.fall === sign ? 'D' : p.rules.includes(sign) ? 'O' : SEES[k][lordOf(sign)];
  }
  const badge = p => `<span class="badge p${p}">${mark(p)} ${T(PLACE[p])}</span>`;
  const nth = n => ta ? `${n}-ஆம்` : n + (n === 3 ? 'rd' : 'th');
  const sees = (k, o) => L(`${name(k)} sees ${name(o)} as ${{ F: 'a friend', N: 'neutral', E: 'an enemy' }[SEES[k][o]]}.`, `${name(k)} → ${name(o)}: ${T(REL[SEES[k][o]])}.`);
  function openRasi(i) {
    if (playing) { stop(); drawSky(); }
    const { c, label } = shown, lord = lordOf(i), dlg = $('#rasiDialog'), at = c.planets[lord], house = (i - c.asc.sign + 12) % 12 + 1;
    const here = Engine.KEYS.filter(k => c.planets[k].sign === i).sort((x, y) => c.planets[x].deg - c.planets[y].deg);
    const stars = [];
    for (let q = i * 9; q < i * 9 + 9; q++) { const n = q >> 2, l = stars[stars.length - 1]; if (l && l.n === n) l.to = q % 4 + 1; else stars.push({ n, from: q % 4 + 1, to: q % 4 + 1, start: (q - i * 9) * 10 / 3 }); }
    const looking = Engine.KEYS.flatMap(k => (P[k].looks || '').split(',').filter(Boolean).map(Number).filter(n => (c.planets[k].sign + n - 1) % 12 === i).map(n => ({ k, n })));
    const planet = k => {
      const p = c.planets[k], pl = placeOf(k, i), nl = Engine.ORDER[p.nak % 9], node = x => x === 'Ra' || x === 'Ke';
      const why = pl === 'U' ? L(`Uchcham in ${T(RASI[i])}, highest at ${P[k].exalt[1]}°.`, `${T(RASI[i])} ராசியில் உச்சம்; ${P[k].exalt[1]}°-ல் பரம உச்சம்.`) : pl === 'D' ? L(`Neecham in ${T(RASI[i])}, lowest at ${P[k].exalt[1]}°.`, `${T(RASI[i])} ராசியில் நீசம்; ${P[k].exalt[1]}°-ல் பரம நீசம்.`) : pl === 'O' ? L(`${name(k)} rules this rasi.`, `இது ${name(k)} ஆளும் ராசி.`) : sees(k, lord);
      const also = (pl === 'U' || pl === 'D') ? (lord === k ? L(' It is also his own house.', ' இது சொந்த வீடும் கூட.') : ' ' + sees(k, lord)) : '';
      const rel = nl === k ? `<span class="pO">${L('own nakshatra', 'சொந்த நட்சத்திரம்')}</span>` : SEES[k][nl] ? `<span class="p${SEES[k][nl]}">${mark(SEES[k][nl])} ${L({ F: 'friend’s nakshatra', N: 'neutral nakshatra', E: 'enemy’s nakshatra' }[SEES[k][nl]], { F: 'நட்பு', N: 'சம', E: 'பகை' }[SEES[k][nl]] + ' நட்சத்திரம்')}</span>` : `<span class="soft">${L(`friendship with ${name(nl)} is not in the classical list`, 'இவருடனான உறவு பழைய பட்டியலில் இல்லை')}</span>`;
      return `<li><div class="top">${Art.icon(k, 30)}<b>${name(k)}</b><span>${dm(p.deg)}${p.retro ? ', ' + L('vakram', 'வக்ரம்') : ''}</span>${badge(pl)}</div><p>${why}${also}${node(k) ? ` <span class="soft">${L('(Commonly taught; traditions differ.)', '(பொதுவாகச் சொல்லப்படுவது; மரபுக்கு மரபு மாறும்.)')}</span>` : ''}</p><p>${L('Nakshatra', 'நட்சத்திரம்')}: <b>${T(NAK[p.nak])}, ${L('padam', 'பாதம்')} ${p.pada}</b>. ${L('Lord', 'அதிபதி')}: <b>${name(nl)}</b>, ${rel}.</p></li>`;
    };
    dlg.innerHTML = `<div class="bar2"><button class="plain" data-go="${(i + 11) % 12}" aria-label="${L('Previous rasi', 'முந்தைய ராசி')}: ${T(RASI[(i + 11) % 12])}">‹</button><h2 id="rt" tabindex="-1">${T(RASI[i])}</h2><button class="plain" data-go="${(i + 1) % 12}" aria-label="${L('Next rasi', 'அடுத்த ராசி')}: ${T(RASI[(i + 1) % 12])}">›</button><button class="x" data-close aria-label="${L('Close', 'மூடு')}">✕</button></div>
      <div class="bigfig">${Art.figure(i, 230)}</div><p class="soft mid">${esc(label)}<br>${house === 1 ? L('This is the lagnam, the 1st house.', 'இதுவே லக்னம், 1-ஆம் வீடு.') : L(`House ${house} from the lagnam.`, `லக்னத்திலிருந்து ${house}-ஆம் வீடு.`)}</p>
      <h3>${L('Rasi lord', 'ராசி அதிபதி')}</h3><div class="lord">${Art.icon(lord, 44)}<div><b>${name(lord)}</b><br>${at.sign === i ? L('is at home in this rasi now.', 'இப்போது இதே ராசியில் இருக்கிறார்.') : `${L('is now in', 'இப்போது')} ${T(RASI[at.sign])}${L('', ' ராசியில்')} ${dm(at.deg)}`} ${badge(placeOf(lord, at.sign))}</div></div>
      <h3>${L('Planets here', 'இங்குள்ள கிரகங்கள்')}</h3>${here.length ? `<ul class="here2">${here.map(planet).join('')}</ul>` : `<p>${L('No planet is in this rasi at this time.', 'இந்த நேரத்தில் இந்த ராசியில் கிரகம் இல்லை.')}</p>`}
      <h3>${L('Nakshatras in this rasi', 'இந்த ராசியின் நட்சத்திரங்கள்')}</h3><table><thead><tr><th>${L('Nakshatra', 'நட்சத்திரம்')}</th><th>${L('Lord', 'அதிபதி')}</th><th>${L('Here', 'இங்கே')}</th></tr></thead><tbody>${stars.map(x => `<tr><td><b>${T(NAK[x.n])}</b><small>${L('padam', 'பாதம்')} ${x.from === x.to ? x.from : `${x.from}–${x.to}`}, ${L('from', '')} ${dm(x.start)}${L('', ' முதல்')}</small></td><td>${Art.icon(Engine.ORDER[x.n % 9], 16)}${name(Engine.ORDER[x.n % 9])}</td><td>${here.filter(k => c.planets[k].nak === x.n).map(name).join(', ') || '–'}</td></tr>`).join('')}</tbody></table>
      <h3>${L('Planets looking at this rasi', 'இந்த ராசியைப் பார்க்கும் கிரகங்கள்')}</h3>${looking.length ? `<ul class="look">${looking.map(({ k, n }) => `<li>${Art.icon(k)}<b>${name(k)}</b> ${L('from', '')} ${T(RASI[c.planets[k].sign])}${L('', ' ராசியிலிருந்து')}, ${nth(n)} ${L('paarvai', 'பார்வை')}</li>`).join('')}</ul>` : `<p>${L('No planet is looking at this rasi.', 'எந்தக் கிரகமும் பார்க்கவில்லை.')}</p>`}
      <p class="note">${L('Rahu and Ketu’s paarvai is left out because traditions differ.', 'ராகு, கேதுவின் பார்வை மரபுக்கு மரபு மாறுவதால் சேர்க்கப்படவில்லை.')}</p>`;
    $$('[data-go]', dlg).forEach(b => b.onclick = () => openRasi(+b.dataset.go));
    $('[data-close]', dlg).onclick = () => dlg.close();
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0; $('#rt').focus({ preventScroll: true });
  }
  document.addEventListener('click', e => { const b = e.target.closest?.('.south .box, .rasicard'); if (b) openRasi(+b.dataset.r); });
  $('#rasiDialog').addEventListener('click', e => { if (e.target.id === 'rasiDialog') { const q = e.target.getBoundingClientRect(); if (e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom) e.target.close(); } });

  /* ---------- South Indian chart that moves ---------- */
  const ABBR = { Su: ['Su', 'சூ'], Mo: ['Ch', 'சந்'], Ma: ['Se', 'செ'], Me: ['Bu', 'பு'], Ju: ['Gu', 'கு'], Ve: ['Sk', 'சு'], Sa: ['Sa', 'சனி'], Ra: ['Ra', 'ரா'], Ke: ['Ke', 'கே'] };
  const CELL = AREA.map(a => a.split('/').map(x => x - 1));   // [row, column] of each rasi, from Mesham
  function southFrame() {
    return `<div class="south">${RASI.map((x, i) => `<button type="button" class="box" data-r="${i}" style="top:${CELL[i][0] * 25}%;left:${CELL[i][1] * 25}%;--g:${Art.GLOW[lordOf(i)]}"><small>${T(x)}</small></button>`).join('')}<div class="centre"></div>${Engine.KEYS.map(k => `<div class="gr" data-g="${k}">${Art.icon(k, 13)}<em></em><b></b><i></i></div>`).join('')}<div class="lagna" aria-hidden="true">${L('La', 'ல')}</div></div>
      <div class="legend"><div>${Object.keys(PLACE).map(p => `<span class="p${p}">${mark(p)} ${T(PLACE[p])}</span>`).join('')}</div>${L('Tap a rasi to see its lord, nakshatras and planets.', 'ஒரு ராசியைத் தொட்டு அதிபதி, நட்சத்திரங்கள், கிரகங்களைப் பாருங்கள்.')}</div>`;
  }
  /** Where a longitude falls on the outer edge of the chart, in percent. Corner boxes turn halfway, at 15 degrees. */
  function rim(p) {
    const [r, c] = CELL[p.sign], f = p.deg / 30, h = f * 2, x = c * 25, y = r * 25;
    if (p.sign === 11) return f < .5 ? [0, 25 - h * 25] : [(h - 1) * 25, 0];
    if (p.sign === 2) return f < .5 ? [75 + h * 25, 0] : [100, (h - 1) * 25];
    if (p.sign === 5) return f < .5 ? [100, 75 + h * 25] : [100 - (h - 1) * 25, 100];
    if (p.sign === 8) return f < .5 ? [25 - h * 25, 100] : [0, 100 - (h - 1) * 25];
    return r === 0 ? [x + f * 25, 0] : c === 3 ? [100, y + f * 25] : r === 3 ? [x + 25 - f * 25, 100] : [0, y + 25 - f * 25];
  }
  let shown = null;   // the chart on screen, for the popup
  function southDraw(c, mid, label) {
    shown = { c, label };
    const box = $('.south'), cell = box.clientWidth / 4;
    box.classList.toggle('small', cell < 118);
    if (!box.dataset.drawn) { box.dataset.drawn = 1; box.classList.add('still'); setTimeout(() => box.classList.remove('still'), 60); }   // no fly-in on the first draw
    $$('.box', box).forEach((b, i) => {
      b.classList.toggle('lag', i === c.asc.sign);
      b.setAttribute('aria-label', `${T(RASI[i])}${i === c.asc.sign ? ', ' + L('lagnam', 'லக்னம்') : ''}: ${Engine.KEYS.filter(k => c.planets[k].sign === i).map(k => `${name(k)} (${T(PLACE[placeOf(k, i)])})`).join(', ') || L('no planets', 'கிரகம் இல்லை')}. ${L('Show details', 'விவரம்')}`);
    });
    $('.centre', box).innerHTML = mid;
    const [lx, ly] = rim(c.asc), lag = $('.lagna', box);
    // sit just outside the edge, so the rasi name stays readable
    const out = v => v < .01 ? ' - 7px' : v > 99.99 ? ' + 7px' : ' + 0px';
    lag.style.left = `calc(${lx}%${out(lx)})`; lag.style.top = `calc(${ly}%${out(ly)})`;
    for (let i = 0; i < 12; i++) {
      const here = Engine.KEYS.filter(k => c.planets[k].sign === i).sort((x, y) => c.planets[x].deg - c.planets[y].deg), many = here.length > 3, rows = many ? Math.ceil(here.length / 2) : here.length;
      const step = Math.min(23, (cell - 27) / Math.max(1, rows));
      here.forEach((k, n) => {
        const e = $(`[data-g=${k}]`, box), p = c.planets[k];
        e.style.transform = `translate(${CELL[i][1] * cell + (cell < 118 ? 7 : 10) + (many ? (n % 2) * (cell / 2 - 3) : 0)}px, ${CELL[i][0] * cell + 22 + (many ? n >> 1 : n) * step}px)`;
        const pl = placeOf(k, i);
        e.className = 'gr p' + pl; $('em', e).textContent = MARK[pl];
        $('b', e).textContent = many ? T(ABBR[k]) : name(k); $('i', e).textContent = many ? '' : Math.floor(p.deg) + '°';
        const room = many ? cell / 2 : cell - (cell < 118 ? 10 : 15);
        if (e.offsetWidth > room) { e.classList.add('tight'); if (e.offsetWidth > room) $('i', e).textContent = ''; if (e.offsetWidth > room) e.classList.add('tiny'); }
      });
    }
  }

  /* ---------- Sky now ---------- */
  const when = () => Engine.moment(st.d, st.t, st.place.tz);
  const SPAN = { day: ['Day', 'நாள்'], month: ['Month', 'மாதம்'], year: ['Year', 'வருடம்'] };
  let span = 'day', live = true, playing = null;
  const dayMs = d => Date.parse(d + 'T00:00Z'), dayStr = ms => new Date(ms).toISOString().slice(0, 10), pad = n => String(n).padStart(2, '0');
  const mins = () => +st.t.slice(0, 2) * 60 + +st.t.slice(3);
  const first = () => span === 'year' ? st.d.slice(0, 4) + '-01-01' : st.d.slice(0, 7) + '-01';
  /** Slider position and length: minutes of the day, or days of the month or year. */
  function slider() {
    if (span === 'day') return [mins(), 1439];
    const f = first(), y = +f.slice(0, 4), m = +f.slice(5, 7);
    return [(dayMs(st.d) - dayMs(f)) / 864e5, (span === 'year' ? Date.parse(`${y + 1}-01-01T00:00Z`) - dayMs(f) : Date.UTC(y, m, 1) - dayMs(f)) / 864e5 - 1];
  }
  function slideTo(v) {
    if (span === 'day') st.t = `${pad(Math.floor(v / 60))}:${pad(v % 60)}`;
    else st.d = dayStr(dayMs(first()) + v * 864e5);
  }
  function stop() { clearInterval(playing); playing = null; const b = $('#play'); if (b) { b.textContent = '▶'; b.setAttribute('aria-label', L('Play', 'இயக்கு')); } $('.stage')?.classList.remove('fast'); }
  function play() {
    if (playing) { stop(); drawSky(); return; }
    setLive(false);
    $('#play').textContent = '❚❚'; $('#play').setAttribute('aria-label', L('Pause', 'நிறுத்து'));
    if (span !== 'month') $('.stage').classList.add('fast');
    playing = setInterval(() => {
      if (span === 'day') { const m = mins() + 4; if (m > 1439) st.d = dayStr(dayMs(st.d) + 864e5); st.t = `${pad(Math.floor(m % 1440 / 60))}:${pad(m % 60)}`; }
      else st.d = dayStr(dayMs(st.d) + 864e5);
      if (st.d > '2399-12-30') return stop();
      drawSky();
    }, span === 'day' ? 50 : span === 'month' ? 320 : 70);
  }
  function setLive(on) { live = on; $('#now')?.setAttribute('aria-pressed', on); }
  // Follow the real clock until the person picks another time
  setInterval(() => { if (!live || document.hidden || tab()[0] !== 'sky' || ['d', 't'].includes(document.activeElement?.id)) return; const o = st.d + st.t; setNow(); if (o !== st.d + st.t) drawSky(); }, 5000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });

  function skyPage() {
    if (live) setNow();
    $('#main').innerHTML = `<section class="stage"><div class="top1"><div class="say"></div><div class="moonfig"></div></div>
      <div class="when"><div class="row"><input class="bare" type="date" id="d" min="1600-01-01" max="2399-12-31" aria-label="${L('Date', 'தேதி')}"><input class="bare" type="time" id="t" aria-label="${L('Time', 'நேரம்')}"><button class="bare" id="place"></button><button class="bare" id="now" aria-pressed="${live}">${L('Now', 'இப்போது')}</button></div>${sysTabs()}</div>
      <div id="chart">${southFrame()}</div>
      <div class="slide"><button class="go" id="play" aria-label="${L('Play', 'இயக்கு')}">▶</button><input type="range" id="range" min="0" step="1" aria-label="${L('Move through time', 'நேரத்தை நகர்த்து')}"><div class="tabs" role="group" aria-label="${L('Slider covers', 'நகர்த்தும் அளவு')}">${Object.keys(SPAN).map(k => `<button class="tab" data-span="${k}" aria-pressed="${span === k}">${T(SPAN[k])}</button>`).join('')}</div></div></section>
      <div class="wrap after"><div id="table"></div></div>`;
    const own = f => e => { stop(); setLive(false); f(e); };
    $('#d').onchange = own(e => { if (e.target.value && e.target.validity.valid) { st.d = e.target.value; drawSky(); } });
    $('#t').onchange = own(e => { if (e.target.value) { st.t = e.target.value; drawSky(); } });
    $('#range').oninput = own(e => { slideTo(+e.target.value); drawSky(); });
    $('#now').onclick = () => { stop(); setNow(); setLive(true); drawSky(); };
    $('#play').onclick = play;
    $$('[data-span]').forEach(b => b.onclick = () => { stop(); span = b.dataset.span; $$('[data-span]').forEach(o => o.setAttribute('aria-pressed', o === b)); drawSky(); });
    $('#place').onclick = () => { stop(); pickPlace(p => { st.place = p; store.set('place', p); if (live) setNow(); drawSky(); }); };
    bindSys(() => { $$('[data-sys]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sys === st.sys)); drawSky(); });
    drawSky();
  }
  function drawSky() {
    const date = when(), at = s => Engine.chart(s, date, st.place.lat, st.place.lon), a = at('tk'), b = at('vakya'), c = st.sys === 'tk' ? a : b;
    const up = Engine.KEYS.filter(k => c.planets[k].up), down = Engine.KEYS.filter(k => !c.planets[k].up);
    $('#place').textContent = st.place.name.split(',')[0];
    const mo = c.planets.Mo, fig = $('.moonfig');
    $('.say').innerHTML = `<span class="soft">${L('Chandran is in', 'சந்திரன் இருக்கும் ராசி')}</span><h1>${T(RASI[mo.sign])}</h1><b>${star(mo)}</b><span class="soft">${tithi(c.tithi)}</span>`;
    if (fig.dataset.sign !== String(mo.sign)) { fig.dataset.sign = mo.sign; fig.innerHTML = Art.figure(mo.sign, 300); }
    if ($('#d').value !== st.d) $('#d').value = st.d;
    if ($('#t').value !== st.t) $('#t').value = st.t;
    const [v, max] = slider(), g = $('#range'); g.max = max; g.value = v; g.setAttribute('aria-valuetext', span === 'day' ? st.t : st.d);
    southDraw(c, `<b>${star(c.planets.Mo)}</b><span>${tithi(c.tithi)}</span><span>${L('Lagnam', 'லக்னம்')} ${T(RASI[c.asc.sign])}</span><span>${dm(c.asc.deg)}</span><span class="soft">${T(SYS[st.sys])}</span>`, `${fmt(date, st.place.tz)}, ${st.t}, ${st.place.name.split(',')[0]}. ${T(SYS[st.sys])}`);
    const cell = p => `<td>${T(RASI[p.sign])} ${dm(p.deg)}<small>${star(p)}${p.retro ? `, ${L('vakram', 'வக்ரம்')}` : ''}</small></td>`;
    $('#table').innerHTML = `<h2>${L('Both panchangams together', 'இரண்டு பஞ்சாங்கங்களும் சேர்த்து')}</h2><p class="updown"><b>${L('In the sky now', 'இப்போது வானில்')}:</b> ${up.map(name).join(', ')}. <b>${L('Below the horizon', 'அடிவானத்திற்குக் கீழே')}:</b> ${down.map(name).join(', ')}.</p><div class="scroll"><table><thead><tr><th>${L('Planet', 'கிரகம்')}</th><th>${T(SYS.tk)}</th><th>${T(SYS.vakya)}</th></tr></thead><tbody>${Engine.KEYS.map(k => { const x = a.planets[k], y = b.planets[k], df = x.sign !== y.sign; return `<tr${df ? ' class="diff"' : ''}><td><b>${Art.icon(k)}${name(k)}</b>${df ? `<br><span class="tag">${L('different rasi', 'வேறு ராசி')}</span>` : ''}</td>${cell(x)}${cell(y)}</tr>`; }).join('')}</tbody></table></div>
      <p class="note">${L('Vakya here is calculated with the traditional method, not copied from a printed almanac. Expect small differences: a few days for a slow planet’s peyarchi, and several hours for Chandran’s nakshatra. For a temple date or a muhurtham, use the printed panchangam.', 'இங்குள்ள வாக்கியம் பாரம்பரிய முறையில் கணக்கிடப்பட்டது; அச்சிட்ட பஞ்சாங்கத்திலிருந்து எடுக்கப்பட்டதல்ல. சிறு வேறுபாடுகள் இருக்கலாம்: பெயர்ச்சியில் சில நாட்கள், சந்திரனின் நட்சத்திரத்தில் பல மணி நேரம். கோவில் தேதிக்கும் முகூர்த்தத்திற்கும் அச்சிட்ட பஞ்சாங்கத்தைப் பாருங்கள்.')}</p>`;
  }

  /* ---------- Place picker ---------- */
  function pickPlace(done) {
    const dlg = $('#placeDialog');
    dlg.innerHTML = `<h2>${L('Choose a place', 'ஊரைத் தேர்ந்தெடு')}</h2><label class="f">${L('Town or city, in English', 'ஊர் பெயர் (ஆங்கிலத்தில்)')}<input class="bare" id="q" autocomplete="off"></label><ul></ul><p class="note" id="msg" aria-live="polite"></p>
      <details><summary style="display:flex">${L('Enter latitude and longitude', 'அட்சரேகை, தீர்க்கரேகை உள்ளிடு')}</summary><form id="man" style="display:grid;gap:10px;padding-bottom:12px"><label class="f">${L('Latitude (north is positive)', 'அட்சரேகை')}<input class="bare" name="lat" type="number" step="any" min="-66" max="66" required></label><label class="f">${L('Longitude (east is positive)', 'தீர்க்கரேகை')}<input class="bare" name="lon" type="number" step="any" min="-180" max="180" required></label><label class="f">${L('Time zone', 'நேர மண்டலம்')}<input class="bare" name="tz" value="Asia/Kolkata" required></label><button class="go">${L('Use this place', 'இந்த இடத்தைப் பயன்படுத்து')}</button></form></details>
      <button class="plain" id="close">${L('Cancel', 'வேண்டாம்')}</button>`;
    let run = 0, timer;
    const choose = p => { dlg.close(); done(p); };
    const show = list => { $('ul', dlg).innerHTML = list.map((p, i) => `<li><button type="button" data-i="${i}">${esc(p.name)}</button></li>`).join(''); $$('li button', dlg).forEach(b => b.onclick = () => choose(list[b.dataset.i])); };
    show(CITIES);
    $('#q').oninput = e => {
      const q = e.target.value.trim(), near = CITIES.filter(c => c.name.toLowerCase().startsWith(q.toLowerCase()));
      show(near); $('#msg').textContent = ''; clearTimeout(timer);
      const id = ++run;
      if (q.length < 3) return;
      timer = setTimeout(async () => {
        try {
          const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=8&name=${encodeURIComponent(q)}`);
          const found = ((await r.json()).results || []).filter(x => x.timezone).map(x => ({ name: [x.name, x.admin1, x.country].filter(Boolean).join(', '), lat: x.latitude, lon: x.longitude, tz: x.timezone }));
          if (id !== run) return;
          show([...near, ...found]);
          if (!near.length && !found.length) $('#msg').textContent = L('No place found. Try the nearest bigger town.', 'ஊர் கிடைக்கவில்லை. அருகிலுள்ள பெரிய ஊரை முயற்சிக்கவும்.');
        } catch { if (id === run) $('#msg').textContent = L('Search needs the internet. Pick from the list or enter latitude and longitude.', 'தேடலுக்கு இணையம் தேவை. பட்டியலிலிருந்து தேர்ந்தெடுக்கவும் அல்லது அட்சரேகை, தீர்க்கரேகை உள்ளிடவும்.'); }
      }, 350);
    };
    $('#man').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.target), tz = f.get('tz').trim();
      try { new Intl.DateTimeFormat('en', { timeZone: tz }); } catch { $('#msg').textContent = L('That time zone is not known. Use a name like Asia/Kolkata.', 'நேர மண்டலம் தவறு. Asia/Kolkata போல உள்ளிடவும்.'); return; }
      choose({ name: `${f.get('lat')}, ${f.get('lon')}`, lat: +f.get('lat'), lon: +f.get('lon'), tz });
    };
    $('#close').onclick = () => dlg.close();
    dlg.showModal();
  }

  /* ---------- Rasis ---------- */
  function rasisPage() {
    if (live) setNow();
    const date = when(), c = Engine.chart(st.sys, date, st.place.lat, st.place.lon), label = `${fmt(date, st.place.tz)}, ${st.t}, ${st.place.name.split(',')[0]}. ${T(SYS[st.sys])}`;
    shown = { c, label };
    $('#main').innerHTML = `<div class="wrap page"><div class="tabs sub"><a class="tab" href="#palan">${L('Palan', 'பலன்')}</a><a class="tab" href="#rasis" aria-current="page">${L('The 12 rasis', '12 ராசிகள்')}</a></div><h1>${L('The 12 rasis', '12 ராசிகள்')}</h1><p class="soft">${L('Tap a rasi for its lord, nakshatras and planets. The dots are the planets there now.', 'ஒரு ராசியைத் தொட்டு அதிபதி, நட்சத்திரங்கள், கிரகங்களைப் பாருங்கள். புள்ளிகள் அங்குள்ள கிரகங்கள்.')}<br>${esc(label)}</p><div class="rasigrid">${RASI.map((x, i) => {
      const here = Engine.KEYS.filter(k => c.planets[k].sign === i);
      return `<button class="rasicard" data-r="${i}" style="--g:${Art.GLOW[lordOf(i)]}" aria-label="${T(x)}: ${here.map(name).join(', ') || L('no planets', 'கிரகம் இல்லை')}">${Art.figure(i, 120)}<b>${T(x)}</b><span>${here.map(k => Art.icon(k, 15)).join('') || `<i>${L('empty', 'காலி')}</i>`}</span></button>`;
    }).join('')}</div><p class="note">${L('Some rasi figures are adapted from icons by Lorc, Delapouite and others on', 'சில ராசி உருவங்கள் Lorc, Delapouite மற்றும் பலரின் ஐகான்களிலிருந்து மாற்றப்பட்டவை:')} <a href="https://game-icons.net" rel="noopener">game-icons.net</a> (<a href="https://creativecommons.org/licenses/by/3.0/" rel="noopener">CC BY 3.0</a>).</p></div>`;
  }

  /* ---------- Palan: how it is for each rasi now ---------- */
  const R = Reading, ord = n => ta ? `${n}-ஆம்` : n + (['th', 'st', 'nd', 'rd'][n] || 'th');
  const fmtT = t => new Intl.DateTimeFormat(ta ? 'ta-IN' : 'en-IN', { timeZone: st.place.tz, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(t));
  const SHORT = { good: ['Good', 'நல்லது'], mixed: ['Mixed', 'கலவை'], care: ['Go gently', 'நிதானம்'] }, RM = { good: '+', mixed: '=', care: '!' };
  const rate = (r, words) => `<span class="rate r-${r}"><em aria-hidden="true">${RM[r]}</em> ${T(words[r])}</span>`;
  const signsNow = t => Object.fromEntries(Object.keys(R.GOOD).map(k => [k, R.signAt(st.sys, k, t)]));
  let view = 'day', mine = store.get('rasi', null);
  /** Things worth knowing ahead for one rasi: [title, text, tone]. */
  function alerts(rasi, p, now) {
    const out = [], m = R.moonIn(st.sys, (rasi + 7) % 12, now);
    if (m.now) out.push([L('Chandrashtamam is running', 'சந்திராஷ்டமம் நடக்கிறது'), L(`Until ${fmtT(m.end)}. Avoid new beginnings, big signatures and heated talks.`, `${fmtT(m.end)} வரை. புதிய தொடக்கம், முக்கியக் கையெழுத்து, சூடான வாக்குவாதம் வேண்டாம்.`), 'care']);
    else out.push([L('Next chandrashtamam', 'அடுத்த சந்திராஷ்டமம்'), L(`${fmtT(m.start)} to ${fmtT(m.end)}.`, `${fmtT(m.start)} முதல் ${fmtT(m.end)} வரை.`), m.start - now < 2 * 864e5 ? 'care' : 'info']);
    if (p.sani) { const e = R.leaves(st.sys, 'Sa', now); out.push([T(SANI[p.sani][0]), `${T(SANI[p.sani][1])} ${L(`Sani stays in ${T(RASI[e.sign])} until ${fmt(e.end, st.place.tz)}.`, `சனி ${fmt(e.end, st.place.tz)} வரை ${T(RASI[e.sign])} ராசியில் இருக்கிறார்.`)}`, 'care']); }
    return out;
  }
  const alertList = a => `<ul class="alerts">${a.map(([h, x, tone]) => `<li class="a-${tone}"><b>${h}</b><span>${x}</span></li>`).join('')}</ul>`;
  const calcLine = now => `${fmtT(now)}, ${st.place.name.split(',')[0]}. ${T(SYS[st.sys])}`;
  function palanPage() {
    $('#main').innerHTML = `<div class="wrap page"><div class="tabs sub"><a class="tab" href="#palan" aria-current="page">${L('Palan', 'பலன்')}</a><a class="tab" href="#rasis">${L('The 12 rasis', '12 ராசிகள்')}</a></div><h1>${L('Rasi palan', 'ராசி பலன்')}</h1>
      <p class="soft">${L('Tap your rasi. The reading comes from where the planets are now.', 'உங்கள் ராசியைத் தொடுங்கள். கிரகங்கள் இப்போது இருக்கும் இடத்தை வைத்துப் பலன் சொல்லப்படுகிறது.')}<br><span id="pwhen"></span></p>
      <div class="ptabs"><div class="tabs" role="group" aria-label="${L('Reading for', 'பலன்')}">${[['day', ['Today', 'இன்று']], ['month', ['This month', 'இந்த மாதம்']]].map(([k, w]) => `<button class="tab" data-view="${k}" aria-pressed="${view === k}">${T(w)}</button>`).join('')}</div>${sysTabs()}</div>
      <div class="picks" id="picks"></div><div id="read" aria-live="polite"></div>
      <p class="note">${L('Planets are counted from the birth rasi with the classic gocharam rules. It is general guidance for everyone in a rasi; the full horoscope and the running dasha can change it.', 'பிறந்த ராசியிலிருந்து கிரகங்களை எண்ணும் பாரம்பரிய கோசார விதிப்படி சொல்லப்படுகிறது. ஒரு ராசியில் உள்ள எல்லோருக்கும் பொதுவான பலன்; முழு ஜாதகமும் நடப்பு தசையும் இதை மாற்றலாம்.')}</p></div>`;
    const pressed = (a, v) => $$(`[data-${a}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset[a] === v));
    $$('[data-view]').forEach(b => b.onclick = () => { view = b.dataset.view; pressed('view', view); drawPalan(); });
    bindSys(() => { pressed('sys', st.sys); drawPalan(); });
    drawPalan();
  }
  function drawPalan() {
    const now = Date.now(), signs = signsNow(now);
    $('#pwhen').textContent = calcLine(now);
    if (!$('#picks').children.length) {
      $('#picks').innerHTML = RASI.map((x, i) => `<button class="pick" data-pick="${i}" style="--g:${Art.GLOW[lordOf(i)]}">${Art.figure(i, 84)}<b>${T(x)}</b><span></span></button>`).join('');
      $$('[data-pick]').forEach(b => b.onclick = () => { mine = +b.dataset.pick; store.set('rasi', mine); drawPalan(); $('#read').scrollIntoView({ block: 'start' }); });
    }
    $$('[data-pick]').forEach((b, i) => { b.setAttribute('aria-pressed', i === mine); $('span', b).innerHTML = rate(R.palan(i, signs)[view], SHORT); });
    if (mine === null) { $('#read').innerHTML = ''; return; }
    const p = R.palan(mine, signs), r = p[view];
    let body;
    if (view === 'day') {
      const e = R.leaves(st.sys, 'Mo', now), nx = R.palan(mine, { ...signs, Mo: e.next }), d = DAYS[p.h.Mo - 1];
      body = `<p class="big">${T(d[0])}</p><div class="dos"><div class="do"><b>${L('Do', 'செய்யலாம்')}</b>${T(d[1])}</div><div class="dont"><b>${L('Avoid', 'தவிர்க்கவும்')}</b>${T(d[2])}</div></div>
        <p class="soft">${L(`Chandran is in ${T(RASI[e.sign])}, ${ord(p.h.Mo)} from ${T(RASI[mine])}, until ${fmtT(e.end)}. After that: ${T(RATE.day[nx.day]).toLowerCase()}.`, `சந்திரன் ${T(RASI[e.sign])} ராசியில், ${T(RASI[mine])} ராசிக்கு ${ord(p.h.Mo)} இடத்தில், ${fmtT(e.end)} வரை. அதன் பிறகு: ${T(RATE.day[nx.day])}.`)}</p>`;
    } else {
      body = `<ul class="four">${['Su', 'Ma', 'Me', 'Ve'].map(k => {
        const e = R.leaves(st.sys, k, now), h = p.h[k], h2 = R.house(mine, e.next), g2 = R.GOOD[k].includes(h2) ? 'good' : 'care';
        return `<li style="--g:${Art.GLOW[k]}">${Art.big(k, 58)}<div><div class="top"><b>${T(AREA_OF[k])}</b>${rate(p.good(k) ? 'good' : 'care', SHORT)}</div><p>${T(MONTHS[k][h - 1])}</p><small>${L(`${name(k)}, ${ord(h)} from your rasi, until ${fmt(e.end, st.place.tz)}. Then ${ord(h2)}: ${T(SHORT[g2]).toLowerCase()}.`, `${name(k)}, உங்கள் ராசிக்கு ${ord(h)} இடம், ${fmt(e.end, st.place.tz)} வரை. பிறகு ${ord(h2)} இடம்: ${T(SHORT[g2])}.`)}</small></div></li>`;
      }).join('')}</ul>`;
    }
    $('#read').innerHTML = `<section class="read" style="--g:${Art.GLOW[lordOf(mine)]}"><div class="rhead">${Art.figure(mine, 150)}<div><h2>${T(RASI[mine])}</h2>${rate(r, RATE[view])}</div></div>${body}<h3>${L('Heads-up', 'முன்கூட்டியே அறிய')}</h3>${alertList(alerts(mine, p, now))}</section>`;
  }

  /* ---------- Match: two rasis ---------- */
  const SIDE = { l: ['Girl', 'பெண்'], r: ['Boy', 'ஆண்'] };
  const pair = store.get('match', { l: {}, r: {} });
  const keepPair = () => store.set('match', pair);
  let matched = false;
  /** One side with everything known: rasi, nak, and the birth moment when given. */
  function person(s) {
    const x = pair[s], b = x.birth;
    if (!b) return { s, rasi: x.rasi ?? null, nak: x.nak ?? null };
    const birth = Engine.moment(b.d, b.t, b.place.tz), mo = Engine.detail(Engine.lonOf(st.sys, 'Mo', birth));
    return { s, rasi: mo.sign, nak: mo.nak, lon: mo.lon, birth, name: b.name };
  }
  const label = q => q.name ? esc(q.name) : T(SIDE[q.s]);
  /** Name and rasi. Inside an English sentence, 'the girl' instead of 'Girl'. */
  const full = (q, start = true) => `${q.name || ta ? label(q) : q.s === 'l' ? (start ? 'The girl' : 'the girl') : start ? 'The boy' : 'the boy'} (${T(RASI[q.rasi])})`;
  function matchPage() {
    const side = s => `<section class="side" aria-label="${T(SIDE[s])}"><h2>${T(SIDE[s])}</h2><div class="twelve">${RASI.map((x, i) => `<button class="pick" data-side="${s}" data-i="${i}" style="--g:${Art.GLOW[lordOf(i)]}">${Art.figure(i, 60)}<b>${T(x)}</b></button>`).join('')}</div><div class="extra" id="ex-${s}"></div></section>`;
    $('#main').innerHTML = `<div class="wrap page"><h1>${L('Match', 'பொருத்தம்')}</h1><p class="soft">${L('Choose a rasi on each side. Add the nakshatras for the full 10 porutham, or birth details for the running dasha.', 'இரு பக்கமும் ஒரு ராசியைத் தேர்ந்தெடுங்கள். 10 பொருத்தத்துக்கு நட்சத்திரம், நடப்பு தசைக்குப் பிறந்த விவரம் சேர்க்கலாம்.')}</p>${sysTabs()}<div class="sides">${side('l')}${side('r')}</div><button class="go wide" id="see"></button><div id="res"></div></div>`;
    $$('[data-side]').forEach(b => b.onclick = () => { pair[b.dataset.side] = { rasi: +b.dataset.i }; keepPair(); drawMatch(); });
    $('#see').onclick = () => { matched = true; drawMatch(); $('#res').scrollIntoView({ block: 'start' }); };
    bindSys(() => { $$('[data-sys]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sys === st.sys)); drawMatch(); });
    drawMatch();
  }
  function drawMatch() {
    const a = person('l'), b = person('r');
    for (const q of [a, b]) {
      $$(`[data-side=${q.s}]`).forEach((e, i) => e.setAttribute('aria-pressed', i === q.rasi));
      const box = $('#ex-' + q.s), x = pair[q.s];
      box.innerHTML = q.rasi === null ? `<p class="soft">${L('Tap a rasi above.', 'மேலே ஒரு ராசியைத் தொடுங்கள்.')}</p>` : x.birth ? `<p><b>${label(q)}</b><br>${T(RASI[q.rasi])}, ${T(NAK[q.nak])}<br><span class="soft">${fmt(q.birth, x.birth.place.tz)}, ${esc(x.birth.t)}</span></p><button class="plain" data-clear>${L('Remove birth details', 'விவரத்தை நீக்கு')}</button>`
        : `<label class="f">${L('Nakshatra (optional)', 'நட்சத்திரம் (விருப்பம்)')}<select class="bare"><option value="">${L('Not chosen', 'தேர்வு இல்லை')}</option>${R.naksOf(q.rasi).map(n => `<option value="${n}"${n === q.nak ? ' selected' : ''}>${T(NAK[n])}</option>`).join('')}</select></label>`;
      if (!x.birth) box.insertAdjacentHTML('beforeend', `<button class="plain" data-birth>${L('Use birth details', 'பிறந்த விவரம் சேர்')}</button>`);
      const sel = $('select', box); if (sel) sel.onchange = () => { x.nak = sel.value === '' ? null : +sel.value; keepPair(); drawMatch(); $('#ex-' + q.s + ' select')?.focus(); };
      const add = $('[data-birth]', box); if (add) add.onclick = () => askBirth(q.s);
      const clr = $('[data-clear]', box); if (clr) clr.onclick = () => { pair[q.s] = { rasi: q.rasi, nak: q.nak }; keepPair(); drawMatch(); };
    }
    const ready = a.rasi !== null && b.rasi !== null, see = $('#see');
    see.disabled = !ready;
    see.textContent = ready ? L(`See ${T(RASI[a.rasi])} and ${T(RASI[b.rasi])}`, `${T(RASI[a.rasi])}, ${T(RASI[b.rasi])}: பொருத்தம் பார்`) : L('Choose both rasis', 'இரு ராசியையும் தேர்ந்தெடுங்கள்');
    $('#res').innerHTML = ready && matched ? matchResult(a, b) : '';
  }
  function matchResult(a, b) {
    const now = Date.now(), signs = signsNow(now), p = R.rasiPair(a.rasi, b.rasi, SEES), both = a.nak !== null && b.nak !== null, ten = both ? R.porutham(a, b, SEES) : null;
    const stop = ten && ['rajju', 'vedhai'].filter(k => ten.list[k] === 'N');
    let hearts = ten ? Math.min(5, Math.max(1, Math.round(ten.total / 2))) : p.hearts; if (stop?.length) hearts = Math.min(hearts, 2);
    const head = `<div class="duo"><div>${Art.figure(a.rasi, 190)}<b>${T(RASI[a.rasi])}</b><small>${label(a)}</small></div><div class="mid2"><div class="hearts" role="img" aria-label="${L(`${hearts} hearts out of 5`, `5-ல் ${hearts} இதயம்`)}">${[1, 2, 3, 4, 5].map(i => `<svg viewBox="0 0 24 24" class="${i <= hearts ? 'on' : ''}" aria-hidden="true"><path d="M12 20.5C5 15.6 2.5 12 2.5 8.4 2.5 5.6 4.6 3.5 7.2 3.5c2 0 3.7 1.1 4.8 2.9 1.1-1.8 2.8-2.9 4.8-2.9 2.6 0 4.7 2.1 4.7 4.9 0 3.6-2.5 7.2-9.5 12.1z"/></svg>`).join('')}</div><h2>${T(HEARTS[hearts])}</h2><span class="soft">${ten ? L(`${ten.total} of 10 porutham`, `10-ல் ${ten.total} பொருத்தம்`) : L('From the two rasis alone', 'இரு ராசிகளை மட்டும் வைத்து')}</span></div><div>${Art.figure(b.rasi, 190)}<b>${T(RASI[b.rasi])}</b><small>${label(b)}</small></div></div>`;
    const why = [[...APART[p.d].map(T), p.dist > 4 ? 'good' : p.dist > 0 ? 'mixed' : 'care'],
      [L('Rasi lords', 'ராசி அதிபதிகள்'), p.la === p.lb ? L(`${name(p.la)} rules both rasis, which softens other differences.`, `இரு ராசிக்கும் ${name(p.la)} அதிபதி; இது மற்ற வேறுபாடுகளைக் குறைக்கும்.`) : `${sees(p.la, p.lb)} ${sees(p.lb, p.la)}`, p.lords >= 4 ? 'good' : p.lords >= 2 ? 'mixed' : 'care'],
      [L('Vasyam (attraction)', 'வசியம் (ஈர்ப்பு)'), p.vasya ? L('These two rasis are naturally drawn to each other.', 'இந்த இரு ராசிகளும் இயல்பாகவே ஈர்க்கப்படும்.') : L('Not on the vasyam list, so attraction grows with time spent together.', 'வசியப் பட்டியலில் இல்லை; சேர்ந்து பழகும்போது ஈர்ப்பு வளரும்.'), p.vasya ? 'good' : 'mixed']];
    const tenBox = ten ? `<h3>${L('The 10 porutham', '10 பொருத்தம்')}</h3>${stop.length ? `<p class="warn">${L(`${stop.map(k => T(TEN[k][0])).join(' and ')} ${stop.length > 1 ? 'don’t' : 'doesn’t'} match. Many families give this more weight than the total, so ask your jothidar before deciding. Exceptions exist.`, `${stop.map(k => T(TEN[k][0])).join(', ')} பொருந்தவில்லை. மொத்த எண்ணிக்கையைவிட இதற்குப் பல குடும்பங்கள் அதிக முக்கியத்துவம் தருகின்றன; முடிவுக்கு முன் ஜோதிடரிடம் கேளுங்கள். விதிவிலக்குகளும் உண்டு.`)}</p>` : ''}<ul class="ten">${Object.keys(TEN).map(k => `<li class="t-${ten.list[k]}"><span><b>${T(TEN[k][0])}</b><small>${T(TEN[k][1])}</small></span><strong><em aria-hidden="true">${{ Y: '✓', M: '~', N: '✕' }[ten.list[k]]}</em> ${T(FIT[ten.list[k]])}</strong></li>`).join('')}</ul>` : `<p class="note">${L('Rasi is only one part of marriage matching. Choose both nakshatras above to see all 10 porutham.', 'ராசி, திருமணப் பொருத்தத்தின் ஒரு பகுதி மட்டுமே. 10 பொருத்தமும் பார்க்க மேலே இரு நட்சத்திரங்களையும் தேர்ந்தெடுங்கள்.')}</p>`;
    const act = (me, you) => `<div class="card" style="--g:${Art.GLOW[lordOf(me.rasi)]}"><h3>${L('For', '')} ${full(me, false)}${L('', ' செய்ய வேண்டியது')}</h3><p>${L(`${T(RASI[you.rasi])} is ${T(HEART[you.rasi][0])}.`, `${T(RASI[you.rasi])}: ${T(HEART[you.rasi][0])}.`)}</p><p class="do2"><b aria-hidden="true">✓</b> ${T(HEART[you.rasi][1])}</p><p class="dont2"><b aria-hidden="true">✕</b> ${T(HEART[you.rasi][2])}</p><p><b>${L('In yourself:', 'உங்களிடம் கவனிக்க:')}</b> ${T(HEART[me.rasi][3])}</p></div>`;
    const clash = CLASH[[a.rasi % 4, b.rasi % 4].sort().join('')];
    const pa = R.palan(a.rasi, signs), pb = R.palan(b.rasi, signs), rank = { good: 0, mixed: 1, care: 2 };
    const [easy, hard] = rank[pa.day] < rank[pb.day] ? [a, b] : [b, a];
    const today = pa.day === pb.day ? T(TOGETHER[pa.day]) : L(`${full(easy)} has the easier day. Take the lead, and be patient with ${full(hard, false)}.`, `${full(easy)}: இன்று எளிதான நாள். நீங்கள் முன்னின்று, ${full(hard)} மீது பொறுமை காட்டுங்கள்.`);
    const mini = (q, x) => `<div class="card" style="--g:${Art.GLOW[lordOf(q.rasi)]}"><h3>${full(q)} ${rate(x.day, SHORT)}</h3><p>${T(DAYS[x.h.Mo - 1][0])}</p></div>`;
    const da = q => q.birth ? R.dashaNow(q.lon, +q.birth, now) : null, D = [da(a), da(b)];
    const heads = (q, x, d) => {
      const out = alerts(q.rasi, x, now);
      if (x.good('Ju')) { const e = R.leaves(st.sys, 'Ju', now); out.push([L('Guru balam', 'குரு பலம்'), L(`Guru is ${ord(x.h.Ju)} from the rasi until ${fmt(e.end, st.place.tz)}: a supportive time for marriage talks and family steps.`, `${fmt(e.end, st.place.tz)} வரை குரு ராசிக்கு ${ord(x.h.Ju)} இடத்தில்: திருமணப் பேச்சுக்கும் குடும்ப முடிவுக்கும் ஆதரவான காலம்.`), 'good']); }
      if (d) {
        const soon = d.end - now < 365.25 * 864e5;
        out.push([L(`${name(d.maha)} dasha, ${name(d.bukthi)} bukthi`, `${name(d.maha)} தசை, ${name(d.bukthi)} புக்தி`), `${T(DASHA_NOTE[d.maha])} ${L(`Bukthi until ${fmt(d.bukthiEnd, st.place.tz)}, dasha until ${fmt(d.end, st.place.tz)}.`, `புக்தி ${fmt(d.bukthiEnd, st.place.tz)} வரை, தசை ${fmt(d.end, st.place.tz)} வரை.`)}`, 'info']);
        if (soon) out.push([L('The dasha changes within a year', 'ஒரு வருடத்துக்குள் தசை மாறுகிறது'), L('A change of dasha can feel unsettled for a while. Avoid big decisions close to that date.', 'தசை மாறும்போது சில காலம் நிலையின்மை தோன்றலாம். அந்தத் தேதியை ஒட்டிப் பெரிய முடிவு வேண்டாம்.'), 'care']);
      }
      return `<div class="card" style="--g:${Art.GLOW[lordOf(q.rasi)]}"><h3>${full(q)}</h3>${alertList(out)}</div>`;
    };
    const shared = [];
    if (pa.sani && pb.sani) shared.push([L('Sani is testing you both', 'சனி இருவரையும் சோதிக்கிறார்'), L('Share the load, and don’t blame each other for a slow period.', 'பாரத்தைப் பகிருங்கள்; மந்தமான காலத்துக்கு ஒருவரை ஒருவர் குறை சொல்லாதீர்கள்.'), 'care']);
    if (D[0] && D[1]) {
      if (Math.abs(D[0].end - D[1].end) < 183 * 864e5) shared.push([L('Dasha sandhi', 'தசா சந்தி'), L(`Both dashas end within six months of each other (${fmt(D[0].end, st.place.tz)} and ${fmt(D[1].end, st.place.tz)}). Families usually ask a jothidar about this.`, `இருவரின் தசையும் ஆறு மாதத்துக்குள் முடிகிறது (${fmt(D[0].end, st.place.tz)}, ${fmt(D[1].end, st.place.tz)}). இதைப் பற்றிப் பொதுவாக ஜோதிடரிடம் கேட்பார்கள்.`), 'care']);
      if (D[0].maha === D[1].maha) shared.push([L(`Both are in ${name(D[0].maha)} dasha`, `இருவருக்கும் ${name(D[0].maha)} தசை`), L('You go through the same lessons at the same time, so support each other.', 'ஒரே பாடத்தை ஒரே நேரத்தில் கற்கிறீர்கள்; ஒருவருக்கொருவர் துணையாக இருங்கள்.'), 'info']);
    }
    return `${head}<h3>${L('Why', 'காரணம்')}</h3><ul class="why">${why.map(([h, x, r]) => `<li class="w-${r}"><em aria-hidden="true">${RM[r]}</em><span><b>${h}</b><br>${x}</span></li>`).join('')}</ul>${tenBox}
      <h2 class="gap">${L('How each should act', 'ஒவ்வொருவரும் எப்படி நடக்க வேண்டும்')}</h2><div class="cards">${act(a, b)}${act(b, a)}</div>
      <h2 class="gap">${L('Where you may fight', 'எங்கே சண்டை வரலாம்')}</h2><p class="big">${T(clash[0])}</p><p><b>${L('To make up:', 'சமாதானம் ஆக:')}</b> ${T(clash[1])}</p>
      <h2 class="gap">${L('Today for you two', 'இன்று உங்கள் இருவருக்கும்')}</h2><p class="big">${today}</p><div class="cards">${mini(a, pa)}${mini(b, pb)}</div>
      <h2 class="gap">${L('Heads-up', 'முன்கூட்டியே அறிய')}</h2>${shared.length ? `<div class="shared">${alertList(shared)}</div>` : ''}<div class="cards">${heads(a, pa, D[0])}${heads(b, pb, D[1])}</div>${D[0] && D[1] ? '' : `<p class="note">${L('To see the running dasha too, tap “Use birth details” above for each person.', 'நடப்பு தசையும் பார்க்க, மேலே ஒவ்வொருவருக்கும் “பிறந்த விவரம் சேர்” என்பதைத் தொடுங்கள்.')}</p>`}
      <p class="note">${L(`Calculated for ${calcLine(now)}. Porutham is counted from the girl to the boy, and traditions differ on some rules. Use this as guidance, not as the final word on a relationship; for a marriage, have both full horoscopes checked.`, `கணக்கிட்ட நேரம்: ${calcLine(now)}. பொருத்தம் பெண்ணிலிருந்து ஆணுக்கு எண்ணப்படுகிறது; சில விதிகள் மரபுக்கு மரபு மாறும். இது வழிகாட்டி மட்டுமே, உறவின் இறுதி முடிவல்ல; திருமணத்துக்கு இரு முழு ஜாதகங்களையும் பார்க்கவும்.`)}</p>`;
  }
  /** Birth details for one side, from the people saved on the Dasha page or typed in. */
  function askBirth(s) {
    const d = $('#birthDialog'), people = store.get('people', []); let place = st.place;
    d.innerHTML = `<h2 id="bt">${L('Birth details', 'பிறந்த விவரம்')}: ${T(SIDE[s])}</h2>${people.length ? `<p class="soft">${L('Saved on this device:', 'இந்தச் சாதனத்தில்:')}</p><div class="people">${people.map((p, i) => `<button class="plain" type="button" data-who="${i}">${esc(p.name)}</button>`).join('')}</div>` : ''}
      <form class="bform"><label class="f">${L('Name (optional)', 'பெயர் (விருப்பம்)')}<input class="bare" name="name" maxlength="40" autocomplete="off"></label><label class="f">${L('Birth date', 'பிறந்த தேதி')}<input class="bare" name="d" type="date" min="1600-01-01" max="2399-12-31" required></label><label class="f">${L('Birth time', 'பிறந்த நேரம்')}<input class="bare" name="t" type="time" required></label><label class="f">${L('Birth place', 'பிறந்த ஊர்')}<button type="button" class="bare" data-place>${esc(place.name.split(',')[0])}</button></label><button class="go">${L('Use these', 'இதைப் பயன்படுத்து')}</button></form><button class="plain" data-close>${L('Cancel', 'வேண்டாம்')}</button>`;
    const use = b => { pair[s] = { birth: b }; keepPair(); d.close(); drawMatch(); };
    $$('[data-who]', d).forEach(b => b.onclick = () => use(people[b.dataset.who]));
    $('[data-place]', d).onclick = () => pickPlace(p => { place = p; $('[data-place]', d).textContent = p.name.split(',')[0]; });
    $('form', d).onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); use({ name: f.get('name').trim(), d: f.get('d'), t: f.get('t'), place }); };
    $('[data-close]', d).onclick = () => d.close();
    d.showModal();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; const t = tab()[0]; if (t === 'palan') drawPalan(); else if (t === 'match' && !$('dialog[open]')) drawMatch(); });

  /* ---------- Dasha bukthi ---------- */
  let form = { name: '', d: '', t: '', place: CITIES[0] };
  function dashaPage() {
    const people = store.get('people', []);
    $('#main').innerHTML = `<div class="wrap page"><h1>${L('Dasha bukthi', 'தசா புக்தி')}</h1><p class="soft">${L('Enter the birth details to see the running dasha, bukthi and antaram. Everything is calculated on your own device.', 'பிறந்த விவரங்களை உள்ளிட்டு நடப்பு தசை, புக்தி, அந்தரத்தைப் பாருங்கள். எல்லாம் உங்கள் சாதனத்திலேயே கணக்கிடப்படுகிறது.')}</p>
      <form class="birth"><label class="f">${L('Name (optional)', 'பெயர் (விருப்பம்)')}<input class="bare" name="name" maxlength="40" autocomplete="off"></label><label class="f">${L('Birth date', 'பிறந்த தேதி')}<input class="bare" name="d" type="date" min="1600-01-01" max="2399-12-31" required></label><label class="f">${L('Birth time', 'பிறந்த நேரம்')}<input class="bare" name="t" type="time" required></label><label class="f">${L('Birth place', 'பிறந்த ஊர்')}<button type="button" class="bare" id="bp"></button></label><button class="go wide">${L('Show dasha', 'தசையைக் காட்டு')}</button></form>
      <div class="people">${people.length ? `<span class="soft">${L('Saved on this device:', 'இந்தச் சாதனத்தில்:')}</span>` : ''}${people.map((p, i) => `<span><button class="plain" data-p="${i}">${esc(p.name)}</button><button class="x" data-x="${i}" aria-label="${L('Remove', 'நீக்கு')} ${esc(p.name)}">✕</button></span>`).join('')}</div><div id="out"></div></div>`;
    const f = $('form.birth');
    const el = n => f.elements.namedItem(n);
    el('name').value = form.name; el('d').value = form.d; el('t').value = form.t; $('#bp').textContent = form.place.name.split(',')[0];
    const keep = () => Object.assign(form, { name: el('name').value.trim(), d: el('d').value, t: el('t').value });
    $('#bp').onclick = () => { keep(); pickPlace(p => { form.place = p; $('#bp').textContent = p.name.split(',')[0]; }); };
    f.onsubmit = e => { e.preventDefault(); keep(); st.birth = { ...form }; st.sel = null; if (form.name) { const list = store.get('people', []).filter(p => p.name !== form.name); store.set('people', [st.birth, ...list].slice(0, 20)); } dashaPage(); $('#out').scrollIntoView({ block: 'start' }); };
    $$('[data-p]').forEach(b => b.onclick = () => { form = { ...people[b.dataset.p] }; st.birth = { ...form }; st.sel = null; dashaPage(); });
    $$('[data-x]').forEach(b => b.onclick = () => { people.splice(b.dataset.x, 1); store.set('people', people); dashaPage(); });
    if (st.birth) dashaOut();
  }
  const running = (list, now) => list.findIndex(x => x.start <= now && now < x.end);
  function dashaOut() {
    const b = st.birth, birth = Engine.moment(b.d, b.t, b.place.tz), now = Date.now(), tz = b.place.tz;
    const all = {}; for (const s of ['tk', 'vakya']) { const c = Engine.chart(s, birth, b.place.lat, b.place.lon); all[s] = { c, list: Engine.dashas(c.planets.Mo.lon, birth) }; }
    const { c, list } = all[st.sys], cur = running(list, now), sel = st.sel ?? Math.max(0, cur);
    const total = list[8].end - +birth, years = ms => { const m = Math.round(ms / (365.25 * 864e5) * 12); return `${Math.floor(m / 12)} ${L('years', 'வருடம்')} ${m % 12} ${L('months', 'மாதம்')}`; };
    let nowBox = `<div class="now">${L('This birth date’s 120-year dasha cycle does not include today.', 'இந்தப் பிறப்பின் 120 வருட தசை சுழற்சியில் இன்றைய நாள் இல்லை.')}</div>`;
    if (cur >= 0) {
      const bk = Engine.bukthis(list[cur]), bi = running(bk, now), an = Engine.antarams(bk[bi]), ai = running(an, now);
      const part = x => (now - (x.full ?? x.start)) / (x.end - (x.full ?? x.start)), trio = [[list[cur], L('dasha', 'தசை')], [bk[bi], L('bukthi', 'புக்தி')], [an[ai], L('antaram', 'அந்தரம்')]];
      nowBox = `<div class="now"><div class="ringbox">${Art.rings(trio.map(([x]) => ({ lord: x.lord, part: part(x) })), [name(list[cur].lord), name(bk[bi].lord)])}<ul>${trio.map(([x, w]) => `<li style="--g:${Art.GLOW[x.lord]}">${Art.icon(x.lord, 24)}<span><b>${name(x.lord)} ${w}</b><small>${L('until', 'முடிவு')} ${fmt(x.end, tz)}</small></span><strong>${Math.round(part(x) * 100)}%</strong></li>`).join('')}</ul></div><span class="soft">${L('Running now', 'இப்போது நடப்பது')}</span><br><b>${name(list[cur].lord)} ${L('dasha', 'தசை')}, ${name(bk[bi].lord)} ${L('bukthi', 'புக்தி')}</b><br>${L('Bukthi ends', 'புக்தி முடிவு')} ${fmt(bk[bi].end, tz)}. ${name(an[ai].lord)} ${L('antaram until', 'அந்தரம் முடிவு')} ${fmt(an[ai].end, tz)}.</div>`;
    }
    const wide = $('#out').clientWidth, gap = Math.round(Math.abs(all.tk.list[0].end - all.vakya.list[0].end) / 864e5 / 30.44), other = st.sys === 'tk' ? 'vakya' : 'tk', oc = all[other].c;
    $('#out').innerHTML = `<hr style="border:0;border-top:1px solid #2A3494;margin:18px 0"><div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:center"><h2>${b.name ? esc(b.name) : L('Birth chart', 'ஜாதகம்')}</h2>${sysTabs()}</div>
      <p class="soft">${fmt(birth, tz)}, ${esc(b.t)}, ${esc(b.place.name)}</p>
      <div class="two"><div>${southFrame()}</div>
      <div>${nowBox}<p>${L('Dasha balance at birth', 'பிறக்கும்போது தசை இருப்பு')}: <b>${name(list[0].lord)}, ${years(list[0].end - +birth)}</b></p>
      <p>${T(SYS[other])}: ${T(RASI[oc.planets.Mo.sign])}, ${star(oc.planets.Mo)}. ${oc.planets.Mo.nak === c.planets.Mo.nak ? `${L('Its dasha dates differ by about', 'அதன் தசை தேதிகளின் வித்தியாசம் சுமார்')} ${gap} ${L('months.', 'மாதங்கள்.')}` : L('The nakshatra itself is different, so the dashas are different too.', 'நட்சத்திரமே மாறுவதால் தசைகளும் மாறும்.')}</p>
      <p class="note">${L('Vakya dasha dates here are approximate. Even 15 minutes in the birth time moves the dates by weeks, so check the birth time first.', 'இங்குள்ள வாக்கிய தசை தேதிகள் தோராயமானவை. பிறந்த நேரத்தில் 15 நிமிட மாற்றமும் தேதிகளை வாரக்கணக்கில் நகர்த்தும்; முதலில் நேரத்தைச் சரிபார்க்கவும்.')}</p></div></div>
      <div class="life"><h2>${L('The whole dasha life', 'முழு தசை வாழ்க்கை')}</h2><div class="bar">${list.map((x, i) => `<button data-m="${i}" aria-pressed="${i === sel}" title="${name(x.lord)}" aria-label="${name(x.lord)} ${fmt(x.start, tz)} – ${fmt(x.end, tz)}" style="flex:${(x.end - x.start) / total} 1 0;background:${P[x.lord].c[1]};color:${P[x.lord].ink}">${(x.end - x.start) / total * wide > [...name(x.lord)].length * (wide < 700 ? 7.4 : 10) + 6 ? name(x.lord) : ''}</button>`).join('')}${cur >= 0 ? `<div class="here" style="left:${(now - +birth) / total * 100}%"><span>${L('Today', 'இன்று')}</span></div>` : ''}</div></div>
      <div id="tree">${list.map((x, i) => tree(x, i, i === cur, i === sel, now, tz)).join('')}</div>`;
    southDraw(c, `<b>${T(RASI[c.planets.Mo.sign])}</b><span>${star(c.planets.Mo)}</span><span>${L('Lagnam', 'லக்னம்')} ${T(RASI[c.asc.sign])}</span>`, `${b.name ? b.name + ', ' : ''}${fmt(birth, tz)}, ${b.t}. ${T(SYS[st.sys])}`);
    bindSys(dashaOut);
    $$('[data-m]').forEach(n => n.onclick = () => { st.sel = +n.dataset.m; $$('[data-m]').forEach(o => o.setAttribute('aria-pressed', o === n)); $$('#tree>details').forEach((d, i) => d.open = i === st.sel); $(`#tree>details:nth-child(${st.sel + 1})`).scrollIntoView({ block: 'nearest' }); });
  }
  function tree(x, i, cur, open, now, tz) {
    const span = y => `${fmt(y.start, tz)} – ${fmt(y.end, tz)}`;
    const bk = Engine.bukthis(x).filter(y => y.end > x.start);
    return `<details${cur ? ' class="cur"' : ''}${open ? ' open' : ''}><summary><span>${Art.icon(x.lord)}${name(x.lord)}</span><span>${span(x)}</span></summary><div style="padding-left:18px">${bk.map(y => {
      const on = y.start <= now && now < y.end, an = Engine.antarams(y).filter(z => z.end > x.start);
      const clip = z => ({ start: Math.max(z.start, x.start), end: z.end });
      return `<details${on ? ' class="cur"' : ''}><summary><span>${Art.icon(y.lord, 16)}${name(y.lord)}</span><span>${span(clip(y))}</span></summary><table>${an.map(z => `<tr${z.start <= now && now < z.end ? ' class="cur"' : ''}><td>${name(z.lord)}</td><td>${span(clip(z))}</td></tr>`).join('')}</table></details>`;
    }).join('')}</div></details>`;
  }

  /* ---------- Planets study ---------- */
  const ALTAR = ['Ke', 'Ju', 'Me', 'Sa', 'Su', 'Ve', 'Ra', 'Ma', 'Mo'];
  const nakOf = k => NAK.filter((_, i) => Engine.ORDER[i % 9] === k);
  function studyPage() {
    $('#main').innerHTML = `<div class="wrap page">${subTabs('study')}<h1>${L('Planets study', 'கிரகங்களை அறிவோம்')}</h1><p class="soft">${L('Tap a planet. They stand as in a Navagraha sannidhi, with Suriyan in the centre.', 'நவகிரக சன்னிதியில் உள்ளதுபோல் சூரியன் நடுவில். ஒரு கிரகத்தைத் தொடுங்கள்.')}</p><div class="two" style="margin-top:22px"><div class="altar" role="group">${ALTAR.map(k => `<button data-k="${k}" style="--g:${Art.GLOW[k]}" aria-pressed="false">${Art.big(k, 104)}${name(k)}</button>`).join('')}</div><div id="card" aria-live="polite"></div></div><section class="quiz" id="quiz"></section></div>`;
    $$('.altar button').forEach(b => b.onclick = () => { st.planet = b.dataset.k; card(); if (innerWidth < 1000) $('#card').scrollIntoView({ block: 'start' }); });
    card(); quizStart();
  }
  function card() {
    const k = st.planet, p = P[k];
    $$('.altar button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    const rel = r => Object.keys(SEES[k]).filter(o => SEES[k][o] === r).map(name).join(', ') || L('None', 'யாருமில்லை');
    const row = (h, v, s) => `<div><small>${h}</small>${v}${s ? `<small>${s}</small>` : ''}</div>`, V = T(VARIES);
    $('#card').innerHTML = `<div class="hero">${Art.big(k, 190)}<div><h2 style="font-size:34px">${name(k)}</h2><span class="soft">${ta ? T(p.role) : `${p.e}. ${T(p.role)}`}</span></div></div><p>${T(p.about)}</p><div class="dl">
      ${row(L('Day', 'கிழமை'), p.day ? T(p.day) : L('No day of its own', 'தனிக் கிழமை இல்லை'))}${row(L('Favourable colour', 'உகந்த நிறம்'), T(p.colour))}${row(L('Rasi adhibadhi of', 'ராசி அதிபதி'), p.rules.length ? p.rules.map(i => T(RASI[i])).join(', ') : V)}
      ${row(L('Nakshatras', 'நட்சத்திரங்கள்'), nakOf(k).map(T).join(', '))}${row(L('Dasha length', 'தசை காலம்'), `${Engine.YEARS[k]} ${L('years', 'வருடங்கள்')}`)}${row(L('Time in one rasi', 'ஒரு ராசியில் தங்கும் காலம்'), T(p.stay))}
      ${row(L('Uchcham (strongest)', 'உச்சம்'), p.exalt ? `${T(RASI[p.exalt[0]])} ${p.exalt[1]}°` : V)}${row(L('Neecham (weakest)', 'நீசம்'), p.fall != null ? `${T(RASI[p.fall])} ${p.exalt[1]}°` : V)}${row(L('Looks at these places from itself', 'பார்வை'), p.looks || V)}
      ${row(L('Gem', 'ரத்தினம்'), T(p.gem))}${row(L('Grain', 'தானியம்'), T(p.grain))}${row(L('Direction', 'திசை'), p.dir ? T(p.dir) : V)}
      ${row(L('Navagraha temple', 'நவகிரகத் தலம்'), T(p.temple))}${row(L('Friends', 'நட்பு'), `<span class="F">${rel('F')}</span>`)}${row(L('Enemies', 'பகை'), `<span class="E">${rel('E')}</span>`)}</div>
      ${k === 'Ra' || k === 'Ke' ? `<p class="note">${L('Rahu and Ketu’s friends and enemies are the commonly taught ones. Not every tradition agrees.', 'ராகு, கேதுவின் நட்பு, பகை பொதுவாகச் சொல்லப்படுபவை. எல்லா மரபும் ஏற்பதில்லை.')}</p>` : ''}`;
  }
  let quiz;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const mixUp = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function question() {
    const seven = Engine.KEYS.slice(0, 7), kind = pick(['day', 'rule', 'star', 'years', 'exalt', 'temple', 'friend']);
    const wrong = (k, from, bad = () => false) => mixUp(from.filter(x => x !== k && !bad(x))).slice(0, 3);
    let k = pick(seven), q, opts;
    if (kind === 'day') q = L(`Which planet rules ${P[k].day[0]}?`, `${P[k].day[1]}க்கிழமைக்கு உரிய கிரகம் எது?`);
    if (kind === 'rule') { const r = T(RASI[pick(P[k].rules)]); q = L(`Who is the rasi adhibadhi of ${r}?`, `${r} ராசியின் அதிபதி யார்?`); }
    if (kind === 'star') { k = pick(Engine.KEYS); const n = T(pick(nakOf(k))); q = L(`Which planet rules the nakshatra ${n}?`, `${n} நட்சத்திரத்தின் அதிபதி யார்?`); }
    if (kind === 'exalt') { const r = T(RASI[P[k].exalt[0]]); q = L(`Which planet has uchcham in ${r}?`, `${r} ராசியில் உச்சம் பெறும் கிரகம் எது?`); }
    if (kind === 'temple') { k = pick(Engine.KEYS); q = L(`Whose Navagraha temple is at ${P[k].temple[0]}?`, `${P[k].temple[1]} எந்தக் கிரகத்தின் தலம்?`); }
    if (kind === 'years') { k = pick(Engine.KEYS); const y = Engine.YEARS[k]; return { q: L(`How many years is ${name(k)} dasha?`, `${name(k)} தசை எத்தனை வருடம்?`), a: String(y), opts: mixUp([y, ...mixUp([...new Set(Object.values(Engine.YEARS))].filter(x => x !== y)).slice(0, 3)]).map(String) }; }
    if (kind === 'friend') { do k = pick(seven); while (!Object.values(SEES[k]).includes('E')); const e = pick(seven.filter(o => SEES[k][o] === 'E')); return { q: L(`Which planet does ${name(k)} see as an enemy?`, `${name(k)} யாரைப் பகையாகப் பார்க்கிறார்?`), a: name(e), opts: mixUp([e, ...wrong(e, seven, x => x === k || SEES[k][x] === 'E')]).map(name) }; }
    opts = mixUp([k, ...wrong(k, kind === 'star' || kind === 'temple' ? Engine.KEYS : seven)]).map(name);
    return { q, a: name(k), opts };
  }
  function quizStart() { quiz = { i: 0, right: 0, list: [] }; while (quiz.list.length < 7) { const q = question(); if (!quiz.list.some(x => x.q === q.q)) quiz.list.push(q); } quizDraw(); }
  function quizDraw() {
    const box = $('#quiz'), q = quiz.list[quiz.i];
    if (!q) { box.innerHTML = `<h2>${L(`You got ${quiz.right} of 7`, `7-ல் ${quiz.right} சரி`)}</h2><p style="margin-top:8px">${quiz.right === 7 ? L('Perfect. The nine planets know you now.', 'அருமை! நவகிரகங்களும் உங்களை அறிந்துவிட்டன.') : L('Tap the planets you missed and try again.', 'தவறவிட்ட கிரகங்களைப் பார்த்துவிட்டு மீண்டும் முயற்சிக்கவும்.')}</p><button class="go">${L('Try new questions', 'புதிய கேள்விகள்')}</button>`; $('button', box).onclick = quizStart; return; }
    box.innerHTML = `<span class="soft">${L(`Question ${quiz.i + 1} of 7`, `கேள்வி ${quiz.i + 1} / 7`)}</span><h2>${q.q}</h2><div class="opts">${q.opts.map(o => `<button>${o}</button>`).join('')}</div><div id="said" aria-live="polite" style="min-height:48px"></div>`;
    $$('.opts button', box).forEach((b, i) => b.onclick = () => {
      const ok = q.opts[i] === q.a; quiz.right += ok;
      $$('.opts button', box).forEach((o, j) => { o.disabled = true; if (q.opts[j] === q.a) { o.classList.add('ok'); o.textContent += ' ✓'; } });
      if (!ok) { b.classList.add('no'); b.textContent += ' ✗'; }
      $('#said').innerHTML = `<b>${ok ? L('Correct.', 'சரி!') : `${L('The answer is', 'சரியான விடை')} ${q.a}.`}</b> <button class="go" style="margin-left:10px">${L('Next', 'அடுத்து')}</button>`;
      $('#said button').onclick = () => { quiz.i++; quizDraw(); }; $('#said button').focus({ preventScroll: true });
    });
  }

  /* ---------- Friends and enemies ---------- */
  const COL = { F: '#6FF0AE', N: '#A9B0E0', E: '#FF8E9C' };
  function friendsPage() {
    $('#main').innerHTML = `<div class="wrap page">${subTabs('friends')}<h1>${L('Friends and enemies', 'நட்பும் பகையும்')}</h1><p class="soft">${L('Tap a planet to see how it feels about the others. Some feelings go only one way.', 'ஒரு கிரகத்தைத் தொட்டு, மற்றவர்களை அது எப்படிப் பார்க்கிறது என்று அறியுங்கள். சில உறவுகள் ஒருதலையானவை.')}</p><div class="two" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);margin-top:14px" id="fr"><div id="web"></div><div id="info"></div></div>
      <h2 style="margin-top:44px">${L('The full table', 'முழு அட்டவணை')}</h2><div class="scroll"><table><thead><tr><th>${L('Planet', 'கிரகம்')}</th><th>${L('Sees as friends', 'நட்பு')}</th><th>${L('Neutral', 'சமம்')}</th><th>${L('Sees as enemies', 'பகை')}</th></tr></thead><tbody>${Engine.KEYS.map(k => `<tr><td><b>${Art.icon(k)}${name(k)}</b></td>${['F', 'N', 'E'].map(r => `<td class="${r}">${Object.keys(SEES[k]).filter(o => SEES[k][o] === r).map(name).join(', ') || L('None', 'யாருமில்லை')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="note">${L('This is natural friendship (naisargika maitri) from the Parashara tradition. It covers seven planets; the Rahu and Ketu rows are commonly taught, but traditions differ. In a real chart, friendship also changes with where the planets sit.', 'இது பராசர மரபின் இயற்கை நட்பு (நைசர்கிக மைத்ரி). இது ஏழு கிரகங்களுக்கானது; ராகு, கேது வரிசைகள் பொதுவாகச் சொல்லப்படுபவை, மரபுக்கு மரபு மாறும். ஜாதகத்தில் கிரகங்கள் நிற்கும் இடத்தைப் பொறுத்தும் நட்பு மாறும்.')}</p></div>`;
    if (innerWidth < 1000) $('#fr').style.gridTemplateColumns = '1fr';
    drawWeb();
  }
  function drawWeb(focus) {
    const k = st.from, C = 300, R = 220, at = Object.fromEntries(Engine.KEYS.map((x, i) => { const a = (i * 40 - 90) * Math.PI / 180; return [x, [C + R * Math.cos(a), C + R * Math.sin(a)]]; }));
    let s = `<svg class="web" viewBox="0 0 600 610">`;
    for (const [o, r] of Object.entries(SEES[k])) {
      const [x1, y1] = at[k], [x2, y2] = at[o], len = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / len, (y2 - y1) / len], a = [x1 + u[0] * 44, y1 + u[1] * 44], b = [x2 - u[0] * 44, y2 - u[1] * 44];
      let d = `M${a}L${b}`;
      if (r === 'E') { d = `M${a}`; const n = Math.max(4, Math.round(len / 26)); for (let i = 1; i < n; i++) { const t = i / n, z = i % 2 ? 7 : -7; d += `L${a[0] + (b[0] - a[0]) * t - u[1] * z} ${a[1] + (b[1] - a[1]) * t + u[0] * z}`; } d += `L${b}`; }
      s += `<path d="${d}" fill="none" stroke="${COL[r]}" stroke-width="${r === 'N' ? 2 : 4}" stroke-linejoin="round"${r === 'N' ? ' stroke-dasharray="3 8" stroke-linecap="round"' : ''}/>`;
    }
    for (const o of Engine.KEYS) {
      const [x, y] = at[o], r = SEES[k][o];
      s += `<g class="node" data-k="${o}" tabindex="0" role="button" aria-label="${name(o)}${r ? ': ' + T(REL[r]) : ''}" aria-pressed="${o === k}"><circle class="halo" cx="${x}" cy="${y}" r="38" fill="#070A38" stroke="${o === k ? '#8DBBFF' : r ? COL[r] : '#2A3494'}" stroke-width="${o === k ? 5 : 2}"/><image href="${Art.src(o)}" x="${x - 36}" y="${y - 36}" width="72" height="72"/><text x="${x}" y="${y + 57}" text-anchor="middle" font-size="20" font-weight="700" fill="${o === k ? '#8DBBFF' : '#FFFFFF'}" stroke="#070A38" stroke-width="6" paint-order="stroke">${name(o)}</text></g>`;
    }
    $('#web').innerHTML = s + '</svg>';
    $$('.node').forEach(n => { const go = () => { const o = n.dataset.k; st.pair = [o, st.from === o ? st.pair[1] : st.from]; st.from = o; drawWeb(true); }; n.onclick = go; n.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
    if (focus) $(`.node[data-k=${k}]`).focus({ preventScroll: true });
    const list = r => Object.keys(SEES[k]).filter(o => SEES[k][o] === r).map(name).join(', ') || L('None', 'யாருமில்லை');
    const sel = (i, label) => `<label class="f">${label}<select class="bare" data-i="${i}">${Engine.KEYS.map(o => `<option value="${o}"${st.pair[i] === o ? ' selected' : ''}>${name(o)}</option>`).join('')}</select></label>`;
    $('#info').innerHTML = `<h2>${name(k)}</h2><table style="margin:8px 0 30px"><tr><td class="F"><b>━ ${L('Friends', 'நட்பு')}</b></td><td>${list('F')}</td></tr><tr><td class="N"><b>┄ ${L('Neutral', 'சமம்')}</b></td><td>${list('N')}</td></tr><tr><td class="E"><b>⌇ ${L('Enemies', 'பகை')}</b></td><td>${list('E')}</td></tr></table>
      <h2>${L('Compare two planets', 'இருவரை ஒப்பிடு')}</h2><div class="pair"><div class="sel">${sel(0, L('First', 'முதல்'))}${sel(1, L('Second', 'இரண்டாவது'))}</div><div id="said2" aria-live="polite"></div></div>`;
    $$('#info select').forEach(s => s.onchange = () => { st.pair[s.dataset.i] = s.value; pairText(); });
    pairText();
  }
  function pairText() {
    const [a, b] = st.pair, box = $('#said2');
    if (a === b) { box.textContent = L('Choose two different planets.', 'இரண்டு வெவ்வேறு கிரகங்களைத் தேர்ந்தெடுக்கவும்.'); return; }
    const line = (x, y) => { const r = SEES[x][y]; return `<div class="says ${r || 'N'}">${r ? L(`${name(x)} sees ${name(y)} as ${r === 'N' ? 'neutral' : r === 'F' ? 'a friend' : 'an enemy'}`, `${name(x)} → ${name(y)}: ${T(REL[r])}`) : L(`${name(x)} and ${name(y)}: not in the classical list`, `${name(x)} → ${name(y)}: பழைய பட்டியலில் இல்லை`)}</div>`; };
    const r1 = SEES[a][b], r2 = SEES[b][a], tale = STORY[[a, b].sort().join(' ')];
    box.innerHTML = line(a, b) + line(b, a) + (r1 && r2 && r1 !== r2 ? `<p class="tag">${L('A one-sided feeling.', 'ஒருதலை உறவு.')}</p>` : '') + (tale ? `<p style="margin-top:10px">${T(tale)}</p>` : '');
  }

  /* ---------- Learn: one page for each topic ---------- */
  const subTabs = on => `<div class="tabs sub">${[['study', ['Study', 'அறிவோம்']], ['friends', ['Friends and enemies', 'நட்பும் பகையும்']], ['learn', ['Learn', 'கற்போம்']]].map(([h, w]) => `<a class="tab" href="#${h}"${h === on ? ' aria-current="page"' : ''}>${T(w)}</a>`).join('')}</div>`;
  const SEVEN = Engine.KEYS.filter(k => P[k].exalt), up = k => P[k].exalt[0], down = k => P[k].fall;
  const shortcut = rows => `<ul class="swap">${rows.map(([a, b, h, s]) => `<li><button data-sw="${a}">${Art.icon(a, 28)}<span><b>${h}</b><small>${s}</small></span>${b ? Art.icon(b, 28) : ''}</button></li>`).join('')}</ul>`;
  /* A topic: want(k) lists the rasis to tap; ordered means they are asked one after the other.
     tags(i) is what the full chart shows in a rasi, as [class, planet]. whose(i, step) names the owner after a wrong tap. */
  const TOPIC = {
    lords: {
      name: ['Rasi lords', 'ராசி அதிபதிகள்'], about: ['Which planet rules which rasi', 'எந்த ராசிக்கு எந்தக் கிரகம் அதிபதி'], keys: SEVEN, want: k => P[k].rules,
      ask: (k, left) => left > 1 ? L(`Tap his ${left} rasis`, `இவரது ${left} ராசிகளைத் தொடுங்கள்`) : P[k].rules.length > 1 ? L('One more rasi', 'இன்னும் ஒரு ராசி') : L('Tap the rasi', 'ராசியைத் தொடுங்கள்'),
      tags: i => [['', lordOf(i)]], whose: i => lordOf(i), lit: () => 'isL', tag: k => `<i class="me">${Art.icon(k, 14)}</i>`,
      fact: k => P[k].rules.map(r => `<b>${T(RASI[r])}</b>`).join(''),
      side: () => `<h2>${L('Top mirrors bottom', 'மேலும் கீழும் ஒன்றே')}</h2><p>${L('Start on the right with Kadagam and Simmam. Going left, the planet in the top row is the same as the one right below it in the bottom row. Sani closes both boxes on the left.', 'வலப்பக்கம் கடகம், சிம்மத்தில் தொடங்குங்கள். இடப்பக்கம் செல்லச் செல்ல, மேல் வரிசையில் உள்ள கிரகமே நேர் கீழ் வரிசையிலும் இருக்கும். இடப்பக்கத்தின் இரு கட்டமும் சனிக்கு.')}</p>
        ${shortcut([['Mo', 'Su', `${name('Mo')}, ${name('Su')}`, `${T(RASI[3])}, ${T(RASI[4])}`], ...['Me', 'Ve', 'Ma', 'Ju', 'Sa'].map(k => [k, '', name(k), P[k].rules.map(r => T(RASI[r])).join(', ')])])}
        <p class="note">${L('Rahu and Ketu don’t rule a rasi of their own in most traditions.', 'பெரும்பாலான மரபுகளில் ராகு, கேதுவுக்குச் சொந்த ராசி இல்லை.')}</p>`
    },
    uchcham: {
      name: ['Uchcham, neecham', 'உச்சம், நீசம்'], about: ['Where each planet is strongest and weakest', 'ஒவ்வொரு கிரகமும் எங்கே வலிமை, எங்கே வலிமைக் குறைவு'], keys: SEVEN, want: k => [up(k), down(k)], ordered: true, line: true,
      ask: (k, left) => left > 1 ? L('Tap the uchcham rasi', 'உச்ச ராசியைத் தொடுங்கள்') : L('Now tap the neecham rasi', 'இப்போது நீச ராசியைத் தொடுங்கள்'),
      tags: i => SEVEN.filter(x => up(x) === i).map(x => ['U', x]).concat(SEVEN.filter(x => down(x) === i).map(x => ['D', x])),
      whose: (i, step) => SEVEN.find(x => (step ? down : up)(x) === i), lit: (k, i) => i === up(k) ? 'isU' : 'isD',
      tag: (k, i) => i === up(k) ? `<i class="pU me">${mark('U')}${L('Uchcham', 'உச்சம்')}</i>` : `<i class="pD me">${mark('D')}${L('Neecham', 'நீசம்')}</i>`,
      fact: k => `<b class="pU">▲ ${T(RASI[up(k)])} ${P[k].exalt[1]}°</b><b class="pD">▼ ${T(RASI[down(k)])} ${P[k].exalt[1]}°</b>`,
      // Neecham is always opposite uchcham, and these planets swap places, so four lines cover all seven
      side: () => `<h2>${L('Only 4 things to remember', 'நினைவில் வைக்க 4 மட்டும்')}</h2><p>${L('Neecham is always the rasi exactly opposite uchcham. And these pairs simply swap places:', 'உச்சத்துக்கு நேர் எதிர் ராசியே எப்போதும் நீசம். இந்த ஜோடிகள் இடம் மாறிக்கொள்ளும்:')}</p>
        ${shortcut([['Su', 'Sa'], ['Ju', 'Ma'], ['Me', 'Ve'], ['Mo', '']].map(([a, b]) => [a, b, `${name(a)}${b ? ` ⇄ ${name(b)}` : ''}`, `${T(RASI[up(a)])} ⇄ ${T(RASI[down(a)])}${b ? '' : L(', on his own', ', தனியாக')}`]))}
        <p class="note">${L('Rahu and Ketu are left out because traditions differ on their uchcham and neecham.', 'ராகு, கேதுவின் உச்ச நீசம் மரபுக்கு மரபு மாறுவதால் சேர்க்கப்படவில்லை.')}</p>`
    }
  };
  /* The topics below use a board of tiles instead of the chart: opts() lists the tiles, want(k) the right ones by number. */
  const NINE = Engine.KEYS, planetsWith = f => i => NINE.filter(k => f(k).includes(i)).map(k => ['', k]);
  /** A topic where every planet has one answer. get(k) gives [English, Tamil], or null when the planet has none. */
  function single(name, about, ask, get, side, order, face, more) {
    const list = order || [...new Map(NINE.map(get).filter(Boolean).map(v => [v[0], v])).values()], keys = NINE.filter(get), want = k => [list.findIndex(v => v[0] === get(k)?.[0])];
    return { name, about, tiles: true, mix: !order, keys, want, opts: () => list.map((v, i) => (face ? face(v, i) : '') + T(v).replace(/ \((.+)\)$/, '<small>$1</small>')), text: i => T(list[i]), ask: () => T(ask), tags: planetsWith(want), side, ...more };
  }
  const RELATION = { Su: ['Father', 'தந்தை'], Mo: ['Mother', 'தாய்'], Ma: ['Brothers and sisters', 'உடன்பிறந்தோர்'], Me: ['Mother’s brother (maman)', 'தாய்மாமன்'], Ju: ['Children', 'குழந்தைகள்'], Ve: ['Wife or husband', 'வாழ்க்கைத் துணை'], Sa: ['Workers and servants', 'பணியாளர்கள்'], Ra: ['Father’s parents', 'தந்தைவழித் தாத்தா, பாட்டி'], Ke: ['Mother’s parents', 'தாய்வழித் தாத்தா, பாட்டி'] };
  // Suriyan to Sani follow Brihat Jataka chapter 10 with today's jobs added; Rahu and Ketu are later practice
  const WORK = { Su: ['Government officer, doctor', 'அரசு அதிகாரி, மருத்துவர்'], Mo: ['Farmer, cook, nurse', 'விவசாயி, சமையல்காரர், செவிலியர்'], Ma: ['Police, army, surgeon', 'காவல், ராணுவம், அறுவை சிகிச்சை நிபுணர்'], Me: ['Accountant, writer, clerk', 'கணக்காளர், எழுத்தாளர், எழுத்தர்'], Ju: ['Teacher, lawyer, priest', 'ஆசிரியர், வழக்கறிஞர், அர்ச்சகர்'], Ve: ['Artist, actor, jeweller', 'கலைஞர், நடிகர், நகை வியாபாரி'], Sa: ['Labourer, servant, miner', 'கூலித் தொழிலாளி, பணியாளர், சுரங்கத் தொழிலாளி'], Ra: ['Pilot, radio and TV, electronics', 'விமானி, வானொலி, டிவி, மின்னணுவியல்'], Ke: ['Monk, secret service', 'துறவி, உளவுத்துறை'] };
  const WORK_ICON = { Su: '<path d="M3 21h18M5 21V10M9.700 21V10M14.300 21V10M19 21V10M3 10h18L12 3.500z"/>', Mo: '<path d="M3.500 11h17a8.500 8.500 0 0 1-17 0zM8 21h8M9 7.500c-1.500-1.500 1.500-2.500 0-4M14 7.500c-1.500-1.500 1.500-2.500 0-4"/>', Ma: '<path d="M12 3l8 3v5.500c0 4.800-3.300 8-8 9.500-4.700-1.500-8-4.700-8-9.500V6zM12 8.500v7M8.500 12h7"/>', Me: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM13.500 7l3.500 3.500M13 20h7"/>', Ju: '<path d="M12 6.500C9.500 4.800 6.500 4.500 3 5v13.500c3.500-.5 6.500-.2 9 1.500 2.500-1.700 5.500-2 9-1.500V5c-3.500-.5-6.500-.2-9 1.500zM12 6.500V20"/>', Ve: '<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.700 0 2-1.200 1.400-2.300-.8-1.500.2-2.700 1.800-2.700h2c2 0 3.300-1.400 3.300-3.500 0-4.700-3.800-8.500-8.500-8.500z"/><path d="M7.800 12v.1M9.500 8v.1M14 7.500v.1"/>', Sa: '<path d="M13 8l-9 9 3 3 9-9M10.500 5.500L14 2l8 8-3.500 3.500z"/>', Ra: '<path d="M21.500 3L2.500 10.500l7 3.500 3.500 7z M9.500 14L21.500 3"/>', Ke: '<path d="M12 3c2 2.700 3 4.300 3 6a3 3 0 0 1-6 0c0-1.700 1-3.300 3-6zM4 14h16c-1 4-4 5.500-8 5.500S5 18 4 14zM9 21.500h6"/>' };
  const workIcon = (k, z) => `<svg class="wk" width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true">${WORK_ICON[k]}</svg>`;
  const DAYNAMES = [['Sunday', 'ஞாயிறு'], ['Monday', 'திங்கள்'], ['Tuesday', 'செவ்வாய்'], ['Wednesday', 'புதன்'], ['Thursday', 'வியாழன்'], ['Friday', 'வெள்ளி'], ['Saturday', 'சனி']];
  const SWATCH = { Red: '#F03340', White: '#FFFFFF', Green: '#18C46E', Yellow: '#FFD02E', 'Black or dark blue': '#1A1D6B', Smoky: '#8D8794', 'Many colours': 'conic-gradient(#F03340,#FFD02E,#18C46E,#3E7BFF,#B45CFF,#F03340)' };
  const swatch = v => `<i class="sw" style="background:${SWATCH[v[0]]}"></i>`;
  const lines = (rows, end) => `<ul class="swap">${rows.map(([a, h, x]) => `<li><button data-sw="${a}">${Art.icon(a, 28)}<span><b>${h}</b><small>${x}</small></span>${end ? end(a) : ''}</button></li>`).join('')}</ul>`;
  const NAKSOF = i => { const o = []; for (let q = i * 9; q < i * 9 + 9; q++) { const n = q >> 2, l = o[o.length - 1]; if (l && l.n === n) l.to = q % 4 + 1; else o.push({ n, from: q % 4 + 1, to: q % 4 + 1 }); } return o; };
  const padams = x => x.from === x.to ? `${x.from}` : `${x.from}–${x.to}`;
  const ALL12 = RASI.map((_, i) => i);
  Object.assign(TOPIC, {
    order: {
      name: ['Rasi order', 'ராசி வரிசை'], about: ['The 12 rasis from first to last', '12 ராசிகளும் முதல் முதல் கடைசி வரை'], keys: ALL12, page: orderPage
    },
    rasinak: {
      name: ['Rasi nakshatras', 'ராசி நட்சத்திரங்கள்'], about: ['Which nakshatras are inside each rasi', 'ஒவ்வொரு ராசிக்குள் உள்ள நட்சத்திரங்கள்'], tiles: true, num: true, small: true, keys: ALL12, pick: ['Rasi', 'ராசி'],
      label: k => T(RASI[k]), pic: (k, z) => Art.figure(k, z), glow: k => Art.GLOW[lordOf(k)], want: k => NAKSOF(k).map(x => x.n), opts: () => NAK.map(T), text: i => T(NAK[i]),
      ask: (k, left) => left === 3 ? L('Tap its 3 nakshatras', 'இதன் 3 நட்சத்திரங்களைத் தொடுங்கள்') : L(`${left} more`, `இன்னும் ${left}`), tags: i => ALL12.filter(k => NAKSOF(k).some(x => x.n === i)).map(k => ['', k]),
      tag: (k, i) => `<i>${L('padam', 'பாதம்')} ${padams(NAKSOF(k).find(x => x.n === i))}</i>`,
      side: () => `<h2>${L('One pattern, three times', 'ஒரே அமைப்பு, மூன்று முறை')}</h2><p>${L('Every nakshatra has 4 padams and every rasi holds 9. So 4 rasis use up exactly 9 nakshatras, and then the same split starts again.', 'ஒவ்வொரு நட்சத்திரத்துக்கும் 4 பாதம்; ஒவ்வொரு ராசிக்கும் 9 பாதம். எனவே 4 ராசிகளில் சரியாக 9 நட்சத்திரம் முடியும்; பிறகு அதே பிரிப்பு மீண்டும் தொடங்கும்.')}</p>
        <div class="scroll"><table><thead><tr><th>${L('Rasis', 'ராசிகள்')}</th><th>${L('Padams', 'பாதங்கள்')}</th></tr></thead><tbody>${[0, 1, 2, 3].map(j => `<tr><td>${[0, 4, 8].map(o => T(RASI[o + j])).join(', ')}</td><td><b>${NAKSOF(j).map(x => x.to - x.from + 1).join(' + ')}</b></td></tr>`).join('')}</tbody></table></div>
        <p class="note">${L('Mesham, Simmam and Dhanusu begin with a fresh nakshatra: Aswini, Magam and Moolam.', 'மேஷம், சிம்மம், தனுசு புதிய நட்சத்திரத்தில் தொடங்கும்: அஸ்வினி, மகம், மூலம்.')}</p>`
    },
    naklords: {
      name: ['Nakshatra lords', 'நட்சத்திர அதிபதிகள்'], about: ['Which planet rules which nakshatra', 'எந்த நட்சத்திரத்துக்கு எந்தக் கிரகம் அதிபதி'], tiles: true, small: true, keys: Engine.ORDER, want: k => [0, 9, 18].map(x => x + Engine.ORDER.indexOf(k)), opts: () => NAK.map(T), text: i => T(NAK[i]),
      ask: (k, left) => left === 3 ? L('Tap his 3 nakshatras', 'இவரது 3 நட்சத்திரங்களைத் தொடுங்கள்') : L(`${left} more`, `இன்னும் ${left}`), tags: i => [['', Engine.ORDER[i % 9]]], rows: true,
      side: () => `<h2>${L('One line of 9, repeated', '9 பேர் வரிசை, மூன்று முறை')}</h2><p>${L('Aswini starts with Ketu. The same 9 planets follow in order, then start again at Magam and at Moolam. In the full chart, each row has one lord.', 'அஸ்வினி கேதுவில் தொடங்கும். அதே 9 கிரகங்கள் வரிசையாக வரும்; மகத்திலும் மூலத்திலும் மீண்டும் தொடங்கும். முழு கட்டத்தில் ஒவ்வொரு வரிசைக்கும் ஒரே அதிபதி.')}</p><p class="big">${Engine.ORDER.map(name).join(', ')}</p><p class="note">${L('This is also the order of the dashas.', 'தசைகள் வரும் வரிசையும் இதுவே.')}</p>`
    },
    days: single(['Days', 'கிழமைகள்'], ['The planet of each day', 'ஒவ்வொரு கிழமைக்கும் உரிய கிரகம்'], ['Tap the day', 'கிழமையைத் தொடுங்கள்'], k => P[k].day,
      () => `<h2>${L('Tamil gives it away', 'தமிழே சொல்லிவிடும்')}</h2><p>${L('In Tamil most days simply are the planet: Sevvai, Budhan and Sani kizhamai. Gnayiru means the sun, Thingal the moon, Viyazhan is Guru and Velli is Sukran.', 'பெரும்பாலும் கிழமையே கிரகத்தின் பெயர்: செவ்வாய், புதன், சனி. ஞாயிறு என்றால் சூரியன், திங்கள் என்றால் நிலவு, வியாழன் என்றால் குரு, வெள்ளி என்றால் சுக்கிரன்.')}</p><p class="note">${L('Rahu and Ketu are shadows, so they have no day of their own.', 'ராகு, கேது நிழல் கிரகங்கள்; தனிக் கிழமை இல்லை.')}</p>`, DAYNAMES),
    colours: single(['Colours', 'நிறங்கள்'], ['The favourable colour of each planet', 'ஒவ்வொரு கிரகத்துக்கும் உகந்த நிறம்'], ['Tap the colour', 'நிறத்தைத் தொடுங்கள்'], k => P[k].colour,
      () => `<h2>${L('Two pairs share', 'இரண்டு ஜோடிகளுக்கு ஒரே நிறம்')}</h2>${lines([['Su', `${name('Su')}, ${name('Ma')}`, L('Red: the hot ones', 'சிவப்பு: வெப்பமானவர்கள்')], ['Mo', `${name('Mo')}, ${name('Ve')}`, L('White: the soft, bright ones', 'வெள்ளை: மென்மையான, ஒளிரும் இருவர்')], ['Me', name('Me'), L('Green, like fresh leaves', 'பச்சை, இளந்தளிர் போல')], ['Ju', name('Ju'), L('Yellow, like turmeric', 'மஞ்சள், மங்கலம் போல')], ['Sa', name('Sa'), L('Black or dark blue, the farthest and dimmest', 'கருப்பு, கருநீலம்; தொலைவில், மங்கலானவர்')], ['Ra', name('Ra'), L('Smoky, like a shadow', 'புகை நிறம், நிழல் போல')], ['Ke', name('Ke'), L('Many colours, like a flag; Ketu means flag', 'பல வண்ணம், கொடி போல; கேது என்றால் கொடி')]])}`, null, swatch),
    grains: single(['Grains', 'தானியங்கள்'], ['The grain offered to each planet', 'ஒவ்வொரு கிரகத்துக்கும் உரிய தானியம்'], ['Tap the grain', 'தானியத்தைத் தொடுங்கள்'], k => P[k].grain,
      () => `<h2>${L('Look at the colour', 'நிறத்தைப் பாருங்கள்')}</h2>${lines([['Su', name('Su'), L('Wheat, golden in the sun', 'கோதுமை, வெயிலில் பொன்னிறம்')], ['Mo', name('Mo'), L('Paddy: white rice, white moon', 'நெல்: வெள்ளை அரிசி, வெண்ணிலவு')], ['Ma', name('Ma'), L('Toor dal, reddish skin', 'துவரை, சிவந்த தோல்')], ['Me', name('Me'), L('Green gram for the green planet', 'பச்சைப்பயறு, பச்சைக் கிரகத்துக்கு')], ['Ju', name('Ju'), L('Chickpea, yellow like his cloth', 'கொண்டைக்கடலை, மஞ்சள் வஸ்திரம் போல')], ['Ve', name('Ve'), L('Mochai, a pale white bean', 'மொச்சை, வெளிர் நிறம்')], ['Sa', name('Sa'), L('Black sesame for the dark one', 'எள், கருமை நிறத்தவருக்கு')], ['Ra', name('Ra'), L('Ulundhu, black skin like a shadow', 'உளுந்து, நிழல் போல் கருந்தோல்')], ['Ke', name('Ke'), L('Kollu, the brown one left at the end', 'கொள்ளு, கடைசியில் மீதமிருக்கும் பழுப்பு')]])}`),
    gems: single(['Gems', 'ரத்தினங்கள்'], ['The gem of each planet', 'ஒவ்வொரு கிரகத்துக்கும் உரிய ரத்தினம்'], ['Tap the gem', 'ரத்தினத்தைத் தொடுங்கள்'], k => P[k].gem,
      () => `<h2>${L('The gem has the planet’s colour', 'ரத்தினத்துக்குக் கிரகத்தின் நிறம்')}</h2>${lines([['Su', name('Su'), L('Ruby, red', 'மாணிக்கம், சிவப்பு')], ['Mo', name('Mo'), L('Pearl, white and round like the moon', 'முத்து, நிலவு போல் வெண்மை, உருண்டை')], ['Ma', name('Ma'), L('Red coral', 'பவளம், சிவப்பு')], ['Me', name('Me'), L('Emerald, green', 'மரகதம், பச்சை')], ['Ju', name('Ju'), L('Yellow sapphire', 'புஷ்பராகம், மஞ்சள்')], ['Ve', name('Ve'), L('Diamond, bright and clear', 'வைரம், ஒளிரும் வெண்மை')], ['Sa', name('Sa'), L('Blue sapphire, dark blue', 'நீலம், கருநீலம்')], ['Ra', name('Ra'), L('Gomedhagam, smoky brown', 'கோமேதகம், புகைப் பழுப்பு')], ['Ke', name('Ke'), L('Cat’s eye, with a line like a tail', 'வைடூரியம், வால் போன்ற கோடு')]], k => Art.gem(k, 36))}`, null, (v, i) => Art.gem(NINE[i], 38), { fact: k => `<b class="gf">${Art.gem(k, 34)}<span>${T(P[k].gem)}</span></b>` }),
    people: single(['Persons and relations', 'உறவுகள்'], ['The person each planet stands for', 'ஒவ்வொரு கிரகமும் குறிக்கும் உறவு'], ['Tap the person', 'உறவைத் தொடுங்கள்'], k => RELATION[k],
      () => `<h2>${L('Picture one family', 'ஒரு குடும்பத்தை நினையுங்கள்')}</h2>${lines([['Su', L('Suriyan is father', 'சூரியன், தந்தை'), L('The king of the house', 'வீட்டின் அரசன்')], ['Mo', L('Chandran is mother', 'சந்திரன், தாய்'), L('Soft light and care', 'குளிர்ந்த ஒளி, அன்பு')], ['Ma', L('Sevvai is brothers and sisters', 'செவ்வாய், உடன்பிறந்தோர்'), L('They fight, and they protect you', 'சண்டையும் போடுவார்கள், காப்பார்கள்')], ['Me', L('Budhan is maman', 'புதன், தாய்மாமன்'), L('The clever, joking uncle', 'புத்திசாலி, கேலி செய்யும் மாமா')], ['Ju', L('Guru is children', 'குரு, குழந்தைகள்'), L('The blessing of the family', 'குடும்பத்தின் ஆசி')], ['Ve', L('Sukran is wife or husband', 'சுக்கிரன், வாழ்க்கைத் துணை'), L('Love and marriage', 'காதலும் திருமணமும்')], ['Sa', L('Sani is workers and servants', 'சனி, பணியாளர்கள்'), L('Hard work', 'கடின உழைப்பு')], ['Ra', L('Rahu is father’s parents', 'ராகு, தந்தைவழித் தாத்தா, பாட்டி'), L('The head: father’s side', 'தலை: தந்தை வழி')], ['Ke', L('Ketu is mother’s parents', 'கேது, தாய்வழித் தாத்தா, பாட்டி'), L('The tail: mother’s side', 'வால்: தாய் வழி')]])}<p class="note">${L('Books differ here. Some swap Rahu and Ketu, some give Sani the elder brother or sister, and in a woman’s chart Guru also stands for the husband.', 'நூல்களுக்கிடையே வேறுபாடு உண்டு. சிலர் ராகு, கேதுவை மாற்றிச் சொல்வர்; சிலர் சனியை மூத்த சகோதரராகச் சொல்வர்; பெண் ஜாதகத்தில் குரு கணவரையும் குறிப்பார்.')}</p>`),
    work: single(['Occupations', 'தொழில்கள்'], ['The work each planet stands for', 'ஒவ்வொரு கிரகமும் குறிக்கும் தொழில்'], ['Tap the work', 'தொழிலைத் தொடுங்கள்'], k => WORK[k],
      () => `<h2>${L('What does the planet use?', 'கிரகத்தின் கருவி எது?')}</h2>${lines([['Su', name('Su'), L('Authority: government, and medicine for health', 'அதிகாரம்: அரசு; ஆரோக்கியத்துக்கு மருத்துவம்')], ['Mo', name('Mo'), L('Water and care: crops, food, nursing', 'நீரும் அக்கறையும்: பயிர், உணவு, பராமரிப்பு')], ['Ma', name('Ma'), L('Weapon and knife: police, army, surgeon', 'ஆயுதமும் கத்தியும்: காவல், ராணுவம், அறுவை சிகிச்சை')], ['Me', name('Me'), L('Pen and numbers: accounts, writing', 'பேனாவும் எண்களும்: கணக்கு, எழுத்து')], ['Ju', name('Ju'), L('Knowledge: teaching, law, prayer', 'அறிவு: கற்பித்தல், சட்டம், வழிபாடு')], ['Ve', name('Ve'), L('Beauty: art, cinema, gems', 'அழகு: கலை, சினிமா, நகை')], ['Sa', name('Sa'), L('Hard work with the hands', 'கடின உடல் உழைப்பு')], ['Ra', name('Ra'), L('Air and waves: flying, radio, electronics', 'காற்றும் அலைகளும்: விமானம், வானொலி, மின்னணுவியல்')], ['Ke', name('Ke'), L('Hidden things: spiritual life, secret work', 'மறைவானவை: ஆன்மிகம், ரகசியப் பணி')]], k => workIcon(k, 30))}
        <p class="note">${L('Doctor or surgeon? Medicine in general goes to Suriyan, and surgery to Sevvai because of the knife and blood. In a real horoscope the job is judged from the 10th house and several planets together, not from one planet. The old texts give work only for Suriyan to Sani; Rahu and Ketu were added later.', 'மருத்துவரா, அறுவை சிகிச்சை நிபுணரா? பொது மருத்துவம் சூரியனுக்கு; கத்தியும் ரத்தமும் இருப்பதால் அறுவை சிகிச்சை செவ்வாய்க்கு. உண்மையான ஜாதகத்தில் 10-ஆம் இடத்தையும் பல கிரகங்களையும் சேர்த்தே தொழில் பார்க்கப்படும். பழைய நூல்கள் சூரியன் முதல் சனி வரை மட்டுமே தொழில் சொல்கின்றன; ராகு, கேது பின்னர் சேர்க்கப்பட்டவை.')}</p>`, null, (v, i) => workIcon(NINE[i], 32))
  });
  const GROUPS = [[['Rasi', 'ராசி'], ['order', 'lords', 'rasinak']], [['Nakshatra', 'நட்சத்திரம்'], ['naklords']], [['Planets', 'கிரகங்கள்'], ['uchcham', 'days', 'colours', 'grains', 'gems', 'people', 'work']]];
  function learnPage() {
    $('#main').innerHTML = `<div class="wrap page">${subTabs('learn')}<h1>${L('Learn', 'கற்போம்')}</h1><p class="soft">${L('One topic at a time. See it all, then practise.', 'ஒரு நேரத்தில் ஒரு தலைப்பு. முதலில் பாருங்கள், பிறகு பயிற்சி செய்யுங்கள்.')}</p>${GROUPS.map(([h, ids]) => `<h2 class="tgroup">${T(h)}</h2><ul class="topics">${ids.map(id => { const t = TOPIC[id], d = store.get(id, {}), n = t.keys.filter(k => d[k]).length; return `<li><a href="#${id}"><span><b>${T(t.name)}</b><small>${T(t.about)}</small></span><em>${n} / ${t.keys.length}</em></a></li>`; }).join('')}</ul>`).join('')}</div>`;
  }
  let dr = {};   // the topic on screen
  const MODES = [['see', ['See all', 'எல்லாம் பார்']], ['try', ['Practise', 'பயிற்சி']]];
  const drillPage = id => () => {
    const t = TOPIC[id];
    if (t.page) return t.page(id);
    if (dr.id !== id) dr = { id, t, mode: 'see', k: t.keys[0], found: [], miss: 0, slip: false, bad: null, told: null, wait: [] };
    dr.done = store.get(id, {});
    $('#main').innerHTML = `<div class="wrap page"><a class="back" href="#learn">‹ ${L('All topics', 'எல்லாத் தலைப்பும்')}</a><h1>${T(t.name)}</h1>
      <div class="tabs ucmode" role="group">${MODES.map(([m, w]) => `<button class="tab" data-m2="${m}">${T(w)}</button>`).join('')}</div>
      <div class="uc"><div><div class="ucpick"><select class="bare" id="ucsel" aria-label="${t.pick ? T(t.pick) : L('Planet', 'கிரகம்')}"></select></div>
      ${t.tiles ? `<div class="tbox" id="ucb"><div class="tmid" id="ucmid" aria-live="polite"></div><div class="tb${t.small ? ' many' : ''}${t.rows ? ' rows' : ''}">${t.opts().map((x, i) => `<button data-u="${i}"><b>${x}</b><span></span></button>`).join('')}</div></div></div>` : `
      <div class="ucb" id="ucb">${RASI.map((x, i) => `<button data-u="${i}" style="grid-area:${AREA[i]};--g:${Art.GLOW[lordOf(i)]}"><b>${T(x)}</b><span></span></button>`).join('')}<div class="ucmid" id="ucmid" aria-live="polite"></div>${t.line ? '<svg class="ucline" viewBox="0 0 100 100" aria-hidden="true"><line/></svg>' : ''}</div></div>`}
      <div class="ucside">${t.side()}</div></div></div>`;
    $$('[data-m2]').forEach(b => b.onclick = () => { if (b.dataset.m2 === 'try') drStart(drNext()); else { dr.mode = 'see'; drDraw(); } });
    $('#ucsel').onchange = e => { const v = t.num ? +e.target.value : e.target.value; if (dr.mode === 'try') drStart(v); else { dr.k = v; drDraw(); } };
    $$('[data-sw]').forEach(b => b.onclick = () => { dr.mode = 'see'; dr.k = b.dataset.sw; drDraw(); if (innerWidth < 1000) $('.ucmode').scrollIntoView({ block: 'start' }); });
    $$('[data-u]').forEach(b => b.onclick = () => drTap(+b.dataset.u));
    drDraw();
  };
  /** The next planet: one that was missed (after a short gap), then the ones not yet known. */
  function drNext() {
    const { t, wait, done, k } = dr, due = wait.find(w => w.gap <= 0);
    if (due) return due.k;
    return t.keys.find(x => !done[x] && x !== k && !wait.some(w => w.k === x)) || wait.find(w => w.k !== k)?.k || wait[0]?.k || t.keys.find(x => !done[x]) || t.keys[(t.keys.indexOf(k) + 1) % t.keys.length];
  }
  function drStart(k) { Object.assign(dr, { mode: 'try', k, found: [], miss: 0, slip: false, bad: null, told: null, mixed: $$('[data-u]').map(() => Math.floor(Math.random() * 1000)) }); drDraw(); }
  function drTap(i) {
    const { t, k } = dr, want = t.want(k);
    if (dr.mode === 'see') { const x = t.tags(i)[0]; if (x) { dr.k = x[1]; drDraw(); } return; }   // on the full chart, show that rasi's planet
    if (dr.found.length === want.length || dr.found.includes(i)) return;
    const left = want.filter(x => !dr.found.includes(x)), ok = t.ordered ? i === left[0] : left.includes(i);
    dr.bad = dr.told = null;
    if (ok) { dr.found.push(i); dr.miss = 0; }
    else { dr.slip = true; dr.bad = i; if (++dr.miss > 1) { dr.told = left[0]; dr.found.push(left[0]); dr.miss = 0; } }
    if (dr.found.length === want.length) {
      dr.wait = dr.wait.filter(w => w.k !== k).map(w => ({ ...w, gap: w.gap - 1 }));
      if (dr.slip) { delete dr.done[k]; dr.wait.push({ k, gap: 2 }); } else dr.done[k] = 1;
      store.set(dr.id, dr.done);
    }
    drDraw();
  }
  function drDraw() {
    const nm = k => dr.t.label ? dr.t.label(k) : name(k), txt = i => dr.t.text ? dr.t.text(i) : T(RASI[i]);
    const { t, k, mode, found, done } = dr, see = mode === 'see', want = t.want(k), all = t.keys.length, n = t.keys.filter(x => done[x]).length, over = found.length === want.length, finished = n === all && !dr.wait.length;
    $$('[data-m2]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m2 === mode));
    $('#ucsel').innerHTML = t.keys.map(x => `<option value="${x}"${x === k ? ' selected' : ''}>${nm(x)}${done[x] ? ' ✓' : ''}</option>`).join('');
    $('#ucb').style.setProperty('--p', t.glow ? t.glow(k) : Art.GLOW[k]);
    $('.tb')?.classList.toggle('see', see);
    $$('[data-u]').forEach((b, i) => {
      const on = see ? want.includes(i) : found.includes(i);
      if (t.mix) b.style.order = see ? '' : dr.mixed[i];   // a new order for each question, so the place gives nothing away
      b.className = (on ? t.tiles ? 'isL' : t.lit(k, i) : '') + (dr.bad === i && !see ? ' bad' : '');
      $('span', b).innerHTML = see ? t.tags(i).map(([m, x]) => `<i class="${m ? 'p' + m : ''}${x === k ? ' me' : ''}">${m ? mark(m) : ''}${nm(x)}</i>`).join('') : on && t.tag ? t.tag(k, i) : '';
    });
    if (t.line) {   // between the two opposite boxes
      const at = i => CELL[i].map(x => x * 25 + 12.5), line = $('.ucline line'), on = see || over;
      line.parentNode.classList.toggle('on', on);
      if (on) { const [y1, x1] = at(want[0]), [y2, x2] = at(want[1]); Object.entries({ x1, y1, x2, y2 }).forEach(([a, v]) => line.setAttribute(a, v)); }
    }
    let mid = `${t.pic ? t.pic(k, 74) : Art.big(k, 74)}<strong>${nm(k)}</strong>`;
    if (see || over) mid += t.fact ? t.fact(k) : `<b>${want.map(txt).join(', ')}</b>`;
    if (!see && !over) {
      const own = dr.bad === null ? '' : (t.whose ? [t.whose(dr.bad, found.length)].filter(Boolean) : t.tags(dr.bad).map(x => x[1])).filter(x => x !== k).map(nm).join(L(' and ', ', ')), hint = dr.told !== null ? L(`It is ${txt(dr.told)}.`, `சரியான விடை ${txt(dr.told)}.`) : dr.bad === null ? '' : own ? L(`That is ${own}’s.`, `அது ${own}-க்கு.`) : L('Not there. Try again.', 'அங்கே இல்லை. மீண்டும்.');
      mid += `${hint ? `<em class="hint">${hint}</em>` : ''}<span class="q">${t.ask(k, want.length - found.length)}</span>`;
    }
    if (!see && over && t.tiles && dr.told !== null) mid = mid.replace('</strong>', `</strong><em class="hint">${L('Remember this one', 'இதை நினைவில் வையுங்கள்')}</em>`);
    if (!see && over) mid += `<button class="go" id="ucgo">${finished ? L('Again', 'மீண்டும்') : L('Next', 'அடுத்து')}</button>`;
    if (!see && (!over || finished)) mid += `<small>${n === all ? L(`All ${all} known`, `${all}-ம் தெரியும்`) : L(`${n} of ${all} known`, `${all}-ல் ${n} தெரியும்`)}</small>`;
    $('#ucmid').innerHTML = mid;
    const go = $('#ucgo'); if (go) go.onclick = () => { if (finished) { dr.done = {}; store.set(dr.id, {}); } drStart(drNext()); };
  }

  /** Rasi order: fill the chart by tapping the names one after the other, from any starting rasi. */
  let od = { mode: 'see', from: 0, n: 0, mix: [], miss: 0, slips: [], msg: '' };
  function orderPage(id) {
    const t = TOPIC[id];
    $('#main').innerHTML = `<div class="wrap page"><a class="back" href="#learn">‹ ${L('All topics', 'எல்லாத் தலைப்பும்')}</a><h1>${T(t.name)}</h1><div class="tabs ucmode" role="group">${MODES.map(([m, w]) => `<button class="tab" data-m2="${m}">${T(w)}</button>`).join('')}</div>
      <div class="uc"><div><div class="ucpick"><select class="bare" id="ucsel" aria-label="${L('Start from', 'தொடக்கம்')}">${RASI.map((x, i) => `<option value="${i}"${i === od.from ? ' selected' : ''}>${L(`Start from ${T(x)}`, `${T(x)} முதல்`)}</option>`).join('')}</select></div>
      <div class="ucb flat" id="ucb">${RASI.map((x, i) => `<div class="obox" data-o="${i}" style="grid-area:${AREA[i]}"><i></i><b></b></div>`).join('')}<div class="ucmid" id="ucmid" aria-live="polite"></div></div><div class="nm" id="onm"></div></div>
      <div class="ucside"><h2>${L('Say it in threes', 'மூன்று மூன்றாகச் சொல்லுங்கள்')}</h2><p>${L('Go clockwise. Every third rasi sits in a corner of the chart.', 'கடிகாரச் சுற்றில் செல்லுங்கள். ஒவ்வொரு மூன்றாவது ராசியும் கட்டத்தின் மூலையில் இருக்கும்.')}</p><ol class="threes">${[0, 3, 6, 9].map(i => `<li>${T(RASI[i])}, ${T(RASI[i + 1])}, <b>${T(RASI[i + 2])}</b></li>`).join('')}</ol><p class="note">${L('Then try starting from your own rasi. That is how the 7th or 8th from a rasi is counted, with the first one as 1.', 'பிறகு உங்கள் ராசியிலிருந்து தொடங்கிப் பாருங்கள். ஒரு ராசிக்கு 7-ஆம், 8-ஆம் இடம் எண்ணுவதும் இப்படியே; தொடங்கும் ராசியே 1.')}</p></div></div></div>`;
    $$('[data-m2]').forEach(b => b.onclick = () => { od.mode = b.dataset.m2; orderNew(); });
    $('#ucsel').onchange = e => { od.from = +e.target.value; orderNew(); };
    orderNew();
  }
  function orderNew() { Object.assign(od, { n: 0, miss: 0, slips: [], msg: '', mix: ALL12.map(i => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]) }); orderDraw(); }
  function orderTap(i) {
    const want = (od.from + od.n) % 12;
    if (i === want) { od.n++; od.miss = 0; od.msg = ''; }
    else if (++od.miss > 1) { od.slips.push(want); od.n++; od.miss = 0; od.msg = L(`It was ${T(RASI[want])}.`, `சரியான விடை ${T(RASI[want])}.`); }
    else { if (!od.slips.includes(want)) od.slips.push(want); od.msg = L(`Not ${T(RASI[i])}.`, `${T(RASI[i])} இல்லை.`); }
    if (od.n === 12) { const d = store.get('order', {}); ALL12.forEach(x => { if (od.slips.includes(x)) delete d[x]; else d[x] = 1; }); store.set('order', d); }
    orderDraw();
  }
  function orderDraw() {
    const see = od.mode === 'see', over = od.n === 12;
    $$('[data-m2]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m2 === od.mode));
    $$('.obox').forEach((e, i) => { const at = (i - od.from + 12) % 12, on = see || at < od.n; e.className = 'obox' + (on ? ' on' : at === od.n ? ' next' : '') + (!see && od.slips.includes(i) && on ? ' slip' : ''); $('i', e).textContent = at + 1; $('b', e).textContent = on ? T(RASI[i]) : ''; });
    $('#ucmid').innerHTML = see ? `<strong>${L('Clockwise', 'கடிகாரச் சுற்று')}</strong><span class="q">${L('1 to 12', '1 முதல் 12 வரை')}</span>` : over ? `<strong>${od.slips.length ? L(`${12 - od.slips.length} of 12`, `12-ல் ${12 - od.slips.length}`) : L('All 12 right', '12-ம் சரி')}</strong>${od.slips.length ? `<span class="q">${L('Look at the red boxes once', 'சிவப்புக் கட்டங்களை ஒருமுறை பாருங்கள்')}</span>` : ''}<button class="go" id="ucgo">${L('Again', 'மீண்டும்')}</button>`
      : `<strong>${od.n + 1}</strong><span class="q">${L('Which rasi comes here?', 'இங்கே எந்த ராசி?')}</span>${od.msg ? `<em class="hint">${od.msg}</em>` : ''}`;
    $('#onm').innerHTML = see || over ? '' : od.mix.map(i => `<button data-n2="${i}"${(i - od.from + 12) % 12 < od.n ? ' disabled' : ''}>${T(RASI[i])}</button>`).join('');
    $$('[data-n2]').forEach(b => b.onclick = () => orderTap(+b.dataset.n2));
    const go = $('#ucgo'); if (go) go.onclick = orderNew;
  }

  /* ---------- Drop-downs in the app's own style ----------
     The real <select> stays underneath and keeps the value, so the pages don't need to know about this. */
  function dress(sel) {
    const box = document.createElement('div'), btn = document.createElement('button'), list = document.createElement('div');
    box.className = 'dd'; btn.type = 'button'; btn.className = 'bare ddb'; list.className = 'ddl'; list.hidden = true;
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); list.setAttribute('role', 'listbox');
    sel.before(box); box.append(btn, list, sel); sel.classList.add('ddn'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true'); sel.focus = () => btn.focus();
    const face = o => `${P[o.value] ? Art.icon(o.value, 22) : ''}<span>${esc(o.text)}</span>`;
    const title = sel.getAttribute('aria-label') || sel.closest('label')?.firstChild?.textContent || '';
    const show = () => { const o = sel.selectedOptions[0]; btn.innerHTML = o ? face(o) : ''; btn.setAttribute('aria-label', `${title}: ${o?.text || ''}`); };
    const shut = back => { list.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (back) btn.focus(); };
    const open = () => {
      list.innerHTML = [...sel.options].map((o, i) => `<button type="button" role="option" tabindex="-1" data-n="${i}" aria-selected="${o.selected}">${face(o)}</button>`).join('');
      list.hidden = false; btn.setAttribute('aria-expanded', 'true'); 
      // open towards the side with more room, and never past the edge of the screen
      const r = btn.getBoundingClientRect(), below = innerHeight - (innerWidth < 700 ? 74 : 10) - r.bottom - 8, above = r.top - 16, up = below < Math.min(list.scrollHeight, 260) && above > below;
      list.classList.toggle('up', up); list.style.maxHeight = Math.max(150, Math.min(440, up ? above : below)) + 'px';
      const cur = $('[aria-selected=true]', list); if (cur) list.scrollTop = cur.offsetTop - 60;
      ($('[aria-selected=true]', list) || list.firstChild)?.focus({ preventScroll: true });
    };
    btn.onclick = e => { e.preventDefault(); if (list.hidden) open(); else shut(); };
    btn.onkeydown = e => { if (list.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); open(); } };
    list.onclick = e => { e.preventDefault(); const b = e.target.closest('[data-n]'); if (!b) return; sel.selectedIndex = +b.dataset.n; shut(true); show(); sel.dispatchEvent(new Event('change', { bubbles: true })); };
    list.onkeydown = e => {
      const it = [...list.children], i = it.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: it.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); it[Math.max(0, Math.min(it.length - 1, to))].focus(); } else if (e.key === 'Escape') { e.preventDefault(); shut(true); } else if (e.key === 'Tab') shut();
    };
    sel.addEventListener('change', show);
    new MutationObserver(show).observe(sel, { childList: true });
    box.shut = shut; show();
  }
  document.addEventListener('pointerdown', e => $$('.dd').forEach(d => { if (!d.contains(e.target)) d.shut(); }));
  new MutationObserver(() => $$('#main select:not(.ddn)').forEach(dress)).observe($('#main'), { childList: true, subtree: true });

  /* ---------- Frame ---------- */
  const TABS = [['sky', ['Now', 'இப்போது'], skyPage], ['palan', ['Palan', 'பலன்'], palanPage], ['rasis', null, rasisPage], ['dasha', ['Dasha', 'தசை'], dashaPage], ['match', ['Match', 'பொருத்தம்'], matchPage], ['study', ['Planets', 'கிரகங்கள்'], studyPage], ['friends', null, friendsPage], ['learn', null, learnPage], ...Object.keys(TOPIC).map(id => [id, null, drillPage(id)])];
  const ICON = { sky: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>', palan: '<path d="M12 3l2.5 6 6.5.5-5 4.2 1.6 6.3L12 16.600l-5.600 3.400L8 13.700 3 9.500 9.500 9z"/>', dasha: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/>', match: '<path d="M12 20C5.500 15.500 3 12 3 8.500 3 6 5 4 7.500 4 9.300 4 11 5 12 6.700 13 5 14.700 4 16.500 4 19 4 21 6 21 8.500c0 3.500-2.500 7-9 11.500z"/>', study: '<circle cx="12" cy="12" r="4.500"/><ellipse cx="12" cy="12" rx="10" ry="3.800" transform="rotate(-25 12 12)"/>' };
  const PARENT = { rasis: 'palan', friends: 'study', learn: 'study', ...Object.fromEntries(Object.keys(TOPIC).map(id => [id, 'study'])) };
  const tab = () => TABS.find(t => '#' + t[0] === location.hash) || TABS[0];
  function show(move) {
    document.documentElement.lang = ta ? 'ta' : 'en';
    const t = tab();
    stop();
    $('#nav').innerHTML = TABS.filter(x => x[1]).map(x => `<a href="#${x[0]}"${x[0] === (PARENT[t[0]] || t[0]) ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[x[0]]}</svg>${T(x[1])}</a>`).join('');
    $('#nav').setAttribute('aria-label', L('Pages', 'பக்கங்கள்'));
    $('#lang').textContent = ta ? 'English' : 'தமிழ்';
    drawInstall();
    t[2]();
    if (move) { scrollTo(0, 0); $('#main').focus({ preventScroll: true }); }
  }
  /* ---------- Install ---------- */
  let installEvent = null, justInstalled = false;
  const installed = () => justInstalled || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function drawInstall() {
    const b = $('#install');
    b.hidden = installed();
    b.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg><span>${L('Install', 'நிறுவு')}</span>`;
    b.setAttribute('aria-label', L('Install the app', 'நிறுவு: செயலியை நிறுவ'));
  }
  function installBox(title, body) {
    const d = $('#installDialog');
    d.innerHTML = `<img src="icons/icon-192.png" width="72" height="72" alt=""><h2 id="it">${title}</h2>${body}<button class="go">${L('Close', 'மூடு')}</button>`;
    $('.go', d).onclick = () => d.close();
    if (!d.open) d.showModal();
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; });
  addEventListener('appinstalled', () => {
    installEvent = null; justInstalled = true; drawInstall();
    installBox(L('Installed', 'நிறுவப்பட்டது'), `<p>${L('Open Navagraha from your home screen or app list.', 'முகப்புத் திரை அல்லது செயலிகள் பட்டியலிலிருந்து Navagraha-வைத் திறக்கவும்.')}</p>`);
  });
  $('#install').onclick = () => {
    if (installEvent) { const e = installEvent; installEvent = null; e.prompt(); return; }
    // No install box from the browser (iPhone, or it was closed once): show the steps
    const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const steps = ios ? [L('Open this page in Safari.', 'இந்தப் பக்கத்தை Safari-யில் திறக்கவும்.'), L('Tap the Share button.', 'Share பொத்தானைத் தொடவும்.'), L('Tap “Add to Home Screen”, then “Add”.', '“Add to Home Screen”, பிறகு “Add” என்பதைத் தொடவும்.')]
      : /android/i.test(ua) ? [L('Open this page in Chrome.', 'இந்தப் பக்கத்தை Chrome-இல் திறக்கவும்.'), L('Tap the ⋮ menu at the top right.', 'மேல் வலதுபுறம் உள்ள ⋮ மெனுவைத் தொடவும்.'), L('Tap “Install app” or “Add to Home screen”.', '“Install app” அல்லது “Add to Home screen” என்பதைத் தொடவும்.')]
      : [L('Open this page in Chrome or Edge.', 'இந்தப் பக்கத்தை Chrome அல்லது Edge-இல் திறக்கவும்.'), L('Click the install icon at the right end of the address bar.', 'முகவரிப் பட்டையின் வலது முனையில் உள்ள நிறுவும் ஐகானைச் சொடுக்கவும்.')];
    installBox(L('Install Navagraha', 'Navagraha-வை நிறுவ'), `<ol>${steps.map(t => `<li>${t}</li>`).join('')}</ol><p class="soft">${L('Already installed? Open it from your home screen or app list.', 'ஏற்கனவே நிறுவியுள்ளீர்களா? முகப்புத் திரை அல்லது செயலிகள் பட்டியலிலிருந்து திறக்கவும்.')}</p>`);
  };
  $('#defs').innerHTML = `<svg aria-hidden="true">${Art.defs()}</svg>`;
  $('#lang').onclick = () => { ta = !ta; store.set('lang', ta ? 'ta' : 'en'); show(); };
  addEventListener('hashchange', () => show(true));
  let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; if (tab()[0] === 'sky') drawSky(); else if (tab()[0] === 'friends') friendsPage(); else if (tab()[0] === 'dasha' && st.birth) dashaOut(); });
  show();
  document.fonts?.ready.then(() => { if (tab()[0] === 'sky') drawSky(); });
  if ('serviceWorker' in navigator && isSecureContext) {
    // When a new version arrives during a visit, load it once straight away
    const had = navigator.serviceWorker.controller; let done = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !done) { done = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {});
  }
})();
