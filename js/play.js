/* Learning games for the Planets page: Feed the planet, Flip cards, Who am I, Memory pairs.
 * The facts come from data.js. A fact counts as learned after two right answers in a row, in any game. */
const HOOK = {
  Su: ['Think of a red rising sun: red colour, red ruby, golden wheat that ripens in the sun. Sunday is his own day.', 'சிவந்து எழும் சூரியனை நினையுங்கள்: சிவப்பு நிறம், சிவப்பு மாணிக்கம், வெயிலில் விளையும் கோதுமை. ஞாயிறு என்றாலே சூரியன்.'],
  Mo: ['Everything white like moonlight: white colour, white pearl, white rice from paddy. Monday is Moon-day.', 'நிலவொளி போல எல்லாம் வெள்ளை: வெள்ளை நிறம், வெண்முத்து, நெல்லின் வெள்ளை அரிசி. திங்கள் என்றாலே நிலவு.'],
  Ma: ['The red planet: red colour, red coral, reddish toor dal. In Tamil his day has his own name, Sevvai.', 'செந்நிறக் கிரகம்: சிவப்பு நிறம், சிவந்த பவளம், செந்நிறத் துவரை. கிழமையும் அவர் பெயரே, செவ்வாய்.'],
  Me: ['Everything green: green colour, green emerald, green gram. Budhan kizhamai is Wednesday.', 'எல்லாம் பச்சை: பச்சை நிறம், பச்சை மரகதம், பச்சைப்பயறு. புதன் கிழமை அவர் நாள்.'],
  Ju: ['Everything yellow: yellow cloth, yellow sapphire, yellow chickpea. Thursday is when people wear yellow for Guru.', 'எல்லாம் மஞ்சள்: மஞ்சள் வஸ்திரம், மஞ்சள் புஷ்பராகம், மஞ்சள் கொண்டைக்கடலை. வியாழனன்று குருவுக்கு மஞ்சள்.'],
  Ve: ['White that sparkles: white colour, diamond, pale mochai beans. Velli means both silver and Friday.', 'மின்னும் வெண்மை: வெள்ளை நிறம், வைரம், வெளிர் மொச்சை. வெள்ளி என்றால் கிழமையும் உலோகமும்.'],
  Sa: ['Everything dark: black or dark blue, blue sapphire, black sesame. Saturday carries his name, Sani.', 'எல்லாம் கருமை: கருப்பு, கருநீலம், நீலக்கல், எள். சனிக்கிழமை அவர் பெயரிலேயே.'],
  Ra: ['Smoke and shadow: smoky colour, smoky-brown gomedhagam, dark ulundhu. A shadow has no day of its own.', 'புகையும் நிழலும்: புகை நிறம், புகைப் பழுப்பு கோமேதகம், கருப்பு உளுந்து. நிழலுக்குத் தனிக் கிழமை இல்லை.'],
  Ke: ['The tail with many colours: many shades, the shifting line of a cat’s eye, brown kollu. No day of his own either.', 'பல வண்ண வால்: பல வண்ணம், ஒளி நகரும் வைடூரியம், பழுப்புக் கொள்ளு. இவருக்கும் தனிக் கிழமை இல்லை.']
};
const TOPICS = {
  basic: { n: ['Day, colour, gem, grain', 'கிழமை, நிறம், ரத்தினம், தானியம்'], kinds: ['day', 'colour', 'gem', 'grain'] },
  stars: { n: ['Rasis and nakshatras', 'ராசி, நட்சத்திரம்'], kinds: ['rasi', 'nak'] },
  power: { n: ['Uchcham, neecham, paarvai', 'உச்சம், நீசம், பார்வை'], kinds: ['up', 'down', 'looks'] },
  time: { n: ['Dasha years, time in a rasi', 'தசை வருடம், ராசியில் தங்கும் காலம்'], kinds: ['years', 'stay'] }
};
const KIND = {
  day: ['Day', 'கிழமை'], colour: ['Colour', 'நிறம்'], gem: ['Gem', 'ரத்தினம்'], grain: ['Grain', 'தானியம்'], rasi: ['Rules the rasi', 'ஆளும் ராசி'], nak: ['Nakshatra', 'நட்சத்திரம்'],
  up: ['Uchcham in', 'உச்ச ராசி'], down: ['Neecham in', 'நீச ராசி'], looks: ['Looks at places', 'பார்வை இடங்கள்'], years: ['Dasha', 'தசை'], stay: ['Stays in a rasi', 'ராசியில் தங்கும் காலம்']
};
const KIND_ICON = {
  day: '<rect x="4" y="5.500" width="16" height="14.500" rx="2.500"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>', colour: '<path d="M12 3.500c4 5 6 7.800 6 10.500a6 6 0 0 1-12 0c0-2.700 2-5.500 6-10.500z"/>', gem: '<path d="M7 5h10l4 5-9 10L3 10zM3 10h18M9 10l3 10 3-10"/>', grain: '<path d="M12 21V8M12 8c-2-1.500-2-3.500 0-5 2 1.500 2 3.500 0 5zM12 13c-3 0-4-1.500-4.500-4 2.500 0 4 1 4.500 4zM12 13c3 0 4-1.500 4.500-4-2.500 0-4 1-4.500 4zM12 18c-3 0-4-1.500-4.500-4 2.500 0 4 1 4.500 4zM12 18c3 0 4-1.500 4.500-4-2.500 0-4 1-4.500 4z"/>',
  rasi: '<path d="M4 11l8-7 8 7M6 9.500V20h12V9.500"/>', nak: '<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>', up: '<path d="M12 20V4M5 11l7-7 7 7"/>', down: '<path d="M12 4v16M5 13l7 7 7-7"/>', looks: '<path d="M2.500 12C5 7.500 8.300 5.500 12 5.500s7 2 9.500 6.500c-2.500 4.500-5.800 6.500-9.500 6.500S5 16.500 2.500 12z"/><circle cx="12" cy="12" r="3"/>', years: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', stay: '<path d="M6 3h12M6 21h12M7.500 3c0 5 9 6 9 9s-9 4-9 9M16.500 3c0 5-9 6-9 9s9 4 9 9"/>'
};

const Play = ({ $, $$, L, T, name, store, nakOf }) => {
  const KEYS = Object.keys(P), dlg = $('#playDialog');
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const icon = k => `<svg class="ki" viewBox="0 0 24 24" aria-hidden="true">${KIND_ICON[k]}</svg>`;
  /** Every fact of a planet: {id, k, kind, v}. v is the answer in the current language. */
  function factsOf(k) {
    const p = P[k], out = [], add = (kind, v, n = '') => out.push({ id: `${k}.${kind}${n}`, k, kind, v });
    if (p.day) add('day', T(p.day));
    add('colour', T(p.colour)); add('gem', T(p.gem)); add('grain', T(p.grain));
    p.rules.forEach(r => add('rasi', T(RASI[r]), r));
    nakOf(k).forEach((n, i) => add('nak', T(n), i));
    if (p.exalt) { add('up', T(RASI[p.exalt[0]])); add('down', T(RASI[p.fall])); }
    if (p.looks) add('looks', p.looks);
    add('years', `${Engine.YEARS[k]} ${L('years', 'வருடங்கள்')}`); add('stay', T(p.stay));
    return out;
  }
  const holds = (k, kind, v) => factsOf(k).some(f => f.kind === kind && f.v === v);

  /* ---------- What is learned ---------- */
  let box = store.get('learn', {});
  function mark(id, right) { box[id] = right ? Math.min(3, (box[id] || 0) + 1) : 0; store.set('learn', box); }
  const known = f => (box[f.id] || 0) >= 2;
  const progress = k => { const f = factsOf(k); return [f.filter(known).length, f.length, f.reduce((s, x) => s + Math.min(2, box[x.id] || 0), 0) / f.length / 2, f.filter(x => box[x.id] === 1).length]; };
  let topics = store.get('topics', Object.keys(TOPICS)).filter(t => TOPICS[t]); if (!topics.length) topics = Object.keys(TOPICS);
  const inTopics = f => topics.some(t => TOPICS[t].kinds.includes(f.kind));
  let changed = () => {};

  /* ---------- Shared window ---------- */
  let timers = []; const later = (f, ms) => timers.push(setTimeout(f, ms));
  function open(title, html) {
    timers.forEach(clearTimeout); timers = [];
    dlg.innerHTML = `<div class="bar2"><h2 id="gt" tabindex="-1">${title}</h2><button class="x" data-close aria-label="${L('Close', 'மூடு')}">✕</button></div><div class="game">${html}</div>`;
    $('[data-close]', dlg).onclick = () => dlg.close();
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0; $('#gt').focus({ preventScroll: true });
  }
  dlg.addEventListener('close', () => { timers.forEach(clearTimeout); timers = []; dlg.innerHTML = ''; changed(); });
  function done(title, stars, text, again, extra = '') {
    open(title, `<div class="end"><div class="stars" role="img" aria-label="${L(`${stars} stars out of 3`, `3-ல் ${stars} நட்சத்திரம்`)}">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= stars ? 'on' : ''}" aria-hidden="true"><path d="M12 2.500l2.900 6.300 6.900.8-5.100 4.700 1.400 6.800L12 17.700l-6.100 3.400 1.400-6.800L2.200 9.600l6.900-.8z"/></svg>`).join('')}</div><p class="big">${text}</p><div class="endb"><button class="go" data-again>${L('Play again', 'மீண்டும் விளையாடு')}</button>${extra}<button class="plain" data-stop>${L('Finish', 'முடி')}</button></div></div>`);
    $('[data-again]', dlg).onclick = again; $('[data-stop]', dlg).onclick = () => dlg.close();
  }
  const say = (t, good) => { const e = $('#gsay'); e.className = 'gsay ' + (good ? 'ok' : 'no'); e.innerHTML = t; };
  const buzz = () => { try { navigator.vibrate?.(60); } catch { /* not allowed */ } };

  /* ---------- 1. Feed the planet ---------- */
  function feed(k) {
    const plates = Object.keys(TOPICS).filter(t => topics.includes(t)).map(t => ({ t, facts: factsOf(k).filter(f => TOPICS[t].kinds.includes(f.kind)) })).filter(p => p.facts.length);
    let n = 0, slips = 0;
    const plate = () => {
      const { t, facts } = plates[n], wrong = [];
      for (const f of mix(KEYS.filter(o => o !== k).flatMap(factsOf).filter(f => TOPICS[t].kinds.includes(f.kind)))) if (wrong.length < Math.max(3, 8 - facts.length) && !holds(k, f.kind, f.v) && !wrong.some(w => w.kind === f.kind && w.v === f.v)) wrong.push(f);
      let left = facts.length;
      open(L(`Feed ${name(k)}`, `${name(k)}-க்கு ஊட்டு`), `<p class="soft gtop">${L('Drag or tap what belongs to', 'உரியதை இழுத்து விடுங்கள் அல்லது தொடுங்கள்:')} ${name(k)}. ${plates.length > 1 ? L(`Plate ${n + 1} of ${plates.length}.`, `தட்டு ${n + 1} / ${plates.length}.`) : ''}</p>
        <div class="mouth" style="--g:${Art.GLOW[k]}">${Art.big(k, 150)}</div><ul class="plate" aria-label="${L('Eaten', 'சேர்ந்தவை')}">${facts.map(() => '<li></li>').join('')}</ul><p id="gsay" class="gsay" aria-live="polite">${L(`${left} to find`, `${left} கண்டுபிடிக்க வேண்டும்`)}</p>
        <div class="tray">${mix([...facts, ...wrong]).map(f => `<button class="chip" data-f="${f.id}">${icon(f.kind)}<span><small>${T(KIND[f.kind])}</small>${f.v}</span></button>`).join('')}</div>`);
      // If the tiles don't fit on the screen, a finger must be able to scroll: tap only
      $('.tray', dlg).classList.toggle('taps', dlg.scrollHeight > dlg.clientHeight + 4);
      const mouth = $('.mouth', dlg), all = [...facts, ...wrong];
      const give = b => {
        if (b.disabled) return;
        const f = all.find(x => x.id === b.dataset.f);
        if (f.k === k) {
          b.disabled = true; b.classList.add('eaten'); mark(f.id, true); left--;
          $$('.plate li', dlg)[facts.length - left - 1].innerHTML = `${icon(f.kind)}<span><small>${T(KIND[f.kind])}</small>${f.v}</span>`;
          mouth.classList.remove('yum'); void mouth.offsetWidth; mouth.classList.add('yum');
          say(left ? L(`Yes! ${left} more.`, `ஆம்! இன்னும் ${left}.`) : L('Plate finished!', 'தட்டு காலி!'), true);
          if (!left) later(() => { if (++n < plates.length) plate(); else finish(); }, 1100);
        } else {
          slips++; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); buzz();
          const own = KEYS.filter(o => holds(o, f.kind, f.v)).map(name).join(', ');
          say(L(`Not for ${name(k)}. ${T(KIND[f.kind])}: ${f.v} belongs to ${own}.`, `இல்லை. ${T(KIND[f.kind])} ${f.v}: ${own}.`), false);
        }
      };
      $$('.chip', dlg).forEach(b => dragOr(b, mouth, () => give(b)));
    };
    const finish = () => {
      const [a, b, , half] = progress(k), nx = KEYS[(KEYS.indexOf(k) + 1) % 9];
      done(L(`${name(k)} is full!`, `${name(k)} நிறைந்தார்!`), slips < 2 ? 3 : slips < 6 ? 2 : 1, `${T(HOOK[k])}<br><span class="soft">${a === b ? L(`You know all ${b} facts.`, `${b} விவரமும் தெரியும்.`) : L(`${a} of ${b} facts learned${half ? `, ${half} halfway there. Get them right once more in any game.` : '.'}`, `${b}-ல் ${a} கற்றாயிற்று${half ? `, ${half} பாதி வழியில். எந்த விளையாட்டிலும் இன்னொரு முறை சரியாகச் சொல்லுங்கள்.` : '.'}`)}</span>`, () => feed(k), `<button class="go ghost" data-nx>${L(`Next: ${name(nx)}`, `அடுத்து: ${name(nx)}`)}</button>`);
      $('[data-nx]', dlg).onclick = () => { api.onPlanet(nx); feed(nx); };
    };
    plate();
  }
  /** A tap, Enter key or a drag that ends on the target. */
  function dragOr(b, target, act) {
    let s = null, moved = false;
    b.onclick = () => { if (moved) { moved = false; return; } act(); };
    b.onpointerdown = e => { if (b.disabled || e.button) return; s = [e.clientX, e.clientY]; moved = false; b.setPointerCapture(e.pointerId); };
    b.onpointermove = e => {
      if (!s) return;
      const x = e.clientX - s[0], y = e.clientY - s[1];
      if (!moved && Math.hypot(x, y) < 9) return;
      moved = true; b.classList.add('drag'); b.style.transform = `translate(${x}px,${y}px)`;
      target.classList.toggle('over', over(e));
    };
    const over = e => { const r = target.getBoundingClientRect(); return e.clientX > r.left - 25 && e.clientX < r.right + 25 && e.clientY > r.top - 25 && e.clientY < r.bottom + 25; };
    const end = e => { if (!s) return; s = null; b.classList.remove('drag'); b.style.transform = ''; target.classList.remove('over'); if (moved && e.type === 'pointerup' && over(e)) act(); if (moved) setTimeout(() => { moved = false; }, 0); };
    b.onpointerup = end; b.onpointercancel = end;
  }

  /* ---------- 2. Flip cards ---------- */
  function flip(k, all) {
    // One card a question (two rasis or three nakshatras share a card); cards missed before come first
    const seen = new Set(), deck = mix((all ? KEYS : [k]).flatMap(factsOf).filter(inTopics)).filter(f => !seen.has(f.k + f.kind) && seen.add(f.k + f.kind)).sort((a, b) => (box[a.id] || 0) - (box[b.id] || 0)).slice(0, 10);
    if (!deck.length) return none(k);
    const total = deck.length, missed = new Set(); let right = 0;
    const next = () => {
      if (!deck.length) return done(L('All cards done', 'அட்டைகள் முடிந்தன'), missed.size === 0 ? 3 : missed.size < 4 ? 2 : 1, missed.size ? L(`You knew ${total - missed.size} of ${total} the first time. The others will come back sooner.`, `${total}-ல் ${total - missed.size} முதல் முறையே தெரிந்தது. மற்றவை விரைவில் மீண்டும் வரும்.`) : L('You knew every card the first time.', 'எல்லா அட்டையும் முதல் முறையே தெரிந்தது.'), () => flip(k, all));
      const f = deck[0], same = factsOf(f.k).filter(x => x.kind === f.kind), ans = same.map(x => x.v).join(', ');
      open(L('Flip cards', 'திருப்பு அட்டைகள்'), `<div class="scope" role="group" aria-label="${L('Cards for', 'அட்டைகள்')}"><button class="tab" data-all="" aria-pressed="${!all}">${name(k)}</button><button class="tab" data-all="1" aria-pressed="${all}">${L('All nine', 'ஒன்பதும்')}</button></div>
        <div class="gbar"><i style="width:${right / total * 100}%"></i></div>
        <button class="fcard" style="--g:${Art.GLOW[f.k]}"><span class="face front">${Art.big(f.k, 120)}<b>${name(f.k)}</b><span class="ask">${icon(f.kind)}${T(KIND[f.kind])}?</span><small>${L('Guess, then tap to flip', 'யோசித்துவிட்டுத் தொடுங்கள்')}</small></span><span class="face back" aria-hidden="true">${icon(f.kind)}<small>${name(f.k)}, ${T(KIND[f.kind])}</small><b>${ans}</b></span></button>
        <div class="two2" hidden><button class="go ghost" data-r="">${L('Not yet', 'தெரியவில்லை')}</button><button class="go" data-r="1">${L('I knew it', 'தெரிந்தது')}</button></div>`);
      $$('[data-all]', dlg).forEach(b => b.onclick = () => flip(k, !!b.dataset.all));
      const c = $('.fcard', dlg), row = $('.two2', dlg);
      c.onclick = () => { const on = c.classList.toggle('on'); $('.front', c).setAttribute('aria-hidden', on); $('.back', c).setAttribute('aria-hidden', !on); row.hidden = false; };
      $$('[data-r]', dlg).forEach(b => b.onclick = () => {
        const ok = !!b.dataset.r; deck.shift();
        if (ok) { right++; if (!missed.has(f.id)) same.forEach(x => mark(x.id, true)); } else { missed.add(f.id); same.forEach(x => mark(x.id, false)); deck.splice(Math.min(3, deck.length), 0, f); }
        next();
      });
    };
    next();
  }
  const none = k => { open(name(k), `<p class="big">${L('Traditions differ on these facts for this planet, so there is nothing to play here. Choose another topic.', 'இவரைப் பற்றிய இந்த விவரங்கள் மரபுக்கு மரபு மாறும்; அதனால் விளையாட்டு இல்லை. வேறு தலைப்பைத் தேர்ந்தெடுங்கள்.')}</p>`); };

  /* ---------- 3. Who am I ---------- */
  function who() {
    const order = mix(KEYS).slice(0, 5); let n = 0, points = 0;
    const round = () => {
      const k = order[n], shared = f => KEYS.filter(o => holds(o, f.kind, f.v)).length;
      const facts = factsOf(k).filter(inTopics), kinds = [...new Set(facts.map(f => f.kind))];
      // Shared facts first, giveaways later, and the title last
      const clues = mix(kinds).map(d => mix(facts.filter(f => f.kind === d))[0]).sort((a, b) => shared(b) - shared(a)).slice(0, 4).map(f => ({ id: f.id, h: `${icon(f.kind)}<span><small>${T(KIND[f.kind])}</small>${f.v}</span>` }));
      clues.push({ h: `<span><small>${L('They call me', 'என்னை அழைப்பது')}</small>${T(P[k].role)}</span>` });
      let shown = 1, over = false;
      open(L('Who am I?', 'நான் யார்?'), `<p class="soft gtop">${L(`Planet ${n + 1} of ${order.length}. Fewer clues, more points.`, `கிரகம் ${n + 1} / ${order.length}. குறைந்த குறிப்பு, அதிகப் புள்ளி.`)}</p><ul class="clues">${clues.map((c, i) => `<li${i ? ' hidden' : ''}>${c.h}</li>`).join('')}</ul><button class="plain" data-more>${L('Another clue', 'இன்னொரு குறிப்பு')}</button>
        <p id="gsay" class="gsay" aria-live="polite">${L('Tap the planet', 'கிரகத்தைத் தொடுங்கள்')}</p><div class="nine">${KEYS.map(o => `<button data-o="${o}" style="--g:${Art.GLOW[o]}">${Art.big(o, 64)}<span>${name(o)}</span></button>`).join('')}</div>`);
      const more = () => { if (shown < clues.length) $$('.clues li', dlg)[shown++].hidden = false; $('[data-more]', dlg).hidden = shown >= clues.length; };
      $('[data-more]', dlg).onclick = more;
      $$('[data-o]', dlg).forEach(b => b.onclick = () => {
        if (over) return;
        if (b.dataset.o === k) {
          over = true; points += shown < 3 ? 3 : shown < 5 ? 2 : 1; b.classList.add('win');
          clues.slice(0, shown).forEach(c => c.id && mark(c.id, true));
          say(L(`Yes, I am ${name(k)}!`, `ஆம், நான் ${name(k)}!`), true); $('[data-more]', dlg).hidden = true;
          later(() => { if (++n < order.length) round(); else done(L('You found them all', 'எல்லோரையும் கண்டுபிடித்தீர்கள்'), points > 12 ? 3 : points > 8 ? 2 : 1, L(`${points} of ${order.length * 3} points.`, `${order.length * 3}-ல் ${points} புள்ளி.`), who); }, 1300);
        } else { b.disabled = true; buzz(); more(); say(L(`Not ${name(b.dataset.o)}. Look at the clues again.`, `${name(b.dataset.o)} இல்லை. குறிப்புகளை மீண்டும் பாருங்கள்.`), false); }
      });
    };
    round();
  }

  /* ---------- 4. Memory pairs ---------- */
  let lastKind = null;
  function pairs(want) {
    // One kind of fact a game, and only planets whose answer is theirs alone
    const kinds = ['day', 'colour', 'gem', 'grain', 'rasi', 'nak', 'up', 'down', 'years'].filter(d => topics.some(t => TOPICS[t].kinds.includes(d)));
    const kind = want || mix(kinds.length > 1 ? kinds.filter(d => d !== lastKind) : kinds)[0]; lastKind = kind;
    const chosen = [];
    for (const k of mix(KEYS)) { const f = mix(factsOf(k).filter(x => x.kind === kind))[0]; if (f && chosen.length < 6 && !chosen.some(c => c.v === f.v || holds(c.k, kind, f.v) || holds(k, kind, c.v))) chosen.push(f); }
    const tiles = mix(chosen.flatMap(f => [{ f, planet: true }, { f }])); let up = [], found = 0, tries = 0, lock = false;
    open(L('Memory pairs', 'ஜோடி சேர்'), `<p class="soft gtop">${L('Match each planet. This round:', 'ஒவ்வொரு கிரகத்துக்கும் சேர்க்க வேண்டியது:')} <b>${T(KIND[kind])}</b></p><div class="tiles">${tiles.map((t, i) => `<button class="tile" data-t="${i}" aria-label="${L('Hidden tile', 'மூடிய அட்டை')} ${i + 1}"><span class="in">${t.planet ? `${Art.big(t.f.k, 58)}<b>${name(t.f.k)}</b>` : `${icon(kind)}<b>${t.f.v}</b>`}</span></button>`).join('')}</div><p id="gsay" class="gsay" aria-live="polite">${L('Turn over two tiles', 'இரண்டு அட்டையைத் திருப்புங்கள்')}</p>`);
    const btn = $$('.tile', dlg);
    const label = (i, on) => btn[i].setAttribute('aria-label', on ? (tiles[i].planet ? name(tiles[i].f.k) : tiles[i].f.v) : `${L('Hidden tile', 'மூடிய அட்டை')} ${i + 1}`);
    btn.forEach((b, i) => b.onclick = () => {
      if (lock || up.includes(i) || b.classList.contains('got')) return;
      b.classList.add('on'); label(i, true); up.push(i);
      if (up.length < 2) return;
      tries++; const [x, y] = up, a = tiles[x], c = tiles[y];
      if (a.f === c.f) {
        [x, y].forEach(j => btn[j].classList.add('got')); up = []; found++; mark(a.f.id, true);
        say(`${name(a.f.k)}: ${a.f.v}`, true);
        if (found === chosen.length) later(() => done(L('All pairs found', 'எல்லா ஜோடியும் சேர்ந்தது'), tries <= 10 ? 3 : tries <= 15 ? 2 : 1, L(`${tries} tries for ${chosen.length} pairs.`, `${chosen.length} ஜோடிக்கு ${tries} முயற்சி.`), () => pairs()), 1100);
      } else { lock = true; later(() => { [x, y].forEach(j => { btn[j].classList.remove('on'); label(j, false); }); up = []; lock = false; }, 1100); say(L('Not a pair', 'ஜோடி இல்லை'), false); }
    });
  }

  /* ---------- The part shown on the page ---------- */
  function panel(el, k, onPlanet, onChange) {
    api.onPlanet = onPlanet; changed = onChange;
    const GAMES = [['feed', L(`Feed ${name(k)}`, `${name(k)}-க்கு ஊட்டு`), L('Drag in only what fits', 'உரியதை மட்டும் இழுத்து விடு'), () => (factsOf(k).some(inTopics) ? feed(k) : none(k))], ['flip', L('Flip cards', 'திருப்பு அட்டைகள்'), L('Guess, then turn the card', 'யோசித்து, திருப்பிப் பார்'), () => flip(k, false)], ['who', L('Who am I?', 'நான் யார்?'), L('Find the planet from clues', 'குறிப்பிலிருந்து கண்டுபிடி'), who], ['pairs', L('Memory pairs', 'ஜோடி சேர்'), L('Match planets and facts', 'கிரகமும் விவரமும் சேர்'), () => pairs()]];
    const GI = { feed: '<path d="M4 12a8 8 0 0 0 16 0z"/><path d="M12 9V3M9 5.500L12 3l3 2.500"/>', flip: '<rect x="3.500" y="6" width="11" height="14.500" rx="2"/><path d="M9 3.500h9.500a2 2 0 0 1 2 2V17"/>', who: '<circle cx="12" cy="12" r="9"/><path d="M9.300 9.500a2.700 2.700 0 1 1 4 2.400c-.9.500-1.300 1-1.300 2M12 16.800v.2"/>', pairs: '<rect x="3.500" y="3.500" width="7" height="7" rx="1.500"/><rect x="13.500" y="13.500" width="7" height="7" rx="1.500"/><path d="M13.500 3.500h7v7h-7zM3.500 13.500h7v7h-7z" opacity=".45"/>' };
    el.innerHTML = `<h3>${L('Learn by playing', 'விளையாடிக் கற்போம்')}</h3><p class="soft">${L('What do you want to practise?', 'எதைப் பயிற்சி செய்ய வேண்டும்?')}</p><div class="topics" role="group">${Object.keys(TOPICS).map(t => `<button data-topic="${t}" aria-pressed="${topics.includes(t)}">${T(TOPICS[t].n)}</button>`).join('')}</div>
      <div class="games">${GAMES.map(([g, h, s]) => `<button data-game="${g}"><svg viewBox="0 0 24 24" aria-hidden="true">${GI[g]}</svg><span><b>${h}</b><small>${s}</small></span></button>`).join('')}</div>`;
    $$('[data-topic]', el).forEach(b => b.onclick = () => {
      const t = b.dataset.topic, on = topics.includes(t);
      if (on && topics.length === 1) return;   // always keep one
      topics = on ? topics.filter(x => x !== t) : [...topics, t]; store.set('topics', topics); b.setAttribute('aria-pressed', !on);
    });
    $$('[data-game]', el).forEach(b => b.onclick = GAMES.find(g => g[0] === b.dataset.game)[3]);
  }
  const reset = () => { box = {}; store.set('learn', box); };
  const api = { panel, progress, reset, factsOf, onPlanet: () => {} };
  return api;
};
