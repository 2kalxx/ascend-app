#!/bin/bash
# Build ReFa Trainer APK without Gradle. Needs ANDROID_HOME (platforms;android-34, build-tools;34.0.0), JDK 17
# and KS_FILE / KS_PASS for the signing key (decrypt keystore.enc with the private passphrase).
set -e
cd "$(dirname "$0")"
BT=$ANDROID_HOME/build-tools/35.0.0; JAR=$ANDROID_HOME/platforms/android-34/android.jar
rm -rf build && mkdir -p build/res build/classes build/assets build/dex
cp ../web/index.html build/assets/index.html
$BT/aapt2 compile --dir res -o build/res.zip
$BT/aapt2 link -o build/base.apk -I $JAR --manifest AndroidManifest.xml -A build/assets build/res.zip --java build/gen
javac --release 8 -XDstringConcat=inline -g:none -nowarn -cp $JAR -d build/classes $(find src build/gen -name '*.java') 2>&1 | grep -v "bootstrap\|warning" || true
$BT/d8 --min-api 26 --lib $JAR --output build/dex $(find build/classes -name '*.class')
cp build/base.apk build/unsigned.apk && (cd build/dex && zip -q ../unsigned.apk classes.dex)
$BT/zipalign -f 4 build/unsigned.apk build/aligned.apk
$BT/apksigner sign --ks "$KS_FILE" --ks-pass env:KS_PASS --out ../apk/ReFaTrainer.apk build/aligned.apk
$BT/apksigner verify ../apk/ReFaTrainer.apk && echo "OK: ../apk/ReFaTrainer.apk"
