"""Checks the Thirukanitha engine against the Swiss Ephemeris: pip install pyswisseph; node tests/dump.js | python3 tests/compare.py"""
import sys, json, swisseph as swe
swe.set_sid_mode(swe.SIDM_LAHIRI)
B = [swe.SUN, swe.MOON, swe.MARS, swe.MERCURY, swe.JUPITER, swe.VENUS, swe.SATURN, swe.MEAN_NODE]
K = 'Su Mo Ma Me Ju Ve Sa Ra'.split()
d = lambda a, b: (a - b + 540) % 360 - 180
worst = {k: 0 for k in K + ['asc']}; vk = {k: [] for k in K}; retro = 0
for r in json.load(sys.stdin):
    jd = r['t'] / 864e5 + 2440587.5
    for i, (b, k) in enumerate(zip(B, K)):
        x = swe.calc_ut(jd, b, swe.FLG_MOSEPH | swe.FLG_SIDEREAL | swe.FLG_SPEED)[0]
        worst[k] = max(worst[k], abs(d(r['tk']['lons'][i], x[0]))); vk[k].append(d(r['vk']['lons'][i], x[0]))
        if k != 'Ra' and abs(x[3]) > .01 and (x[3] < 0) != r['tk']['retro'][i]: retro += 1
    a = swe.houses_ex(jd, r['lat'], r['lon'], b'P', swe.FLG_SIDEREAL)[1][0]
    worst['asc'] = max(worst['asc'], abs(d(r['tk']['asc'], a)))
print('Thirukanitha, largest gap in arc-minutes:', {k: round(v * 60, 2) for k, v in worst.items()}, '| wrong retrograde flags:', retro)
print('Vakya minus Thirukanitha, degrees (mean, min, max):', {k: (round(sum(v) / len(v), 2), round(min(v), 2), round(max(v), 2)) for k, v in vk.items()})
assert max(worst.values()) < .03 and retro == 0
