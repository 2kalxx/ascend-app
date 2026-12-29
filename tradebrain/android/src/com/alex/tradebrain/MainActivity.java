package com.alex.tradebrain;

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

/** TradeBrain: WebView around web/index.html, updates the page from GitHub (version.json). */
public class MainActivity extends Activity {
    static final String BASE = "https://raw.githubusercontent.com/2kalxx/ascend-app/main/tradebrain/";
    static final int BUNDLED_WEB = 1;   // the TRADEBRAIN_WEB_VERSION inside this APK
    private WebView web;

    SharedPreferences prefs() { return getSharedPreferences("tradebrain", Context.MODE_PRIVATE); }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(Color.parseColor("#07090f"));
        getWindow().setNavigationBarColor(Color.parseColor("#07090f"));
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

    static String get(String url) throws Exception {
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
        return o.toString("UTF-8");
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
                        if (html.contains("TRADEBRAIN_WEB_VERSION") && html.trim().endsWith("</html>")) {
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
                        apkJs = "window.appApk&&appApk(" + org.json.JSONObject.quote(BASE + v.optString("apkPath", "apk/TradeBrain.apk")) + ")";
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
                            web.evaluateJavascript("window.appToast&&appToast(" + org.json.JSONObject.quote(m) + ")", null); } }, r ? 1500 : 0);
                    }
                });
            }
        }).start();
    }

    class Bridge {
        @JavascriptInterface
        public void copy(String text) {
            ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("TradeBrain", text));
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
        /** Hands the journal to Obsidian. Only its "new note" link is allowed. */
        @JavascriptInterface
        public boolean note(String uri) {
            if (!uri.startsWith("obsidian://new?")) return false;
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(uri))); return true; } catch (Exception e) { return false; }
        }
        @JavascriptInterface
        public void checkUpdate() { MainActivity.this.checkUpdate(true); }
        @JavascriptInterface
        public String version() {
            return "App " + apkVersion() + ", page version " + Math.max(BUNDLED_WEB, prefs().getInt("webVer", 0));
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){return window.appBack?appBack():'exit';})()", new ValueCallback<String>() {
            public void onReceiveValue(String r) { if (!"\"handled\"".equals(r)) finish(); }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) checkUpdate(false);
    }
}
