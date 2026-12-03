package app.horizon.library;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "ShareTarget")
public class ShareTargetPlugin extends Plugin {

    private String pendingText;

    @Override
    public void load() {
        pendingText = readSharedText(getActivity().getIntent());
        if (pendingText != null) {
            getActivity().setIntent(new Intent(Intent.ACTION_MAIN));
        }
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        String text = readSharedText(intent);
        if (text == null) return;

        JSObject data = new JSObject();
        data.put("text", text);
        notifyListeners("shared", data, true);
    }

    @PluginMethod
    public void consumePending(PluginCall call) {
        JSObject result = new JSObject();
        result.put("text", pendingText);
        pendingText = null;
        call.resolve(result);
    }

    private static String readSharedText(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return null;

        String type = intent.getType();
        if (type == null || !type.startsWith("text/")) return null;

        String text = intent.getStringExtra(Intent.EXTRA_TEXT);
        String subject = intent.getStringExtra(Intent.EXTRA_SUBJECT);

        if (text == null || text.trim().isEmpty()) return subject;
        if (subject == null || subject.trim().isEmpty() || text.contains(subject)) return text;

        return subject + "\n" + text;
    }
}
