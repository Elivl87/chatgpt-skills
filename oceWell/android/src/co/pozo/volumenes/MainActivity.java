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
public class MainActivity extends Activity {
  private WebView w;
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
    @JavascriptInterface public void bars(final String top, final String bot, final boolean lightTop, final boolean lightBot) {
      runOnUiThread(new Runnable() { public void run() {
        try { paint(Color.parseColor(top), Color.parseColor(bot), lightTop, lightBot); } catch (Exception e) {}
      }});
    }
  }
  @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); w.saveState(o); }
  @Override public void onBackPressed() { if (w.canGoBack()) w.goBack(); else super.onBackPressed(); }
}
