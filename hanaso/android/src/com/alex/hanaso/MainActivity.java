package com.alex.hanaso;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.content.pm.PackageManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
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
import java.util.Locale;

/** Hanaso: WebView around web/index.html, updates the page from GitHub (version.json). */
public class MainActivity extends Activity {
    static final String BASE = "https://raw.githubusercontent.com/2kalxx/ascend-app/main/hanaso/";
    static final int BUNDLED_WEB = 1;   // the HANASO_WEB_VERSION inside this APK
    private WebView web;
    private TextToSpeech tts;
    private Speech speech;
    private volatile boolean voiceOn = false;

    SharedPreferences prefs() { return getSharedPreferences("hanaso", Context.MODE_PRIVATE); }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(Color.parseColor("#0c1630"));
        getWindow().setNavigationBarColor(Color.parseColor("#ffffff"));
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        speech = new Speech(this);
        tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
            public void onInit(int status) {
                voiceOn = status == TextToSpeech.SUCCESS;
                if (voiceOn) tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    public void onStart(String id) { runJs("window.hanasoTTS&&hanasoTTS('start')"); }
                    public void onDone(String id) { runJs("window.hanasoTTS&&hanasoTTS('done')"); }
                    public void onError(String id) { runJs("window.hanasoTTS&&hanasoTTS('done')"); }
                    @Override public void onStop(String id, boolean cut) { runJs("window.hanasoTTS&&hanasoTTS('done')"); }
                });
            }
        });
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

    void runJs(final String js) { runOnUiThread(new Runnable() { public void run() { if (web != null) web.evaluateJavascript(js, null); } }); }

    /** Asks for the microphone the first time, then listens. */
    void listen(String lang) {
        if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            speech.pendingLang = lang;
            requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, 3);
            return;
        }
        if (voiceOn) tts.stop();
        speech.start(lang);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        if (code != 3) return;
        if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED && speech.pendingLang != null) speech.start(speech.pendingLang);
        else runJs("window.hanasoSTT&&hanasoSTT('{\"type\":\"error\",\"text\":\"permission\"}')");
        speech.pendingLang = null;
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        if (speech != null) speech.destroy();
        super.onDestroy();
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
                        if (html.contains("HANASO_WEB_VERSION") && html.trim().endsWith("</html>")) {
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
                        apkJs = "window.hanasoApk&&hanasoApk(" + org.json.JSONObject.quote(BASE + v.optString("apkPath", "apk/Hanaso.apk")) + ")";
                    else if (!reload && manual) msg = "You have the newest version";
                    if (reload && manual) msg = "Update loaded";
                } catch (Exception e) {
                    if (manual) msg = "No connection to the update server";
                }
                final boolean r = reload;
                final String m = msg, a = apkJs;
                runOnUiThread(new Runnable() {
                    public void run() {
                        if (r) web.evaluateJavascript("(function(){return !!(window.hanasoBusy&&hanasoBusy());})()", new ValueCallback<String>() {
                            public void onReceiveValue(String busy) { if (!"true".equals(busy)) loadPage(); }   // never interrupt a lesson: the new page opens next time
                        });
                        if (a != null) web.postDelayed(new Runnable() { public void run() { web.evaluateJavascript(a, null); } }, r ? 1500 : 0);
                        if (m != null) web.postDelayed(new Runnable() { public void run() {
                            web.evaluateJavascript("window.hanasoToast&&hanasoToast(" + org.json.JSONObject.quote(m) + ")", null); } }, r ? 1500 : 0);
                    }
                });
            }
        }).start();
    }

    class Bridge {
        @JavascriptInterface
        public void copy(String text) {
            ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("Hanaso", text));
        }
        @JavascriptInterface
        public void save(String json) { prefs().edit().putString("save", json).apply(); }
        @JavascriptInterface
        public String load() { return prefs().getString("save", null); }
        @JavascriptInterface
        public void openUrl(String url) {
            if (!url.startsWith(BASE) && !url.equals("https://aistudio.google.com/apikey")) return;
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) { }
        }
        @JavascriptInterface
        public boolean hasVoice(String tag) {
            try { return voiceOn && tts.isLanguageAvailable(Locale.forLanguageTag(tag)) >= TextToSpeech.LANG_AVAILABLE; } catch (Exception e) { return false; }
        }
        @JavascriptInterface
        public void speak(String text, String tag, double rate) {
            if (!voiceOn) return;
            tts.setLanguage(Locale.forLanguageTag(tag));
            tts.setSpeechRate((float) rate);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "h" + System.nanoTime());
        }
        @JavascriptInterface
        public boolean hasMic() { return speech.available(); }
        @JavascriptInterface
        public void listen(final String lang) { runOnUiThread(new Runnable() { public void run() { MainActivity.this.listen(lang); } }); }
        @JavascriptInterface
        public void stopListening() { runOnUiThread(new Runnable() { public void run() { speech.stop(); } }); }
        @JavascriptInterface
        public void aiRequest(String id, String url, String body) { new Thread(new AiCall(MainActivity.this, id, url, body)).start(); }
        @JavascriptInterface
        public void checkUpdate() { MainActivity.this.checkUpdate(true); }
        @JavascriptInterface
        public String version() {
            return "App " + apkVersion() + ", lessons version " + Math.max(BUNDLED_WEB, prefs().getInt("webVer", 0));
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){return window.hanasoBack?hanasoBack():'exit';})()", new ValueCallback<String>() {
            public void onReceiveValue(String r) { if (!"\"handled\"".equals(r)) finish(); }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) checkUpdate(false);
    }
}
