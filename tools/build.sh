#!/bin/bash
# build dist/bar-da-praia.html from src/ and syntax-check the bundled JS
cd "$(dirname "$0")/.." && python3 build.py && node --check dist/app.js && echo BUILD_OK
