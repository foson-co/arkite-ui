"""Round 02 verifier: independent checks on the evidence artefacts.
usage: python3 -I r02-evidence-check.py <evidence dir> <repo index.css> <0.23.1 index.css>
1. 13-charts: every one of the five chart colours (computed here from the
   stylesheet text, not from the harness) is painted as a solid bar whose
   pixel area is proportional to SERIES = 64/48/80/36/56.
2. Raw computed records: element counts, the new track elements, AC-39 recount.
"""
import colorsys, gzip, json, re, sys
from collections import Counter
from PIL import Image

ev, head_css, base_css = sys.argv[1:4]
SERIES = [64, 48, 80, 36, 56]

def block(css, selector):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    m = re.search(r'(^|\n)' + re.escape(selector) + r'\s*\{', css)
    body = css[css.index('{', m.start()) + 1: css.index('}', m.start())]
    return dict((k, v.strip()) for k, v in re.findall(r'(--[\w-]+)\s*:\s*([^;]+);', body))

def rgb(triplet):
    h, s, l = [float(x.strip('%')) for x in triplet.split()]
    r, g, b = colorsys.hls_to_rgb(h / 360, l / 100, s / 100)
    return tuple(round(x * 255) for x in (r, g, b))

def charts(css_path, mode):
    css = open(css_path).read()
    v = block(css, ':root')
    if mode == 'dark':
        v = {**v, **block(css, '.dark')}
    return [rgb(v[f'--chart-{i}']) for i in range(1, 6)]

ok = True
print('== 13-charts pixels (bar card region y<330)')
for build, css in (('baseline', base_css), ('default', head_css), ('violet', base_css)):
    for mode in ('light', 'dark'):
        im = Image.open(f'{ev}/screenshots/{build}/{mode}/13-charts.png').convert('RGB')
        w, h = im.size
        counts = Counter(im.crop((0, 0, w, 330)).getdata())
        row = []
        for i, c in enumerate(charts(css, mode)):
            # allow +-1 per channel for hsl rounding
            n = sum(k for col, k in counts.items() if all(abs(a - b) <= 1 for a, b in zip(col, c)))
            row.append(n)
        unit = [n / s for n, s in zip(row, SERIES)]
        good = min(row) > 5000 and max(unit) / min(unit) < 1.02
        ok &= good
        print(f'  {build}/{mode}: {w}x{h} px per chart-1..5 = {row}  px/percent = {[round(u) for u in unit]}  {"OK" if good else "FAIL"}')

print('== raw records')
rec = {b: json.load(gzip.open(f'{ev}/computed/{b}.json.gz')) for b in ('baseline', 'default', 'violet')}
for b, d in rec.items():
    print(f'  {b}: {len(d)} shots, {sum(len(v) for v in d.values())} elements; 13-charts light/dark = {len(d["light/13-charts"])}/{len(d["dark/13-charts"])}')
tracks = [e for k in ('light/13-charts', 'dark/13-charts') for e in rec['violet'][k] if 'min-h-0' in e.get('cls', '') and 'items-end' in e.get('cls', '')]
print(f'  track elements (class has min-h-0 + items-end) in violet 13-charts: {len(tracks)}; class = {tracks[0]["cls"]!r}')
others = sum(len(v) for k, v in rec['violet'].items() if '13-charts' not in k)
print(f'  elements outside 13-charts: {others} (round 01 total 2572 - 2*49 = {2572 - 98})')

def diff(a, b):
    n = 0; unpaired = 0; per = Counter(); non_card_shadow = 0
    for shot in a:
        ea, eb = a[shot], b.get(shot, [])
        if len(ea) != len(eb) or any(x['tag'] != y['tag'] for x, y in zip(ea, eb)):
            unpaired += 1; continue
        for x, y in zip(ea, eb):
            for i, (p, q) in enumerate(zip(x['s'], y['s'])):
                if p != q:
                    n += 1; per[i] += 1
                    if not (i == 11 and 'bg-card' in x.get('cls', '') and 'rounded-lg' in x.get('cls', '')):
                        non_card_shadow += 1
    return n, unpaired, per, non_card_shadow

n, u, per, bad = diff(rec['baseline'], rec['violet'])
print(f'  baseline vs violet: {n} differences, unpaired shots {u}, by property index {dict(per)}, not a Card box-shadow: {bad}')
ok &= (n == 14 and u == 0 and bad == 0)
n2, u2, per2, _ = diff(rec['baseline'], rec['default'])
print(f'  baseline vs default (control): {n2} differences, unpaired {u2}')
# what the 10 new tracks contribute to the control
tb = [e for k in ('light/13-charts', 'dark/13-charts') for e in rec['baseline'][k] if 'min-h-0' in e.get('cls', '') and 'items-end' in e.get('cls', '')]
td = [e for k in ('light/13-charts', 'dark/13-charts') for e in rec['default'][k] if 'min-h-0' in e.get('cls', '') and 'items-end' in e.get('cls', '')]
print(f'  control differences on the {len(tb)} track elements: {sum(p != q for x, y in zip(tb, td) for p, q in zip(x["s"], y["s"]))} (15333 - 15283 = 50)')
print('RESULT', 'PASS' if ok else 'FAIL')
sys.exit(0 if ok else 1)
