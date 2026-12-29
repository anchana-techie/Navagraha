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
    $('#main').innerHTML = `<div class="wrap page"><h1>${L('The 12 rasis', '12 ராசிகள்')}</h1><p class="soft">${L('Tap a rasi for its lord, nakshatras and planets. The dots are the planets there now.', 'ஒரு ராசியைத் தொட்டு அதிபதி, நட்சத்திரங்கள், கிரகங்களைப் பாருங்கள். புள்ளிகள் அங்குள்ள கிரகங்கள்.')}<br>${esc(label)}</p><div class="rasigrid">${RASI.map((x, i) => {
      const here = Engine.KEYS.filter(k => c.planets[k].sign === i);
      return `<button class="rasicard" data-r="${i}" style="--g:${Art.GLOW[lordOf(i)]}" aria-label="${T(x)}: ${here.map(name).join(', ') || L('no planets', 'கிரகம் இல்லை')}">${Art.figure(i, 120)}<b>${T(x)}</b><span>${here.map(k => Art.icon(k, 15)).join('') || `<i>${L('empty', 'காலி')}</i>`}</span></button>`;
    }).join('')}</div><p class="note">${L('Some rasi figures are adapted from icons by Lorc, Delapouite and others on', 'சில ராசி உருவங்கள் Lorc, Delapouite மற்றும் பலரின் ஐகான்களிலிருந்து மாற்றப்பட்டவை:')} <a href="https://game-icons.net" rel="noopener">game-icons.net</a> (<a href="https://creativecommons.org/licenses/by/3.0/" rel="noopener">CC BY 3.0</a>).</p></div>`;
  }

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
    $('#main').innerHTML = `<div class="wrap page"><div class="tabs sub"><a class="tab" href="#study" aria-current="page">${L('Study', 'அறிவோம்')}</a><a class="tab" href="#friends">${L('Friends and enemies', 'நட்பும் பகையும்')}</a></div><h1>${L('Planets study', 'கிரகங்களை அறிவோம்')}</h1><p class="soft">${L('Tap a planet. They stand as in a Navagraha sannidhi, with Suriyan in the centre.', 'நவகிரக சன்னிதியில் உள்ளதுபோல் சூரியன் நடுவில். ஒரு கிரகத்தைத் தொடுங்கள்.')}</p><div class="two" style="margin-top:22px"><div class="altar" role="group">${ALTAR.map(k => `<button data-k="${k}" style="--g:${Art.GLOW[k]}" aria-pressed="false">${Art.big(k, 104)}${name(k)}</button>`).join('')}</div><div id="card" aria-live="polite"></div></div><section class="quiz" id="quiz"></section></div>`;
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
    $('#main').innerHTML = `<div class="wrap page"><div class="tabs sub"><a class="tab" href="#study">${L('Study', 'அறிவோம்')}</a><a class="tab" href="#friends" aria-current="page">${L('Friends and enemies', 'நட்பும் பகையும்')}</a></div><h1>${L('Friends and enemies', 'நட்பும் பகையும்')}</h1><p class="soft">${L('Tap a planet to see how it feels about the others. Some feelings go only one way.', 'ஒரு கிரகத்தைத் தொட்டு, மற்றவர்களை அது எப்படிப் பார்க்கிறது என்று அறியுங்கள். சில உறவுகள் ஒருதலையானவை.')}</p><div class="two" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);margin-top:14px" id="fr"><div id="web"></div><div id="info"></div></div>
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

  /* ---------- Frame ---------- */
  const TABS = [['sky', ['Now', 'இப்போது'], skyPage], ['rasis', ['Rasis', 'ராசிகள்'], rasisPage], ['dasha', ['Dasha', 'தசை'], dashaPage], ['study', ['Planets', 'கிரகங்கள்'], studyPage], ['friends', null, friendsPage]];
  const tab = () => TABS.find(t => '#' + t[0] === location.hash) || TABS[0];
  function show(move) {
    document.documentElement.lang = ta ? 'ta' : 'en';
    const t = tab();
    stop();
    $('#nav').innerHTML = TABS.filter(x => x[1]).map(x => `<a href="#${x[0]}"${x === t || (x[0] === 'study' && t[0] === 'friends') ? ' aria-current="page"' : ''}>${T(x[1])}</a>`).join('');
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
