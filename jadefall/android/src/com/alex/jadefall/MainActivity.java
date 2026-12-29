package com.alex.jadefall;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Jadefall: WebView around web/index.html, updates the page and its art packs from GitHub (version.json). */
public class MainActivity extends Activity {
    static final String BASE = "https://raw.githubusercontent.com/2kalxx/ascend-app/main/jadefall/";
    static final int BUNDLED_WEB = 1;   // the JADEFALL_WEB_VERSION inside this APK
    private WebView web;

    SharedPreferences prefs() { return getSharedPreferences("jadefall", Context.MODE_PRIVATE); }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(Color.parseColor("#0d0a14"));
        getWindow().setNavigationBarColor(Color.parseColor("#0d0a14"));
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                String sc = u.getScheme();
                if ("http".equals(sc) || "https".equals(sc)) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                    return true;
                }
                return false;
            }
        });
        web.addJavascriptInterface(new Bridge(), "AppNative");
        web.setBackgroundColor(Color.parseColor("#0d0a14"));
        s.setMediaPlaybackRequiresUserGesture(false);
        getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (android.os.Build.VERSION.SDK_INT >= 28)
            getWindow().getAttributes().layoutInDisplayCutoutMode = android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        setContentView(web);
        loadPage();
        checkUpdate(false);
    }

    File pageFile() { return new File(getFilesDir(), "index.html"); }

    void loadPage() {
        File f = pageFile();
        boolean dl = f.exists() && prefs().getInt("webVer", 0) > BUNDLED_WEB;
        web.loadUrl(dl ? "file://" + f.getAbsolutePath() : "file:///android_asset/index.html");
    }

    int apkVersion() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { return 1; }
    }

    static String get(String url) throws Exception { return new String(fetch(url), "UTF-8"); }

    static byte[] fetch(String url) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url + "?t=" + System.currentTimeMillis()).openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(15000);
        c.setUseCaches(false);
        InputStream in = c.getInputStream();
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n;
        while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
        in.close();
        return o.toByteArray();
    }

    /** The new page needs every pack beside it. Names carry the start of their SHA-256, so known ones are kept. */
    void getPacks(org.json.JSONArray names) throws Exception {
        File dir = new File(getFilesDir(), "pack");
        dir.mkdirs();
        java.util.Set<String> want = new java.util.HashSet<String>();
        java.util.List<String> bundled = java.util.Arrays.asList(getAssets().list("pack"));
        for (int i = 0; i < names.length(); i++) {
            String n = names.getString(i);
            if (!n.matches("[a-z0-9]+-[0-9a-f]{10}\\.js")) throw new java.io.IOException("name");
            want.add(n);
            File f = new File(dir, n);
            if (f.exists()) continue;
            byte[] d;
            if (bundled.contains(n)) {
                InputStream in = getAssets().open("pack/" + n);
                ByteArrayOutputStream o = new ByteArrayOutputStream();
                byte[] buf = new byte[65536];
                int k;
                while ((k = in.read(buf)) > 0) o.write(buf, 0, k);
                in.close();
                d = o.toByteArray();
            } else d = fetch(BASE + "web/pack/" + n);
            StringBuilder h = new StringBuilder();
            for (byte x : java.security.MessageDigest.getInstance("SHA-256").digest(d)) h.append(String.format("%02x", x));
            if (!h.toString().startsWith(n.substring(n.length() - 13, n.length() - 3))) throw new java.io.IOException("hash");
            File t = new File(dir, "new.tmp");
            FileOutputStream fo = new FileOutputStream(t);
            fo.write(d);
            fo.close();
            if (!t.renameTo(f)) throw new java.io.IOException("rename");
        }
        for (File f : dir.listFiles()) if (!want.contains(f.getName())) f.delete();
    }

    void checkUpdate(final boolean manual) {
        long last = prefs().getLong("lastCheck", 0);
        if (!manual && System.currentTimeMillis() - last < 3 * 3600 * 1000L) return;
        new Thread(new Runnable() {
            public void run() {
                String msg = null;
                boolean reload = false;
                String apkJs = null;
                try {
                    org.json.JSONObject v = new org.json.JSONObject(get(BASE + "version.json"));
                    prefs().edit().putLong("lastCheck", System.currentTimeMillis()).apply();
                    int remote = v.optInt("web", 0);
                    int have = Math.max(BUNDLED_WEB, prefs().getInt("webVer", 0));
                    if (remote > have && v.optInt("minApk", 1) <= apkVersion()) {
                        String html = get(BASE + "web/index.html");
                        if (html.contains("JADEFALL_WEB_VERSION") && html.trim().endsWith("</html>")) {
                            getPacks(v.getJSONArray("packs"));
                            File tmp = new File(getFilesDir(), "index.tmp");
                            FileOutputStream fo = new FileOutputStream(tmp);
                            fo.write(html.getBytes("UTF-8"));
                            fo.close();
                            if (!tmp.renameTo(pageFile())) throw new java.io.IOException("rename");
                            prefs().edit().putInt("webVer", remote).apply();
                            reload = true;
                        }
                    }
                    if (v.optInt("apk", 1) > apkVersion())
                        apkJs = "window.jadefallApk&&jadefallApk(" + org.json.JSONObject.quote(BASE + v.optString("apkPath", "apk/Jadefall.apk")) + ")";
                    else if (!reload && manual) msg = "You have the newest version";
                    if (reload && manual) msg = "Update loaded";
                } catch (Exception e) {
                    if (manual) msg = "No connection to the update server";
                }
                final boolean r = reload;
                final String m = msg, a = apkJs;
                runOnUiThread(new Runnable() {
                    public void run() {
                        if (r) loadPage();
                        if (a != null) web.postDelayed(new Runnable() { public void run() { web.evaluateJavascript(a, null); } }, r ? 1500 : 0);
                        if (m != null) web.postDelayed(new Runnable() { public void run() {
                            web.evaluateJavascript("window.jadefallToast&&jadefallToast(" + org.json.JSONObject.quote(m) + ")", null); } }, r ? 1500 : 0);
                    }
                });
            }
        }).start();
    }

    class Bridge {
        @JavascriptInterface
        public void copy(String text) {
            ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("Jadefall", text));
        }
        @JavascriptInterface
        public void save(String json) { prefs().edit().putString("save", json).apply(); }
        @JavascriptInterface
        public String load() { return prefs().getString("save", null); }
        @JavascriptInterface
        public void open(String url) {
            if (!url.startsWith(BASE)) return;
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) { }
        }
        @JavascriptInterface
        public void checkUpdate() { MainActivity.this.checkUpdate(true); }
        @JavascriptInterface
        public String version() {
            return "App " + apkVersion() + ", game version " + Math.max(BUNDLED_WEB, prefs().getInt("webVer", 0));
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){return window.jadefallBack?jadefallBack():'exit';})()", new ValueCallback<String>() {
            public void onReceiveValue(String r) { if (!"\"handled\"".equals(r)) finish(); }
        });
    }

    @Override
    public void onWindowFocusChanged(boolean f) {
        super.onWindowFocusChanged(f);
        if (f) getWindow().getDecorView().setSystemUiVisibility(android.view.View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | android.view.View.SYSTEM_UI_FLAG_FULLSCREEN
            | android.view.View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | android.view.View.SYSTEM_UI_FLAG_LAYOUT_STABLE | android.view.View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | android.view.View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (web != null) web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) { web.onResume(); checkUpdate(false); }
    }
}
