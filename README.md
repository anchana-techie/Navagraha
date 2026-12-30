# நவகிரகம் | Navagraha

See where the nine planets are at any moment, in both **Thirukanitha** and **Vakya** panchangam.

| Tab | What it does |
|---|---|
| Now | Chandran's rasi, the South Indian chart and both panchangams for any date, time and place. Drag the slider or press play over a day, month or year; on "Now" everything follows the real clock. Chart colours show uchcham, aatchi, natpu, samam, pagai and neecham. |
| Palan | How it is for each rasi today (Chandran) and this month (Suriyan, Sevvai, Budhan, Sukran), with chandrashtamam and Sani heads-ups. |
| Palan > The 12 rasis | The 12 rasi figures, each glowing in the colour of its lord. Tap one (here or on any chart) for its lord, nakshatras, planets and paarvai. |
| Dasha | Birth date, time and place give rasi, nakshatra, lagnam and the 120-year dasha, bukthi and antaram, with rings for how much is over. |
| Match | Choose a rasi for the girl and the boy: how well they match and why, how each should act, where they may fight, how today is for both, and heads-ups. Add nakshatras for the 10 porutham, or birth details for the running dasha. |
| Planets > Learn | One page for each topic: rasi order, rasi lords, rasi nakshatras, nakshatra lords, uchcham and neecham, days, colours, grains, gems, persons and relations, occupations. See it all with its shortcut, then choose a planet (or rasi) and tap the answer. Missed planets come back. New topics are added to `TOPIC` in `js/app.js`. |
| Planets | A card for each planet and a quiz, plus friends and enemies with the stories behind them. |

Tamil and English. Works on laptop and phone, and works offline after the first visit.

Install it like an app:
- **Android (Chrome):** tap **Install** at the top, or ⋮ menu > **Install app**.
- **iPhone (Safari):** Share > **Add to Home Screen**.
- **Laptop (Chrome or Edge):** click **Install** at the top.

## Run it
Plain HTML, CSS and JavaScript, with nothing to build. Run `python3 -m http.server` in this folder and open http://localhost:8000.

To publish: repository **Settings > Pages > Deploy from a branch > main, / (root)**.

## Files
- `js/engine.js`: all calculations
- `js/data.js`: every word and traditional fact, in English and Tamil. Edit this to follow your family's tradition.
- `js/words.js`: the readings on the Palan and Match pages, in English and Tamil
- `js/reading.js`: the gocharam and porutham rules
- `js/art.js`: planets, rasi figures and dasha rings
- `img/`: the nine planet pictures
- `js/figures.js`: the 12 rasi figures
- `js/app.js`: the pages
- `sw.js`: offline copy. Raise the number in `CACHE` when files change.

## How the positions are calculated
- **Thirukanitha:** [Astronomy Engine](https://github.com/cosinekitty/astronomy) (MIT), Lahiri ayanamsa, mean Rahu and Ketu. Within half an arc-minute of the Swiss Ephemeris on 300 random dates from 1930 to 2050.
- **Vakya:** Aryabhata-school mean motions with the traditional sakabda corrections and manda and sighra epicycles. It gives the last three Sani peyarchi dates kept at Thirunallar to within 3 days. It is **not** copied from a printed almanac: Chandran's position, and so the Vakya dasha dates, have not been checked against one and are approximate. The Vakya lagnam keeps the real distance between the Sun and the rising point.
- **Dasha:** Vimshottari, with a year of 365.25 days.
- **In the sky now:** worked out from each planet's distance along the zodiac from the rising point.

- **Palan:** the classic good houses from the birth rasi, without vedha.
- **Porutham:** counted from the girl to the boy. Traditions differ on some rules, so totals can be half a point or so away from another calculator.

Tests: `node tests/vakya.js`, `node tests/match.js`, and `node tests/dump.js | python3 tests/compare.py` (needs `pip install pyswisseph`).

## Privacy
Birth details stay in the browser. The only outside request is the place search, which sends the typed place name to [Open-Meteo](https://open-meteo.com/).

Fonts: Dancing Script and Kavivanar for headings and names, Outfit and Catamaran for everything else (SIL Open Font License, see `fonts/LICENSE.txt`).

Rasi figures: Rishabam, Kanni, Magaram and Kumbam were drawn for this app. The other eight are adapted from icons on [game-icons.net](https://game-icons.net) by Lorc, Delapouite and others, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
