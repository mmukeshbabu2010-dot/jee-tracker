package com.vruntime.jeetracker;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

@CapacitorPlugin(name = "ApkUpdater")
public class ApkUpdaterPlugin extends Plugin {
    private static final String PACKAGE_ID = "com.vruntime.jeetracker";
    private static final String APK_NAME = "app-release.apk";
    private static final int MAX_MANIFEST_BYTES = 16 * 1024;
    private static final int MAX_REDIRECTS = 5;
    private static final long MAX_APK_BYTES = 150L * 1024L * 1024L;

    @PluginMethod
    public void getInstalledVersion(PluginCall call) {
        try {
            PackageInfo installed = getContext().getPackageManager()
                .getPackageInfo(getContext().getPackageName(), 0);
            JSObject result = new JSObject();
            result.put("version", installed.versionName == null ? "" : installed.versionName);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("The installed application version could not be read.", error);
        }
    }

    @PluginMethod
    public void getReleaseManifest(PluginCall call) {
        String url = call.getString("manifestUrl");
        String version = call.getString("version");
        if (!isReleaseUrl(url, version, "update-manifest.json")) {
            call.reject("The update manifest URL is not a trusted JEE Tracker release asset.");
            return;
        }
        new Thread(() -> {
            try {
                JSONObject manifest = readManifest(url, version);
                JSObject result = new JSObject();
                result.put("version", manifest.getString("version"));
                result.put("updateType", manifest.getString("updateType"));
                result.put("minimumSupportedVersion", manifest.optString("minimumSupportedVersion", ""));
                result.put("sha256", manifest.getString("sha256"));
                call.resolve(result);
            } catch (Exception error) {
                call.reject("The update information could not be verified.", error);
            }
        }).start();
    }

    @PluginMethod
    public void downloadAndVerifyApk(PluginCall call) {
        String manifestUrl = call.getString("manifestUrl");
        String apkUrl = call.getString("apkUrl");
        String version = call.getString("version");
        if (!isReleaseUrl(manifestUrl, version, "update-manifest.json") || !isReleaseUrl(apkUrl, version, APK_NAME)) {
            call.reject("The APK URL is not a trusted JEE Tracker release asset.");
            return;
        }
        new Thread(() -> {
            File partial = null;
            try {
                JSONObject manifest = readManifest(manifestUrl, version);
                if (!APK_NAME.equals(manifest.getString("apkAsset"))) {
                    throw new IllegalArgumentException("The release manifest names an unexpected APK.");
                }
                String expectedHash = manifest.getString("sha256").toLowerCase(Locale.ROOT);
                File updateDir = new File(getContext().getFilesDir(), "updates");
                if (!updateDir.exists() && !updateDir.mkdirs()) {
                    throw new IllegalStateException("Could not prepare secure update storage.");
                }
                File apk = new File(updateDir, APK_NAME);
                partial = new File(updateDir, APK_NAME + ".part");
                downloadFile(apkUrl, partial);
                String actualHash = sha256(partial);
                if (!MessageDigest.isEqual(
                    expectedHash.getBytes(java.nio.charset.StandardCharsets.US_ASCII),
                    actualHash.getBytes(java.nio.charset.StandardCharsets.US_ASCII)
                )) {
                    throw new SecurityException("The downloaded APK failed SHA-256 verification.");
                }
                verifyApkIdentity(partial, version);
                if (apk.exists() && !apk.delete()) {
                    throw new IllegalStateException("Could not replace the previous update file.");
                }
                if (!partial.renameTo(apk)) {
                    throw new IllegalStateException("Could not finish saving the verified APK.");
                }
                JSObject result = new JSObject();
                result.put("fileName", APK_NAME);
                result.put("version", version);
                result.put("sha256", actualHash);
                result.put("bytes", apk.length());
                call.resolve(result);
            } catch (Exception error) {
                if (partial != null && partial.exists()) partial.delete();
                call.reject("The APK could not be downloaded and verified.", error);
            }
        }).start();
    }

    @PluginMethod
    public void installApk(PluginCall call) {
        File apk = new File(new File(getContext().getFilesDir(), "updates"), APK_NAME);
        if (!apk.isFile()) {
            call.reject("Download and verify the update before installing it.");
            return;
        }
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && !getContext().getPackageManager().canRequestPackageInstalls()) {
                Intent settings = new Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + getContext().getPackageName())
                );
                settings.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(settings);
                JSObject result = new JSObject();
                result.put("permissionRequired", true);
                call.resolve(result);
                return;
            }
            Uri apkUri = FileProvider.getUriForFile(
                getContext(),
                getContext().getPackageName() + ".fileprovider",
                apk
            );
            Intent install = new Intent(Intent.ACTION_VIEW);
            install.setDataAndType(apkUri, "application/vnd.android.package-archive");
            install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(install);
            JSObject result = new JSObject();
            result.put("permissionRequired", false);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("Android could not open the package installer.", error);
        }
    }

    private JSONObject readManifest(String url, String expectedVersion) throws Exception {
        byte[] bytes = readBytes(url, MAX_MANIFEST_BYTES);
        JSONObject manifest = new JSONObject(new String(bytes, java.nio.charset.StandardCharsets.UTF_8));
        if (manifest.optInt("schemaVersion", -1) != 1
            || !PACKAGE_ID.equals(manifest.optString("packageId"))
            || !expectedVersion.equals(manifest.optString("version"))
            || !APK_NAME.equals(manifest.optString("apkAsset"))) {
            throw new SecurityException("The release manifest does not match this application and version.");
        }
        String hash = manifest.optString("sha256");
        if (!hash.matches("(?i)^[a-f0-9]{64}$")) {
            throw new SecurityException("The release manifest contains an invalid checksum.");
        }
        String updateType = manifest.optString("updateType", "");
        if (!("optional".equals(updateType) || "important".equals(updateType) || "mandatory".equals(updateType))) {
            throw new SecurityException("The release manifest contains an invalid update type.");
        }
        String minimum = manifest.optString("minimumSupportedVersion", "");
        if ("mandatory".equals(updateType) && !minimum.matches("^\\d+\\.\\d+\\.\\d+$")) {
            throw new SecurityException("A mandatory update must declare its minimum supported version.");
        }
        if (!minimum.isEmpty() && compareVersions(minimum, expectedVersion) > 0) {
            throw new SecurityException("The minimum supported version cannot be newer than this release.");
        }
        return manifest;
    }

    private boolean isReleaseUrl(String value, String version, String expectedAsset) {
        if (value == null || version == null || !version.matches("^\\d+\\.\\d+\\.\\d+$")) return false;
        try {
            Uri uri = Uri.parse(value);
            return "https".equals(uri.getScheme())
                && "github.com".equals(uri.getHost())
                && uri.getPath() != null
                && uri.getPath().equals("/mmukeshbabu2010-dot/jee-tracker/releases/download/v" + version + "/" + expectedAsset)
                && ("github.com".equals(uri.getAuthority()) || "github.com:443".equals(uri.getAuthority()))
                && uri.getQuery() == null
                && uri.getFragment() == null
                && (uri.getPort() == -1 || uri.getPort() == 443);
        } catch (Exception ignored) {
            return false;
        }
    }

    private HttpURLConnection openTrustedConnection(String initialUrl, long maxBytes) throws Exception {
        URL current = new URL(initialUrl);
        for (int redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
            if (!"https".equalsIgnoreCase(current.getProtocol())) {
                throw new SecurityException("Release downloads must use HTTPS.");
            }
            String host = current.getHost().toLowerCase(Locale.ROOT);
            if (!("github.com".equals(host)
                || "release-assets.githubusercontent.com".equals(host)
                || "objects.githubusercontent.com".equals(host)
                || "github-releases.githubusercontent.com".equals(host))) {
                throw new SecurityException("The release redirected to an untrusted download host.");
            }
            HttpURLConnection connection = (HttpURLConnection) current.openConnection();
            connection.setConnectTimeout(15000);
            connection.setReadTimeout(30000);
            connection.setInstanceFollowRedirects(false);
            connection.setRequestProperty("Accept", "application/octet-stream");
            connection.setRequestProperty("User-Agent", "JEE-Tracker-Android-Updater");
            int status = connection.getResponseCode();
            if (status >= 300 && status < 400) {
                String location = connection.getHeaderField("Location");
                connection.disconnect();
                if (location == null || redirects == MAX_REDIRECTS) {
                    throw new SecurityException("The release download redirect was invalid.");
                }
                current = new URL(current, location);
                continue;
            }
            if (status != HttpURLConnection.HTTP_OK) {
                connection.disconnect();
                throw new IllegalStateException("GitHub returned HTTP " + status + " for the release asset.");
            }
            long length = connection.getContentLengthLong();
            if (length > maxBytes) {
                connection.disconnect();
                throw new SecurityException("The release manifest is unexpectedly large.");
            }
            return connection;
        }
        throw new SecurityException("Too many release download redirects.");
    }

    private byte[] readBytes(String url, int maxBytes) throws Exception {
        HttpURLConnection connection = openTrustedConnection(url, maxBytes);
        try (InputStream input = connection.getInputStream();
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[4096];
            int read;
            while ((read = input.read(buffer)) != -1) {
                if (output.size() + read > maxBytes) throw new SecurityException("Release metadata is too large.");
                output.write(buffer, 0, read);
            }
            return output.toByteArray();
        } finally {
            connection.disconnect();
        }
    }

    private void downloadFile(String url, File destination) throws Exception {
        HttpURLConnection connection = openTrustedConnection(url, MAX_APK_BYTES);
        long total = connection.getContentLengthLong();
        long received = 0;
        try (InputStream input = connection.getInputStream();
             FileOutputStream output = new FileOutputStream(destination, false)) {
            byte[] buffer = new byte[32 * 1024];
            int read;
            while ((read = input.read(buffer)) != -1) {
                received += read;
                if (received > MAX_APK_BYTES) {
                    throw new SecurityException("The APK exceeds the allowed download size.");
                }
                output.write(buffer, 0, read);
                JSObject progress = new JSObject();
                progress.put("receivedBytes", received);
                progress.put("totalBytes", total);
                progress.put("percent", total > 0 ? Math.min(100, (int) (received * 100 / total)) : -1);
                notifyListeners("downloadProgress", progress);
            }
            output.getFD().sync();
        } finally {
            connection.disconnect();
        }
        if (destination.length() == 0) throw new IllegalStateException("GitHub returned an empty APK.");
    }

    private int compareVersions(String left, String right) {
        String[] a = left.split("\\.");
        String[] b = right.split("\\.");
        for (int index = 0; index < 3; index++) {
            int comparison = Integer.compare(Integer.parseInt(a[index]), Integer.parseInt(b[index]));
            if (comparison != 0) return comparison;
        }
        return 0;
    }

    private String sha256(File file) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        try (InputStream input = new FileInputStream(file)) {
            byte[] buffer = new byte[32 * 1024];
            int read;
            while ((read = input.read(buffer)) != -1) digest.update(buffer, 0, read);
        }
        StringBuilder result = new StringBuilder();
        for (byte value : digest.digest()) result.append(String.format(Locale.ROOT, "%02x", value));
        return result.toString();
    }

    private void verifyApkIdentity(File file, String expectedVersion) throws Exception {
        PackageManager manager = getContext().getPackageManager();
        int flags = PackageManager.GET_SIGNATURES;
        if (Build.VERSION.SDK_INT >= 28) flags |= PackageManager.GET_SIGNING_CERTIFICATES;
        PackageInfo archive = manager.getPackageArchiveInfo(file.getAbsolutePath(), flags);
        if (archive == null || !PACKAGE_ID.equals(archive.packageName)) {
            throw new SecurityException("The APK is not the JEE Tracker Android application.");
        }
        if (!expectedVersion.equals(archive.versionName)) {
            throw new SecurityException("The APK version does not match the release version.");
        }
        PackageInfo installed = manager.getPackageInfo(getContext().getPackageName(), flags);
        long installedCode = Build.VERSION.SDK_INT >= 28 ? installed.getLongVersionCode() : installed.versionCode;
        long archiveCode = Build.VERSION.SDK_INT >= 28 ? archive.getLongVersionCode() : archive.versionCode;
        if (archiveCode <= installedCode) {
            throw new SecurityException("The downloaded APK is not newer than the installed application.");
        }
        Set<String> installedSigners = signerDigests(installed);
        Set<String> archiveSigners = signerDigests(archive);
        archiveSigners.retainAll(installedSigners);
        if (archiveSigners.isEmpty()) {
            throw new SecurityException("The APK signing identity does not match the installed application.");
        }
    }

    private Set<String> signerDigests(PackageInfo info) throws Exception {
        Set<String> digests = new HashSet<>();
        Signature[] certificates = null;
        if (Build.VERSION.SDK_INT >= 28 && info.signingInfo != null) {
            certificates = info.signingInfo.getSigningCertificateHistory();
        } else if (info.signatures != null) {
            certificates = info.signatures;
        }
        if (certificates == null) return digests;
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        for (Signature certificate : certificates) {
            byte[] hash = digest.digest(certificate.toByteArray());
            StringBuilder value = new StringBuilder();
            for (byte item : hash) value.append(String.format(Locale.ROOT, "%02x", item));
            digests.add(value.toString());
        }
        return digests;
    }
}
