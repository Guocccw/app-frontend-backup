#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PACKAGER="$HOME/.local/share/app-frontend-apk/android-offline-packager"
OUT_DIR="$ROOT/unpackage/release/apk-offline"

cd "$ROOT"

eval "$(node <<'NODE'
const fs = require('fs')
const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'))
const defaultPackage = manifest.description && manifest.description.startsWith('__UNI__')
  ? `uni.app.${manifest.description.replace(/^__UNI__/, 'UNI')}`
  : manifest.name
console.log(`APP_ID=${JSON.stringify(manifest.appid)}`)
console.log(`APP_PACKAGE=${JSON.stringify(process.env.APP_ANDROID_PACKAGE || defaultPackage || 'uni.app.UNID1B4CC7')}`)
console.log(`APP_NAME=${JSON.stringify(manifest.name || 'AI 协同管理')}`)
console.log(`VERSION_NAME=${JSON.stringify(manifest.versionName || '1.0.0')}`)
console.log(`VERSION_CODE=${JSON.stringify(String(manifest.versionCode || 1))}`)
NODE
)"
DCLOUD_APPKEY="${DCLOUD_APPKEY:-3a20b849914f8c673dd02ade58949bad}"
if [ -z "$DCLOUD_APPKEY" ]; then
  echo "缺少 DCLOUD_APPKEY"
  echo "申请信息：appid=$APP_ID package=$APP_PACKAGE sha1=B6:BA:28:25:A2:68:43:01:34:B6:70:0C:B9:F1:DA:FF:DF:B5:B6:20"
  exit 1
fi
export APP_ID APP_PACKAGE APP_NAME VERSION_NAME VERSION_CODE ROOT PACKAGER DCLOUD_APPKEY

test -d "$PACKAGER"
APP_RESOURCE_LOG="$(mktemp)"
/Applications/HBuilderX.app/Contents/MacOS/cli publish app-android --type appResource --project "$ROOT" | tee "$APP_RESOURCE_LOG"
if grep -q "此功能需要先登录\\|DNS解析失败\\|失败" "$APP_RESOURCE_LOG"; then
  rm -f "$APP_RESOURCE_LOG"
  exit 1
fi
rm -f "$APP_RESOURCE_LOG"
if [ ! -d "$ROOT/unpackage/resources/$APP_ID" ]; then
  SOURCE_RESOURCE="$(find "$ROOT/unpackage/resources" -mindepth 1 -maxdepth 1 -type d | head -1)"
  test -n "$SOURCE_RESOURCE"
  rm -rf "$ROOT/unpackage/resources/$APP_ID"
  cp -R "$SOURCE_RESOURCE" "$ROOT/unpackage/resources/$APP_ID"
  node <<'NODE'
const fs = require('fs')
const path = require('path')
const file = path.join(process.env.ROOT, 'unpackage/resources', process.env.APP_ID, 'www/manifest.json')
const json = JSON.parse(fs.readFileSync(file, 'utf8'))
json.id = process.env.APP_ID
fs.writeFileSync(file, JSON.stringify(json))
NODE
fi

node <<'NODE'
const fs = require('fs')
const path = require('path')
const root = process.env.ROOT || process.cwd()
const packager = process.env.PACKAGER
const appId = process.env.APP_ID
const appPackage = process.env.APP_PACKAGE
const appName = process.env.APP_NAME
const versionName = process.env.VERSION_NAME
const versionCode = process.env.VERSION_CODE
const dcloudAppkey = process.env.DCLOUD_APPKEY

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

const manifestPath = path.join(packager, 'app/src/main/AndroidManifest.xml')
let androidManifest = fs.readFileSync(manifestPath, 'utf8')
androidManifest = androidManifest.replace(/android:name="dcloud_appkey"\s*\n\s*android:value="[^"]*"/, `android:name="dcloud_appkey"\n            android:value="${dcloudAppkey}"`)
androidManifest = androidManifest.replace(/<application\b(?![^>]*android:usesCleartextTraffic=)/, '<application\n        android:usesCleartextTraffic="true"')
fs.writeFileSync(manifestPath, androidManifest)

const stringsPath = path.join(packager, 'app/src/main/res/values/strings.xml')
fs.writeFileSync(stringsPath, `<resources>\n    <string name="app_name">${appName}</string>\n</resources>\n`)
NODE

if [ -f "$ROOT/unpackage/res/icons/144x144.png" ]; then
  cp "$ROOT/unpackage/res/icons/144x144.png" "$PACKAGER/app/src/main/res/drawable-xxhdpi/icon.png"
fi

rm -rf "$PACKAGER/app/src/main/assets/apps/$APP_ID"
mkdir -p "$PACKAGER/app/src/main/assets/apps"
cp -R "$ROOT/unpackage/resources/$APP_ID" "$PACKAGER/app/src/main/assets/apps/$APP_ID"

cd "$PACKAGER"
./gradlew assembleRelease

mkdir -p "$OUT_DIR"
APK_NAME="${APP_ID}_${VERSION_NAME}_$(date +%Y%m%d%H%M%S).apk"
cp "$PACKAGER/app/build/outputs/apk/release/app-release.apk" "$OUT_DIR/$APK_NAME"
echo "$OUT_DIR/$APK_NAME"
