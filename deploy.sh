#!/bin/sh
# Bumps the cache token, writes version.json so the stand screen reloads itself, then pushes.
set -e
cd "$(dirname "$0")"
V="$(date +%s)"
sed -i '' -E "s/(\\?v=)[0-9]+/\\1${V}/g" index.html
printf '{ "v": "%s" }\n' "$V" > version.json
git add -A
git commit -m "${1:-Publish stand screen} (v${V})"
git push
