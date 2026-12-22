# நவகிரகம் | Navagraha

See where the nine planets are at any moment, in both **Thirukanitha** and **Vakya** panchangam.

| Tab | What it does |
|---|---|
| Sky now | The planets over a temple at any date, time and place. The South Indian chart beside it moves too: the gold **La** badge travels round the edge with the lagnam, and planets glide into the next rasi. Drag the slider or press play over a day, month or year. On "Now" everything follows the real clock. |
| Rasi popup | Tap any rasi, on the sky page or a birth chart: its lord and where he is now, nakshatras with their lords, the planets in it (nakshatra, padam, nakshatra lord, friendship) and the planets looking at it. Chart colours show uchcham, aatchi, natpu, samam, pagai and neecham. |
| Dasha bukthi | Birth date, time and place give rasi, nakshatra, lagnam and the 120-year dasha, bukthi and antaram. |
| Planets study | A card for each planet (day, colour, rasis, nakshatras, uchcham, gem, temple and more) and a quiz. |
| Friends and enemies | Tap a planet to see its friends and enemies. Compare any two and read the story behind them. |

Tamil and English. Works on laptop and phone, can be installed, and works offline after the first visit.

## Run it
Plain HTML, CSS and JavaScript, with nothing to build. Run `python3 -m http.server` in this folder and open http://localhost:8000.

To publish: repository **Settings > Pages > Deploy from a branch > main, / (root)**.

## Files
- `js/engine.js`: all calculations
- `js/data.js`: every word and traditional fact, in English and Tamil. Edit this to follow your family's tradition.
- `js/art.js`: planets, temple and sky drawings
- `js/app.js`: the pages
- `sw.js`: offline copy. Raise the number in `CACHE` when files change.

## How the positions are calculated
- **Thirukanitha:** [Astronomy Engine](https://github.com/cosinekitty/astronomy) (MIT), Lahiri ayanamsa, mean Rahu and Ketu. Within half an arc-minute of the Swiss Ephemeris on 300 random dates from 1930 to 2050.
- **Vakya:** Aryabhata-school mean motions with the traditional sakabda corrections and manda and sighra epicycles. It gives the last three Sani peyarchi dates kept at Thirunallar to within 3 days. It is **not** copied from a printed almanac: Chandran's position, and so the Vakya dasha dates, have not been checked against one and are approximate. The Vakya lagnam keeps the real distance between the Sun and the rising point.
- **Dasha:** Vimshottari, with a year of 365.25 days.
- **Sky picture:** planets are placed by their distance along the zodiac from the rising point, so the order and rising or setting are right, but not the exact height.

Tests: `node tests/vakya.js`, and `node tests/dump.js | python3 tests/compare.py` (needs `pip install pyswisseph`).

## Privacy
Birth details stay in the browser. The only outside request is the place search, which sends the typed place name to [Open-Meteo](https://open-meteo.com/).

Font: Arima (SIL Open Font License, see `fonts/LICENSE.txt`).
