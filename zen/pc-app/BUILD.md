# Zen Drop – Windows app (Electron)

Standalone Windows app, no browser needed. It bundles the game page as `game.html`,
copies it to `%APPDATA%\Zen Drop\game\index.html`, and on every start fetches the newest
`zen/web/index.html` from GitHub (only if its ZEN_WEB_VERSION is higher). The save lives in the app's own storage.
First start creates desktop + Start-menu shortcuts.

Build on Linux (no wine needed):

    mkdir app && cp main.js package.json zendrop.ico app/ && cp ../web/index.html app/game.html
    npm i @electron/packager@18.3.6 resedit@2.0.2 pe-library@1.0.1
    npx @electron/packager app "Zen Drop" --platform=win32 --arch=x64 --electron-version=33.4.11 --out dist --asar --overwrite
    node seticon.mjs          # exe icon + version info
    (cd dist && mv "Zen Drop-win32-x64" "Zen Drop" && zip -qr -9 ../ZenDrop-Windows.zip "Zen Drop")

Web updates do NOT need a rebuild – the app downloads them itself.

Installer (no wine needed): makensis from electron-builder's nsis-3.0.4.1 bundle (linux/makensis, NSISDIR set to the bundle):

    NSISDIR=<bundle> <bundle>/linux/makensis setup.nsi    # → ZenDrop-Setup.exe (installs to %LOCALAPPDATA%\Programs\Zen Drop, shortcuts, uninstaller)
