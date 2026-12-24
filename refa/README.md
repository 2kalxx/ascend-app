# ReFa Prüfungstrainer (Android)

Lern-App für die Abschlussprüfung Rechtsanwaltsfachangestellte/r (RAK Oldenburg, 2027).

- **Quiz** mit 143 Themen der 4 Prüfungsbereiche (GL 28, WiSo 31, RAW 53, VK 31; ohne Notariat) nach Alex' Lernzettel – jede Frage mit Paragraph und Erklärung.
- Fragenformat in `web/index.html`: `["RAW17", Frage, [richtig, falsch, falsch, falsch], Erklärung]`; Themennamen in `TOPICS`, Bereiche in `AREAS`.
- **Wiederholung**: falsche Fragen kommen bevorzugt wieder (1/3/7/14/30 Tage), „gemeistert“ nach 3× richtig.
- **Fristen-Trainer**: unendlich viele Rechenfälle (§§ 187, 188 BGB, § 222 ZPO) mit Feiertagen in Niedersachsen.
- **RVG-Rechner**: zufälliger Gegenstandswert, Gebühr bzw. Vergütungsrechnung selbst ausrechnen und eintippen; Lösungsweg nach § 13 RVG (Tabelle seit 01.06.2025), Statistik in `refa_state_v1.rv`.
- **Fallaufgaben** (Kanzlei Justus & Brück): 7 Fälle mit Sachverhalt und Auswahl-, Rechen-, Fristen- und Freitextaufgaben (`FAELLE` in `web/index.html`).
- **Probeprüfung**: GL 60 / RAW 150 / VK 90 / WiSo 60 Min., Gewichtung 15/30/30/10, 100-Punkte-Schlüssel; laufende Prüfung übersteht Neuladen.
- **Optionen**: Version, Update-Button, Auto-Update (prüft `version.json`, lädt nie mitten in Prüfung/Quiz/Fall).
- **Lernvideos** (Tab 🎬): je Thema „Kurz erklärt“, YouTube-Suche, Links zu Alex' Notizen in Drive (`NOTES` in `web/index.html`).
- **Was ist neu?**: Fenster erscheint automatisch beim ersten Start einer neuen Version (aus `CHANGELOG`).
- **Karteikarten**, Tagesziel, Serie, XP, Statistik, Morgen-/Abend-Erinnerung (Android).

## Updates
- **Freigabe von Alex (18.12.2026): ReFa-Updates ohne Rückfrage selbst mergen** – PR erstellen und direkt squash-mergen (oder direkt nach `main` pushen, wenn erlaubt), damit App/Web das Update sofort bekommen.
- UI + Fragen: `web/index.html`. Bump `REFA_WEB_VERSION` **and** `"web"` in `version.json` → the app downloads it automatically on next open. No APK rebuild needed.
- Daily update (08:00) adds ideas from `IDEAS_LOG.md` and checks for law changes (`LAW_LOG.md`).
- Rechtsstand steht in der App unter Statistik.

## APK
Native wrapper in `android/` (WebView, updater, reminders), built without Gradle by `android/build.sh`
(Android SDK platform 34 + build-tools 35, JDK 17+). Signed with its **own** key: `android/keystore.enc`
(decrypt: `openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in android/keystore.enc -out refa.keystore`, passphrase kept privately).
Bump `versionCode` in `android/AndroidManifest.xml` and `"apk"` in `version.json` for a new APK.

Install link: https://raw.githubusercontent.com/2kalxx/ascend-app/main/refa/apk/ReFaTrainer.apk
