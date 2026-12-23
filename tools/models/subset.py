"""Writes src/137_grand_models_data.js: the pieces of the Eiffel suite's models that other places use too (one bundle, shared by build.py's EXTRAS).
usage: python3 tools/models/subset.py"""
import json, pathlib
R = pathlib.Path(__file__).resolve().parents[2]; PIECES, PLACES = ['bergere', 'sofa_blush'], ['library', 'venice']
s = (R / 'src/136_ge_models_data.js').read_text(); d = json.loads(s[s.index('modelsData(') + 11:s.rindex(')')])
o = {'place': 'grand', 'places': PLACES, 'ver': d['ver'], 'refs': {q: d['refs'][q] for q in PIECES if q in d['refs']}, 'pieces': {q: d['pieces'][q] for q in PIECES}}
(R / 'src/137_grand_models_data.js').write_text("// two pieces of the Eiffel suite's models (136) for the other grand rooms: made by tools/models/subset.py. Do not edit.\nmodelsData(" + json.dumps(o, separators=(',', ':')) + ');\n')
