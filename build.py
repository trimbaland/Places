import glob, os
os.makedirs('dist', exist_ok=True)
ui = open('src/00_ui.html', encoding='utf-8').read(); js = ''.join(open(p, encoding='utf-8').read() for p in sorted(glob.glob('src/[0-9][0-9]_*.js')))
assert ui.count('/*__APP__*/') == 1; out = ui.replace('/*__APP__*/', js)
open('dist/app.js', 'w', encoding='utf-8').write(js); open('dist/bar-da-praia.html', 'w', encoding='utf-8').write(out); print('built dist/bar-da-praia.html', len(out.encode()) // 1024, 'KB')
