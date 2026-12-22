#!/bin/bash
# the whole job for one place: export, bake, build. usage: tools/bake2/place.sh PLACE [bake.py options]
cd "$(dirname "$0")/../.." && P=$1 && shift && python3 tools/bake2/export.py $P /tmp/bk/$P && python3 tools/bake2/bake.py $P /tmp/bk/$P "$@" && bash tools/build.sh | tail -1
