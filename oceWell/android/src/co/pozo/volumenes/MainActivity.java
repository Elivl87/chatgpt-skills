package co.pozo.volumenes;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebSettings;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.content.Intent;
import android.net.Uri;
import android.graphics.Color;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
public class MainActivity extends Activity {
  private WebView w;
  private static final int REQ_SAVE = 41, REQ_OPEN = 42;
  private String pendSave = null;
  private ValueCallback<Uri[]> pendOpen = null;
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    w = new WebView(this);
    WebSettings s = w.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(true);
    s.setTextZoom(100);
    w.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if ("file".equals(u.getScheme())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) {}
        return true;
      }
    });
    /* «Abrir pozo desde un archivo»: el selector de archivos de Android */
    w.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (pendOpen != null) pendOpen.onReceiveValue(null);
        pendOpen = cb;
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        try { startActivityForResult(i, REQ_OPEN); } catch (Exception e) { pendOpen = null; cb.onReceiveValue(null); return false; }
        return true;
      }
    });
    w.addJavascriptInterface(new Bars(), "OceWell");
    setContentView(w);
    paint(0xFFEEF0EC, 0xFFFFFFFF, true, true);
    if (b != null) w.restoreState(b); else w.loadUrl("file:///android_asset/index.html");
  }
  /* la página informa sus colores (fondo arriba, barra de abajo) y si son claros: las barras de Android toman esos colores */
  private void paint(int top, int bot, boolean lightTop, boolean lightBot) {
    Window win = getWindow();
    win.setStatusBarColor(top);
    win.setNavigationBarColor(bot);
    View d = win.getDecorView();
    int f = d.getSystemUiVisibility();
    f = lightTop ? (f | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR) : (f & ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
    f = lightBot ? (f | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR) : (f & ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    d.setSystemUiVisibility(f);
  }
  private class Bars {
    @JavascriptInterface public void saveFile(final String name, final String txt) {
      runOnUiThread(new Runnable() { public void run() { startSave(name, txt); } });
    }
    @JavascriptInterface public void bars(final String top, final String bot, final boolean lightTop, final boolean lightBot) {
      runOnUiThread(new Runnable() { public void run() {
        try { paint(Color.parseColor(top), Color.parseColor(bot), lightTop, lightBot); } catch (Exception e) {}
      }});
    }
  }
  /* «Guardar pozo en un archivo»: Android pregunta dónde guardarlo (Descargas, Drive...) */
  private void startSave(String name, String txt) {
    pendSave = txt;
    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
    i.addCategory(Intent.CATEGORY_OPENABLE);
    i.setType("application/json");
    i.putExtra(Intent.EXTRA_TITLE, name);
    try { startActivityForResult(i, REQ_SAVE); } catch (Exception e) { pendSave = null; tell(false); }
  }
  private void tell(boolean ok) { w.evaluateJavascript("window.oceSaved&&oceSaved(" + ok + ")", null); }
  @Override protected void onActivityResult(int req, int res, Intent data) {
    super.onActivityResult(req, res, data);
    Uri u = (res == RESULT_OK && data != null) ? data.getData() : null;
    if (req == REQ_OPEN) {
      if (pendOpen != null) { pendOpen.onReceiveValue(u == null ? null : new Uri[]{u}); pendOpen = null; }
    } else if (req == REQ_SAVE) {
      String txt = pendSave; pendSave = null;
      if (u == null || txt == null) { tell(false); return; }
      try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) { o.write(txt.getBytes(StandardCharsets.UTF_8)); tell(true); }
      catch (Exception e) { tell(false); }
    }
  }
  @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); w.saveState(o); }
  @Override public void onBackPressed() { if (w.canGoBack()) w.goBack(); else super.onBackPressed(); }
}
