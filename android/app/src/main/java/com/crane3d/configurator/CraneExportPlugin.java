package com.crane3d.configurator;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Locale;

@CapacitorPlugin(name = "CraneExport")
public class CraneExportPlugin extends Plugin {
    private static final int MAX_BYTES = 32 * 1024 * 1024;
    private static final int CHUNK_BYTES = 256 * 1024;

    // State and file I/O run on Capacitor's plugin thread. Only the picker runs on the UI thread.
    private File pendingFile;
    private String filename;
    private String mimeType;
    private int expectedBytes;
    private boolean choosing;

    @PluginMethod
    public void prepare(PluginCall call) {
        String name = call.getString("filename", "");
        int size = call.getInt("size", 0);
        String mime = mimeFor(name);
        if (pendingFile != null || choosing) {
            call.reject("已有文件正在保存，请稍后重试");
            return;
        }
        if (name.length() > 128 || name.matches("(?s).*[\\p{Cntrl}/\\\\].*") || mime == null || size < 1 || size > MAX_BYTES) {
            call.reject("不支持的导出文件或文件过大");
            return;
        }
        // A fixed, private cache path lets the next export replace a leftover after a process restart.
        File file = new File(getContext().getCacheDir(), "crane-export.pending");
        pendingFile = file;
        try (FileOutputStream ignored = new FileOutputStream(file)) {
            // Create or truncate the private staging file.
        } catch (IOException failure) {
            clearPending();
            call.reject("无法准备导出文件", failure);
            return;
        }
        filename = name;
        mimeType = mime;
        expectedBytes = size;
        call.resolve();
    }

    @PluginMethod
    public void append(PluginCall call) {
        String chunk = call.getString("data", "");
        if (pendingFile == null || choosing || chunk.length() > 4 * ((CHUNK_BYTES + 2) / 3)) {
            call.reject("导出文件状态无效");
            return;
        }
        try {
            byte[] bytes = Base64.decode(chunk, Base64.DEFAULT);
            if (bytes.length == 0 || bytes.length > CHUNK_BYTES || pendingFile.length() + bytes.length > expectedBytes) {
                call.reject("导出文件大小不符");
                return;
            }
            try (FileOutputStream file = new FileOutputStream(pendingFile, true)) {
                file.write(bytes);
            }
            call.resolve();
        } catch (IllegalArgumentException | IOException failure) {
            call.reject("无法暂存导出文件", failure);
        }
    }

    @PluginMethod
    public void save(PluginCall call) {
        if (pendingFile == null || choosing || pendingFile.length() != expectedBytes) {
            call.reject("导出文件尚未准备好");
            return;
        }
        choosing = true;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType(mimeType)
            .putExtra(Intent.EXTRA_TITLE, filename);
        // The activity's saved state contains only the small save() call, not the file contents.
        getBridge().executeOnMainThread(() -> {
            try {
                startActivityForResult(call, intent, "documentSelected");
            } catch (RuntimeException failure) {
                getBridge().execute(() -> {
                    clearPending();
                    call.reject("无法打开系统保存界面", failure);
                });
            }
        });
    }

    @ActivityCallback
    private void documentSelected(PluginCall call, ActivityResult result) {
        getBridge().execute(() -> {
            try {
                if (call == null) return;
                if (result.getResultCode() == Activity.RESULT_CANCELED) {
                    call.resolve(new JSObject().put("saved", false));
                    return;
                }
                Uri uri = result.getData() == null ? null : result.getData().getData();
                if (result.getResultCode() != Activity.RESULT_OK || uri == null || !"content".equals(uri.getScheme()) || pendingFile == null) {
                    call.reject("未获得有效的保存位置");
                    return;
                }
                try (FileInputStream input = new FileInputStream(pendingFile);
                     OutputStream output = getContext().getContentResolver().openOutputStream(uri, "wt")) {
                    if (output == null) throw new IOException("Document provider returned no stream");
                    byte[] buffer = new byte[65536];
                    int count;
                    while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
                }
                call.resolve(new JSObject().put("saved", true));
            } catch (IOException | SecurityException failure) {
                if (call != null) call.reject("无法写入选中的文件位置", failure);
            } finally {
                clearPending();
            }
        });
    }

    @PluginMethod
    public void discard(PluginCall call) {
        if (!choosing) clearPending();
        call.resolve();
    }

    private void clearPending() {
        if (pendingFile != null) pendingFile.delete();
        pendingFile = null;
        filename = null;
        mimeType = null;
        expectedBytes = 0;
        choosing = false;
    }

    private static String mimeFor(String filename) {
        String name = filename.toLowerCase(Locale.ROOT);
        if (name.endsWith(".json")) return "application/json";
        if (name.endsWith(".png")) return "image/png";
        if (name.endsWith(".gif")) return "image/gif";
        return null;
    }
}
