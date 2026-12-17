#!/usr/bin/env bash
# Arma el APK de OceWell sin Gradle: aapt2 → javac → d8 → zipalign → apksigner.
# Uso: SDK=/ruta/android-sdk KS=/ruta/firma.jks KS_PASS=... ./build.sh
# La firma (firma.jks, alias "pozo") NO está en el repositorio: guárdala aparte.
# Sin la misma firma, el APK nuevo no se instala encima del anterior.
set -e
cd "$(dirname "$0")"
: "${SDK:?falta SDK}" "${KS:?falta KS}" "${KS_PASS:?falta KS_PASS}"
BT=$SDK/build-tools/35.0.0; J=$SDK/platforms/android-35/android.jar
# la app web, con las fuentes del paquete en vez de Google Fonts
python3 - <<'PY'
import re
s=open('../index.html',encoding='utf8').read()
s=re.sub(r'<link rel="preconnect" href="https://fonts.googleapis.com">\n?','',s)
s=re.sub(r'<link rel="preconnect" href="https://fonts.gstatic.com"[^>]*>\n?','',s)
s=re.sub(r'<link href="https://fonts.googleapis.com/css2[^>]*>','<link href="fonts.css" rel="stylesheet">',s)
assert 'googleapis' not in s and 'gstatic' not in s
open('assets/index.html','w',encoding='utf8').write(s)
PY
rm -rf build && mkdir -p build/obj build/dex
$BT/aapt2 compile --dir res -o build/res.zip
$BT/aapt2 link -o build/base.apk -I $J --manifest AndroidManifest.xml -A assets build/res.zip --java build/gen --min-sdk-version 26 --target-sdk-version 34
javac -source 11 -target 11 -classpath $J -d build/obj src/co/pozo/volumenes/MainActivity.java build/gen/co/pozo/volumenes/R.java
$BT/d8 --release --lib $J --min-api 26 --output build/dex $(find build/obj -name '*.class')
cp build/base.apk build/u.apk; (cd build/dex && zip -q ../u.apk classes.dex)
$BT/zipalign -f -p 4 build/u.apk build/a.apk
$BT/apksigner sign --ks "$KS" --ks-pass pass:"$KS_PASS" --key-pass pass:"$KS_PASS" --ks-key-alias pozo --out OceWell.apk build/a.apk
$BT/aapt2 dump badging OceWell.apk | grep -oE "versionCode='[0-9]+' versionName='[^']+'"
