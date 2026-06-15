#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APK="$(find "$ROOT/unpackage/release/apk-offline" -maxdepth 1 -name "*.apk" -print0 | xargs -0 ls -t | head -1)"
test -n "$APK"
adb install -r "$APK"
