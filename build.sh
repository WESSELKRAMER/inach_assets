#!/bin/sh
# Bundles src/ into dist/. Run from the repo root: ./build.sh
set -e
mkdir -p dist
cat src/js/*.js > dist/inach.js
npx --yes esbuild@0.24 dist/inach.js --minify --target=es2018 --outfile=dist/inach.min.js --log-level=warning
npx --yes esbuild@0.24 src/css/inach.css --minify --outfile=dist/inach.min.css --log-level=warning
rm dist/inach.js
wc -c dist/*
