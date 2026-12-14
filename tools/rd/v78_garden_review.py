"""Make an offline comparison directly from frames saved by v78_garden_ab.py."""
import base64, json, sys
from pathlib import Path
from html import escape

ROOT=Path(__file__).resolve().parents[2]
DIR=ROOT/'rd/v78-pass/evidence/garden-lite'

def build(out, directory=DIR):
    m=json.loads((directory/'manifest.json').read_text())
    assert m['status']=='complete' and m['restore'] and not m['errors']
    assert len(m['pairs'])==8 and len(m['sheets'])==20 and len(m['motion'])==8
    def data(frame):
        path=directory/frame['path']
        assert path.suffix=='.webp' and path.parent==directory
        return 'data:image/webp;base64,'+base64.b64encode(path.read_bytes()).decode()
    scenes={}
    for r in m['pairs']:
        key=f"garden-{r['width']}-{r['view']}-{round(r['pose']['hour'])}"
        scenes[key]=[data(r[k]) for k in ['original','pilot']]
    for r in m['sheets']:
        key=f"{r['species']}-{r['width']}-{r['range']}-{int(r['rad'])}"
        scenes[key]=[data(r[k]) for k in ['live','pilot','prior']]
    assert len(scenes)==28
    info=m['install']
    numbers=(f"{info['originalTriangles']:,} → {info['triangles']:,} triangles · 2 → {info['batches']} draws"
             f" · {info['textureBytes']/1048576:.2f} MiB of extra textures")
    html=TEMPLATE.replace('__NUMBERS__',escape(numbers)).replace('__DATA__',json.dumps(scenes,separators=(',',':')))
    out.write_text(html,encoding='utf8')
    print('Built',out.name,out.stat().st_size,'bytes')

TEMPLATE="""<!doctype html>
<html lang="en-GB">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#121d1a">
<title>Places · The Riad garden</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#121d1a;color:#f4f0e6;font:16px/1.45 system-ui, sans-serif}
main{max-width:960px;margin:auto;padding:18px clamp(14px,4vw,32px) 40px}
header,nav,.buttons,.meta,.end{display:flex;align-items:center;justify-content:space-between;gap:8px}
header{font-size:11px;font-weight:650;letter-spacing:2px;color:#debe8a;text-transform:uppercase}
header span{letter-spacing:1px;color:#bbc8c1;font-weight:500}
h1{font:normal clamp(31px,6.4vw,50px)/1.08 Georgia,serif;letter-spacing:-1px;margin:13px 0 18px}
nav,.buttons{padding:4px;background:#23332e;border-radius:14px;gap:3px}
button,select{font:inherit;font-size:14px;color:#d9e2de;border:0;background:none;cursor:pointer;border-radius:10px;min-height:43px;padding:5px 9px}
button{flex:1;font-weight:600;touch-action:manipulation}button[aria-pressed=true]{background:#eee6d6;color:#14231e}
button:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #f1b872;outline-offset:1px}
.meta{margin:11px 0}.meta select{background:#1b2b25;border:1px solid #45594f;max-width:54%;padding-right:6px}
figure{margin:0;position:relative;width:100%;background:#243630;border-radius:12px;overflow:hidden;isolation:isolate;aspect-ratio:4/3;align-self:center}
figure.portrait{aspect-ratio:412/860;max-width:min(100%,29svh);margin:auto}
figure img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:contain;user-select:none;pointer-events:none}
#before{clip-path:inset(0 calc(100% - var(--pos)) 0 0)}
#divider{width:2px;background:white;height:100%;position:absolute;left:var(--pos);transform:translateX(-1px);box-shadow:0 0 3px #0006;pointer-events:none}
#divider b{position:absolute;top:56%;left:50%;transform:translate(-50%,-50%);border-radius:50%;background:#fffaf0;color:#15251f;display:grid;place-items:center;width:39px;height:39px;box-shadow:0 2px 9px #0006;font-size:19px}
#split{appearance:none;-webkit-appearance:none;position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}
#split::-webkit-slider-thumb{appearance:none;width:1px;height:100%}
#split::-moz-range-thumb{width:1px;height:100%}
figure:focus-within{outline:2px solid #f1b872;outline-offset:2px}
.badge{position:absolute;top:10px;font-size:12px;font-weight:600;background:#0d1816dd;border-radius:5px;padding:5px 9px;pointer-events:none}
#left{left:9px}#right{right:9px}
p{margin:12px 0;color:#d2ddd7;font-size:15px}small{font-size:12px;color:#b5c7bd}
.end{flex-wrap:wrap;margin:10px 0 6px}.end button{border:1px solid #52675c;flex:0 1 auto;min-height:44px;font-size:13px;padding:6px 10px}
.end button[aria-pressed=true]{background:#debe8a}
.buttons{margin-top:12px}
details{border-top:1px solid #3c4e46;margin-top:18px;padding-top:13px}
summary{cursor:pointer;color:#debe8a;font-weight:600;font-size:14px}
[hidden]{display:none!important}
@media(max-width:375px){main{padding:13px 10px}button,select{font-size:13px;padding:5px 6px}.end button{padding:5px 7px}.meta{gap:4px}}
@media(min-width:760px){main{padding-top:28px}.meta{justify-content:flex-start;gap:15px}.meta select{min-width:185px}nav{max-width:460px}.buttons{max-width:480px}figure{max-height:67vh;max-width:89.33vh;margin:auto}figure.portrait{max-width:32vh}.end{justify-content:flex-start}}
</style>
<main>
<header>Places &nbsp; / &nbsp; Marrakech <span>v78 · R&amp;D</span></header>
<h1>The Riad garden</h1>
<nav aria-label="Subject"><button data-sub="garden">The garden</button><button data-sub="olive">Olive</button><button data-sub="orange">Orange</button></nav>
<div class="meta">
<select id="view" aria-label="View"></select>
<select id="format" aria-label="Render format"><option value="960">Wide · 960×720</option><option value="412">Phone · 412×860</option></select>
</div>
<figure id="stage" style="--pos:50%">
<img id="after" alt="Revised 3D tree trial"><img id="before" alt="Existing garden">
<span class="badge" id="left">Live design</span><span class="badge" id="right">Trial</span>
<span id="divider"><b aria-hidden="true">↔</b></span>
<input type="range" min="0" max="100" value="50" id="split" aria-label="Share of the original visible">
</figure>
<div class="buttons" aria-label="Comparison mode"><button data-pos="100" id="onlyOld">Original</button><button data-pos="50">Split</button><button data-pos="0">Trial</button></div>
<div class="end" id="angleRow" hidden>
  <button data-angle="0">Front</button><button data-angle="2">Side</button><button data-angle="4">Back</button>
</div>
<div class="end"><small>Drag across the picture or tap a view.</small><button id="previous" hidden>Compare earlier trial</button></div>
<p id="caption" aria-live="polite"></p>
<details><summary>How the comparison was made</summary>
<p>These are matched renders from Places v78 in a software browser. Both sides use the same camera, light and time. The full garden uses the actual tree placements. The isolated views use 3 m trees and even lighting so you can check the shape from different angles at 15 m. A 5 m close-up may crop the edge of the tree.</p>
<p>The four olives and ten orange trees share three material batches. The nearby pots, the palms and the distant skyline stay as they were.</p>
<p>__NUMBERS__.</p>
<p>The wide view approximates headset pixel density. The portrait view uses phone framing. These images can’t tell you how smooth the scene feels on a Quest 3S or Galaxy S24.</p>
</details>
</main>
<script>
const frames=__DATA__;
const el=id=>document.getElementById(id), buttons=k=>Array.from(document.querySelectorAll('[data-'+k+']'));
let sub='garden',angle='0',previous=false;
const view=el('view'),format=el('format'),split=el('split');
function press(k,v){buttons(k).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[k]===v)))}
function reveal(n){
  n=Number(n);split.value=n;el('stage').style.setProperty('--pos',n+'%');
  el('divider').hidden=n===0||n===100;el('left').hidden=n<32;el('right').hidden=n>68;
  split.setAttribute('aria-valuetext',n+'% '+el('left').textContent+', '+(100-n)+'% trial');
  press('pos',n===100?'100':n===0?'0':'50');
}
function render(){
  const garden=sub==='garden',v=view.value;
  if(v!=='15')angle='0';
  const key=sub+'-'+format.value+'-'+v+(garden?'':'-'+angle), pair=frames[key];
  const base=previous?'Earlier trial':garden?'Original':'Cut-outs';
  el('after').src=pair[1];el('before').src=pair[previous?2:0];el('before').alt=base;
  el('onlyOld').textContent=base;el('left').textContent=base;
  el('stage').classList.toggle('portrait',format.value==='412');
  el('angleRow').hidden=garden||v!=='15';el('previous').hidden=garden;
  el('previous').textContent=previous?'Use cut-outs':'Use earlier trial';
  el('caption').textContent=garden?
    (v.startsWith('arch')?'Look at the orange trees beside the pool and the taller olives near the walls.':'Look through the arches from the salon. How much of the change can you see from here?'):
    (sub==='olive'?'Check the forks in the trunk and the gaps between clumps of leaves.':'Look at the size and spacing of the fruit. Each orange in the new trial is a separate 3D shape.');
  press('sub',sub);press('angle',angle);reveal(split.value);
}
function selectSubject(s){
  sub=s;previous=false;angle='0';view.replaceChildren();
  const options=s==='garden'?[['arch-14','Arch · 2 pm'],['salon-14','Salon · 2 pm'],['arch-21','Arch · 9 pm'],['salon-21','Salon · 9 pm']]:[['5','5 metres'],['15','15 metres'],['40','40 metres']];
  for(const [k,label] of options)view.add(new Option(label,k));
  render();
}
buttons('sub').forEach(b=>b.onclick=()=>selectSubject(b.dataset.sub));
buttons('pos').forEach(b=>b.onclick=()=>reveal(b.dataset.pos));
buttons('angle').forEach(b=>b.onclick=()=>{angle=b.dataset.angle;render()});
el('previous').onclick=()=>{previous=!previous;render()};
view.onchange=format.onchange=render;split.oninput=()=>reveal(split.value);selectSubject('garden');
</script>
</html>"""

if __name__=='__main__':
    build(Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'Places-Riad-Garden.html')

def smoke(browser, path):
    errors=[]
    pg=browser.new_page(viewport={'width':360,'height':800},is_mobile=True,has_touch=True)
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.route('https://**/*',lambda r:r.abort())
    pg.goto(path.as_uri())
    report=pg.evaluate("""async()=>{
      const valid=()=>document.documentElement.scrollWidth<=innerWidth;
      if(!valid())throw Error('Initial layout overflow');
      let decoded=0;
      for (const subject of ['garden','olive','orange']) {
        document.querySelector('[data-sub="'+subject+'"]').click();
        for (const size of ['960','412']) {
          format.value=size;format.onchange();
          for (const option of Array.from(view.options)){
            view.value=option.value;view.onchange();
            for(const a of option.value==='15'?['0','2','4']:['0']){
              if(option.value==='15')document.querySelector('[data-angle="'+a+'"]').click();
              for (let i=0;i<(subject==='garden'?1:2);i++){
                if(i)el('previous').click();
                await Promise.all([el('before').decode(),el('after').decode()]);
                if(el('before').naturalWidth!==Number(size)||el('after').naturalWidth!==Number(size)||!valid())
                  throw Error('Invalid image or layout');
                if(i)el('previous').click();
                decoded++;
              }
            }
          }
        }
      }
      document.querySelector('[data-pos="0"]').click();
      if(!el('divider').hidden||split.value!=='0')throw Error('Solo view');
      document.querySelector('[data-pos="50"]').click();
      split.value='27';split.dispatchEvent(new Event('input'));
      if(el('stage').style.getPropertyValue('--pos')!=='27%')throw Error('Slider');
      return {pairs:decoded,viewport:innerWidth};
    }""")
    assert report['pairs']==48 and not errors, (report,errors)
    pg.set_viewport_size({'width':1024,'height':768})
    assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
    print('Review check',report,flush=True)
    pg.close()
