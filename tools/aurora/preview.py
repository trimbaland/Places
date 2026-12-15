"""Package one already-built location as a flight-mode phone/desktop preview.
Only modifies the export. The full app keeps its native picker, XR controls and menus.
"""
from pathlib import Path
import base64
import io
import json
import re
from PIL import Image
ROOT=Path(__file__).resolve().parents[2]
STYLE="""
#vrBtn, #spotList .link, label:has(#reflChk),label:has(#pomChk){display:none}
#sheetPlaces {background:#10272ef7;color:#fff2da;padding:18px}
#sheetPlaces h2 {font:25px Georgia,serif;color:#ffdfa1;letter-spacing:.015em}
#sheetPlaces .close {background:#28454b;color:#ffecd6}
#auViews {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#auViews button {display:block;text-align:left;background:#152f38;border-radius:7px;border:1px solid #f4c78a52;
  color:#ffe7c3;padding:0 0 10px;overflow:hidden;font-size:14px;font-weight:540}
#auViews button img {display:block;width:100%;aspect-ratio:1.86;object-fit:cover;margin-bottom:8px}
#auViews span {padding-left:9px}
#auViews button:hover {border-color:#fff2cd}
@media(max-width:365px) {#wxTxt {display:none}}
"""
def pack(out):
    page=(ROOT/'dist/bar-da-praia.html').read_text()
    cdn='<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
    vendor=(ROOT/'vendor/three.min.js').read_text()
    bundle=next((ROOT/'dist/places').glob('aurora.*.js')).read_text()
    assert '</script' not in vendor.lower()+bundle.lower()
    page=page.replace(cdn,'<script>'+vendor+'\n</script>').replace('</head>','<style>'+STYLE+'</style></head>')
    page=page.replace('<body>','<body data-place="aurora">').replace('<title>Places</title>','<title>SS Aurora · Places</title>').replace('3D view of the beach bar','3D view aboard SS Aurora')
    page=page.replace('let pid = pickLocation();',"let pid = pickLocation() || 'aurora';")
    page=page.replace("'vr-place'","'au-preview-last'")
    page=page.replace('id="sheetPlaces" aria-label="Places"','id="sheetPlaces" aria-label="Views"')
    page=page.replace('Places: go somewhere else','Choose a viewpoint').replace('</svg>Places</button>','</svg>Views</button>')
    page=page.replace('Choose a place…','Views aboard Aurora').replace('>Places <button','>Aboard Aurora <button')
    page=page.replace('<div id="placeGrid"></div>','<div id="auViews"></div>')
    page=page.replace("= openPlaces; $('morePlaces').onclick = openPlaces;","= previewViews; $('morePlaces').onclick = previewViews;")
    assert 'onclick = previewViews' in page
    # Keep the normal pre-boot snapshot and place globals. Inline just the requested bundle.
    idx=page.index('const PLACE_FILES = ')
    manifest=page[idx:]
    stub=next(s for s in manifest.splitlines() if s.startswith('defineLoc({"id": "aurora"'))
    page=page[:idx]+"const PLACE_FILES = {}; const THUMB_FILE = '';\n"+stub+'\n</script>\n<script>\n'+bundle+'\n</script>\n'
    thumbs={}
    for k in ['deck','chair','wake','ship','bar','club','doors','port']:
        offset={'deck':-23,'chair':-9,'bar':24,'ship':-17,'port':18,'wake':-12,'club':-12,'doors':-16}
        picture=out/(k+'_'+str(offset[k])+'_wide.jpg')
        im=Image.open(picture)
        buf=io.BytesIO()
        im.resize((356,222),Image.Resampling.LANCZOS).save(buf,'WEBP',quality=83)
        thumbs['au-'+k]='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
    page+='<script>\nconst previewTiles='+json.dumps(thumbs)+';\n'+"""
function previewViews(){
  const el=$('auViews');el.replaceChildren();
  for(const sp of SPOTS){
    const btn=document.createElement('button'),img=document.createElement('img'),caption=document.createElement('span');
    img.src=previewTiles[sp.id]; img.alt='';caption.textContent=sp.name;
    btn.append(img,caption);btn.onclick=()=>{closeSheets();goSpot(sp.id,true);uiPanel();};
    el.append(btn);
  }
  openSheet('sheetPlaces');
}
placeThumbs({aurora:previewTiles['au-deck']});
boot();
</script></body></html>
"""
    path=out/'Places-SS-Aurora.html'
    path.write_text(page)
    return path
