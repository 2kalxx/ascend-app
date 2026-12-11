# ReFa Prüfungstrainer (Android)

Lern-App für die Abschlussprüfung Rechtsanwaltsfachangestellte/r (RAK Oldenburg, 2027).

- **Quiz** in 7 Themen (Fristen, Mahnverfahren, Zwangsvollstreckung, Kosten RVG/GKG, BGB & Kaufvertrag, Verjährung, Zivilprozess) – jede Frage mit Paragraph und Erklärung.
- **Wiederholung**: falsche Fragen kommen bevorzugt wieder (1/3/7/14/30 Tage), „gemeistert“ nach 3× richtig.
- **Fristen-Trainer**: unendlich viele Rechenfälle (§§ 187, 188 BGB, § 222 ZPO) mit Feiertagen in Niedersachsen.
- **Karteikarten**, Tagesziel, Serie, XP, Statistik, Morgen-/Abend-Erinnerung (Android).

## Updates
- UI + Fragen: `web/index.html`. Bump `REFA_WEB_VERSION` **and** `"web"` in `version.json` → the app downloads it automatically on next open. No APK rebuild needed.
- Daily update (08:00) adds ideas from `IDEAS_LOG.md` and checks for law changes (`LAW_LOG.md`).
- Rechtsstand steht in der App unter Statistik.

## APK
Native wrapper in `android/` (WebView, updater, reminders), built without Gradle by `android/build.sh`
(Android SDK platform 34 + build-tools 35, JDK 17+). Signed with its **own** key: `android/keystore.enc`
(decrypt: `openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in android/keystore.enc -out refa.keystore`, passphrase kept privately).
Bump `versionCode` in `android/AndroidManifest.xml` and `"apk"` in `version.json` for a new APK.

Install link: https://raw.githubusercontent.com/2kalxx/ascend-app/main/refa/apk/ReFaTrainer.apk
