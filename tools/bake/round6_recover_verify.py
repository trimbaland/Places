"""Verify a recovered room artifact against the original contract and bake report.
No encoding starts if a raw file is missing, corrupted, or from another geometry.
"""
import hashlib
import json
import pathlib
import sys
import numpy as np

root = pathlib.Path(sys.argv[1]); room = sys.argv[2]
bake = json.loads((root / 'bake_report.json').read_text())
contract = json.loads((root / 'uv2_contract.json').read_text())
assert bake['source_geometry_sha256'] == contract['source_geometry_sha256']
assert bake['source_commit'] == contract['source_commit']
assert bake['samples'] == 512, 'Expected original 512-spp reference'
required = set(bake['groups']) | {'guide_albedo', 'guide_normal'}
assert {'sky', 'sunA', 'sunG', 'sunS', 'lamps', 'chandelier', 'bed', 'bath', 'terrace'} <= required
pages = [p for p in contract['pages'] if p['room'] == room]
assert pages, room
assert set(bake['pages']) == {p['id'] for p in pages}, 'Wrong room or incomplete artifact'
checked = 0
for page in pages:
    page_id = page['id']
    reports = bake['pages'][page_id]
    assert set(reports) == required, (page_id, set(reports), required)
    for key, report in reports.items():
        data = root / page_id / (key + '.npy')
        assert hashlib.sha256(data.read_bytes()).hexdigest() == report['sha256'], data
        a = np.load(data, mmap_mode='r', allow_pickle=False)
        assert a.shape == (page['size'], page['size'], 3) and a.dtype == np.float32
        assert np.isfinite(a).all() and report['float32_npy_roundtrip_exact'], data
        assert report['samples'] == (1 if key.startswith('guide_') else 512), data
        checked += 1
print(f'{room}: {checked} original raw arrays verified across {len(pages)} pages, 512 spp, exact source contract')
