package ir.baran.daftar4;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;

@CapacitorPlugin(name = "ReportPrint")
public class ReportPrintPlugin extends Plugin {
    private final List<WebView> printViews = new ArrayList<>();

    @PluginMethod
    public void print(PluginCall call) {
        String html = call.getString("html", "");
        if (html.isEmpty()) {
            call.reject("محتوای گزارش خالی است");
            return;
        }
        getActivity().runOnUiThread(() -> {
            try {
                WebView webView = new WebView(getContext());
                webView.getSettings().setJavaScriptEnabled(false);
                printViews.add(webView);
                webView.setWebViewClient(new WebViewClient() {
                    @Override
                    public void onPageFinished(WebView view, String url) {
                        try {
                            PrintManager manager = (PrintManager) getContext().getSystemService(Context.PRINT_SERVICE);
                            if (manager == null) throw new IllegalStateException("سرویس چاپ اندروید در دسترس نیست");
                            String jobName = "گزارش دفتر حساب مغازه";
                            manager.print(jobName, view.createPrintDocumentAdapter(jobName),
                                new PrintAttributes.Builder()
                                    .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                                    .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                                    .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                    .build());
                            JSObject result = new JSObject();
                            result.put("opened", true);
                            call.resolve(result);
                        } catch (Exception e) {
                            call.reject("بازکردن پنجره چاپ ناموفق بود: " + e.getMessage(), e);
                        }
                    }
                });
                webView.loadDataWithBaseURL("https://localhost/", html, "text/html", "UTF-8", null);
            } catch (Exception e) {
                call.reject("آماده‌سازی گزارش برای چاپ ناموفق بود: " + e.getMessage(), e);
            }
        });
    }
}
