# RVG Rechner (Android)

Kostenrechner für die Ausbildung zum Rechtsanwaltsfachangestellten (Berufsschule RN3, LF 11).

- **Kosten**: Wertgebühren nach § 13 RVG (KostBRÄG 2025, ab 01.06.2025) und PKH § 49 RVG, beliebig viele Angelegenheiten, Anrechnung, Hebegebühr, Pauschale Nr. 7002, USt. Nr. 7008. Vorlagen inkl. Aufgaben 2–4 vom Blatt „Kostenrechnungen Berufung“.
- **Fristen**: §§ 187, 188 BGB, § 222 ZPO, Feiertage je Bundesland (Standard Niedersachsen), 5-Monats-Grenze §§ 517, 520 ZPO, Vorfrist.
- **Rechtsbehelfe**: filterbare Übersicht (AB 1 Rechtsbehelfe und Rechtsmittel) mit Ablauf der Berufung (Schaubilder 1 und 2).
- **Tabelle**: Gebührentabelle bis 500.000 € mit eigenem Satz und PKH.
- **Gespeichert**: Kostenrechnungen und Fristen lokal speichern, filtern, löschen.

## Updates
- UI: `web/index.html`. Bump `RVG_WEB_VERSION` **and** `"web"` in `version.json` → the app downloads it on next open (every 3 h or via „Nach Updates suchen“). No APK rebuild needed.
- Gebührentabelle: `ST` (§ 13) and `P49` (§ 49) in `web/index.html`.

## APK
WebView wrapper in `android/`, built without Gradle by `android/build.sh` (Android SDK platform 34 + build-tools 35, JDK 17+).
Signed with its **own** key: `android/keystore.enc` (passphrase kept privately). Every APK must use this key.
Bump `versionCode` in `android/AndroidManifest.xml` and `"apk"` in `version.json` for a new APK; keep `BUNDLED_WEB` in `MainActivity.java` equal to `RVG_WEB_VERSION`.

Install link: https://raw.githubusercontent.com/2kalxx/ascend-app/main/rvg/apk/RVGRechner.apk
