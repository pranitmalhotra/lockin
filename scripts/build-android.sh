#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

: "${ANDROID_BUILD_TOOLS:?Set ANDROID_BUILD_TOOLS to the Android build-tools directory}"
: "${ANDROID_PLATFORM_JAR:?Set ANDROID_PLATFORM_JAR to the Android SDK platform android.jar}"
: "${JAVA_HOME:?Set JAVA_HOME to a JDK 17 directory}"
: "${LOCKIN_KEYSTORE:?Set LOCKIN_KEYSTORE to the signing keystore}"
: "${LOCKIN_KEYSTORE_PASSWORD:?Set LOCKIN_KEYSTORE_PASSWORD to the keystore password}"
: "${LOCKIN_KEY_ALIAS:?Set LOCKIN_KEY_ALIAS to the signing key alias}"
export LOCKIN_KEYSTORE_PASSWORD
export PATH="$JAVA_HOME/bin:$PATH"

npm run build
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/classes" "$work/dex" "$work/assets/www" "$work/res/drawable-xxxhdpi" downloads
cp -r dist/. "$work/assets/www/"
cp public/icon-192.png "$work/res/drawable-xxxhdpi/lockin.png"

"$ANDROID_BUILD_TOOLS/aapt2" compile --dir "$work/res" -o "$work/resources.zip"
"$ANDROID_BUILD_TOOLS/aapt2" link -o "$work/base.apk" -I "$ANDROID_PLATFORM_JAR" \
  --manifest android/AndroidManifest.xml -A "$work/assets" "$work/resources.zip"
javac --release 8 -classpath "$ANDROID_PLATFORM_JAR" -d "$work/classes" android/MainActivity.java
jar cf "$work/classes.jar" -C "$work/classes" .
"$ANDROID_BUILD_TOOLS/d8" --min-api 26 --lib "$ANDROID_PLATFORM_JAR" --output "$work/dex" "$work/classes.jar"
jar uf "$work/base.apk" -C "$work/dex" classes.dex
"$ANDROID_BUILD_TOOLS/zipalign" -f 4 "$work/base.apk" "$work/aligned.apk"
"$ANDROID_BUILD_TOOLS/apksigner" sign --ks "$LOCKIN_KEYSTORE" --ks-key-alias "$LOCKIN_KEY_ALIAS" \
  --ks-pass env:LOCKIN_KEYSTORE_PASSWORD --out "$work/signed.apk" "$work/aligned.apk"
"$ANDROID_BUILD_TOOLS/apksigner" verify --verbose "$work/signed.apk"
cp "$work/signed.apk" downloads/lock-in.apk
