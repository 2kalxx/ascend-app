# Silphy (APK hosting)

Builds of the Silphy phone app (source: the private `2kalxx/silphy` repo, `frontend/`).
The app reads `version.json` here and updates itself.

- **Silphy-lite.apk** – everything except screen control. Installs without a Play Protect block.
- **Silphy-full.apk** – adds screen control (tap, back, home, read screen) through Android accessibility.
  Play Protect blocks sideloading it; install it with Play Protect scanning paused, or over USB (`adb install`).

**Live updates (like Zen Drop):** the app checks `version.json` every 45 s while open. A higher `"web"`
downloads `web/` (listed in `webFiles`) and swaps the UI in without reinstalling. A higher `"apk"` offers an install.

To release: bump `versionCode` in `frontend/android/app/build.gradle` (silphy repo), build with
`./gradlew assembleRelease`, run `python3 scripts/publish.py apk` (or `web` for UI-only updates after bumping `public/version.txt`).
Every APK must be signed with `frontend/android/signing/silphy.keystore`, or it can't update the installed app.
