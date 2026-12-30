// ===================== 18 FILMS: people on film, one file each =====================
// films/<id>.js (tools/tex/bk_men.py) holds one man's film; build.py writes it to dist/places/f-<id>.<hash>.js and lists it in FILM_FILES. A place asks for one when it wants him,
// so the place itself opens fast and no file nears the 20 MB limit. A film that won't load is simply a man who isn't out tonight.
const FILMS = { data: {}, log: [] };
function filmIn(id, d) { FILMS.data[id] = d; }
async function filmLoad(id) { if (!FILMS.data[id]) try { await loadScript(FILM_FILES[id]); } catch (e) { FILMS.log.push('film did not load: ' + id); } return FILMS.data[id] || null; }
