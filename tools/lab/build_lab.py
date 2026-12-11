#!/usr/bin/env python3
"""Build the Places Lab test page (dist/lab.html) from tools/lab/lab_src.html.
It inlines the R4 candidate sounds (rd/R4/18_rd_sound.js, rd/R4/18_rd_acoustics.js), Places' current sound events
(the kit's sound section, from src/18_kit.js) and the two R7 device tests (rd/R7/*.html, ids prefixed).
python3 tools/lab/build_lab.py  ->  dist/lab.html (publish it to the Places Lab artifact)."""
import re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
src = (ROOT / 'tools/lab/lab_src.html').read_text()

def script(path):
    s = (ROOT / path).read_text(); return s[s.index('<script>') + 8:s.rindex('</script>')]

def sub(s, old, new):
    assert old in s, 'anchor changed: ' + old[:60]
    return s.replace(old, new, 1)

kit = (ROOT / 'src/18_kit.js').read_text()
a = kit.index('function kitEnv(')
j = kit.index('function kitJet(')
end = kit.index('\n', kit.index('\n', j) + 1)   # kitJet spans two lines
kit_sounds = kit[a:end]

mv = script('rd/R7/multiview.html')
mv = sub(mv, "const $=x=>document.getElementById(x);", "const $=x=>document.getElementById('mv-'+x);")
mv = sub(mv, "finally{$('report').value=lines.join('\\n');b.disabled=false;}",
         "finally{$('report').value=lines.join('\\n');b.disabled=false;try{const r=lines.join('\\n'),m=r.match(/\"medianSeparateMs\":([\\d.]+),\"medianMultiviewMs\":([\\d.]+)/);"
         "$('res').textContent=m?'Done: separate eyes '+m[1]+' ms, multiview '+m[2]+' ms':(/unavailable|Error|failed/.test(r)?'Done: multiview not available here':'Done');window.labHubSave('r7-mv',{report:r});}catch(e){}}")
qp = script('rd/R7/quad-panel.html')
qp = sub(qp, "const $=id=>document.getElementById(id),lines=", "const $=id=>document.getElementById('qp-'+id),lines=")
qp = sub(qp, "function show(){ $('report').value=lines.concat('Clarity: '+$('rating').value).join('\\n');}",
         "function show(){ $('report').value=lines.concat('Clarity: '+$('rating').value).join('\\n');"
         "try{const rt=$('rating').value;if(lines.length>3||rt!=='Not tested')window.labHubSave('r7-qp',Object.assign({report:$('report').value},rt!=='Not tested'?{rating:rt}:{}));}catch(e){}}")

out = src
for k, v in [('RD_SOUND', (ROOT / 'rd/R4/18_rd_sound.js').read_text()), ('RD_ACOUSTICS', (ROOT / 'rd/R4/18_rd_acoustics.js').read_text()),
             ('KIT_SOUNDS', kit_sounds), ('MV', mv), ('QP', qp)]:
    out = sub(out, '/*@' + k + '@*/', v.replace('</script', '<\\/script'))
(ROOT / 'dist').mkdir(exist_ok=True)
(ROOT / 'dist/lab.html').write_text(out)
print('built dist/lab.html', len(out) // 1024, 'KB')
