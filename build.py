# Build dist/: the page (engine, shared helpers, shared texture library and a place manifest) plus one file per place,
# which the page loads only when that place is picked. New place: add its module numbers to PLACES.
import glob, os, re, json, hashlib, shutil
PLACES = {'paraty': [19, 34, 35], 'paris': [20, 32, 33], 'orient': [21, 30, 31], 'bangkok': list(range(22, 30)), 'capri': list(range(38, 44)), 'country': list(range(44, 50)), 'portocervo': list(range(50, 56)), 'lisbon': list(range(56, 59))}
os.makedirs('dist', exist_ok=True); shutil.rmtree('dist/places', ignore_errors=True); os.makedirs('dist/places')
ui = open('src/00_ui.html', encoding='utf-8').read(); assert ui.count('/*__APP__*/') == 1
owner = {n: k for k, l in PLACES.items() for n in l}; eng, boot, place = [], [], {k: [] for k in PLACES}
for p in sorted(glob.glob('src/[0-9][0-9]_*.js')):
    n = int(os.path.basename(p)[:2]); src = open(p, encoding='utf-8').read()
    (boot if n == 99 else place[owner[n]] if n in owner else eng).append(src)
files, stubs = {}, []
for k, parts in place.items():
    js = "'use strict';\n" + ''.join(parts); h = hashlib.sha1(js.encode()).hexdigest()[:8]; fn = f'places/{k}.{h}.js'
    open('dist/' + fn, 'w', encoding='utf-8').write(js); files[k] = fn
    head = re.search(r"defineLoc\(\{(.{0,1600})", js, re.S).group(1)
    val = lambda key: (re.search(key + r": '((?:[^'\\]|\\.)*)'", head) or [None, ''])[1]
    assert val('id') == k, (k, val('id')); sp = re.search(r"spotIds: \[([^\]]*)\]", js)
    stubs.append({'id': k, 'name': val('name'), 'short': val('short'), 'brand': val('brand'), 'blurb': val('blurb'), 'spotIds': re.findall(r"'([^']+)'", sp.group(1)) if sp else [], 'stub': True})
manifest = '// ---------- the places: each one loads from its own file when it is picked ----------\nconst PLACE_FILES = ' + json.dumps(files) + ';\n' + ''.join('defineLoc(' + json.dumps(s, ensure_ascii=False) + ');\n' for s in stubs)
js = ''.join(eng) + manifest + ''.join(boot)
open('dist/app.js', 'w', encoding='utf-8').write(js); open('dist/bar-da-praia.html', 'w', encoding='utf-8').write(ui.replace('/*__APP__*/', js))
print('built dist/bar-da-praia.html', len(js.encode()) // 1024, 'KB;', ', '.join(f"{k} {os.path.getsize('dist/' + f) // 1024} KB" for k, f in files.items()))
