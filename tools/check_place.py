#!/usr/bin/env python3
# Cheap static pre-check for a place, in seconds, before the 5-15 minute renders. Catches the mistakes outside builders keep
# making: an incomplete defineLoc, spots that don't exist, lights created at runtime, a place that is only a sketch.
# usage: python3 tools/check_place.py <id>      exit code 1 if any ERROR (WARN does not fail)
# It reads source only (no browser). Passing it means "worth rendering", not "good": the renders and tools/budget.py decide that.
import re, sys, glob, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pid = sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__)
build = open(os.path.join(ROOT, 'build.py'), encoding='utf-8').read()
PLACES = eval(re.search(r"^PLACES = (\{.*\})$", build, re.M).group(1), {'list': list, 'range': range})
if pid not in PLACES: sys.exit('ERROR: %s is not in PLACES in build.py' % pid)
files = []
for n in PLACES[pid]:
    files += sorted(glob.glob(os.path.join(ROOT, 'src', '%d_*.js' % n)))
code_files = [f for f in files if 'tex_data' not in f and 'photo_data' not in f]
src = {f: open(f, encoding='utf-8').read() for f in code_files}
allsrc = '\n'.join(src.values())
errs, warns, notes = [], [], []
E = errs.append; W = warns.append

# 1. size: finished places are 55 KB (Aurora) to 230 KB (Eiffel suite) of code, not counting texture data
kb = len(allsrc) // 1024
notes.append('code: %d KB in %d modules (finished places: 55-230 KB)' % (kb, len(code_files)))
if kb < 40: E('only %d KB of code: this is a sketch, not a place (finished places are 55-230 KB)' % kb)
elif kb < 55: W('only %d KB of code; the smallest finished place (SS Aurora) is 56 KB' % kb)

# 2. the defineLoc block
m = re.search(r"defineLoc\(\{", allsrc)
if not m: E('no defineLoc({...}) found'); dl = ''
else:
    i = m.end(); depth = 1
    while depth and i < len(allsrc):
        c = allsrc[i]; depth += (c in '{[(') - (c in '}])'); i += 1
    dl = allsrc[m.end():i]
def has(k): return re.search(r'(^|[\s,{])(get\s+)?%s\s*[:(]' % re.escape(k), dl) is not None
for k in ['id', 'name', 'blurb', 'lat', 'lon', 'tz', 'bearing', 'doy', 'startHour', 'spots', 'start', 'walkable', 'nav', 'site', 'envPost', 'stages']:
    if not has(k): E("defineLoc has no '%s' (copy a finished place's defineLoc: src/119_au_life.js, src/115_ny_life.js)" % k)
for k in ['update', 'surfaceY', 'plights', 'turnDown', 'timeChips', 'xrTimes', 'soundInit', 'soundUpdate', 'weather', 'plan']:
    if not has(k): W("defineLoc has no '%s' (every finished place has it, or a reason not to)" % k)
if not has('rooms') and not has('site'): W('no rooms: interiors take daylight from LOC.rooms')

# 3. spots exist and match spotIds
ids = re.findall(r"id\s*:\s*'([\w-]+)'", allsrc)
mm = re.search(r"spotIds\s*:\s*\[([^\]]*)\]", dl)
sp = re.findall(r"'([\w-]+)'", mm.group(1)) if mm else []
if not sp: E('spotIds is empty or missing')
for s in sp:
    if ids.count(s) < 1 or not re.search(r"id\s*:\s*'%s'" % re.escape(s), allsrc):
        E("spotIds names '%s' but no spot with id:'%s' is built (a spots() function must return it)" % (s, s))
if sp and not re.search(r"p\s*:\s*\[", allsrc): E('no spot has a position p:[x,z]')
if sp and not re.search(r"seat\s*:\s*true", allsrc): W('no seat spots (seat:true with y: the eye height): the headset needs seats')
if sp and len(sp) < 5: W('only %d spots; finished places have 6-11' % len(sp))
if sp and re.search(r"id\s*:\s*'%s'[^}]*seat\s*:\s*true" % re.escape(sp[0]), allsrc): W('the first spot is a seat: put a standing spot first (test.py checks route from it)')

# 4. lights: never created or toggled after load
for f, t in src.items():
    for mo in re.finditer(r"new THREE\.(Point|Spot|Directional)Light", t):
        pre = t[:mo.start()]
        fn = re.findall(r"function\s+(\w+)", pre)
        fn = fn[-1] if fn else '?'
        line = t.count('\n', 0, mo.start()) + 1
        if re.search(r"envpost|update|tick|frame", fn, re.I) or re.search(r"if\s*\(\s*!\s*\w+\.\w+\s*\)\s*\{[^}]*$", pre[-200:]):
            E('%s:%d new THREE.*Light inside %s(): a light added after load recompiles every lit shader (a headset freeze). Create it at build time with intensity 0.' % (os.path.basename(f), line, fn))
    if re.search(r"\.visible\s*=\s*(on|dark|night|day|\w+\s*>)", t) and re.search(r"[Ll]ight\w*\.visible\s*=", t):
        W('%s: a light\'s .visible is toggled; use intensity = 0 instead' % os.path.basename(f))
npl = len(re.findall(r"new THREE\.PointLight", allsrc)) + len(re.findall(r"\bPL\.\w+\s*=|plights\s*:", allsrc)) * 0
if len(re.findall(r"new THREE\.PointLight", allsrc)) > 6: W('more than 6 point lights are created; the cap is 6 for the whole place')

# 4b. builders take material OBJECTS (MATS.name, M.name), not names: B.add(geo, 'mdStone', ...) crashes the boot ("reading 'tile'")
names = set(re.findall(r"\b(?:stdMat|texMat|kitTM|TM|S)\(\s*'(\w+)'", allsrc)) | set(re.findall(r"\bMATS\[\s*'(\w+)'\s*\]\s*=", allsrc))
for f, t in src.items():
    for ln, line in enumerate(t.split('\n'), 1):
        if re.match(r"\s*(//|\*)", line) or re.search(r"hitBox\(|\.build\(", line) or not re.search(r"\.add\(|\w*Box\(|\bP\(", line): continue
        for nm in names:
            if re.search(r",\s*'%s'\s*[,)]" % re.escape(nm), line) and not re.search(r"MATS\[|\b(stdMat|texMat|kitTM|TM|S)\(\s*'%s'" % re.escape(nm), line):
                E("%s:%d material '%s' passed by name: builders (SB.add, mdBox-style helpers) need the material object (MATS.%s). The place will not boot." % (os.path.basename(f), ln, nm, nm)); break

# 5. the things that make a place real, not boxes
boxy = len(re.findall(r"\b(\w+Box|boxG)\(", allsrc)); kit = len(re.findall(r"\bkit(Shrub|Bouquet|Flowers|Orchid|Kentia|PillowG|Fold|Lamp|Chair|RoundTable|Fire|Mirror)\b", allsrc))
notes.append('box calls: %d, kit furniture/plant calls: %d' % (boxy, kit))
if kit == 0: W('no kit furniture or 3-D plants used (kitShrub, kitBouquet, kitPillowG, kitLamp, kitChair...): close-up things must not be boxes')
if not re.search(r"kitTD|turnDown", allsrc): W('no turn-down (LOC.turnDown / kitTD): nights must be soft and cosy')
if not re.search(r"soundInit|sndInit|kitBell|kitGull|kitSiren|kitMoped|kitDog", allsrc): W('no sound at all: add a layered soundscape (soundInit/soundUpdate/soundTick)')
if not re.search(r"startHour|SUNSET_H", allsrc): W('no start time tied to the sun')
if not re.search(r"Band|band|panorama|cards?|Card", allsrc): W('no photo bands or cut-out cards for far scenery')
if not os.path.exists(os.path.join(ROOT, 'thumbs', pid + '.webp')): W('no picker thumbnail: python3 tools/thumbs.py %s' % pid)
if not re.search(r"'%s'" % pid, re.search(r"^GROUP = \{.*?\}", build, re.M | re.S).group(0)): E('not in GROUP in build.py')

print('check_place %s' % pid)
for n in notes: print('  note ', n)
for w in warns: print('  WARN ', w)
for e in errs: print('  ERROR', e)
print('%d error(s), %d warning(s)' % (len(errs), len(warns)))
sys.exit(1 if errs else 0)
