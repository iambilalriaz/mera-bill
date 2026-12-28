package com.merabill.app;

import android.graphics.Color;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final long EXIT_WINDOW_MS = 2000;

    private long lastBackPressAt = -EXIT_WINDOW_MS;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getBridge().getWebView().addJavascriptInterface(new Shell(), "MeraBillShell");

        // Capacitor closes the app on back unless told otherwise.
        getOnBackPressedDispatcher()
            .addCallback(
                this,
                new OnBackPressedCallback(true) {
                    @Override
                    public void handleOnBackPressed() {
                        onBack();
                    }
                }
            );
    }

    /** Steps back through the app's screens, and leaves only on a second press at the first. */
    private void onBack() {
        WebView webView = getBridge().getWebView();

        // Behind the offline page is the page that failed, which would only fail again.
        String errorUrl = getBridge().getErrorUrl();
        boolean offline = errorUrl != null && errorUrl.equals(webView.getUrl());
        if (webView.canGoBack() && !offline) {
            webView.goBack();
            return;
        }

        long now = SystemClock.elapsedRealtime();
        if (now - lastBackPressAt < EXIT_WINDOW_MS) {
            finish();
            return;
        }
        lastBackPressAt = now;
        Toast.makeText(this, R.string.press_back_to_exit, Toast.LENGTH_SHORT).show();
    }

    /** Lets the page match the system bars to its theme. See lib/theme.ts. */
    private class Shell {

        @JavascriptInterface
        public void setDarkTheme(boolean dark) {
            runOnUiThread(
                () -> {
                    Window window = getWindow();
                    int color = Color.parseColor(dark ? "#0B0A14" : "#F4F3FA");
                    window.setStatusBarColor(color);
                    window.setNavigationBarColor(color);

                    WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(
                        window,
                        window.getDecorView()
                    );
                    bars.setAppearanceLightStatusBars(!dark);
                    bars.setAppearanceLightNavigationBars(!dark);
                }
            );
        }
    }
}
