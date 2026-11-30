package com.financenote.dompetku;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

@CapacitorPlugin(name = "AppUpdater")
public class AppUpdaterPlugin extends Plugin {

    private static final int MAX_REDIRECTS = 5;
    private static final int CONNECT_TIMEOUT_MS = 15_000;
    private static final int READ_TIMEOUT_MS = 60_000;
    private static final String APK_MIME_TYPE = "application/vnd.android.package-archive";
    private static final String APK_FILE_NAME = "DompetKu-update.apk";

    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final AtomicBoolean isDownloading = new AtomicBoolean(false);
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    private volatile File pendingApkFile = null;
    private volatile boolean waitingForInstallPermission = false;

    @PluginMethod
    @SuppressWarnings("deprecation")
    public void getAppInfo(PluginCall call) {
        Context context = getContext();
        try {
            PackageInfo pkgInfo = getPackageInfo(context);
            long versionCode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                ? pkgInfo.getLongVersionCode()
                : (long) pkgInfo.versionCode;
            JSObject result = new JSObject();
            result.put("versionName", pkgInfo.versionName != null ? pkgInfo.versionName : "1.0.0");
            result.put("versionCode", versionCode);
            result.put("packageName", context.getPackageName());
            result.put("canInstallPackages", hasInstallPackagesPermission(context));
            call.resolve(result);
        } catch (PackageManager.NameNotFoundException e) {
            call.reject("Gagal membaca info aplikasi: " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void canInstallPackages(PluginCall call) {
        JSObject result = new JSObject();
        result.put("granted", hasInstallPackagesPermission(getContext()));
        call.resolve(result);
    }

    @PluginMethod
    public void openInstallPermissionSettings(PluginCall call) {
        Context context = getContext();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            waitingForInstallPermission = true;
            mainHandler.post(() -> {
                try {
                    Intent intent = new Intent(
                        Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + context.getPackageName())
                    );
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    context.startActivity(intent);
                } catch (Exception ignored) {
                    waitingForInstallPermission = false;
                }
            });
        }
        JSObject result = new JSObject();
        result.put("opened", true);
        call.resolve(result);
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String downloadUrl = call.getString("url");
        if (downloadUrl == null || downloadUrl.trim().isEmpty()) {
            call.reject("URL APK tidak valid.");
            return;
        }
        if (!downloadUrl.startsWith("https://") && !downloadUrl.startsWith("http://")) {
            call.reject("URL APK harus menggunakan HTTP/HTTPS.");
            return;
        }

        if (!isDownloading.compareAndSet(false, true)) {
            call.reject("Proses unduhan pembaruan sedang berjalan.");
            return;
        }

        Context context = getContext();
        String userAgent = buildUserAgent(context);

        executor.execute(() -> {
            File updatesDir = new File(context.getCacheDir(), "updates");
            if (!updatesDir.exists() && !updatesDir.mkdirs()) {
                isDownloading.set(false);
                call.reject("Gagal membuat direktori cache untuk file update.");
                return;
            }

            cleanupOldUpdates(updatesDir);
            File partFile = new File(updatesDir, APK_FILE_NAME + ".part");
            File targetFile = new File(updatesDir, APK_FILE_NAME);

            HttpURLConnection connection = null;
            try {
                emitProgress(0, 0, -1, "downloading");
                connection = openConnectionWithRedirects(downloadUrl, userAgent, MAX_REDIRECTS);

                int status = connection.getResponseCode();
                if (status != HttpURLConnection.HTTP_OK) {
                    throw new IOException("Server mengembalikan HTTP " + status);
                }

                long totalBytes = connection.getContentLengthLong();
                long downloadedBytes = 0;
                int lastPercent = -1;

                try (
                    InputStream in = new BufferedInputStream(connection.getInputStream());
                    FileOutputStream out = new FileOutputStream(partFile)
                ) {
                    byte[] buffer = new byte[16 * 1024];
                    int read;
                    while ((read = in.read(buffer)) != -1) {
                        out.write(buffer, 0, read);
                        downloadedBytes += read;
                        if (totalBytes > 0) {
                            int percent = (int) Math.min(99, (downloadedBytes * 100L) / totalBytes);
                            if (percent != lastPercent) {
                                lastPercent = percent;
                                emitProgress(percent, downloadedBytes, totalBytes, "downloading");
                            }
                        } else if (downloadedBytes % (128 * 1024) < buffer.length) {
                            emitProgress(0, downloadedBytes, -1, "downloading");
                        }
                    }
                    out.flush();
                }

                if (!isValidApkFile(partFile)) {
                    throw new IOException("File yang diunduh bukan paket APK yang valid.");
                }

                if (targetFile.exists() && !targetFile.delete()) {
                    throw new IOException("Gagal mengganti file APK lama.");
                }
                if (!partFile.renameTo(targetFile)) {
                    throw new IOException("Gagal menyimpan file APK hasil unduhan.");
                }

                pendingApkFile = targetFile;
                emitProgress(100, downloadedBytes, totalBytes > 0 ? totalBytes : downloadedBytes, "ready");

                if (!hasInstallPackagesPermission(context)) {
                    waitingForInstallPermission = true;
                    JSObject result = new JSObject();
                    result.put("status", "permission_required");
                    result.put("filePath", targetFile.getAbsolutePath());
                    call.resolve(result);
                    return;
                }

                launchApkInstaller(context, targetFile);
                JSObject result = new JSObject();
                result.put("status", "installer_launched");
                result.put("filePath", targetFile.getAbsolutePath());
                call.resolve(result);
            } catch (Exception e) {
                if (partFile.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    partFile.delete();
                }
                emitProgress(0, 0, -1, "error");
                call.reject("Gagal mengunduh update: " + e.getMessage(), e);
            } finally {
                if (connection != null) {
                    connection.disconnect();
                }
                isDownloading.set(false);
            }
        });
    }

    @PluginMethod
    public void installDownloadedApk(PluginCall call) {
        Context context = getContext();
        File targetFile = pendingApkFile;
        if (targetFile == null || !targetFile.exists()) {
            File fallback = new File(new File(context.getCacheDir(), "updates"), APK_FILE_NAME);
            if (fallback.exists() && isValidApkFile(fallback)) {
                targetFile = fallback;
                pendingApkFile = fallback;
            }
        }

        if (targetFile == null || !targetFile.exists()) {
            call.reject("File APK update belum tersedia. Silakan unduh ulang.");
            return;
        }

        if (!hasInstallPackagesPermission(context)) {
            waitingForInstallPermission = true;
            JSObject result = new JSObject();
            result.put("status", "permission_required");
            call.resolve(result);
            return;
        }

        launchApkInstaller(context, targetFile);
        JSObject result = new JSObject();
        result.put("status", "installer_launched");
        call.resolve(result);
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        if (!waitingForInstallPermission) {
            return;
        }
        Context context = getContext();
        if (hasInstallPackagesPermission(context)) {
            waitingForInstallPermission = false;
            File targetFile = pendingApkFile;
            if (targetFile != null && targetFile.exists()) {
                JSObject data = new JSObject();
                data.put("granted", true);
                notifyListeners("installPermissionGranted", data);
                launchApkInstaller(context, targetFile);
            }
        }
    }

    @Override
    protected void handleOnDestroy() {
        executor.shutdownNow();
        super.handleOnDestroy();
    }

    private void emitProgress(int progress, long downloadedBytes, long totalBytes, String status) {
        JSObject data = new JSObject();
        data.put("progress", progress);
        data.put("downloadedBytes", downloadedBytes);
        data.put("totalBytes", totalBytes);
        data.put("status", status);
        notifyListeners("downloadProgress", data);
    }

    private void launchApkInstaller(Context context, File apkFile) {
        mainHandler.post(() -> {
            try {
                Uri contentUri = FileProvider.getUriForFile(
                    context,
                    context.getPackageName() + ".fileprovider",
                    apkFile
                );
                Intent installIntent = new Intent(Intent.ACTION_VIEW);
                installIntent.setDataAndType(contentUri, APK_MIME_TYPE);
                installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                context.startActivity(installIntent);
            } catch (Exception e) {
                emitProgress(0, 0, -1, "error");
            }
        });
    }

    private static boolean hasInstallPackagesPermission(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            return context.getPackageManager().canRequestPackageInstalls();
        }
        return true;
    }

    @SuppressWarnings("deprecation")
    private static PackageInfo getPackageInfo(Context context) throws PackageManager.NameNotFoundException {
        PackageManager pm = context.getPackageManager();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return pm.getPackageInfo(context.getPackageName(), PackageManager.PackageInfoFlags.of(0));
        }
        return pm.getPackageInfo(context.getPackageName(), 0);
    }

    private static String buildUserAgent(Context context) {
        try {
            PackageInfo info = getPackageInfo(context);
            return "DompetKu-Android/" + (info.versionName != null ? info.versionName : "1.0.0");
        } catch (Exception ignored) {
            return "DompetKu-Android/1.0.0";
        }
    }

    private static void cleanupOldUpdates(File updatesDir) {
        File[] files = updatesDir.listFiles();
        if (files == null) return;
        for (File file : files) {
            String name = file.getName();
            if (name.endsWith(".apk") || name.endsWith(".part")) {
                //noinspection ResultOfMethodCallIgnored
                file.delete();
            }
        }
    }

    private static boolean isValidApkFile(File file) {
        if (!file.exists() || file.length() < 4) return false;
        byte[] header = new byte[4];
        try (FileInputStream fis = new FileInputStream(file)) {
            int read = fis.read(header);
            return read == 4
                && header[0] == 0x50
                && header[1] == 0x4B
                && header[2] == 0x03
                && header[3] == 0x04;
        } catch (IOException e) {
            return false;
        }
    }

    @SuppressWarnings("deprecation")
    private static HttpURLConnection openConnectionWithRedirects(String urlStr, String userAgent, int remainingRedirects)
        throws IOException {
        URL url = new URL(urlStr);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setInstanceFollowRedirects(false);
        conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
        conn.setReadTimeout(READ_TIMEOUT_MS);
        conn.setRequestMethod("GET");
        conn.setRequestProperty("User-Agent", userAgent);
        conn.setRequestProperty("Accept", "application/octet-stream");

        int code = conn.getResponseCode();
        if (
            code == HttpURLConnection.HTTP_MOVED_PERM ||
            code == HttpURLConnection.HTTP_MOVED_TEMP ||
            code == HttpURLConnection.HTTP_SEE_OTHER ||
            code == 307 ||
            code == 308
        ) {
            if (remainingRedirects <= 0) {
                conn.disconnect();
                throw new IOException("Terlalu banyak redirect saat mengunduh APK.");
            }
            String location = conn.getHeaderField("Location");
            conn.disconnect();
            if (location == null || location.trim().isEmpty()) {
                throw new IOException("Redirect tanpa header Location.");
            }
            URL nextUrl = new URL(url, location);
            return openConnectionWithRedirects(nextUrl.toString(), userAgent, remainingRedirects - 1);
        }

        return conn;
    }
}
