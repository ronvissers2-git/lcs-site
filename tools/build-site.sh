#!/usr/bin/env bash
# Copies ONLY the public site files into _site/ for GitHub Pages (Actions deploy).
# Used by .github/workflows/pages.yml and by tools/check-site-files.mjs.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf _site
mkdir -p _site
cp index.html styles.css favicon.svg _site/
cp -r img _site/
