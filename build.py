# Build dist/: the page (engine, shared helpers, shared texture library and a place manifest) plus one file per place,
# which the page loads only when that place is picked. New place: add its module numbers to PLACES.
import glob, os, re, json, hashlib, shutil, sys, base64
sys.path.insert(0, 'tools'); from jsdecl import top_level
# The picker's collections (v56): each place sits in one ('sea', 'winter', 'city' or 'grand'; labels in PLACE_GROUPS, 13).
# A new place must be added here too, and given a thumbnail: python3 tools/thumbs.py <id> writes thumbs/<id>.webp (built into
# dist/thumbs.<hash>.js; publish it with the place files).
GROUP = {'paraty': 'sea', 'capri': 'sea', 'santorini': 'sea', 'portocervo': 'sea', 'lyngen': 'winter', 'country': 'winter', 'orient': 'winter',
         'paris': 'city', 'lisbon': 'city', 'exeter': 'city', 'bangkok': 'city', 'library': 'grand', 'riad': 'grand', 'eiffel': 'grand', 'venice': 'grand', 'zermatt': 'winter', 'maldives': 'sea', 'newyork': 'city', 'aurora': 'sea', 'madrid': 'city', 'trombeta': 'city', 'conservatory': 'grand', 'beverly': 'sea', 'kyoto': 'grand', 'margutta': 'city', 'farme': 'sea', 'casuarina': 'sea', 'crimson': 'city', 'prague': 'city', 'keystone': 'city', 'dressing': 'grand', 'versailles': 'grand', 'tuscany': 'grand', 'cappadocia': 'grand', 'mystery': 'sea'}
PLACES = {'paraty': [19, 34, 35, 59], 'paris': [20, 32, 33, 135, 351], 'orient': [21, 30, 31, 138, 139], 'bangkok': list(range(22, 30)) + [360, 361], 'capri': list(range(38, 44)) + [300], 'country': list(range(44, 50)) + [60, 340, 341], 'portocervo': list(range(50, 56)), 'lisbon': list(range(56, 59)), 'santorini': list(range(61, 66)) + [352], 'exeter': list(range(66, 71)), 'lyngen': list(range(71, 76)), 'library': list(range(76, 81)), 'riad': list(range(81, 86)), 'eiffel': [86, 87, 88, 89, 90, 310], 'venice': [91, 92, 93, 94, 95, 350], 'zermatt': [100, 101, 102, 103, 104, 301, 302, 353], 'maldives': [105, 106, 107, 108, 109], 'newyork': [110, 111, 112, 113, 114, 115, 330], 'aurora': [116, 117, 118, 119], 'madrid': [120, 121, 122, 123, 124, 125, 320, 321, 322], 'trombeta': [126, 127, 128, 129, 290, 291, 292, 293, 294, 394, 395], 'conservatory': [130, 131], 'beverly': [166, 167, 168, 169, 170], 'kyoto': [160, 161, 162, 163, 164], 'margutta': list(range(196, 201)), 'farme': [186, 187, 188, 189, 392, 393], 'casuarina': [176, 177, 178, 179, 180, 181], 'crimson': [210, 211, 212, 213, 215, 216, 217], 'prague': [240, 241, 242, 243, 244], 'keystone': [230, 231, 232, 233, 234, 236, 237, 238, 239, 390, 391], 'dressing': [220, 221, 222, 223, 224, 225], 'versailles': [250, 251, 252, 253, 254], 'tuscany': [260, 261, 262, 263, 264], 'cappadocia': list(range(270, 275)) + [276], 'mystery': [400, 401, 402, 403, 404, 405]}
PLACES['farme'] += [380, 381]   # its men on film and the beach round them
# Extra bundles beside a place's own file: 'bake' = its baked light (tools/bake2, 18_bake.js), 'models' = replacement furniture (18_models.js).
# Every src/<N>_<id>_bake_data.js listed in tools/bake2/numbers.json is picked up by itself.
# A bundle that two places list is written once (137: armchairs and a sofa for the library and Venice).
EXTRAS = {'eiffel': {'models': [136]}, 'library': {'models': [137]}, 'venice': {'models': [137]}}
for k, n in json.load(open('tools/bake2/numbers.json')).items():
    if glob.glob(f'src/{n}_*.js'): EXTRAS.setdefault(k, {})['bake'] = [n]
os.makedirs('dist', exist_ok=True); shutil.rmtree('dist/places', ignore_errors=True); os.makedirs('dist/places')
for f in glob.glob('dist/thumbs*'): shutil.rmtree(f) if os.path.isdir(f) else os.remove(f)
ui = open('src/00_ui.html', encoding='utf-8').read(); assert ui.count('/*__APP__*/') == 1
owner = {n: k for k, l in PLACES.items() for n in l}; eng, boot, place = [], [], {k: [] for k in PLACES}
xowner, extra = {}, {}
for k, d in EXTRAS.items():
    for x, l in d.items():
        for n in l: xowner.setdefault(n, []).append((k, x))
# modules are NN_name.js or NNN_name.js (v71: places from 100 up, as 96-98 were the last two-digit numbers free), in number order
for p in sorted(glob.glob('src/[0-9]*_*.js'), key=lambda p: (int(re.match(r'(\d+)_', os.path.basename(p)).group(1)), p)):
    n = int(re.match(r'(\d+)_', os.path.basename(p)).group(1)); src = open(p, encoding='utf-8').read()
    if n in xowner: extra.setdefault(tuple(xowner[n]), []).append(src); continue
    (boot if n == 99 else place[owner[n]] if n in owner else eng).append(src)
WINPROPS = set(json.load(open('tools/winprops.json')))
def varify(src, where):
    # a place file can be run again later in the same page (switching places inside the headset): its top-level
    # const/let become var, which may be declared twice. Returns the new source and the names it declares.
    names, out, last = [], [], 0
    for pos, kw, nm in top_level(src):
        if kw in ('const', 'let', 'var'): names += nm
        if kw in ('const', 'let'): out.append(src[last:pos]); out.append('var'); last = pos + len(kw)
    out.append(src[last:])
    # a class can't become a var, and declaring it twice throws: the place would load once and then never again in the same headset session
    cl = [l[:40] for l in src.split('\n') if l.startswith('class ')]; assert not cl, (where, 'write a top-level class as: const X = class { ... }', cl)
    bad = [n for n in names if n in WINPROPS]; assert not bad, (where, 'top-level names clash with browser globals', bad)
    return ''.join(out), names
files, stubs, pvars, thumbs = {}, [], {}, {}
for k, parts in place.items():
    conv = [varify(x, k) for x in parts]
    # the same name declared in two of a place's files builds and loads, and the later one silently wins (the gym's KG_WT: two men stopped appearing)
    where = {}
    for i, (_, nm) in enumerate(conv):
        for n in set(nm): where.setdefault(n, []).append(i)
    twice = [n for n, l in where.items() if len(l) > 1]; assert not twice, (k, 'top-level names declared in more than one of its files', twice)
    pvars[k] = sorted({n for _, nm in conv for n in nm})
    js = "'use strict';\n" + ''.join(c for c, _ in conv); h = hashlib.sha1(js.encode()).hexdigest()[:8]; fn = f'places/{k}.{h}.js'
    open('dist/' + fn, 'w', encoding='utf-8').write(js); files[k] = fn
    head = re.search(r"defineLoc\(\{(.{0,1600})", js, re.S).group(1)
    val = lambda key: (re.search(key + r": '((?:[^'\\]|\\.)*)'", head) or [None, ''])[1].replace("\\'", "'")
    assert val('id') == k, (k, val('id')); sp = re.search(r"spotIds: \[([^\]]*)\]", js)
    assert k in GROUP, (k, 'add the place to GROUP in build.py')
    th = f'thumbs/{k}.webp'
    if os.path.exists(th): thumbs[k] = 'data:image/webp;base64,' + base64.b64encode(open(th, 'rb').read()).decode()
    else: print('note: no thumbnail for', k, '(python3 tools/thumbs.py', k + ')')
    stubs.append({'id': k, 'name': val('name'), 'short': val('short'), 'brand': val('brand'), 'blurb': val('blurb'), 'spotIds': re.findall(r"'([^']+)'", sp.group(1)) if sp else [], 'stub': True, 'group': GROUP[k]})
xfiles = {}
for own, parts in extra.items():
    k, x = own[0] if len(own) == 1 else ('shared', own[0][1]); js = "'use strict';\n" + ''.join(varify(p, k + '-' + x)[0] for p in parts); h = hashlib.sha1(js.encode()).hexdigest()[:8]; fn = f'places/{k}-{x}.{h}.js'
    open('dist/' + fn, 'w', encoding='utf-8').write(js)
    for k, x in own: xfiles.setdefault(k, {})[x] = fn
# photo models (18_photo_models.js): models/<id>.js, one file each, loaded by the places that list them in tools/models/photo_places.json
PHOTO_USE, pfiles = {k: v for k, v in json.load(open('tools/models/photo_places.json')).items() if k in PLACES}, {}
PM_REF = {k: v['share'] for k, v in json.load(open('tools/models/photo.json')).items() if v.get('share')}
for l in PHOTO_USE.values(): l += [r for r in dict.fromkeys(PM_REF[i] for i in l if i in PM_REF) if r not in l]
for i in sorted({i for l in PHOTO_USE.values() for i in l}):
    js = open(f'models/{i}.js', encoding='utf-8').read(); pfiles[i] = fn = f'places/m-{i}.{hashlib.sha1(js.encode()).hexdigest()[:8]}.js'; open('dist/' + fn, 'w', encoding='utf-8').write(js)
# the shared image library (18_shared_art.js): art/<sheet>.js, loaded by the places that list them in tools/art/places.json
ART_USE = {k: v for k, v in json.load(open('tools/art/places.json')).items() if k in PLACES}; afiles = {}
for i in sorted({i for l in ART_USE.values() for i in l}):
    js = open(f'art/{i}.js', encoding='utf-8').read(); afiles[i] = fn = f'places/a-{i}.{hashlib.sha1(js.encode()).hexdigest()[:8]}.js'; open('dist/' + fn, 'w', encoding='utf-8').write(js)
# posters (v126): posters/<id>.webp (tools/posters.py), a tall picture of each place for the front page, the loading screens and the headset menu;
# one script each, loaded when that place is shown big
qfiles = {}
for k in place:
    if os.path.exists(f'posters/{k}.webp'):
        js = 'placePoster(' + json.dumps(k) + ', ' + json.dumps('data:image/webp;base64,' + base64.b64encode(open(f'posters/{k}.webp', 'rb').read()).decode()) + ');\n'; qfiles[k] = fn = f'places/p-{k}.{hashlib.sha1(js.encode()).hexdigest()[:8]}.js'; open('dist/' + fn, 'w').write(js)
    else: print('note: no poster for', k, '(python3 tools/posters.py', k + ')')
# people on film (18_films.js): films/<id>.js, asked for by the place itself (Bangkok's men)
ffiles = {}
for p in sorted(glob.glob('films/*.js')):
    i = os.path.basename(p)[:-3]; js = open(p, encoding='utf-8').read(); ffiles[i] = fn = f'places/f-{i}.{hashlib.sha1(js.encode()).hexdigest()[:8]}.js'; open('dist/' + fn, 'w', encoding='utf-8').write(js)
# recorded music (18_score.js): music/<id>.js, one track each, loaded when a place is about to play it. music/tracks.json: title, artist, licence; music/places.json: who plays what
TRACKS = json.load(open('music/tracks.json')); SCORE_USE = {k: v for k, v in json.load(open('music/places.json')).items() if k in PLACES}; tfiles = {}
for i in sorted({i for v in SCORE_USE.values() for l in v.values() if isinstance(l, list) for i in l if isinstance(i, str)}):
    js = open(f'music/{i}.js', encoding='utf-8').read(); tfiles[i] = fn = f'places/t-{i}.{hashlib.sha1(js.encode()).hexdigest()[:8]}.js'; open('dist/' + fn, 'w', encoding='utf-8').write(js)
TRACKS = {i: {k: x for k, x in TRACKS[i].items() if k in ('t', 'by', 'lic', 'url', 'bpm', 'beat')} for i in tfiles}
# music/store.json: file name -> its id in the artifact's asset store (the tracks don't fit in the artifact's 256 MiB of files); a track that isn't there yet still plays from its file
STORE = json.load(open('music/store.json')); TRACK_STORE = {i: STORE[fn[7:]] for i, fn in tfiles.items() if fn[7:] in STORE}
# the engine's own global bindings, so a place can be unloaded and the engine reset to how it was before any place ran
engsrc = ''.join(eng); lets, consts, fns = [], [], []
for _, kw, nm in top_level(engsrc):
    (lets if kw in ('let', 'var') else consts if kw == 'const' else fns if 'function' in kw else []).extend(nm)
gen = ('// ---------- generated by build.py: the engine\'s global bindings (see 15_xr_switch) ----------\n'
       'const __ENG = ' + json.dumps({'lets': lets, 'consts': consts, 'fns': fns}) + ';\n'
       'function __engGet() { return { ' + ', '.join(f'{n}: (typeof {n} === "undefined" ? undefined : {n})' for n in lets + consts) + ' }; }\n'
       'function __engSetLets(s) { ' + ' '.join(f'if ("{n}" in s) {n} = s.{n};' for n in lets) + ' }\n'
       'const PLACE_VARS = ' + json.dumps(pvars) + ';\n')
# the pictures for the picker: one script of data URLs, loaded after the place (or when a picker opens). A script, not image
# files: images from another origin would taint the headset panel's canvas, and a tainted canvas can't become a texture.
tj = 'placeThumbs(' + json.dumps(thumbs) + ');\n'; tf = f'thumbs.{hashlib.sha1(tj.encode()).hexdigest()[:8]}.js'; open('dist/' + tf, 'w').write(tj)
manifest = '// ---------- the places: each one loads from its own file when it is picked ----------\nconst PLACE_FILES = ' + json.dumps(files) + ';\nconst PLACE_EXTRAS = ' + json.dumps(xfiles) + ';\nconst PHOTO_FILES = ' + json.dumps(pfiles) + ';\nconst PHOTO_USE = ' + json.dumps(PHOTO_USE) + ';\nconst ART_FILES = ' + json.dumps(afiles) + ';\nconst ART_USE = ' + json.dumps(ART_USE) + ';\nconst FILM_FILES = ' + json.dumps(ffiles) + ';\nconst TRACK_FILES = ' + json.dumps(tfiles) + ';\nconst TRACK_STORE = ' + json.dumps(TRACK_STORE) + ';\nconst TRACKS = ' + json.dumps(TRACKS, ensure_ascii=False) + ';\nconst SCORE_USE = ' + json.dumps(SCORE_USE) + ';\nconst THUMB_FILE = ' + json.dumps(tf) + ';\nconst POSTER_FILES = ' + json.dumps(qfiles) + ';\n' + ''.join('defineLoc(' + json.dumps(s, ensure_ascii=False) + ');\n' for s in stubs)
js = engsrc + gen + manifest + ''.join(boot)
ui = ui.replace('__MARCELLUS__', base64.b64encode(open('app/marcellus.woff2', 'rb').read()).decode())   # the display face (Marcellus, SIL Open Font License)
open('dist/app.js', 'w', encoding='utf-8').write(js); open('dist/bar-da-praia.html', 'w', encoding='utf-8').write(ui.replace('/*__APP__*/', js))
print('built dist/bar-da-praia.html', len(js.encode()) // 1024, 'KB;', tf, len(tj) // 1024, 'KB;', ', '.join(f"{k} {os.path.getsize('dist/' + f) // 1024} KB" for k, f in files.items()))
# ---------- the installable offline app (v58): dist/index.html + manifest + service worker + icons, for a static host ----------
# The artifact viewer refuses service workers, so the artifact can't work offline. The same build, served from any static HTTPS
# host (Cloudflare Pages builds this repo: build command `python3 build.py`, output `dist`), installs from the Quest Browser
# and keeps every place, three.js and the pictures in its cache. Same page as the artifact apart from three.js served locally,
# the manifest and the worker. The worker's version is a hash of every file it caches, so a new build replaces the old cache.
CDN3 = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
page = open('dist/bar-da-praia.html', encoding='utf-8').read(); assert page.count(CDN3) == 1 and page.count('</head>') == 1 and page.count('</body>') == 1
shutil.copy('vendor/three.min.js', 'dist/three.min.js')
for n in ('icon-192.png', 'icon-512.png', 'icon-maskable-512.png'): shutil.copy('app/' + n, 'dist/' + n)
json.dump({'name': 'Places', 'short_name': 'Places', 'description': 'Explorable places to sit in, in VR or on a phone. Works offline once installed.',
           'id': './', 'start_url': './', 'scope': './', 'display': 'standalone', 'orientation': 'any', 'background_color': '#0d1324', 'theme_color': '#0d1324',
           'icons': [{'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
                     {'src': 'icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, open('dist/manifest.webmanifest', 'w'), indent=1)
head = ('<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0d1324"><link rel="icon" href="icon-192.png">'
        '<link rel="apple-touch-icon" href="icon-192.png"><meta name="mobile-web-app-capable" content="yes">\n</head>')
reg = ('<script>/* offline app (v58) */ if (\'serviceWorker\' in navigator && window.isSecureContext) { window.__APP = true;\n'
       '  navigator.serviceWorker.addEventListener(\'message\', e => { const m = e.data || {}; if (m.type === \'places-cached\') { try { localStorage.setItem(\'places-offline\', m.v); } catch (x) { }\n'
       '    if (typeof toast === \'function\') toast(m.first ? \'Saved for offline: every place now works without Wi-Fi\' : \'Updated: the newest version is saved for offline\'); } });\n'
       '  addEventListener(\'load\', () => navigator.serviceWorker.register(\'sw.js\').catch(() => { })); }</script>\n</body>')
app = page.replace(CDN3, '<script src="three.min.js"></script>').replace('</head>', head).replace('</body>', reg)
open('dist/index.html', 'w', encoding='utf-8').write(app)
cache = ['./', 'three.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', tf] + sorted(files.values()) + sorted({f for d in xfiles.values() for f in d.values()}) + sorted(pfiles.values()) + sorted(afiles.values()) + sorted(ffiles.values())   # a set: a shared bundle listed twice makes cache.addAll refuse the whole list
hv = hashlib.sha1()
for f in ['index.html'] + cache[1:]: hv.update(f.encode()); hv.update(open('dist/' + f, 'rb').read())
ver = hv.hexdigest()[:10]
sw = '''// Places offline worker (v58), written by build.py. Caches the page, three.js, the pictures and every place at install;
// the page itself comes from the network when there is one (so a new build shows), otherwise from the cache.
const V = 'places-' + %s, FILES = %s;
self.addEventListener('install', e => e.waitUntil((async () => {
  const first = !(await caches.keys()).some(k => k.startsWith('places-'));
  const c = await caches.open(V); await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  await self.skipWaiting();
  for (const w of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) w.postMessage({ type: 'places-cached', v: V, first });
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('places-') && k !== V) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(V), net = fetch(r).then(res => { if (res.ok && !res.redirected) c.put('./', res.clone()); return res; });
      // offline or a slow connection: the cached page after 2.5 s (or at once if the network fails)
      const cached = c.match('./'), late = new Promise(res => setTimeout(res, 2500)).then(() => cached);
      try { return await Promise.race([net, late.then(m => m || net)]); } catch (x) { return (await cached) || Response.error(); }
    })());
    return;
  }
  // recorded music is too big to fetch in advance: each track is kept once it has been played, across builds (its name holds its hash)
  if (r.url.includes('/places/t-')) { e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const k = res.clone(); caches.open('music').then(c => c.put(r, k)).catch(() => { }); } return res; }))); return; }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(m => m || fetch(r)));
});
''' % (json.dumps(ver), json.dumps(cache))
open('dist/sw.js', 'w').write(sw)
open('dist/_headers', 'w').write('/sw.js\n  Cache-Control: no-cache\n/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/places/*\n  Cache-Control: public, max-age=31536000, immutable\n/thumbs.*\n  Cache-Control: public, max-age=31536000, immutable\n')
print('built the offline app: dist/index.html, sw.js', ver, '(' + str(len(cache)) + ' files, ' + str(sum(os.path.getsize('dist/' + (f if f != './' else 'index.html')) for f in cache) // 1048576) + ' MB)')
