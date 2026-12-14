"""Validate original / off / on / restored evidence without another software render."""
import json
from pathlib import Path


def check(data):
    rows = data['rows']
    assert data['status'] == 'complete' and not data['errors'], 'incomplete or GL errors'
    assert len(rows) == 4 and {(r['width'], r['spot']) for r in rows} == {
        (w, spot) for w in (412,960) for spot in ('ro-room','ro-bed')
    }
    for row in rows:
        original, off, on, restore = row['metrics']
        assert row['tdn'] == 1
        assert off['mae'] <= .25 and restore['mae'] <= .25, 'off/restore parity'
        for entry in (off, on, restore):
            assert entry['calls'] == original['calls'] and entry['triangles'] == original['triangles']
            assert entry['timedNew'] == 0, 'mid-test shader compile'
        assert abs(on['meanLumaRatio'] - 1) <= .05, 'mean luma shift exceeds 5%'
        if row['spot'] == 'ro-room':
            # Both managed fixtures are in frame. A switched-off comparison must fail.
            assert on['pctOver3'] > 0 and on['mae'] > 0, 'no change on bedside fixtures'
        else:
            # The bed camera looks away, at the TV and untreated desk lamp.
            # Treat it as a control for spill, never require a visible change.
            assert on['mae'] < 1, 'large change away from the bedside fixtures'
    return 'PASS four technical comparisons. Inspect the local lighting and calibration separately.'


if __name__ == '__main__':
    path = Path(__file__).resolve().parents[2]/'rd/v78-pass/evidence/exeter-lamps-fixed/manifest.json'
    print(check(json.loads(path.read_text())))
