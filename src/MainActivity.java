package cn.landsbetween.shouji;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.IOException;
import java.util.Collections;

/** Asset-only viewer. No remote scripts, JavaScript bridge, storage or network permissions. */
public final class MainActivity extends Activity {
    private static final String LOCAL = "appassets.androidplatform.net";
    private WebView view;

    @Override protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        int background = Color.rgb(16,19,17);
        getWindow().setStatusBarColor(background);
        getWindow().setNavigationBarColor(background);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(background);
        if (Build.VERSION.SDK_INT >= 35) {
            frame.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets padding = insets.getInsets(WindowInsets.Type.systemBars()
                     | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(padding.left,padding.top,padding.right,padding.bottom);
                return insets;
            });
        }
        view = new WebView(this);
        frame.addView(view, new FrameLayout.LayoutParams(-1,-1));
        setContentView(frame);
        view.setBackgroundColor(background);
        view.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setTextZoom(100);
        view.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest req) {
                Uri url = req.getUrl();
                String path = url.getPath();
                if ("https".equals(url.getScheme()) && LOCAL.equals(url.getHost()) && path != null &&
                        path.matches("/[A-Za-z0-9_./-]+") && !path.contains("..")) {
                    String mime = path.endsWith(".html") ? "text/html" :
                            path.endsWith(".css") ? "text/css" :
                            path.endsWith(".js") ? "application/javascript" :
                            path.endsWith(".webp") ? "image/webp" :
                            path.endsWith(".jpg") ? "image/jpeg" :
                            path.endsWith(".png") ? "image/png" :
                            path.endsWith(".woff2") ? "font/woff2" : "text/plain";
                    String charset = mime.startsWith("text/") || path.endsWith(".js") ? "UTF-8" : null;
                    try {
                        return new WebResourceResponse(mime, charset, getAssets().open(path.substring(1)));
                    } catch (IOException ignored) {}
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not found",Collections.emptyMap(),null);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest req) {
                Uri uri = req.getUrl();
                if (!req.isForMainFrame() || !"https".equals(uri.getScheme())) return true;
                if (LOCAL.equals(uri.getHost())) return false;
                if (req.hasGesture() && ("eldenring.wiki.gg".equals(uri.getHost()) || "wiki.biligame.com".equals(uri.getHost()) || "github.com".equals(uri.getHost()) || "eldenring.wiki.fextralife.com".equals(uri.getHost()))) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE)); }
                    catch (android.content.ActivityNotFoundException e) {
                        Toast.makeText(MainActivity.this,"未找到可用浏览器",Toast.LENGTH_SHORT).show();
                    }
                }
                return true;
            }
        });
        view.loadUrl("https://" + LOCAL + "/index.html");
    }
    @Override public void onBackPressed() {
        view.evaluateJavascript("typeof window.atlasBack==='function' && window.atlasBack()", result -> {
            if (!"true".equals(result)) finish();
        });
    }
    @Override protected void onDestroy() {
        if (view != null) {
            ((FrameLayout)view.getParent()).removeView(view);
            view.destroy();
        }
        super.onDestroy();
    }
}
