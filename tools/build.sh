#!/bin/bash
# build dist/ (the page plus dist/places/*.js) from src/ and syntax-check every bundle
cd "$(dirname "$0")/.." && python3 build.py && node --check dist/app.js && for f in dist/places/*.js; do node --check "$f" || exit 1; done && echo BUILD_OK
