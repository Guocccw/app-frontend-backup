#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PACKAGER="$HOME/.local/share/app-frontend-apk/android-offline-packager"
OUT_DIR="$ROOT/unpackage/release/apk-offline"

cd "$ROOT"

eval "$(node <<'NODE'
const fs = require('fs')
const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'))
console.log(`APP_ID=${JSON.stringify(manifest.appid)}`)
console.log(`APP_PACKAGE=${JSON.stringify(manifest.name || 'AI 协同管理')}`)
console.log(`VERSION_NAME=${JSON.stringify(manifest.versionName || '1.0.0')}`)
console.log(`VERSION_CODE=${JSON.stringify(String(manifest.versionCode || 1))}`)
NODE
)"
export APP_ID APP_PACKAGE VERSION_NAME VERSION_CODE ROOT PACKAGER

test -d "$PACKAGER"
test -d "$ROOT/unpackage/resources/$APP_ID"

node <<'NODE'
const fs = require('fs')
const path = require('path')
const root = process.env.ROOT || process.cwd()
const packager = process.env.PACKAGER
const appId = process.env.APP_ID
const appPackage = process.env.APP_PACKAGE
const versionName = process.env.VERSION_NAME
const versionCode = process.env.VERSION_CODE

const gradlePath = path.join(packager, 'app/build.gradle')
let gradle = fs.readFileSync(gradlePath, 'utf8')
gradle = gradle
  .replace(/namespace\s+'[^']+'/g, `namespace '${appPackage}'`)
  .replace(/applicationId\s+"[^"]+"/g, `applicationId "${appPackage}"`)
  .replace(/versionCode\s+\S+/g, `versionCode ${versionCode}`)
  .replace(/versionName\s+"[^"]+"/g, `versionName "${versionName}"`)
  .replace(/"apk\.applicationId"\s*:\s*"[^"]+"/g, `"apk.applicationId"     : "${appPackage}"`)
fs.writeFileSync(gradlePath, gradle)

const controlPath = path.join(packager, 'app/src/main/assets/data/dcloud_control.xml')
let control = fs.readFileSync(controlPath, 'utf8')
control = control.replace(/<app appid="[^"]*" appver="[^"]*"\s*\/>/, `<app appid="${appId}" appver=""/>`)
fs.writeFileSync(controlPath, control)
NODE

rm -rf "$PACKAGER/app/src/main/assets/apps/$APP_ID"
mkdir -p "$PACKAGER/app/src/main/assets/apps"
cp -R "$ROOT/unpackage/resources/$APP_ID" "$PACKAGER/app/src/main/assets/apps/$APP_ID"

cd "$PACKAGER"
./gradlew assembleRelease

mkdir -p "$OUT_DIR"
APK_NAME="${APP_ID}_${VERSION_NAME}_$(date +%Y%m%d%H%M%S).apk"
cp "$PACKAGER/app/build/outputs/apk/release/app-release.apk" "$OUT_DIR/$APK_NAME"
echo "$OUT_DIR/$APK_NAME"
