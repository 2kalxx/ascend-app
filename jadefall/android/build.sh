#!/bin/bash
# Build Jadefall APK without Gradle. Needs ANDROID_HOME (platforms;android-34, build-tools;35.0.0), JDK 17
# and KS_FILE / KS_PASS for the signing key (shared with Primordia, decrypt ../../primordia/android/keystore.enc with the private passphrase:
#   openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in keystore.enc -out primordia.keystore).
set -e -o pipefail
cd "$(dirname "$0")"
python3 ../build.py
BT=$ANDROID_HOME/build-tools/35.0.0; JAR=$ANDROID_HOME/platforms/android-34/android.jar
rm -rf build && mkdir -p build/classes build/assets build/dex build/gen
cp ../web/index.html build/assets/index.html && cp -r ../web/pack build/assets/pack && mkdir -p ../apk
$BT/aapt2 compile --dir res -o build/res.zip
$BT/aapt2 link -o build/base.apk -I $JAR --manifest AndroidManifest.xml -A build/assets build/res.zip --java build/gen
javac --release 8 -g:none -nowarn -cp $JAR -d build/classes $(find src build/gen -name '*.java') 2>&1 | grep -v "bootstrap\|warning" || true
$BT/d8 --min-api 26 --lib $JAR --output build/dex $(find build/classes -name '*.class')
cp build/base.apk build/unsigned.apk && (cd build/dex && zip -q ../unsigned.apk classes.dex)
$BT/zipalign -f 4 build/unsigned.apk build/aligned.apk
$BT/apksigner sign --ks "$KS_FILE" --ks-pass env:KS_PASS --out ../apk/Jadefall.apk build/aligned.apk
$BT/apksigner verify ../apk/Jadefall.apk && echo "OK: ../apk/Jadefall.apk"
rm -rf build
