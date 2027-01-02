import os, re
from pathlib import Path

# 0. Upgrade Android compileSdkVersion/targetSdkVersion to latest installed platform (up to Android 17 / API 37)
#    and inject Android 17 Material You, EdgeToEdge, WebKit & FusedLocation dependencies.
sdk_dir = Path(os.environ.get("ANDROID_HOME") or "/usr/local/lib/android/sdk")
installed_sdks = []
platforms_dir = sdk_dir / "platforms"
if platforms_dir.exists():
    for child in platforms_dir.iterdir():
        m = re.match(r"^android-(\d+)$", child.name)
        if m and (child / "android.jar").exists():
            installed_sdks.append(int(m.group(1)))
max_sdk = max([s for s in installed_sdks if s <= 37], default=0)

vars_path = Path("android/variables.gradle")
if vars_path.exists() and max_sdk >= 35:
    vtext = vars_path.read_text(encoding="utf-8")
    m_cur = re.search(r"compileSdkVersion\s*=\s*(\d+)", vtext)
    cur_sdk = int(m_cur.group(1)) if m_cur else 34
    effective_sdk = max(cur_sdk, max_sdk)
    vtext = re.sub(r"compileSdkVersion\s*=\s*\d+", f"compileSdkVersion = {effective_sdk}", vtext)
    vtext = re.sub(r"targetSdkVersion\s*=\s*\d+", f"targetSdkVersion = {effective_sdk}", vtext)
    vars_path.write_text(vtext, encoding="utf-8")
    print(f"Upgraded variables.gradle compileSdkVersion/targetSdkVersion -> {effective_sdk} (detected SDKs: {sorted(installed_sdks)})")

app_gradle_path = Path("android/app/build.gradle")
if app_gradle_path.exists():
    gtext = app_gradle_path.read_text(encoding="utf-8")
    extra_deps = [
        ("com.google.android.material:material", "    implementation 'com.google.android.material:material:1.12.0'"),
        ("androidx.activity:activity", "    implementation 'androidx.activity:activity:1.10.1'"),
        ("androidx.core:core", "    implementation 'androidx.core:core:1.16.0'"),
        ("androidx.webkit:webkit", "    implementation 'androidx.webkit:webkit:1.13.0'"),
        ("com.google.android.gms:play-services-location", "    implementation 'com.google.android.gms:play-services-location:21.3.0'"),
        ("com.google.android.gms:play-services-auth", "    implementation 'com.google.android.gms:play-services-auth:21.3.0'"),
        ("androidx.biometric:biometric", "    implementation 'androidx.biometric:biometric:1.1.0'"),
    ]
    if os.environ.get("FACEBOOK_APP_ID", "").strip() and os.environ.get("FACEBOOK_CLIENT_TOKEN", "").strip():
        extra_deps.append(("com.facebook.android:facebook-login", "    implementation 'com.facebook.android:facebook-login:19.0.1'"))
    missing_lines = [line for key, line in extra_deps if key not in gtext]
    if missing_lines and "dependencies {" in gtext:
        gtext = gtext.replace(
            "dependencies {\n",
            "dependencies {\n" + "\n".join(missing_lines) + "\n",
            1,
        )
        app_gradle_path.write_text(gtext, encoding="utf-8")

# 1. Add Android runtime permissions, Predictive Back opt-out & Alarm BroadcastReceiver
manifest_path = Path("android/app/src/main/AndroidManifest.xml")
manifest = manifest_path.read_text(encoding="utf-8")
perms = [
    "android.permission.ACCESS_FINE_LOCATION",
    "android.permission.ACCESS_COARSE_LOCATION",
    "android.permission.POST_NOTIFICATIONS",
    "android.permission.SCHEDULE_EXACT_ALARM",
    "android.permission.USE_EXACT_ALARM",
    "android.permission.WAKE_LOCK",
    "android.permission.VIBRATE",
    "android.permission.RECEIVE_BOOT_COMPLETED",
    "android.permission.REQUEST_INSTALL_PACKAGES",
    "android.permission.FOREGROUND_SERVICE",
    "android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK",
    "android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS",
    "android.permission.READ_CALENDAR",
    "android.permission.WRITE_CALENDAR",
    "android.permission.USE_BIOMETRIC",
    "android.permission.USE_FINGERPRINT",
]
perm_lines = "".join(
    f'    <uses-permission android:name="{p}" />\n'
    for p in perms
    if p not in manifest
)
if perm_lines:
    manifest = manifest.replace(
        "<application",
        perm_lines + "\n    <application",
        1,
    )

if "android.permission.WRITE_EXTERNAL_STORAGE" not in manifest:
    manifest = manifest.replace(
        "<application",
        '    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />\n\n    <application',
        1,
    )

manifest = manifest.replace(
    'android:theme="@style/AppTheme"',
    'android:theme="@style/AppTheme.NoActionBar"',
)

if "enableOnBackInvokedCallback" not in manifest:
    manifest = manifest.replace(
        "<application",
        '<application\n        android:enableOnBackInvokedCallback="false"',
        1,
    )

if "NashiraPrayerAlarmReceiver" not in manifest:
    receiver_decl = (
        '        <receiver android:name=".NashiraPrayerAlarmReceiver" '
        'android:enabled="true" android:exported="false" />\n'
    )
    manifest = manifest.replace("</application>", receiver_decl + "    </application>", 1)

if "NashiraBootReceiver" not in manifest:
    boot_receiver_decl = (
        '        <receiver android:name=".NashiraBootReceiver" '
        'android:enabled="true" android:exported="true">\n'
        '            <intent-filter>\n'
        '                <action android:name="android.intent.action.BOOT_COMPLETED" />\n'
        '                <action android:name="com.htc.intent.action.QUICKBOOT_POWERON" />\n'
        '                <action android:name="android.intent.action.TIMEZONE_CHANGED" />\n'
        '                <action android:name="android.intent.action.TIME_SET" />\n'
        '                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />\n'
        '            </intent-filter>\n'
        '        </receiver>\n'
    )
    manifest = manifest.replace("</application>", boot_receiver_decl + "    </application>", 1)

if "NashiraScheduleMaintenanceReceiver" not in manifest:
    maintenance_receiver_decl = (
        '        <receiver android:name=".NashiraScheduleMaintenanceReceiver" '
        'android:enabled="true" android:exported="false" />\n'
    )
    manifest = manifest.replace("</application>", maintenance_receiver_decl + "    </application>", 1)

if "NashiraAdzanService" not in manifest:
    service_decl = (
        '        <service\n'
        '            android:name=".NashiraAdzanService"\n'
        '            android:enabled="true"\n'
        '            android:exported="false"\n'
        '            android:foregroundServiceType="mediaPlayback" />\n'
    )
    manifest = manifest.replace("</application>", service_decl + "    </application>", 1)

if "NashiraPrayerWidgetCompactProvider" not in manifest:
    widget_receivers = (
        '        <receiver\n'
        '            android:name=".NashiraPrayerWidgetCompactProvider"\n'
        '            android:label="NASHIRA Jadwal Sholat (2x1)"\n'
        '            android:exported="false">\n'
        '            <intent-filter>\n'
        '                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />\n'
        '            </intent-filter>\n'
        '            <meta-data\n'
        '                android:name="android.appwidget.provider"\n'
        '                android:resource="@xml/widget_prayer_compact_info" />\n'
        '        </receiver>\n'
        '        <receiver\n'
        '            android:name=".NashiraPrayerWidgetMediumProvider"\n'
        '            android:label="NASHIRA Jadwal Sholat (4x1)"\n'
        '            android:exported="false">\n'
        '            <intent-filter>\n'
        '                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />\n'
        '            </intent-filter>\n'
        '            <meta-data\n'
        '                android:name="android.appwidget.provider"\n'
        '                android:resource="@xml/widget_prayer_medium_info" />\n'
        '        </receiver>\n'
        '        <receiver\n'
        '            android:name=".NashiraPrayerWidgetLargeProvider"\n'
        '            android:label="NASHIRA Jadwal Sholat Lengkap (4x2)"\n'
        '            android:exported="false">\n'
        '            <intent-filter>\n'
        '                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />\n'
        '            </intent-filter>\n'
        '            <meta-data\n'
        '                android:name="android.appwidget.provider"\n'
        '                android:resource="@xml/widget_prayer_large_info" />\n'
        '        </receiver>\n'
    )
    manifest = manifest.replace("</application>", widget_receivers + "    </application>", 1)

if "NashiraWidgetUpdateReceiver" not in manifest:
    widget_alarm_decl = (
        '        <receiver android:name=".NashiraWidgetUpdateReceiver" '
        'android:enabled="true" android:exported="false" />\n'
    )
    manifest = manifest.replace("</application>", widget_alarm_decl + "    </application>", 1)

# Dynamic Launcher Icons: 10 <activity-alias> entries targeting .MainActivity
# Note: Do NOT attach static android.app.shortcuts XML because static IDs block dynamic themed icon updates on One UI.
if "MainActivityAlias_nashira_green" not in manifest and "</application>" in manifest:
    launcher_filter_re = re.compile(
        r'\s*<intent-filter>\s*<action android:name="android\.intent\.action\.MAIN"\s*/>\s*<category android:name="android\.intent\.category\.LAUNCHER"\s*/>\s*</intent-filter>',
        re.MULTILINE,
    )
    if launcher_filter_re.search(manifest):
        manifest = launcher_filter_re.sub("", manifest, count=1)
        alias_slugs = [
            ("nashira_green", "NashiraGreen", True),
            ("mint_lavender", "MintLavender", False),
            ("samudra_blue", "SamudraBlue", False),
            ("lavender_violet", "LavenderViolet", False),
            ("lime_citrus", "LimeCitrus", False),
            ("krem_hangat", "KremHangat", False),
            ("terracotta_coral", "TerracottaCoral", False),
            ("rose_quartz", "RoseQuartz", False),
            ("slate_monochrome", "SlateMonochrome", False),
            ("burgundy", "Burgundy", False),
        ]
        alias_blocks = []
        for slug, style_name, is_default in alias_slugs:
            enabled_val = "true" if is_default else "false"
            alias_blocks.append(
                f'        <activity-alias\n'
                f'            android:name=".MainActivityAlias_{slug}"\n'
                f'            android:targetActivity=".MainActivity"\n'
                f'            android:enabled="{enabled_val}"\n'
                f'            android:exported="true"\n'
                f'            android:icon="@mipmap/ic_launcher_theme_{slug}"\n'
                f'            android:roundIcon="@drawable/ic_notif_theme_{slug}"\n'
                f'            android:theme="@style/Theme.Nashira.Splash.{style_name}"\n'
                f'            android:label="@string/app_name">\n'
                f'            <intent-filter>\n'
                f'                <action android:name="android.intent.action.MAIN" />\n'
                f'                <category android:name="android.intent.category.LAUNCHER" />\n'
                f'            </intent-filter>\n'
                f'        </activity-alias>\n'
            )
        manifest = manifest.replace("</application>", "".join(alias_blocks) + "    </application>", 1)

# Facebook Login native (audit tahap 10): only when Meta secrets exist.
fb_app_id = os.environ.get("FACEBOOK_APP_ID", "").strip()
fb_client_token = os.environ.get("FACEBOOK_CLIENT_TOKEN", "").strip()
if fb_app_id and fb_client_token and "com.facebook.sdk.ApplicationId" not in manifest:
    fb_decl = (
        '        <meta-data android:name="com.facebook.sdk.ApplicationId" android:value="@string/facebook_app_id" />\n'
        '        <meta-data android:name="com.facebook.sdk.ClientToken" android:value="@string/facebook_client_token" />\n'
        '        <activity android:name="com.facebook.FacebookActivity" android:configChanges="keyboard|keyboardHidden|screenLayout|screenSize|orientation" android:label="@string/app_name" android:exported="false" />\n'
        '        <activity android:name="com.facebook.CustomTabActivity" android:exported="true">\n'
        '            <intent-filter>\n'
        '                <action android:name="android.intent.action.VIEW" />\n'
        '                <category android:name="android.intent.category.DEFAULT" />\n'
        '                <category android:name="android.intent.category.BROWSABLE" />\n'
        '                <data android:scheme="@string/fb_login_protocol_scheme" />\n'
        '            </intent-filter>\n'
        '        </activity>\n'
    )
    manifest = manifest.replace("</application>", fb_decl + "    </application>", 1)
    fb_values_dir = Path("android/app/src/main/res/values")
    fb_values_dir.mkdir(parents=True, exist_ok=True)
    (fb_values_dir / "facebook_strings.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'
        f'    <string name="facebook_app_id">{fb_app_id}</string>\n'
        f'    <string name="facebook_client_token">{fb_client_token}</string>\n'
        f'    <string name="fb_login_protocol_scheme">fb{fb_app_id}</string>\n'
        '</resources>\n',
        encoding="utf-8",
    )

manifest_path.write_text(manifest, encoding="utf-8")

# 2. Ensure FileProvider file_paths.xml allows internal/external cache APK sharing
fp_path = Path("android/app/src/main/res/xml/file_paths.xml")
fp_path.parent.mkdir(parents=True, exist_ok=True)
fp_text = fp_path.read_text(encoding="utf-8") if fp_path.exists() else '<?xml version="1.0" encoding="utf-8"?>\n<paths xmlns:android="http://schemas.android.com/apk/res/android">\n</paths>\n'
additions = ""
if 'name="nashira_updates_ext"' not in fp_text:
    additions += '    <external-cache-path name="nashira_updates_ext" path="nashira-updates/" />\n'
if 'name="nashira_updates_cache"' not in fp_text:
    additions += '    <cache-path name="nashira_updates_cache" path="nashira-updates/" />\n'
if additions:
    fp_text = fp_text.replace("</paths>", additions + "</paths>")
    fp_path.write_text(fp_text, encoding="utf-8")

# 3. Write native NashiraUpdaterBridge.java for in-app APK download + live notification progress + FileProvider install
pkg_dir = Path("android/app/src/main/java/com/nashira/fsw")
pkg_dir.mkdir(parents=True, exist_ok=True)

bridge_java = r"""package com.nashira.fsw;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class NashiraUpdaterBridge {
  public static final String UPDATE_CHANNEL_ID = "nashira_apk_updates";
  private static final int UPDATE_NOTIFICATION_ID = 91042;

  private final Context context;
  private final WebView webView;
  private final Handler mainHandler = new Handler(Looper.getMainLooper());
  private final ExecutorService executor = Executors.newSingleThreadExecutor();
  private volatile File lastDownloadedApk;

  public NashiraUpdaterBridge(Context context, WebView webView) {
    this.context = context;
    this.webView = webView;
    ensureUpdateChannel();
  }

  private void ensureUpdateChannel() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
    try {
      NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
      if (nm == null || nm.getNotificationChannel(UPDATE_CHANNEL_ID) != null) return;
      NotificationChannel ch = new NotificationChannel(
          UPDATE_CHANNEL_ID,
          "Pembaruan APK NASHIRA",
          NotificationManager.IMPORTANCE_LOW
      );
      ch.setDescription("Menampilkan progres unduhan pembaruan APK NASHIRA secara langsung");
      ch.setShowBadge(false);
      ch.enableVibration(false);
      ch.setSound(null, null);
      nm.createNotificationChannel(ch);
    } catch (Throwable ignored) {}
  }

  private boolean canPostNotifications() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      return ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS)
          == PackageManager.PERMISSION_GRANTED;
    }
    return true;
  }

  private PendingIntent createOpenUpdateIntent() {
    Intent openApp = new Intent(context, MainActivity.class);
    openApp.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
    openApp.putExtra("routeTarget", "apk-update");
    int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
    return PendingIntent.getActivity(context, UPDATE_NOTIFICATION_ID, openApp, flags);
  }

  private PendingIntent createInstallPendingIntent(File apkFile) {
    try {
      if (apkFile != null && apkFile.exists()
          && (Build.VERSION.SDK_INT < Build.VERSION_CODES.O
              || context.getPackageManager().canRequestPackageInstalls())) {
        Uri apkUri = FileProvider.getUriForFile(
            context,
            context.getPackageName() + ".fileprovider",
            apkFile
        );
        Intent installIntent = new Intent(Intent.ACTION_VIEW);
        installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
        installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(context, UPDATE_NOTIFICATION_ID + 1, installIntent, flags);
      }
    } catch (Throwable ignored) {}
    return createOpenUpdateIntent();
  }

  private static String formatMb(long bytes) {
    if (bytes <= 0L) return "0.0 MB";
    double mb = bytes / (1024.0 * 1024.0);
    if (mb >= 0.1) {
      return String.format(Locale.US, "%.1f MB", mb);
    }
    return Math.max(1L, Math.round(bytes / 1024.0)) + " KB";
  }

  private void postProgressNotification(int percent, long downloaded, long total, boolean indeterminate, String statusTitle, String bodyText) {
    if (!canPostNotifications()) return;
    try {
      ensureUpdateChannel();
      NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
      if (nm == null) return;
      NotificationCompat.Builder builder = new NotificationCompat.Builder(context, UPDATE_CHANNEL_ID)
          .setSmallIcon(android.R.drawable.stat_sys_download)
          .setColor(Color.parseColor("#176B55"))
          .setContentTitle(statusTitle)
          .setContentText(bodyText)
          .setOngoing(true)
          .setOnlyAlertOnce(true)
          .setSilent(true)
          .setPriority(NotificationCompat.PRIORITY_LOW)
          .setCategory(NotificationCompat.CATEGORY_PROGRESS)
          .setContentIntent(createOpenUpdateIntent())
          .setProgress(100, Math.min(100, Math.max(0, percent)), indeterminate);
      nm.notify(UPDATE_NOTIFICATION_ID, builder.build());
    } catch (SecurityException ignored) {
    } catch (Throwable ignored) {}
  }

  private void postCompleteNotification(File apkFile, long totalBytes) {
    if (!canPostNotifications()) return;
    try {
      ensureUpdateChannel();
      NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
      if (nm == null) return;
      String sizeInfo = totalBytes > 0L ? " (" + formatMb(totalBytes) + ")" : "";
      NotificationCompat.Builder builder = new NotificationCompat.Builder(context, UPDATE_CHANNEL_ID)
          .setSmallIcon(android.R.drawable.stat_sys_download_done)
          .setColor(Color.parseColor("#176B55"))
          .setContentTitle("Unduhan NASHIRA APK selesai")
          .setContentText("Ketuk untuk memasang pembaruan" + sizeInfo)
          .setOngoing(false)
          .setAutoCancel(true)
          .setPriority(NotificationCompat.PRIORITY_DEFAULT)
          .setCategory(NotificationCompat.CATEGORY_STATUS)
          .setContentIntent(createInstallPendingIntent(apkFile));
      nm.notify(UPDATE_NOTIFICATION_ID, builder.build());
    } catch (SecurityException ignored) {
    } catch (Throwable ignored) {}
  }

  private void postErrorNotification(String reason) {
    if (!canPostNotifications()) return;
    try {
      ensureUpdateChannel();
      NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
      if (nm == null) return;
      NotificationCompat.Builder builder = new NotificationCompat.Builder(context, UPDATE_CHANNEL_ID)
          .setSmallIcon(android.R.drawable.stat_notify_error)
          .setColor(Color.parseColor("#176B55"))
          .setContentTitle("Unduhan APK belum berhasil")
          .setContentText(reason != null && !reason.isEmpty() ? reason : "Periksa koneksi lalu coba lagi di aplikasi")
          .setOngoing(false)
          .setAutoCancel(true)
          .setPriority(NotificationCompat.PRIORITY_DEFAULT)
          .setContentIntent(createOpenUpdateIntent());
      nm.notify(UPDATE_NOTIFICATION_ID, builder.build());
    } catch (SecurityException ignored) {
    } catch (Throwable ignored) {}
  }

  @JavascriptInterface
  public String getInstalledVersionName() {
    try {
      PackageInfo pInfo = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
      return (pInfo != null && pInfo.versionName != null) ? pInfo.versionName : "";
    } catch (Exception ex) {
      return "";
    }
  }

  @JavascriptInterface
  @SuppressWarnings("deprecation")
  public long getInstalledVersionCode() {
    try {
      PackageInfo pInfo = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
      if (pInfo == null) return 0L;
      return Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
          ? pInfo.getLongVersionCode()
          : (long) pInfo.versionCode;
    } catch (Exception ex) {
      return 0L;
    }
  }

  private void emitProgress(String jsonPayload) {
    final String js = "window.dispatchEvent(new CustomEvent('nashira-native-apk-progress',{detail:" + jsonPayload + "}));";
    mainHandler.post(() -> {
      if (webView != null) {
        webView.evaluateJavascript(js, null);
      }
    });
  }

  private static String escapeJson(String input) {
    if (input == null) return "";
    return input.replace("\\", "\\\\").replace("'", "\\'").replace("\"", "\\\"").replace("\n", " ").replace("\r", " ");
  }

  private HttpURLConnection openFollowingRedirects(String rawUrl) throws Exception {
    String currentUrl = rawUrl;
    for (int i = 0; i < 6; i++) {
      HttpURLConnection conn = (HttpURLConnection) new URL(currentUrl).openConnection();
      conn.setInstanceFollowRedirects(false);
      conn.setConnectTimeout(20000);
      conn.setReadTimeout(30000);
      conn.setRequestProperty("User-Agent", "NASHIRA-Android-Updater");
      int code = conn.getResponseCode();
      if (code == HttpURLConnection.HTTP_MOVED_TEMP
          || code == HttpURLConnection.HTTP_MOVED_PERM
          || code == HttpURLConnection.HTTP_SEE_OTHER
          || code == 307
          || code == 308) {
        String next = conn.getHeaderField("Location");
        conn.disconnect();
        if (next == null || next.isEmpty()) {
          throw new IllegalStateException("Empty redirect location");
        }
        currentUrl = next;
        continue;
      }
      return conn;
    }
    throw new IllegalStateException("Too many redirects");
  }

  @JavascriptInterface
  public void downloadApkInBackground(final String downloadUrl, final String rawFilename) {
    performApkDownload(downloadUrl, rawFilename, false);
  }

  @JavascriptInterface
  public void downloadAndInstallApk(final String downloadUrl, final String rawFilename) {
    performApkDownload(downloadUrl, rawFilename, true);
  }

  private void performApkDownload(
      final String downloadUrl,
      final String rawFilename,
      final boolean autoTriggerInstall) {
    final String safeName = (rawFilename == null || rawFilename.isEmpty())
        ? "nashira-update.apk"
        : rawFilename.replaceAll("[^a-zA-Z0-9._-]", "_");

    executor.execute(() -> {
      HttpURLConnection conn = null;
      try {
        postProgressNotification(0, 0L, 0L, true, "Menyiapkan pembaruan NASHIRA…", "Menghubungkan ke server rilis");
        conn = openFollowingRedirects(downloadUrl);
        int status = conn.getResponseCode();
        if (status < 200 || status >= 300) {
          String errMsg = "Koneksi server gagal (HTTP " + status + "). Silakan coba lagi.";
          postErrorNotification(errMsg);
          emitProgress("{\"phase\":\"error\",\"errorMessage\":\"" + escapeJson(errMsg) + "\"}");
          return;
        }

        long totalBytes = Math.max(0L, conn.getContentLengthLong());
        File baseDir = context.getExternalCacheDir() != null ? context.getExternalCacheDir() : context.getCacheDir();
        File outDir = new File(baseDir, "nashira-updates");
        if (!outDir.exists()) outDir.mkdirs();
        File outFile = new File(outDir, safeName);
        File tempFile = new File(outDir, safeName + ".part");

        byte[] buf = new byte[16384];
        long downloaded = 0L;
        long startedAt = System.currentTimeMillis();
        long lastEmitAt = 0L;
        long lastNotifAt = 0L;
        int lastNotifPct = -1;

        try (InputStream in = new BufferedInputStream(conn.getInputStream());
             FileOutputStream fos = new FileOutputStream(tempFile)) {
          int read;
          while ((read = in.read(buf)) != -1) {
            fos.write(buf, 0, read);
            downloaded += read;
            long now = System.currentTimeMillis();
            int pct = totalBytes > 0 ? (int) Math.min(99L, (downloaded * 100L) / totalBytes) : 0;

            if (now - lastEmitAt >= 180) {
              double elapsedSec = Math.max(0.1, (now - startedAt) / 1000.0);
              long speedBps = (long) (downloaded / elapsedSec);
              emitProgress("{\"phase\":\"downloading\",\"percent\":" + pct
                  + ",\"downloadedBytes\":" + downloaded
                  + ",\"totalBytes\":" + (totalBytes > 0 ? totalBytes : downloaded)
                  + ",\"speedBps\":" + speedBps
                  + ",\"filename\":\"" + escapeJson(safeName) + "\"}");
              lastEmitAt = now;
            }

            if ((pct != lastNotifPct && now - lastNotifAt >= 250) || now - lastNotifAt >= 650) {
              String bodyText = totalBytes > 0
                  ? pct + "% · " + formatMb(downloaded) + " / " + formatMb(totalBytes)
                  : formatMb(downloaded) + " terunduh…";
              postProgressNotification(
                  pct,
                  downloaded,
                  totalBytes,
                  totalBytes <= 0L,
                  "Mengunduh pembaruan NASHIRA…",
                  bodyText
              );
              lastNotifAt = now;
              lastNotifPct = pct;
            }
          }
          fos.flush();
        }

        if (outFile.exists()) {
          outFile.delete();
        }
        if (!tempFile.renameTo(outFile)) {
          throw new IllegalStateException("Gagal menyimpan berkas APK");
        }

        lastDownloadedApk = outFile;
        long finalTotal = totalBytes > 0 ? totalBytes : downloaded;
        postCompleteNotification(outFile, finalTotal);
        emitProgress("{\"phase\":\"ready\",\"percent\":100"
            + ",\"downloadedBytes\":" + downloaded
            + ",\"totalBytes\":" + finalTotal
            + ",\"speedBps\":0"
            + ",\"filename\":\"" + escapeJson(safeName) + "\"}");

        if (autoTriggerInstall) {
          emitProgress("{\"phase\":\"installing\",\"percent\":100,\"downloadedBytes\":" + downloaded + ",\"totalBytes\":" + finalTotal + ",\"filename\":\"" + escapeJson(safeName) + "\"}");
          mainHandler.post(() -> triggerInstallIntent(outFile));
        }
      } catch (Exception ex) {
        String friendlyMsg = (ex.getMessage() != null && !ex.getMessage().isEmpty())
            ? ex.getMessage()
            : "Koneksi terganggu saat mengunduh APK. Silakan coba lagi.";
        postErrorNotification(friendlyMsg);
        emitProgress("{\"phase\":\"error\",\"errorMessage\":\"" + escapeJson(friendlyMsg) + "\"}");
      } finally {
        if (conn != null) conn.disconnect();
      }
    });
  }

  @JavascriptInterface
  public void installLastDownloadedApk() {
    final File target = lastDownloadedApk;
    if (target != null && target.exists()) {
      emitProgress("{\"phase\":\"installing\",\"percent\":100,\"filename\":\"" + escapeJson(target.getName()) + "\"}");
      mainHandler.post(() -> triggerInstallIntent(target));
    }
  }

  private void triggerInstallIntent(File apkFile) {
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
          && !context.getPackageManager().canRequestPackageInstalls()) {
        Intent permIntent = new Intent(
            Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
            Uri.parse("package:" + context.getPackageName())
        );
        permIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        context.startActivity(permIntent);
        return;
      }

      Uri apkUri = FileProvider.getUriForFile(
          context,
          context.getPackageName() + ".fileprovider",
          apkFile
      );
      Intent installIntent = new Intent(Intent.ACTION_VIEW);
      installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
      installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
      context.startActivity(installIntent);
    } catch (Exception ex) {
      emitProgress("{\"phase\":\"error\",\"errorMessage\":\"" + escapeJson(ex.getMessage()) + "\"}");
    }
  }
}
"""
(pkg_dir / "NashiraUpdaterBridge.java").write_text(bridge_java, encoding="utf-8")

# 4. Write native NashiraNotificationBridge + NashiraPrayerAlarmReceiver for instant & scheduled push notifications
receiver_java = r"""package com.nashira.fsw;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class NashiraPrayerAlarmReceiver extends BroadcastReceiver {
  @Override
  public void onReceive(Context context, Intent intent) {
    if (intent == null) return;
    String title = intent.getStringExtra("title");
    String body = intent.getStringExtra("body");
    String channelId = intent.getStringExtra("channelId");
    String prayerKey = intent.getStringExtra("prayerKey");
    String routeTarget = intent.getStringExtra("routeTarget");
    int notifId = intent.getIntExtra("notifId", 1001);
    int displayNotifId = intent.getIntExtra("displayNotifId", 0);
    String dateKey = intent.getStringExtra("dateKey");
    if (title == null || title.isEmpty()) title = "Pengingat Sholat NASHIRA";
    if (body == null) body = "";
    if (channelId == null || channelId.isEmpty()) channelId = "nashira_general";
    if (prayerKey == null || prayerKey.isEmpty()) prayerKey = "subuh";
    if (routeTarget == null || routeTarget.isEmpty()) routeTarget = "ibadah";

    int resolvedId = displayNotifId > 0
        ? displayNotifId
        : NashiraNotificationBridge.resolveDisplayNotifId(prayerKey, dateKey, notifId);
    NashiraNotificationBridge.ensureAllChannels(context);
    NashiraNotificationBridge.postNotification(context, title, body, channelId, prayerKey, resolvedId, routeTarget);
// Renewal check: extends the armed horizon before it runs out,
// so adzan keeps coming even if the app is never opened again.
NashiraNotificationBridge.maybeTopUpSchedule(context);
  }
}
"""
(pkg_dir / "NashiraPrayerAlarmReceiver.java").write_text(receiver_java, encoding="utf-8")

boot_receiver_java = r"""package com.nashira.fsw;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

// Audit tahap 7: AlarmManager alarms are wiped by reboot and can shift on
// timezone/clock changes or app update. The stored location+method config
// lets NashiraNotificationBridge recompute and re-arm the horizon here,
// without the user opening the app.
public class NashiraBootReceiver extends BroadcastReceiver {
  @Override
  public void onReceive(Context context, Intent intent) {
    if (context == null) return;
    NashiraNotificationBridge.ensureAllChannels(context);
    NashiraNotificationBridge.reschedulePersistedAlarms(context);
  }
}
"""
(pkg_dir / "NashiraBootReceiver.java").write_text(boot_receiver_java, encoding="utf-8")

prayer_engine_java = r"""package com.nashira.fsw;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;

// Audit tahap 7 (revisi tanpa batas): native prayer-time engine. It recomputes
// every future date's realtime adzan times from the stored coordinates and
// Kemenag method parameters, so renewal never copies today's clock times and
// never needs the app to be opened. Solar calculation ported from the adhan
// library (MIT License, Copyright (c) 2016 Batoul Apps) with the exact
// parameters the JS side uses: Singapore base, Fajr angle 20, Isha angle 18,
// Shafi'i Asr, ihtiyati +2 minutes (Dzuhur +3 total), rounding up.
// Line-for-line mirror: src/services/prayerEnginePort.ts (parity-tested).
public class NashiraPrayerScheduleEngine {
  public static final int HORIZON_DAYS = 14;

  private static final String[] PRAYER_KEYS = {"subuh", "dzuhur", "ashar", "maghrib", "isya"};
  private static final String[] PRAYER_LABELS = {"Subuh", "Dzuhur", "Ashar", "Maghrib", "Isya"};

  // ---- solar math (adhan port) ----

  private static double dtr(double degrees) { return degrees * Math.PI / 180.0; }
  private static double rtd(double radians) { return radians * 180.0 / Math.PI; }
  private static double normalizeToScale(double num, double max) {
    return num - max * Math.floor(num / max);
  }
  private static double unwindAngle(double angle) { return normalizeToScale(angle, 360.0); }
  private static double quadrantShiftAngle(double angle) {
    if (angle >= -180 && angle <= 180) return angle;
    return angle - 360 * Math.round(angle / 360);
  }

  private static double julianDay(int year, int month, int day) {
    int y = month > 2 ? year : year - 1;
    int m = month > 2 ? month : month + 12;
    double d = day;
    int a = y / 100;
    int b = 2 - a + a / 4;
    int i0 = (int) (365.25 * (y + 4716));
    int i1 = (int) (30.6001 * (m + 1));
    return i0 + i1 + d + b - 1524.5;
  }

  private static double julianCentury(double jd) { return (jd - 2451545.0) / 36525; }

  private static double meanSolarLongitude(double t) {
    return unwindAngle(280.4664567 + 36000.76983 * t + 0.0003032 * t * t);
  }
  private static double meanLunarLongitude(double t) {
    return unwindAngle(218.3165 + 481267.8813 * t);
  }
  private static double ascendingLunarNodeLongitude(double t) {
    return unwindAngle(125.04452 - 1934.136261 * t + 0.0020708 * t * t + t * t * t / 450000);
  }
  private static double meanSolarAnomaly(double t) {
    return unwindAngle(357.52911 + 35999.05029 * t - 0.0001537 * t * t);
  }
  private static double solarEquationOfTheCenter(double t, double meanAnomaly) {
    double mrad = dtr(meanAnomaly);
    double term1 = (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(mrad);
    double term2 = (0.019993 - 0.000101 * t) * Math.sin(2 * mrad);
    double term3 = 0.000289 * Math.sin(3 * mrad);
    return term1 + term2 + term3;
  }
  private static double apparentSolarLongitude(double t, double meanLongitude) {
    double longitude = meanLongitude + solarEquationOfTheCenter(t, meanSolarAnomaly(t));
    double omega = 125.04 - 1934.136 * t;
    double lambda = longitude - 0.00569 - 0.00478 * Math.sin(dtr(omega));
    return unwindAngle(lambda);
  }
  private static double meanObliquityOfTheEcliptic(double t) {
    return 23.439291 - 0.013004167 * t - 0.0000001639 * t * t + 0.0000005036 * t * t * t;
  }
  private static double apparentObliquityOfTheEcliptic(double t, double meanObliquity) {
    double o = 125.04 - 1934.136 * t;
    return meanObliquity + 0.00256 * Math.cos(dtr(o));
  }
  private static double meanSiderealTime(double t) {
    double jd = t * 36525 + 2451545.0;
    double theta = 280.46061837 + 360.98564736629 * (jd - 2451545)
        + 0.000387933 * t * t - t * t * t / 38710000;
    return unwindAngle(theta);
  }
  private static double nutationInLongitude(double t, double l0, double lp, double omega) {
    double term1 = -17.2 / 3600 * Math.sin(dtr(omega));
    double term2 = 1.32 / 3600 * Math.sin(2 * dtr(l0));
    double term3 = 0.23 / 3600 * Math.sin(2 * dtr(lp));
    double term4 = 0.21 / 3600 * Math.sin(2 * dtr(omega));
    return term1 - term2 - term3 + term4;
  }
  private static double nutationInObliquity(double t, double l0, double lp, double omega) {
    double term1 = 9.2 / 3600 * Math.cos(dtr(omega));
    double term2 = 0.57 / 3600 * Math.cos(2 * dtr(l0));
    double term3 = 0.1 / 3600 * Math.cos(2 * dtr(lp));
    double term4 = 0.09 / 3600 * Math.cos(2 * dtr(omega));
    return term1 + term2 + term3 - term4;
  }

  private static class Solar {
    double declination;
    double rightAscension;
    double apparentSiderealTime;
  }

  private static Solar solarCoordinates(double jd) {
    double t = julianCentury(jd);
    double l0 = meanSolarLongitude(t);
    double lp = meanLunarLongitude(t);
    double omega = ascendingLunarNodeLongitude(t);
    double lambda = dtr(apparentSolarLongitude(t, l0));
    double theta0 = meanSiderealTime(t);
    double dPsi = nutationInLongitude(t, l0, lp, omega);
    double dEpsilon = nutationInObliquity(t, l0, lp, omega);
    double epsilon0 = meanObliquityOfTheEcliptic(t);
    double epsilonApparent = dtr(apparentObliquityOfTheEcliptic(t, epsilon0));
    Solar s = new Solar();
    s.declination = rtd(Math.asin(Math.sin(epsilonApparent) * Math.sin(lambda)));
    s.rightAscension = unwindAngle(rtd(Math.atan2(
        Math.cos(epsilonApparent) * Math.sin(lambda), Math.cos(lambda))));
    s.apparentSiderealTime =
        theta0 + dPsi * 3600 * Math.cos(dtr(epsilon0 + dEpsilon)) / 3600;
    return s;
  }

  private static double interpolate(double y2, double y1, double y3, double n) {
    double a = y2 - y1;
    double b = y3 - y2;
    double c = b - a;
    return y2 + n / 2 * (a + b + n * c);
  }
  private static double interpolateAngles(double y2, double y1, double y3, double n) {
    double a = unwindAngle(y2 - y1);
    double b = unwindAngle(y3 - y2);
    double c = b - a;
    return y2 + n / 2 * (a + b + n * c);
  }
  private static double altitudeOfCelestialBody(double lat, double decl, double hourAngle) {
    double term1 = Math.sin(dtr(lat)) * Math.sin(dtr(decl));
    double term2 = Math.cos(dtr(lat)) * Math.cos(dtr(decl)) * Math.cos(dtr(hourAngle));
    return rtd(Math.asin(term1 + term2));
  }
  private static double approximateTransit(double longitude, double sidereal, double ra) {
    double lw = longitude * -1;
    double m0 = normalizeToScale((ra + lw - sidereal) / 360, 1);
    double expected = normalizeToScale((12.0 - longitude / 15.0) / 24.0, 1);
    if (m0 - expected > 0.5) return m0 - 1.0;
    if (expected - m0 > 0.5) return m0 + 1.0;
    return m0;
  }

  private static class SolarDay {
    double approxTransit;
    double transit;
    double sunrise;
    double sunset;
    Solar solar;
    Solar prevSolar;
    Solar nextSolar;
    double latitude;
    double longitude;
  }

  private static double correctedTransit(SolarDay day) {
    double m0 = day.approxTransit;
    double lw = day.longitude * -1;
    double theta = unwindAngle(day.solar.apparentSiderealTime + 360.985647 * m0);
    double a = unwindAngle(interpolateAngles(day.solar.rightAscension,
        day.prevSolar.rightAscension, day.nextSolar.rightAscension, m0));
    double h = quadrantShiftAngle(theta - lw - a);
    double dm = h / -360;
    return (m0 + dm) * 24;
  }

  private static double correctedHourAngle(SolarDay day, double angle, boolean afterTransit) {
    double m0 = day.approxTransit;
    double lw = day.longitude * -1;
    double term1 = Math.sin(dtr(angle))
        - Math.sin(dtr(day.latitude)) * Math.sin(dtr(day.solar.declination));
    double term2 = Math.cos(dtr(day.latitude)) * Math.cos(dtr(day.solar.declination));
    double h0 = rtd(Math.acos(term1 / term2));
    double m = afterTransit ? m0 + h0 / 360 : m0 - h0 / 360;
    double theta = unwindAngle(day.solar.apparentSiderealTime + 360.985647 * m);
    double a = unwindAngle(interpolateAngles(day.solar.rightAscension,
        day.prevSolar.rightAscension, day.nextSolar.rightAscension, m));
    double delta = interpolate(day.solar.declination,
        day.prevSolar.declination, day.nextSolar.declination, m);
    double h = theta - lw - a;
    double altitude = altitudeOfCelestialBody(day.latitude, delta, h);
    double term3 = altitude - angle;
    double term4 = 360 * Math.cos(dtr(delta)) * Math.cos(dtr(day.latitude))
        * Math.sin(dtr(h));
    double dm = term3 / term4;
    return (m + dm) * 24;
  }

  private static SolarDay solarDay(double lat, double lng, int year, int month, int dom) {
    double jd = julianDay(year, month, dom);
    SolarDay day = new SolarDay();
    day.solar = solarCoordinates(jd);
    day.prevSolar = solarCoordinates(jd - 1);
    day.nextSolar = solarCoordinates(jd + 1);
    day.latitude = lat;
    day.longitude = lng;
    day.approxTransit = approximateTransit(lng, day.solar.apparentSiderealTime,
        day.solar.rightAscension);
    double solarAltitude = -50.0 / 60.0;
    day.transit = correctedTransit(day);
    day.sunrise = correctedHourAngle(day, solarAltitude, false);
    day.sunset = correctedHourAngle(day, solarAltitude, true);
    return day;
  }

  private static long utcMsFromHours(int year, int month, int dom, double hoursFloat) {
    int hours = (int) Math.floor(hoursFloat);
    int minutes = (int) Math.floor((hoursFloat - hours) * 60);
    int seconds = (int) Math.floor((hoursFloat - (hours + minutes / 60.0)) * 3600);
    Calendar cal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
    cal.clear();
    cal.set(year, month - 1, dom, hours, minutes, seconds);
    return cal.getTimeInMillis();
  }

  private static long roundedMinuteUp(long ms) {
    Calendar cal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
    cal.setTimeInMillis(ms);
    int seconds = cal.get(Calendar.SECOND);
    return ms + (60 - seconds) * 1000L;
  }

  private static long roundedMinuteNearest(long ms) {
    Calendar cal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
    cal.setTimeInMillis(ms);
    int seconds = cal.get(Calendar.SECOND);
    int offset = seconds >= 30 ? 60 - seconds : -seconds;
    return ms + offset * 1000L;
  }

  // Raw day: [fajr, sunrise, dhuhr, asr, maghrib, isha] epoch ms.
  private static long[] rawDayTimes(double lat, double lng, int year, int month, int dom) {
    SolarDay day = solarDay(lat, lng, year, month, dom);
    Calendar tomorrowCal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
    tomorrowCal.clear();
    tomorrowCal.set(year, month - 1, dom);
    tomorrowCal.add(Calendar.DAY_OF_MONTH, 1);
    int ty = tomorrowCal.get(Calendar.YEAR);
    int tm = tomorrowCal.get(Calendar.MONTH) + 1;
    int td = tomorrowCal.get(Calendar.DAY_OF_MONTH);
    SolarDay tomorrow = solarDay(lat, lng, ty, tm, td);

    long dhuhrTime = utcMsFromHours(year, month, dom, day.transit);
    long sunriseTime = utcMsFromHours(year, month, dom, day.sunrise);
    long sunsetTime = utcMsFromHours(year, month, dom, day.sunset);

    double tangent = Math.abs(lat - day.solar.declination);
    double inverse = 1 + Math.tan(dtr(tangent));
    double asrAngle = rtd(Math.atan(1.0 / inverse));
    long asrTime = utcMsFromHours(year, month, dom,
        correctedHourAngle(day, asrAngle, true));

    long tomorrowSunrise = utcMsFromHours(ty, tm, td, tomorrow.sunrise);
    double nightSeconds = (tomorrowSunrise - sunsetTime) / 1000.0;

    long fajrTime = utcMsFromHours(year, month, dom,
        correctedHourAngle(day, -20, false));
    long safeFajr = sunriseTime - (long) (nightSeconds / 2 * 1000);
    if (safeFajr > fajrTime) fajrTime = safeFajr;

    long ishaTime = utcMsFromHours(year, month, dom,
        correctedHourAngle(day, -18, true));
    long safeIsha = sunsetTime + (long) (nightSeconds / 2 * 1000);
    if (safeIsha < ishaTime) ishaTime = safeIsha;

    long minute = 60 * 1000L;
    return new long[]{
        roundedMinuteUp(fajrTime + 2 * minute),
        roundedMinuteUp(sunriseTime),
        roundedMinuteUp(dhuhrTime + 3 * minute),
        roundedMinuteUp(asrTime + 2 * minute),
        roundedMinuteUp(sunsetTime + 2 * minute),
        roundedMinuteUp(ishaTime + 2 * minute),
    };
  }

  // Day times: [subuh, sunrise, dzuhur, ashar, maghrib, isya, tahajud, dhuha].
  public static long[] computeDayTimes(double lat, double lng, int year, int month, int dom) {
    long[] today = rawDayTimes(lat, lng, year, month, dom);
    Calendar prevCal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
    prevCal.clear();
    prevCal.set(year, month - 1, dom);
    prevCal.add(Calendar.DAY_OF_MONTH, -1);
    long[] prev = rawDayTimes(lat, lng, prevCal.get(Calendar.YEAR),
        prevCal.get(Calendar.MONTH) + 1, prevCal.get(Calendar.DAY_OF_MONTH));
    double nightDurationSeconds = (today[0] - prev[4]) / 1000.0;
    long tahajud = roundedMinuteNearest(
        prev[4] + (long) (nightDurationSeconds * (2.0 / 3.0) * 1000));
    long dhuha = today[1] + 20 * 60 * 1000L;
    return new long[]{today[0], today[1], today[2], today[3], today[4], today[5],
        tahajud, dhuha};
  }

  // ---- item generation (mirrors buildReminderItemsForDay in JS) ----

  private static int alarmIdFor(String itemId) {
    int h = ("alarm_" + itemId).hashCode();
    return (Math.abs(h) % 800000) + 100000;
  }

  private static int displayIdFor(String prayerKey, String dateKey, int alarmId) {
    boolean isPrayer = "subuh".equals(prayerKey) || "dzuhur".equals(prayerKey)
        || "ashar".equals(prayerKey) || "maghrib".equals(prayerKey)
        || "isya".equals(prayerKey) || "wirid-pagi".equals(prayerKey)
        || "wirid-sore".equals(prayerKey);
    if (!isPrayer) return alarmId;
    int h = ("prayer_" + prayerKey + "_" + dateKey).hashCode();
    return (Math.abs(h) % 800000) + 20000;
  }

  private static String zoneHHmm(long ms, int offsetHours) {
    Calendar cal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
    cal.setTimeInMillis(ms + offsetHours * 3600 * 1000L);
    return String.format(Locale.US, "%02d:%02d",
        cal.get(Calendar.HOUR_OF_DAY), cal.get(Calendar.MINUTE));
  }

  private static int zoneMinuteOfDay(long ms, int offsetHours) {
    Calendar cal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
    cal.setTimeInMillis(ms + offsetHours * 3600 * 1000L);
    return cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE);
  }

  private static long zoneTimestampMs(int year, int month, int dom,
      int hour, int minute, int offsetHours) {
    Calendar cal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
    cal.clear();
    cal.set(year, month - 1, dom, hour - offsetHours, minute, 0);
    return cal.getTimeInMillis();
  }

  private static JSONObject item(String id, String prayerKey, String kind,
      String routeTarget, String title, String body, long triggerAtMs,
      String dateKey) throws Exception {
    int alarmId = alarmIdFor(id);
    JSONObject obj = new JSONObject();
    obj.put("id", alarmId);
    obj.put("displayNotifId", displayIdFor(prayerKey, dateKey, alarmId));
    obj.put("dateKey", dateKey);
    obj.put("kind", kind);
    obj.put("prayerKey", prayerKey);
    obj.put("routeTarget", routeTarget);
    obj.put("title", title);
    obj.put("body", body);
    obj.put("triggerAtMs", triggerAtMs);
    return obj;
  }

  /**
   * Builds the next HORIZON_DAYS of reminder items from the stored config.
   * Adzan, pre-10m, wirid and sunnah are computed per date; Nashira Daily
   * items are taken from the precomputed table inside the same window.
   */
  public static JSONArray buildHorizonItems(JSONObject config, JSONArray dailyTable,
      long nowMs) throws Exception {
    List<JSONObject> out = new ArrayList<>();
    Set<String> seen = new HashSet<>();
    if (config == null || !config.optBoolean("masterEnabled", true)) {
      return new JSONArray();
    }
    double lat = config.optDouble("latitude", 0);
    double lng = config.optDouble("longitude", 0);
    int offsetHours = config.optInt("timezoneOffsetHours", 7);
    String tzLabel = config.optString("timezoneLabel", "WIB");
    String regionLabel = config.optString("regionName", "") + " (" + tzLabel + ")";
    int leadMinutes = config.optInt("leadMinutes", 0);
    JSONObject enabled = config.optJSONObject("enabled");
    JSONObject sunnahEnabled = config.optJSONObject("sunnahEnabled");
    JSONObject atmosphere = config.optJSONObject("atmosphere");
    boolean pre10 = config.optBoolean("prePrayer10mEnabled", true);
    boolean wirid = config.optBoolean("wiridReminderEnabled", true);

    Calendar zoneNow = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
    zoneNow.setTimeInMillis(nowMs + offsetHours * 3600 * 1000L);
    int startYear = zoneNow.get(Calendar.YEAR);
    int startMonth = zoneNow.get(Calendar.MONTH) + 1;
    int startDom = zoneNow.get(Calendar.DAY_OF_MONTH);

    for (int dayOffset = 0; dayOffset < HORIZON_DAYS; dayOffset++) {
      Calendar dayCal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
      dayCal.clear();
      dayCal.set(startYear, startMonth - 1, startDom);
      dayCal.add(Calendar.DAY_OF_MONTH, dayOffset);
      int year = dayCal.get(Calendar.YEAR);
      int month = dayCal.get(Calendar.MONTH) + 1;
      int dom = dayCal.get(Calendar.DAY_OF_MONTH);
      String dateStamp = String.format(Locale.US, "%04d-%02d-%02d", year, month, dom);
      long[] t = computeDayTimes(lat, lng, year, month, dom);
      long[] slots = {t[0], t[2], t[3], t[4], t[5]};

      for (int i = 0; i < PRAYER_KEYS.length; i++) {
        String key = PRAYER_KEYS[i];
        if (enabled != null && !enabled.optBoolean(key, true)) continue;
        String time = zoneHHmm(slots[i], offsetHours);
        JSONObject atmo = atmosphere != null ? atmosphere.optJSONObject(key) : null;
        String headline = atmo != null ? atmo.optString("headline", "") : "";
        String reflection = atmo != null ? atmo.optString("reflection", "") : "";
        String title = leadMinutes == 0
            ? headline + " (" + time + " " + tzLabel + ")"
            : leadMinutes + " Menit Menuju " + PRAYER_LABELS[i] + " \u00b7 " + time;
        String body = leadMinutes == 0
            ? reflection + " (" + regionLabel + ")"
            : "Persiapkan diri menuju waktu " + PRAYER_LABELS[i] + " di " + regionLabel + ".";
        addItem(out, seen, item(dateStamp + ":" + key + ":" + leadMinutes, key,
            "prayer", "ibadah", title, body,
            slots[i] - leadMinutes * 60 * 1000L, dateStamp), nowMs);
        if (pre10) {
          addItem(out, seen, item(dateStamp + ":" + key + ":pre10m", key,
              "pre-prayer", "ibadah",
              "Pengingat 10 Menit Sebelum " + PRAYER_LABELS[i] + " (" + time + ")",
              "Persiapkan wudhu dan tenangkan hati menuju sholat \u00b7 " + regionLabel + ".",
              slots[i] - 10 * 60 * 1000L, dateStamp), nowMs);
        }
      }

      if (wirid) {
        int dhuhaMin = zoneMinuteOfDay(t[7], offsetHours);
        int dzuhurMin = zoneMinuteOfDay(t[2], offsetHours);
        int asharMin = zoneMinuteOfDay(t[3], offsetHours);
        int maghribMin = zoneMinuteOfDay(t[4], offsetHours);
        int pagiRaw = (int) Math.round(dhuhaMin + (dzuhurMin - dhuhaMin) * 0.42);
        int pagiMin = Math.max(dhuhaMin + 90, Math.min(dzuhurMin - 90, pagiRaw));
        int soreRaw = (int) Math.round((asharMin + maghribMin) / 2.0);
        int soreMin = Math.max(asharMin + 45, Math.min(maghribMin - 45, soreRaw));
        String pagiFmt = String.format(Locale.US, "%02d:%02d", pagiMin / 60, pagiMin % 60);
        String soreFmt = String.format(Locale.US, "%02d:%02d", soreMin / 60, soreMin % 60);
        addItem(out, seen, item(dateStamp + ":wirid-pagi", "wirid-pagi", "wirid",
            "wirid-pagi",
            "Waktunya Wirid & Doa Pagi Hari (" + pagiFmt + " " + tzLabel + ")",
            "Di antara waktu Dhuha & Dzuhur \u00b7 Ketuk untuk membuka Dzikir & Doa Pagi.",
            zoneTimestampMs(year, month, dom, pagiMin / 60, pagiMin % 60, offsetHours),
            dateStamp), nowMs);
        addItem(out, seen, item(dateStamp + ":wirid-sore", "wirid-sore", "wirid",
            "wirid-petang",
            "Waktunya Wirid & Doa Sore Hari (" + soreFmt + " " + tzLabel + ")",
            "Di antara waktu Ashar & Maghrib \u00b7 Ketuk untuk membuka Dzikir & Doa Petang.",
            zoneTimestampMs(year, month, dom, soreMin / 60, soreMin % 60, offsetHours),
            dateStamp), nowMs);
      }

      boolean tahajudEnabled = sunnahEnabled == null
          || sunnahEnabled.optBoolean("tahajud", true);
      boolean dhuhaEnabled = sunnahEnabled == null
          || sunnahEnabled.optBoolean("dhuha", true);
      if (tahajudEnabled) {
        addItem(out, seen, item(dateStamp + ":sunnah:tahajud", "tahajud", "sunnah",
            "ibadah",
            "Waktu Sholat Sunnah Tahajud (" + zoneHHmm(t[6], offsetHours) + " "
                + tzLabel + ")",
            "Sepertiga malam akhir hingga Subuh \u00b7 Bangun sejenak bermunajat di "
                + regionLabel + ".",
            t[6], dateStamp), nowMs);
      }
      if (dhuhaEnabled) {
        addItem(out, seen, item(dateStamp + ":sunnah:dhuha", "dhuha", "sunnah",
            "ibadah",
            "Waktu Sholat Sunnah Dhuha (" + zoneHHmm(t[7], offsetHours) + " "
                + tzLabel + ")",
            "Waktu Dhuha hingga sebelum Dzuhur \u00b7 Raih keberkahan pagi di "
                + regionLabel + ".",
            t[7], dateStamp), nowMs);
      }
    }

    if (config.optBoolean("dailyInsightEnabled", true) && dailyTable != null) {
      boolean quietManual = config.optBoolean("quietManual", false);
      long quietExpires = config.isNull("quietExpiresAtMs")
          ? 0L : config.optLong("quietExpiresAtMs", 0L);
      long windowEnd = nowMs + HORIZON_DAYS * 24L * 3600 * 1000;
      for (int i = 0; i < dailyTable.length(); i++) {
        JSONObject daily = dailyTable.optJSONObject(i);
        if (daily == null) continue;
        long trigger = daily.optLong("triggerAtMs", 0L);
        if (trigger <= nowMs + 1500 || trigger > windowEnd) continue;
        if (quietManual) continue;
        if (quietExpires > 0 && trigger < quietExpires) continue;
        String dedupeKey = "daily:" + trigger;
        if (!seen.add(dedupeKey)) continue;
        out.add(daily);
      }
    }

    Collections.sort(out, new Comparator<JSONObject>() {
      @Override
      public int compare(JSONObject a, JSONObject b) {
        long diff = a.optLong("triggerAtMs", 0L) - b.optLong("triggerAtMs", 0L);
        return diff < 0 ? -1 : (diff > 0 ? 1 : 0);
      }
    });
    JSONArray result = new JSONArray();
    for (JSONObject obj : out) result.put(obj);
    return result;
  }

  private static void addItem(List<JSONObject> out, Set<String> seen, JSONObject obj,
      long nowMs) {
    long trigger = obj.optLong("triggerAtMs", 0L);
    if (trigger <= nowMs + 1500) return;
    String dedupeKey = obj.optInt("id", 0) + ":" + trigger;
    if (!seen.add(dedupeKey)) return;
    out.add(obj);
  }
}
"""
(pkg_dir / "NashiraPrayerScheduleEngine.java").write_text(prayer_engine_java, encoding="utf-8")

maintenance_receiver_java = r"""package com.nashira.fsw;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

// Audit tahap 7 (revisi tanpa batas): daily maintenance alarm. It checks the
// armed horizon and, once less than 7 days remain, recomputes and re-arms the
// next 14 days from the stored config. Together with the firing-receiver and
// boot-receiver checks, renewal survives even if one trigger is missed.
public class NashiraScheduleMaintenanceReceiver extends BroadcastReceiver {
  @Override
  public void onReceive(Context context, Intent intent) {
    if (context == null) return;
    NashiraNotificationBridge.ensureAllChannels(context);
    NashiraNotificationBridge.maybeTopUpSchedule(context);
  }
}
"""
(pkg_dir / "NashiraScheduleMaintenanceReceiver.java").write_text(maintenance_receiver_java, encoding="utf-8")

notifier_java = r"""package com.nashira.fsw;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.widget.RemoteViews;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

public class NashiraNotificationBridge {
  private final Activity activity;
  private static final String PREFS_NAME = "nashira_notifier_prefs";
  public static final String VISUAL_CHANNEL_ID = "nashira_adzan_visual";

  public NashiraNotificationBridge(Activity activity) {
    this.activity = activity;
    ensureAllChannels(activity);
  }

  public static void ensureAllChannels(Context context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
    NotificationManager nm = context.getSystemService(NotificationManager.class);
    if (nm == null) return;

    AudioAttributes alarmAttrs = new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_NOTIFICATION)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build();

    createAdzanChannel(context, nm, "nashira_adzan_makkah", "Adzan Sholat (Makkah)", "adzan_makkah", alarmAttrs);
    createAdzanChannel(context, nm, "nashira_adzan_madinah", "Adzan Sholat (Madinah)", "adzan_madinah", alarmAttrs);
    createAdzanChannel(context, nm, "nashira_adzan_mishary", "Adzan Sholat (Mishary)", "adzan_mishary", alarmAttrs);

    if (nm.getNotificationChannel(VISUAL_CHANNEL_ID) == null) {
      NotificationChannel visual = new NotificationChannel(
          VISUAL_CHANNEL_ID,
          "Notifikasi Adzan Full",
          NotificationManager.IMPORTANCE_HIGH
      );
      visual.setDescription("Menampilkan notifikasi waktu sholat saat Adzan penuh diputar hingga selesai");
      visual.setSound(null, null);
      visual.enableVibration(true);
      nm.createNotificationChannel(visual);
    }

    if (nm.getNotificationChannel("nashira_general") == null) {
      NotificationChannel general = new NotificationChannel(
          "nashira_general",
          "Notifikasi NASHIRA",
          NotificationManager.IMPORTANCE_HIGH
      );
      general.setDescription("Pengingat sholat, jadwal tahlil, dan pembaruan APK");
      general.enableVibration(true);
      nm.createNotificationChannel(general);
    }

    if (nm.getNotificationChannel("nashira_daily") == null) {
      NotificationChannel daily = new NotificationChannel(
          "nashira_daily",
          "Nashira Daily",
          NotificationManager.IMPORTANCE_DEFAULT
      );
      daily.setDescription("Kutipan Hadits, Ayat Pilihan, dan Hikmah Harian setiap pagi pukul 07:00");
      daily.enableVibration(true);
      nm.createNotificationChannel(daily);
    }
  }

  private static void createAdzanChannel(
      Context context,
      NotificationManager nm,
      String channelId,
      String name,
      String rawName,
      AudioAttributes attrs
  ) {
    if (nm.getNotificationChannel(channelId) != null) return;
    NotificationChannel ch = new NotificationChannel(channelId, name, NotificationManager.IMPORTANCE_HIGH);
    ch.enableVibration(true);
    int resId = context.getResources().getIdentifier(rawName, "raw", context.getPackageName());
    if (resId != 0) {
      Uri soundUri = Uri.parse(ContentResolver.SCHEME_ANDROID_RESOURCE + "://" + context.getPackageName() + "/" + resId);
      ch.setSound(soundUri, attrs);
    }
    nm.createNotificationChannel(ch);
  }

  private static String resolveSceneDrawableName(String prayerKey) {
    if (prayerKey == null) return null;
    String clean = prayerKey.trim().toLowerCase();
    if ("tahajud".equals(clean) || "subuh".equals(clean) || "dhuha".equals(clean)
        || "dzuhur".equals(clean) || "ashar".equals(clean)
        || "maghrib".equals(clean) || "isya".equals(clean)) {
      return "notif_scene_" + clean;
    }
    if ("wirid-pagi".equals(clean)) {
      return "notif_scene_wirid_pagi";
    }
    if ("wirid-sore".equals(clean)) {
      return "notif_scene_wirid_sore";
    }
    return null;
  }

  private static String resolveRawAdzanName(String channelId) {
    if ("nashira_adzan_madinah".equals(channelId)) return "adzan_madinah";
    if ("nashira_adzan_mishary".equals(channelId)) return "adzan_mishary";
    return "adzan_makkah";
  }

  private static Bitmap decodeAssetBitmap(Context context, String assetPath) {
    try (java.io.InputStream is = context.getAssets().open(assetPath)) {
      BitmapFactory.Options opts = new BitmapFactory.Options();
      opts.inSampleSize = 2;
      opts.inPreferredConfig = Bitmap.Config.ARGB_8888;
      return BitmapFactory.decodeStream(is, null, opts);
    } catch (Throwable ignored) {
      return null;
    }
  }

  private static void drawTintedCloud(
      Canvas canvas,
      Bitmap cloud,
      float left,
      float top,
      float targetW,
      float targetH,
      int alpha,
      float brightnessScale
  ) {
    if (cloud == null) return;
    Paint cp = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    cp.setAlpha(alpha);
    if (brightnessScale < 0.99f) {
      android.graphics.ColorMatrix cm = new android.graphics.ColorMatrix(new float[]{
          brightnessScale, 0f, 0f, 0f, 0f,
          0f, brightnessScale, 0f, 0f, 0f,
          0f, 0f, brightnessScale, 0f, 0f,
          0f, 0f, 0f, 1f, 0f
      });
      cp.setColorFilter(new android.graphics.ColorMatrixColorFilter(cm));
    }
    android.graphics.Rect srcRect = new android.graphics.Rect(0, 0, cloud.getWidth(), cloud.getHeight());
    android.graphics.RectF dstRect = new android.graphics.RectF(left, top, left + targetW, top + targetH);
    canvas.drawBitmap(cloud, srcRect, dstRect, cp);
  }

  private static Bitmap applyWeatherOverlay(Context context, Bitmap src) {
    if (src == null) return null;
    SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    String weather = prefs.getString("weather_condition", "clear");
    if ("clear".equals(weather)) {
      return src;
    }
    boolean isStorm = "storm".equals(weather);
    boolean isHeavyRain = "heavy-rain".equals(weather);
    boolean isModerateRain = "moderate-rain".equals(weather) || "rain".equals(weather);
    boolean isLightRain = "light-rain".equals(weather);
    boolean isAnyRain = isStorm || isHeavyRain || isModerateRain || isLightRain;
    boolean isOvercast = "overcast".equals(weather);
    boolean isCloudy = "cloudy".equals(weather);
    boolean isPartlyCloudy = "partly-cloudy".equals(weather);
    boolean isWindy = "windy".equals(weather);
    boolean isMist = "mist".equals(weather);
    boolean showClouds = isAnyRain || isOvercast || isCloudy || isPartlyCloudy || isWindy;

    Bitmap cloud1 = null;
    Bitmap cloud3 = null;
    try {
      Bitmap out = src.copy(Bitmap.Config.ARGB_8888, true);
      Canvas canvas = new Canvas(out);
      int w = out.getWidth();
      int h = out.getHeight();
      Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);

      if (showClouds) {
        if (isStorm) {
          p.setColor(Color.argb(98, 10, 18, 36));
          canvas.drawRect(0f, 0f, w, h, p);
        } else if (isHeavyRain || isOvercast) {
          p.setColor(Color.argb(72, 15, 28, 52));
          canvas.drawRect(0f, 0f, w, h, p);
        } else if (isModerateRain) {
          p.setColor(Color.argb(56, 15, 32, 62));
          canvas.drawRect(0f, 0f, w, h, p);
        } else if (isLightRain || isCloudy) {
          p.setColor(Color.argb(32, 22, 42, 70));
          canvas.drawRect(0f, 0f, w, h, p);
        }

        cloud1 = decodeAssetBitmap(context, "public/weather-clouds/cloud_1.png");
        cloud3 = decodeAssetBitmap(context, "public/weather-clouds/cloud_3.png");
        float bright = (isStorm || isHeavyRain) ? 0.56f : (isOvercast || isModerateRain ? 0.74f : 0.96f);
        int alpha = isPartlyCloudy ? 148 : (isStorm ? 172 : (isOvercast ? 220 : 194));
        if (cloud1 != null) {
          drawTintedCloud(canvas, cloud1, w * 0.04f, h * 0.03f, w * 0.38f, h * 0.25f, alpha, bright);
        } else {
          p.setColor(isStorm ? Color.argb(150, 30, 41, 59) : Color.argb(90, 226, 232, 240));
          canvas.drawCircle(w * 0.22f, h * 0.16f, h * 0.18f, p);
        }
        if (!isPartlyCloudy) {
          if (cloud3 != null) {
            drawTintedCloud(canvas, cloud3, w * 0.56f, h * 0.05f, w * 0.38f, h * 0.24f, Math.max(120, alpha - 20), bright);
          } else {
            p.setColor(isStorm ? Color.argb(150, 30, 41, 59) : Color.argb(90, 226, 232, 240));
            canvas.drawCircle(w * 0.76f, h * 0.18f, h * 0.2f, p);
          }
        }

        if (isAnyRain) {
          int dropCount = (isStorm || isHeavyRain) ? 54 : (isModerateRain ? 36 : 20);
          p.setColor((isStorm || isHeavyRain) ? Color.argb(185, 224, 242, 254) : Color.argb(145, 224, 242, 254));
          p.setStrokeWidth(isLightRain ? Math.max(1.5f, w * 0.0022f) : Math.max(2f, w * 0.003f));
          p.setStrokeCap(Paint.Cap.ROUND);
          for (int i = 0; i < dropCount; i++) {
            float rx = ((i * 29 + 17) % 100) * (w / 100f);
            float ry = ((i * 41) % 72) * (h / 100f);
            float len = h * 0.09f;
            canvas.drawLine(rx, ry, rx - w * 0.02f, ry + len, p);
          }
        } else if (isWindy) {
          p.setStyle(Paint.Style.STROKE);
          p.setColor(Color.argb(165, 224, 242, 254));
          p.setStrokeWidth(Math.max(2.2f, w * 0.004f));
          p.setStrokeCap(Paint.Cap.ROUND);
          for (int i = 0; i < 4; i++) {
            float y = h * (0.18f + i * 0.14f);
            android.graphics.Path wp = new android.graphics.Path();
            wp.moveTo(w * (0.08f + i * 0.05f), y);
            wp.quadTo(w * 0.38f, y - h * 0.05f, w * (0.64f + i * 0.04f), y);
            canvas.drawPath(wp, p);
          }
        }
      } else if (isMist) {
        p.setColor(Color.argb(72, 226, 232, 240));
        canvas.drawRect(0f, h * 0.56f, w, h, p);
      }
      return out;
    } catch (Throwable ignored) {
      return src;
    } finally {
      if (cloud1 != null) try { cloud1.recycle(); } catch (Throwable ignored) {}
      if (cloud3 != null) try { cloud3.recycle(); } catch (Throwable ignored) {}
    }
  }

  public static int resolveDisplayNotifId(String prayerKey, String dateKey, int fallbackId) {
    String pk = (prayerKey != null) ? prayerKey.trim().toLowerCase(Locale.US) : "";
    boolean isPrayer = "subuh".equals(pk) || "dzuhur".equals(pk) || "ashar".equals(pk)
        || "maghrib".equals(pk) || "isya".equals(pk)
        || "wirid-pagi".equals(pk) || "wirid-sore".equals(pk);
    if (!isPrayer) return fallbackId;
    String dk = (dateKey != null && !dateKey.trim().isEmpty())
        ? dateKey.trim()
        : new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    int h = ("prayer_" + pk + "_" + dk).hashCode();
    return (Math.abs(h) % 800000) + 20000;
  }

  public static android.app.Notification buildStyledNotification(
      Context context,
      String title,
      String body,
      String channelId,
      String prayerKey,
      int notifId,
      String routeTarget,
      boolean includeStopAdzanAction,
      boolean onlyAlertOnce
  ) {
    Intent openApp = new Intent(context, MainActivity.class);
    openApp.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
    if (routeTarget != null && !routeTarget.isEmpty()) {
      openApp.putExtra("routeTarget", routeTarget);
    }
    int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
    PendingIntent contentIntent = PendingIntent.getActivity(context, notifId, openApp, piFlags);

    int fallbackIconRes = context.getResources().getIdentifier("ic_launcher", "mipmap", context.getPackageName());
    if (fallbackIconRes == 0) fallbackIconRes = android.R.drawable.ic_lock_idle_alarm;

    int smallIconRes = context.getResources().getIdentifier("ic_stat_nashira", "drawable", context.getPackageName());
    if (smallIconRes == 0) smallIconRes = fallbackIconRes;

    SharedPreferences themePrefs = context.getSharedPreferences("nashira_theme_prefs", Context.MODE_PRIVATE);
    String activePrimaryHex = themePrefs.getString("active_primary_hex", "#176B55");
    int accentColor = Color.parseColor("#176B55");
    try {
      if (activePrimaryHex != null && activePrimaryHex.startsWith("#")) {
        accentColor = Color.parseColor(activePrimaryHex);
      }
    } catch (Throwable ignored) {}

    String sceneName = resolveSceneDrawableName(prayerKey);
    Bitmap sceneBitmap = null;
    if (sceneName != null) {
      int sceneResId = context.getResources().getIdentifier(sceneName, "drawable", context.getPackageName());
      if (sceneResId == 0 && "notif_scene_wirid_pagi".equals(sceneName)) {
        sceneResId = context.getResources().getIdentifier("notif_scene_subuh", "drawable", context.getPackageName());
      } else if (sceneResId == 0 && "notif_scene_wirid_sore".equals(sceneName)) {
        sceneResId = context.getResources().getIdentifier("notif_scene_ashar", "drawable", context.getPackageName());
      }
      if (sceneResId != 0) {
        try {
          BitmapFactory.Options sceneOpts = new BitmapFactory.Options();
          sceneOpts.inScaled = false;
          sceneOpts.inPreferredConfig = Bitmap.Config.ARGB_8888;
          Bitmap rawScene = BitmapFactory.decodeResource(context.getResources(), sceneResId, sceneOpts);
          sceneBitmap = applyWeatherOverlay(context, rawScene);
        } catch (Throwable ignored) {}
      }
    }

    boolean isApkUpdate = "apk-update".equals(prayerKey) || "apk-update".equals(routeTarget);
    boolean isDailyInsight = "daily-insight".equals(prayerKey) || "daily-insight".equals(routeTarget);

    // Custom RemoteViews carry text/banner/button only. The single displayed icon is
    // setSmallIcon below, drawn by Android/One UI in the notification header;
    // adding an icon inside the custom layout would show a second, duplicate icon.
    int collapsedLayoutId = context.getResources().getIdentifier("notif_custom_collapsed", "layout", context.getPackageName());
    int expandedLayoutId = context.getResources().getIdentifier("notif_custom_expanded", "layout", context.getPackageName());
    String timeLabel = new SimpleDateFormat("HH:mm", Locale.getDefault()).format(new Date());

    NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channelId)
        .setSmallIcon(smallIconRes)
        .setColor(accentColor)
        .setContentTitle(title)
        .setContentText(body)
        .setPriority(isDailyInsight ? NotificationCompat.PRIORITY_HIGH : NotificationCompat.PRIORITY_MAX)
        .setCategory(
            isApkUpdate
                ? NotificationCompat.CATEGORY_RECOMMENDATION
                : isDailyInsight
                    ? NotificationCompat.CATEGORY_REMINDER
                    : NotificationCompat.CATEGORY_ALARM
        )
        .setAutoCancel(true)
        .setOnlyAlertOnce(onlyAlertOnce)
        .setContentIntent(contentIntent);

    if (collapsedLayoutId != 0 && expandedLayoutId != 0) {
      RemoteViews collapsedRv = new RemoteViews(context.getPackageName(), collapsedLayoutId);
      RemoteViews expandedRv = new RemoteViews(context.getPackageName(), expandedLayoutId);

      int titleViewId = context.getResources().getIdentifier("notif_title", "id", context.getPackageName());
      int bodyViewId = context.getResources().getIdentifier("notif_body", "id", context.getPackageName());
      int timeViewId = context.getResources().getIdentifier("notif_time", "id", context.getPackageName());
      int sceneViewId = context.getResources().getIdentifier("notif_scene_image", "id", context.getPackageName());
      int stopBtnId = context.getResources().getIdentifier("notif_stop_btn", "id", context.getPackageName());

      collapsedRv.setTextViewText(titleViewId, title);
      collapsedRv.setTextViewText(bodyViewId, body);
      collapsedRv.setTextViewText(timeViewId, timeLabel);

      expandedRv.setTextViewText(titleViewId, title);
      expandedRv.setTextViewText(bodyViewId, body);
      expandedRv.setTextViewText(timeViewId, timeLabel);

      if (sceneBitmap != null) {
        expandedRv.setViewVisibility(sceneViewId, View.VISIBLE);
        expandedRv.setImageViewBitmap(sceneViewId, sceneBitmap);
      } else {
        expandedRv.setViewVisibility(sceneViewId, View.GONE);
      }

      if (includeStopAdzanAction && stopBtnId != 0) {
        Intent stopIntent = new Intent(context, NashiraAdzanService.class);
        stopIntent.setAction(NashiraAdzanService.ACTION_STOP_ADZAN);
        PendingIntent stopPi = PendingIntent.getService(context, notifId + 500, stopIntent, piFlags);
        expandedRv.setViewVisibility(stopBtnId, View.VISIBLE);
        expandedRv.setOnClickPendingIntent(stopBtnId, stopPi);
      } else if (stopBtnId != 0) {
        expandedRv.setViewVisibility(stopBtnId, View.GONE);
      }

      builder.setCustomContentView(collapsedRv);
      builder.setCustomBigContentView(expandedRv);
      builder.setCustomHeadsUpContentView(collapsedRv);
    } else {
      if (includeStopAdzanAction) {
        Intent stopIntent = new Intent(context, NashiraAdzanService.class);
        stopIntent.setAction(NashiraAdzanService.ACTION_STOP_ADZAN);
        PendingIntent stopPi = PendingIntent.getService(context, notifId + 500, stopIntent, piFlags);
        builder.addAction(android.R.drawable.ic_media_pause, "Hentikan Adzan", stopPi);
      }
      builder.setStyle(new NotificationCompat.BigTextStyle().bigText(body));
    }

    return builder.build();
  }

  public static boolean postNotification(Context context, String title, String body, String channelId, String prayerKey, int notifId, String routeTarget) {
    try {
      if (Build.VERSION.SDK_INT >= 33
          && ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS)
              != PackageManager.PERMISSION_GRANTED) {
        return false;
      }

      SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
      String dateKey = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
      int displayNotifId = resolveDisplayNotifId(prayerKey, dateKey, notifId);

      // Dedupe exact same title+prayer+date within 120s, while ALLOWING at-time prayer to replace 10m reminder!
      String safeKey = (prayerKey != null && !prayerKey.isEmpty()) ? prayerKey : "general";
      int titleHash = (title != null ? title : "").hashCode();
      String dedupeKey = safeKey + "_" + dateKey + "_" + titleHash;
      String lastNotifiedKey = prefs.getString("lastNotifiedKey_" + displayNotifId, "");
      String stampKey = "last_posted_" + displayNotifId;
      long lastAt = prefs.getLong(stampKey, 0L);
      long now = System.currentTimeMillis();
      if (dedupeKey.equals(lastNotifiedKey) && (now - lastAt < 120_000L)) {
        return true;
      }
      prefs.edit()
          .putString("lastNotifiedKey_" + displayNotifId, dedupeKey)
          .putLong(stampKey, now)
          .apply();

      if (channelId != null && channelId.startsWith("nashira_adzan_")) {
        try {
          Intent svcIntent = new Intent(context, NashiraAdzanService.class);
          svcIntent.setAction(NashiraAdzanService.ACTION_START_ADZAN);
          svcIntent.putExtra("title", title);
          svcIntent.putExtra("body", body);
          svcIntent.putExtra("rawName", resolveRawAdzanName(channelId));
          svcIntent.putExtra("prayerKey", prayerKey);
          svcIntent.putExtra("notifId", displayNotifId);
          svcIntent.putExtra("routeTarget", routeTarget);
          ContextCompat.startForegroundService(context, svcIntent);
          return true;
        } catch (Throwable ignored) {
          // Fallback to direct notification post if background service launch is restricted
        }
      }

      android.app.Notification notif = buildStyledNotification(
          context,
          title,
          body,
          channelId,
          prayerKey,
          displayNotifId,
          routeTarget,
          false,
          false
      );
      NotificationManagerCompat.from(context).notify(displayNotifId, notif);
      return true;
    } catch (Throwable ignored) {
      return false;
    }
  }

  @JavascriptInterface
  public boolean hasNotificationPermission() {
    if (Build.VERSION.SDK_INT >= 33) {
      return ContextCompat.checkSelfPermission(activity, Manifest.permission.POST_NOTIFICATIONS)
          == PackageManager.PERMISSION_GRANTED;
    }
    return NotificationManagerCompat.from(activity).areNotificationsEnabled();
  }

  @JavascriptInterface
  public void requestNotificationPermission() {
    ensureAllChannels(activity);
    if (Build.VERSION.SDK_INT >= 33
        && ContextCompat.checkSelfPermission(activity, Manifest.permission.POST_NOTIFICATIONS)
            != PackageManager.PERMISSION_GRANTED) {
      activity.runOnUiThread(() -> ActivityCompat.requestPermissions(
          activity,
          new String[]{Manifest.permission.POST_NOTIFICATIONS},
          9017
      ));
    } else if (activity instanceof MainActivity) {
      ((MainActivity) activity).notifyPermissionsUpdated();
    }
  }

  @JavascriptInterface
  public void setWeatherCondition(String condition) {
    String safe = (condition == null || condition.isEmpty()) ? "clear" : condition.trim().toLowerCase();
    activity.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        .edit()
        .putString("weather_condition", safe)
        .apply();
  }

  @JavascriptInterface
  public void ensureChannels() {
    ensureAllChannels(activity);
  }

  @JavascriptInterface
  public boolean showNow(String title, String body, String channelId, String prayerKey, int notifId) {
    ensureAllChannels(activity);
    String target = "ibadah";
    if ("wirid-pagi".equals(prayerKey)) target = "wirid-pagi";
    else if ("wirid-sore".equals(prayerKey)) target = "wirid-petang";
    else if ("daily-insight".equals(prayerKey)) target = "daily-insight";
    else if ("apk-update".equals(prayerKey)) target = "apk-update";
    return postNotification(
        activity,
        title != null ? title : "NASHIRA",
        body != null ? body : "",
        (channelId != null && !channelId.isEmpty()) ? channelId : "nashira_general",
        prayerKey,
        notifId > 0 ? notifId : 2101,
        target
    );
  }

  @JavascriptInterface
  public boolean scheduleAlarmsJson(String itemsJson, String channelId, boolean vibrate) {
    try {
      SharedPreferences prefs = activity.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
      String previousItemsJson = prefs.getString("scheduled_items_json", "");
      // Audit tahap 7: persist the synced horizon so NashiraBootReceiver can
      // re-arm alarms after reboot/timezone change/app update, no app open needed.
      prefs.edit()
          .putString("scheduled_items_json", itemsJson == null ? "" : itemsJson)
          .putString("scheduled_channel_id", channelId == null ? "nashira_general" : channelId)
          .putBoolean("scheduled_vibrate", vibrate)
          .apply();
      return scheduleItemsJson(activity, itemsJson, channelId, vibrate, previousItemsJson);
    } catch (Throwable ignored) {
      return false;
    }
  }

  public static boolean reschedulePersistedAlarms(Context context) {
    try {
      SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
      String configJson = prefs.getString("schedule_config_json", "");
      if (configJson != null && !configJson.isEmpty()) {
        // Recompute from stored location+method: correct after reboot,
        // timezone/clock change and app update, no app open needed.
        return topUpSchedule(context, true);
      }
      String itemsJson = prefs.getString("scheduled_items_json", "");
      if (itemsJson == null || itemsJson.isEmpty()) return false;
      String channelId = prefs.getString("scheduled_channel_id", "nashira_general");
      boolean vibrate = prefs.getBoolean("scheduled_vibrate", false);
      return scheduleItemsJson(context, itemsJson, channelId, vibrate, itemsJson);
    } catch (Throwable ignored) {
      return false;
    }
  }

  private static boolean scheduleItemsJson(
      Context context,
      String itemsJson,
      String channelId,
      boolean vibrate,
      String previousItemsJson
  ) {
    try {
      ensureAllChannels(context);
      AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
      if (am == null) return false;

      int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
      JSONArray arr = (itemsJson == null || itemsJson.isEmpty())
          ? new JSONArray() : new JSONArray(itemsJson);
      java.util.Set<Integer> newIds = new java.util.HashSet<>();
      for (int i = 0; i < arr.length(); i++) {
        int newId = arr.getJSONObject(i).optInt("id", 0);
        if (newId > 0) newIds.add(newId);
      }
      // Cancel legacy fixed ids plus previous ids that are not part of
      // the new set. Ids that stay are replaced in place by re-arming,
      // so a top-up never leaves a window with no alarms armed.
      java.util.Set<Integer> cancelIds = new java.util.HashSet<>();
      int[] knownIds = new int[]{1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012, 1013, 1014, 1015, 1021, 1022, 1023, 1024, 1025, 1026};
      for (int id : knownIds) cancelIds.add(id);
      if (previousItemsJson != null && !previousItemsJson.isEmpty()) {
        try {
          JSONArray prevArr = new JSONArray(previousItemsJson);
          for (int i = 0; i < prevArr.length(); i++) {
            int prevId = prevArr.getJSONObject(i).optInt("id", 0);
            if (prevId > 0) cancelIds.add(prevId);
          }
        } catch (Throwable ignoredPrev) {
          // Previous payload unreadable; legacy ids above still cancelled.
        }
      }
      cancelIds.removeAll(newIds);
      for (int id : cancelIds) {
        Intent cancelIntent = new Intent(context, NashiraPrayerAlarmReceiver.class);
        PendingIntent pi = PendingIntent.getBroadcast(context, id, cancelIntent, piFlags);
        am.cancel(pi);
      }
      for (int i = 0; i < arr.length(); i++) {
        JSONObject obj = arr.getJSONObject(i);
        int id = obj.optInt("id", 1001 + i);
        long triggerAt = obj.optLong("triggerAtMs", 0L);
        if (triggerAt <= System.currentTimeMillis() + 1000L) continue;

        String prayerKeyVal = obj.optString("prayerKey", "subuh");
        String routeTargetVal = obj.optString("routeTarget", "ibadah");
        String kindVal = obj.optString("kind", "");
        // Adzan channel (and full adzan service) only for the prayer itself;
        // kind decides, legacy id range is only a fallback for old payloads.
        boolean isMainPrayer = "prayer".equals(kindVal)
            || (kindVal.isEmpty() && id >= 1001 && id <= 1005);
        String itemChannel = isMainPrayer
            ? channelId
            : ("daily-insight".equals(prayerKeyVal) ? "nashira_daily" : "nashira_general");
        int displayNotifIdVal = obj.optInt("displayNotifId", 0);
        String dateKeyVal = obj.optString("dateKey", "");
        Intent alarmIntent = new Intent(context, NashiraPrayerAlarmReceiver.class);
        alarmIntent.putExtra("notifId", id);
        if (displayNotifIdVal > 0) {
          alarmIntent.putExtra("displayNotifId", displayNotifIdVal);
        }
        if (!dateKeyVal.isEmpty()) {
          alarmIntent.putExtra("dateKey", dateKeyVal);
        }
        alarmIntent.putExtra("prayerKey", prayerKeyVal);
        alarmIntent.putExtra("routeTarget", routeTargetVal);
        alarmIntent.putExtra("title", obj.optString("title", "Pengingat Sholat"));
        alarmIntent.putExtra("body", obj.optString("body", ""));
        alarmIntent.putExtra("channelId", itemChannel);
        PendingIntent pi = PendingIntent.getBroadcast(context, id, alarmIntent, piFlags);

        boolean canExact = true;
        if (Build.VERSION.SDK_INT >= 31) {
          canExact = am.canScheduleExactAlarms();
        }
        if (canExact) {
          am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
        } else {
          am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
        }
      }
      return true;
    } catch (Throwable ignored) {
      return false;
    }
  }

  // Audit tahap 7 (revisi tanpa batas): JS syncs location+method config
  // once; native then computes each future date's adzan times itself and
  // renews the armed horizon indefinitely without the app being opened.
  @JavascriptInterface
  public boolean syncScheduleConfigJson(String configJson, String dailyTableJson,
      String channelId, boolean vibrate) {
    try {
      SharedPreferences prefs = activity.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
      prefs.edit()
          .putString("schedule_config_json", configJson == null ? "" : configJson)
          .putString("daily_table_json", dailyTableJson == null ? "" : dailyTableJson)
          .putString("scheduled_channel_id", channelId == null ? "nashira_general" : channelId)
          .putBoolean("scheduled_vibrate", vibrate)
          .apply();
      return topUpSchedule(activity, true);
    } catch (Throwable ignored) {
      return false;
    }
  }

  public static boolean maybeTopUpSchedule(Context context) {
    return topUpSchedule(context, false);
  }

  private static boolean topUpSchedule(Context context, boolean force) {
    try {
      SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
      String configJson = prefs.getString("schedule_config_json", "");
      if (configJson == null || configJson.isEmpty()) {
        return false;
      }
      JSONObject config = new JSONObject(configJson);
      String channelId = prefs.getString("scheduled_channel_id", "nashira_general");
      boolean vibrate = prefs.getBoolean("scheduled_vibrate", false);
      if (!config.optBoolean("masterEnabled", true)) {
        String previousItemsJson = prefs.getString("scheduled_items_json", "");
        cancelMaintenanceAlarm(context);
        prefs.edit()
            .putString("scheduled_items_json", "")
            .putLong("schedule_horizon_end_ms", 0L)
            .apply();
        return scheduleItemsJson(context, "[]", channelId, vibrate, previousItemsJson);
      }
      long nowMs = System.currentTimeMillis();
      long horizonEndMs = prefs.getLong("schedule_horizon_end_ms", 0L);
      // Renew once less than 7 days of armed horizon remain; the daily
      // maintenance alarm, every firing alarm and the boot receiver all
      // run this check, so one missed trigger cannot stop adzan.
      if (!force && horizonEndMs - nowMs > 7L * 24 * 3600 * 1000) {
        armMaintenanceAlarm(context, config);
        return true;
      }
      String dailyTableJson = prefs.getString("daily_table_json", "");
      JSONArray dailyTable = (dailyTableJson == null || dailyTableJson.isEmpty())
          ? new JSONArray() : new JSONArray(dailyTableJson);
      JSONArray items = NashiraPrayerScheduleEngine.buildHorizonItems(
          config, dailyTable, nowMs);
      String previousItemsJson = prefs.getString("scheduled_items_json", "");
      boolean ok = scheduleItemsJson(context, items.toString(), channelId,
          vibrate, previousItemsJson);
      if (ok) {
        prefs.edit()
            .putString("scheduled_items_json", items.toString())
            .putLong("schedule_horizon_end_ms",
                nowMs + NashiraPrayerScheduleEngine.HORIZON_DAYS * 24L * 3600 * 1000)
            .putLong("schedule_last_topup_ms", nowMs)
            .apply();
        armMaintenanceAlarm(context, config);
      }
      return ok;
    } catch (Throwable ignored) {
      return false;
    }
  }

  private static void armMaintenanceAlarm(Context context, JSONObject config) {
    try {
      AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
      if (am == null) return;
      int offsetHours = config.optInt("timezoneOffsetHours", 7);
      long nowMs = System.currentTimeMillis();
      // Next 00:05 in the stored region timezone.
      java.util.Calendar zoneNow = java.util.Calendar.getInstance(
          java.util.TimeZone.getTimeZone("UTC"));
      zoneNow.setTimeInMillis(nowMs + offsetHours * 3600 * 1000L);
      java.util.Calendar next = java.util.Calendar.getInstance(
          java.util.TimeZone.getTimeZone("UTC"));
      next.clear();
      next.set(zoneNow.get(java.util.Calendar.YEAR),
          zoneNow.get(java.util.Calendar.MONTH),
          zoneNow.get(java.util.Calendar.DAY_OF_MONTH),
          0 - offsetHours, 5, 0);
      long triggerAt = next.getTimeInMillis();
      if (triggerAt <= nowMs + 60 * 1000L) {
        triggerAt += 24L * 3600 * 1000;
      }
      Intent intent = new Intent(context, NashiraScheduleMaintenanceReceiver.class);
      int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
      PendingIntent pi = PendingIntent.getBroadcast(context, 990001, intent, piFlags);
      boolean canExact = true;
      if (Build.VERSION.SDK_INT >= 31) {
        canExact = am.canScheduleExactAlarms();
      }
      if (canExact) {
        am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
      } else {
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
      }
    } catch (Throwable ignored) {
      // Firing/boot receivers still renew even if maintenance arming fails.
    }
  }

  private static void cancelMaintenanceAlarm(Context context) {
    try {
      AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
      if (am == null) return;
      Intent intent = new Intent(context, NashiraScheduleMaintenanceReceiver.class);
      int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
      PendingIntent pi = PendingIntent.getBroadcast(context, 990001, intent, piFlags);
      am.cancel(pi);
    } catch (Throwable ignored) {
    }
  }

  @JavascriptInterface
  public boolean isIgnoringBatteryOptimizations() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return true;
    try {
      PowerManager pm = (PowerManager) activity.getSystemService(Context.POWER_SERVICE);
      return pm != null && pm.isIgnoringBatteryOptimizations(activity.getPackageName());
    } catch (Throwable ignored) {
      return false;
    }
  }

  @JavascriptInterface
  public boolean canScheduleExactAlarms() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return true;
    try {
      AlarmManager am = (AlarmManager) activity.getSystemService(Context.ALARM_SERVICE);
      return am != null && am.canScheduleExactAlarms();
    } catch (Throwable ignored) {
      return false;
    }
  }

  @JavascriptInterface
  @SuppressWarnings("BatteryLife")
  public boolean requestIgnoreBatteryOptimizations() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return true;
    try {
      Intent intent = new Intent(
          Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
          Uri.parse("package:" + activity.getPackageName())
      );
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      activity.startActivity(intent);
      return true;
    } catch (Throwable ignored) {
      try {
        Intent fallback = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
        fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        activity.startActivity(fallback);
        return true;
      } catch (Throwable ignored2) {
        return false;
      }
    }
  }

  @JavascriptInterface
  public boolean openExactAlarmSettings() {
    try {
      Intent intent;
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        intent = new Intent(
            Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
            Uri.parse("package:" + activity.getPackageName())
        );
      } else {
        intent = new Intent(
            Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.parse("package:" + activity.getPackageName())
        );
      }
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      activity.startActivity(intent);
      return true;
    } catch (Throwable ignored) {
      try {
        Intent fallback = new Intent(
            Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.parse("package:" + activity.getPackageName())
        );
        fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        activity.startActivity(fallback);
        return true;
      } catch (Throwable ignored2) {
        return false;
      }
    }
  }
}
"""
(pkg_dir / "NashiraNotificationBridge.java").write_text(notifier_java, encoding="utf-8")

adzan_service_java = r"""package com.nashira.fsw;

import android.Manifest;
import android.app.Notification;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;

public class NashiraAdzanService extends Service {
  public static final String ACTION_START_ADZAN = "com.nashira.fsw.ACTION_START_ADZAN";
  public static final String ACTION_STOP_ADZAN = "com.nashira.fsw.ACTION_STOP_ADZAN";

  private MediaPlayer mediaPlayer;
  private PowerManager.WakeLock wakeLock;
  private AudioManager audioManager;
  private AudioFocusRequest focusRequest;

  private int activeNotifId = 1001;
  private String activeTitle = "Waktu Sholat Tiba";
  private String activeBody = "";
  private String activePrayerKey = "subuh";
  private String activeRouteTarget = "ibadah";

  @Override
  public IBinder onBind(Intent intent) {
    return null;
  }

  @Override
  public int onStartCommand(Intent intent, int flags, int startId) {
    if (intent != null && ACTION_STOP_ADZAN.equals(intent.getAction())) {
      finishPlaybackAndKeepNotification();
      return START_NOT_STICKY;
    }

    NashiraNotificationBridge.ensureAllChannels(this);

    if (intent != null) {
      String t = intent.getStringExtra("title");
      String b = intent.getStringExtra("body");
      String p = intent.getStringExtra("prayerKey");
      String r = intent.getStringExtra("routeTarget");
      if (t != null && !t.isEmpty()) activeTitle = t;
      if (b != null) activeBody = b;
      if (p != null && !p.isEmpty()) activePrayerKey = p;
      if (r != null && !r.isEmpty()) activeRouteTarget = r;
      int rawNotifId = intent.getIntExtra("notifId", 1001);
      activeNotifId = NashiraNotificationBridge.resolveDisplayNotifId(activePrayerKey, null, rawNotifId);
    }

    String rawName = intent != null ? intent.getStringExtra("rawName") : "adzan_makkah";
    if (rawName == null || rawName.isEmpty()) rawName = "adzan_makkah";

    Notification activeNotif = NashiraNotificationBridge.buildStyledNotification(
        this,
        activeTitle,
        activeBody,
        NashiraNotificationBridge.VISUAL_CHANNEL_ID,
        activePrayerKey,
        activeNotifId,
        activeRouteTarget,
        true,
        false
    );

    int fgType = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
        ? ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
        : 0;
    ServiceCompat.startForeground(this, activeNotifId, activeNotif, fgType);

    startFullAdzanAudio(rawName);
    return START_NOT_STICKY;
  }

  private void startFullAdzanAudio(String rawName) {
    releasePlayerAndLocks();

    try {
      PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
      if (pm != null) {
        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "NASHIRA:AdzanPlayback");
        wakeLock.setReferenceCounted(false);
        wakeLock.acquire(8 * 60 * 1000L);
      }

      audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
      if (audioManager != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        AudioAttributes attrs = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
            .build();
        focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
            .setAudioAttributes(attrs)
            .setOnAudioFocusChangeListener(focusChange -> {
              if (focusChange == AudioManager.AUDIOFOCUS_LOSS && mediaPlayer != null) {
                finishPlaybackAndKeepNotification();
              }
            })
            .build();
        audioManager.requestAudioFocus(focusRequest);
      }

      int resId = getResources().getIdentifier(rawName, "raw", getPackageName());
      if (resId == 0) {
        resId = getResources().getIdentifier("adzan_makkah", "raw", getPackageName());
      }
      if (resId == 0) {
        finishPlaybackAndKeepNotification();
        return;
      }

      MediaPlayer mp = new MediaPlayer();
      mp.setAudioAttributes(new AudioAttributes.Builder()
          .setUsage(AudioAttributes.USAGE_MEDIA)
          .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
          .build());

      AssetFileDescriptor afd = getResources().openRawResourceFd(resId);
      if (afd == null) {
        finishPlaybackAndKeepNotification();
        return;
      }
      mp.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
      afd.close();
      mp.setLooping(false);
      mp.setOnCompletionListener(player -> finishPlaybackAndKeepNotification());
      mp.setOnErrorListener((player, what, extra) -> {
        finishPlaybackAndKeepNotification();
        return true;
      });
      mp.prepare();
      mp.start();
      mediaPlayer = mp;
    } catch (Throwable ignored) {
      finishPlaybackAndKeepNotification();
    }
  }

  private void finishPlaybackAndKeepNotification() {
    releasePlayerAndLocks();
    try {
      ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_DETACH);
      boolean canPost = Build.VERSION.SDK_INT < 33
          || ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
              == PackageManager.PERMISSION_GRANTED;
      if (canPost) {
        Notification doneNotif = NashiraNotificationBridge.buildStyledNotification(
            this,
            activeTitle,
            activeBody,
            NashiraNotificationBridge.VISUAL_CHANNEL_ID,
            activePrayerKey,
            activeNotifId,
            activeRouteTarget,
            false,
            true
        );
        NotificationManagerCompat.from(this).notify(activeNotifId, doneNotif);
      }
    } catch (Throwable ignored) {}
    stopSelf();
  }

  private void releasePlayerAndLocks() {
    if (mediaPlayer != null) {
      try {
        if (mediaPlayer.isPlaying()) mediaPlayer.stop();
      } catch (Throwable ignored) {}
      try {
        mediaPlayer.release();
      } catch (Throwable ignored) {}
      mediaPlayer = null;
    }
    if (audioManager != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && focusRequest != null) {
      try {
        audioManager.abandonAudioFocusRequest(focusRequest);
      } catch (Throwable ignored) {}
      focusRequest = null;
    }
    if (wakeLock != null && wakeLock.isHeld()) {
      try {
        wakeLock.release();
      } catch (Throwable ignored) {}
    }
    wakeLock = null;
  }

  @Override
  public void onDestroy() {
    releasePlayerAndLocks();
    super.onDestroy();
  }
}
"""
(pkg_dir / "NashiraAdzanService.java").write_text(adzan_service_java, encoding="utf-8")

# 5. Write NashiraBackBridge + MainActivity with native OnBackPressedCallback so Android Back never exits prematurely
back_java = r"""package com.nashira.fsw;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.JavascriptInterface;

public class NashiraBackBridge {
  private final Activity activity;

  public NashiraBackBridge(Activity activity) {
    this.activity = activity;
  }

  @JavascriptInterface
  public void exitApp() {
    activity.runOnUiThread(activity::finish);
  }

  @JavascriptInterface
  public boolean openExternalUrl(final String rawUrl) {
    if (rawUrl == null) return false;
    final String trimmed = rawUrl.trim();
    if (!(trimmed.startsWith("https://") || trimmed.startsWith("http://") || trimmed.startsWith("mailto:"))) {
      return false;
    }
    try {
      Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(trimmed));
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      activity.startActivity(intent);
      return true;
    } catch (Throwable ignored) {
      return false;
    }
  }
}
"""
(pkg_dir / "NashiraBackBridge.java").write_text(back_java, encoding="utf-8")

haptic_java = r"""package com.nashira.fsw;

import android.app.Activity;
import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.webkit.JavascriptInterface;

public class NashiraHapticBridge {
  private final Activity activity;

  public NashiraHapticBridge(Activity activity) {
    this.activity = activity;
  }

  @SuppressWarnings("deprecation")
  private Vibrator resolveVibrator() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      VibratorManager vm = (VibratorManager) activity.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
      return (vm != null) ? vm.getDefaultVibrator() : null;
    }
    return (Vibrator) activity.getSystemService(Context.VIBRATOR_SERVICE);
  }

  @JavascriptInterface
  @SuppressWarnings("deprecation")
  public void vibrateTick(boolean isTargetComplete) {
    vibrateStyle(isTargetComplete ? "success" : "medium");
  }

  @JavascriptInterface
  @SuppressWarnings("deprecation")
  public void vibrateStyle(String style) {
    try {
      Vibrator vib = resolveVibrator();
      if (vib == null || !vib.hasVibrator()) return;
      if ("success".equals(style)) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          vib.vibrate(VibrationEffect.createWaveform(new long[]{0L, 28L, 42L, 54L}, -1));
        } else {
          vib.vibrate(85L);
        }
      } else if ("medium".equals(style)) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          vib.vibrate(VibrationEffect.createOneShot(22L, VibrationEffect.DEFAULT_AMPLITUDE));
        } else {
          vib.vibrate(22L);
        }
      } else {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
          vib.vibrate(VibrationEffect.createPredefined(VibrationEffect.EFFECT_TICK));
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          vib.vibrate(VibrationEffect.createOneShot(12L, VibrationEffect.DEFAULT_AMPLITUDE));
        } else {
          vib.vibrate(12L);
        }
      }
    } catch (Throwable ignored) {}
  }
}
"""
(pkg_dir / "NashiraHapticBridge.java").write_text(haptic_java, encoding="utf-8")

wake_lock_java = r"""package com.nashira.fsw;

import android.app.Activity;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;

public class NashiraWakeLockBridge {
  private final Activity activity;

  public NashiraWakeLockBridge(Activity activity) {
    this.activity = activity;
  }

  @JavascriptInterface
  public void setKeepScreenOn(boolean keepOn) {
    activity.runOnUiThread(() -> {
      try {
        if (keepOn) {
          activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        } else {
          activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        }
      } catch (Throwable ignored) {}
    });
  }
}
"""
(pkg_dir / "NashiraWakeLockBridge.java").write_text(wake_lock_java, encoding="utf-8")

theme_bridge_java = r"""package com.nashira.fsw;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.drawable.Drawable;
import android.view.Window;
import android.webkit.JavascriptInterface;
import androidx.core.content.ContextCompat;
import androidx.core.content.pm.ShortcutInfoCompat;
import androidx.core.content.pm.ShortcutManagerCompat;
import androidx.core.graphics.drawable.DrawableCompat;
import androidx.core.graphics.drawable.IconCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class NashiraThemeBridge {
  private static final String PREFS_THEME = "nashira_theme_prefs";
  private static final String[] ALIAS_SLUGS = new String[]{
      "nashira_green",
      "mint_lavender",
      "samudra_blue",
      "lavender_violet",
      "lime_citrus",
      "krem_hangat",
      "terracotta_coral",
      "rose_quartz",
      "slate_monochrome",
      "burgundy"
  };
  private final Activity activity;

  public NashiraThemeBridge(Activity activity) {
    this.activity = activity;
  }

  @JavascriptInterface
  public boolean isDynamicColorAvailable() {
    return Build.VERSION.SDK_INT >= Build.VERSION_CODES.S;
  }

  private String hex(int colorRes) {
    int c = ContextCompat.getColor(activity, colorRes);
    return String.format(Locale.US, "#%06X", (0xFFFFFF & c));
  }

  private String toSafeSlug(String paletteId) {
    if (paletteId == null) return "nashira_green";
    String norm = paletteId.trim().toLowerCase(Locale.US).replace("-", "_");
    for (String slug : ALIAS_SLUGS) {
      if (slug.equals(norm)) return slug;
    }
    return "nashira_green";
  }

  public static String resolvePalettePrimaryHex(String slug, boolean isDark) {
    if (slug == null) return isDark ? "#6AD6B4" : "#176B55";
    switch (slug) {
      case "mint_lavender": return isDark ? "#7BE3C6" : "#1B6B5A";
      case "samudra_blue": return isDark ? "#8CC0F5" : "#315B85";
      case "lavender_violet": return isDark ? "#CDB6FF" : "#624699";
      case "lime_citrus": return isDark ? "#BEE66C" : "#4E6B15";
      case "krem_hangat": return isDark ? "#E3BC93" : "#7C5B3A";
      case "terracotta_coral": return isDark ? "#FFB4A3" : "#A64430";
      case "rose_quartz": return isDark ? "#FFB1CB" : "#9E4062";
      case "slate_monochrome": return isDark ? "#B9C6D4" : "#3D4956";
      case "burgundy": return isDark ? "#E8829C" : "#801531";
      case "nashira_green":
      default: return isDark ? "#6AD6B4" : "#176B55";
    }
  }

  public static String resolvePalettePrimaryContainerHex(String slug, boolean isDark) {
    if (slug == null) return isDark ? "#104C3D" : "#CFEFE2";
    switch (slug) {
      case "mint_lavender": return isDark ? "#144F42" : "#D2F3EA";
      case "samudra_blue": return isDark ? "#1F4469" : "#D7E6F7";
      case "lavender_violet": return isDark ? "#472E77" : "#EAE1FC";
      case "lime_citrus": return isDark ? "#39520B" : "#DEF2AA";
      case "krem_hangat": return isDark ? "#5C4023" : "#F2E2D0";
      case "terracotta_coral": return isDark ? "#7D2F20" : "#FADBD3";
      case "rose_quartz": return isDark ? "#752B46" : "#FADCE6";
      case "slate_monochrome": return isDark ? "#313D49" : "#DFE6EE";
      case "burgundy": return isDark ? "#591B2C" : "#F4DAE2";
      case "nashira_green":
      default: return isDark ? "#104C3D" : "#CFEFE2";
    }
  }

  public static String resolvePaletteBgHex(String slug, boolean isDark) {
    if (slug == null) return isDark ? "#0E1C17" : "#F5F8F5";
    switch (slug) {
      case "mint_lavender": return isDark ? "#101417" : "#F5F8F7";
      case "samudra_blue": return isDark ? "#0C141E" : "#F4F7FB";
      case "lavender_violet": return isDark ? "#13101A" : "#F8F6FC";
      case "lime_citrus": return isDark ? "#11160B" : "#F7F9F1";
      case "krem_hangat": return isDark ? "#18130E" : "#FAF7F2";
      case "terracotta_coral": return isDark ? "#1A110F" : "#FBF6F4";
      case "rose_quartz": return isDark ? "#1A1014" : "#FCF6F8";
      case "slate_monochrome": return isDark ? "#101316" : "#F5F6F8";
      case "burgundy": return isDark ? "#120A0D" : "#FCF4F6";
      case "nashira_green":
      default: return isDark ? "#0E1C17" : "#F5F8F5";
    }
  }

  public static int resolveSavedBgColor(Context context, boolean systemDark) {
    try {
      SharedPreferences prefs = context.getSharedPreferences(PREFS_THEME, Context.MODE_PRIVATE);
      String slug = prefs.getString("active_palette_slug", "nashira_green");
      boolean isDark = prefs.contains("active_is_dark")
          ? prefs.getBoolean("active_is_dark", systemDark)
          : systemDark;
      String savedBg = prefs.getString("active_bg_hex", "");
      if (savedBg != null && savedBg.trim().startsWith("#")) {
        return Color.parseColor(savedBg.trim());
      }
      return Color.parseColor(resolvePaletteBgHex(slug, isDark));
    } catch (Throwable ignored) {
      return Color.parseColor(systemDark ? "#0E1C17" : "#F5F8F5");
    }
  }

  private static int pickReadableGlyphColor(int bgColor) {
    double r = Color.red(bgColor) / 255.0;
    double g = Color.green(bgColor) / 255.0;
    double b = Color.blue(bgColor) / 255.0;
    double luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luminance > 0.62 ? Color.parseColor("#181415") : Color.WHITE;
  }

  private static Bitmap renderThemedShortcutIcon(Context context, String shortcutKey, int primaryColor, int primaryContainerColor) {
    // Explicit 108x108 ARGB_8888 bitmap: solid themed primary circle + crisp Canvas vector glyph (54% area)
    int size = 108;
    Bitmap bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
    Canvas canvas = new Canvas(bmp);

    Paint bgPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    bgPaint.setStyle(Paint.Style.FILL);
    bgPaint.setColor(primaryColor);
    canvas.drawCircle(54f, 54f, 52f, bgPaint);

    int fgColor = pickReadableGlyphColor(primaryColor);
    Paint stroke = new Paint(Paint.ANTI_ALIAS_FLAG);
    stroke.setStyle(Paint.Style.STROKE);
    stroke.setColor(fgColor);
    stroke.setStrokeWidth(5.4f);
    stroke.setStrokeCap(Paint.Cap.ROUND);
    stroke.setStrokeJoin(Paint.Join.ROUND);

    Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
    fill.setStyle(Paint.Style.FILL);
    fill.setColor(fgColor);

    if ("quran".equals(shortcutKey)) {
      // Open book centered ~[27..81] x [31..77]
      android.graphics.Path leftPage = new android.graphics.Path();
      leftPage.moveTo(27f, 34f);
      leftPage.lineTo(46f, 34f);
      leftPage.quadTo(54f, 34f, 54f, 41f);
      leftPage.lineTo(54f, 75f);
      leftPage.quadTo(49f, 70f, 42f, 70f);
      leftPage.lineTo(27f, 70f);
      leftPage.close();
      canvas.drawPath(leftPage, stroke);

      android.graphics.Path rightPage = new android.graphics.Path();
      rightPage.moveTo(81f, 34f);
      rightPage.lineTo(62f, 34f);
      rightPage.quadTo(54f, 34f, 54f, 41f);
      rightPage.lineTo(54f, 75f);
      rightPage.quadTo(59f, 70f, 66f, 70f);
      rightPage.lineTo(81f, 70f);
      rightPage.close();
      canvas.drawPath(rightPage, stroke);
    } else if ("kiblat".equals(shortcutKey)) {
      // Compass circle + filled diamond needle centered at (54, 54) radius 28
      canvas.drawCircle(54f, 54f, 27f, stroke);
      android.graphics.Path needle = new android.graphics.Path();
      needle.moveTo(67f, 41f);
      needle.lineTo(58f, 58f);
      needle.lineTo(41f, 67f);
      needle.lineTo(50f, 50f);
      needle.close();
      canvas.drawPath(needle, fill);
    } else if ("tasbih".equals(shortcutKey)) {
      // Circular ring of 8 prayer beads + bottom tassel
      float cx = 54f;
      float cy = 50f;
      float ringR = 20f;
      for (int i = 0; i < 8; i++) {
        double rad = Math.toRadians(i * 45.0 - 90.0);
        float bx = cx + (float) (Math.cos(rad) * ringR);
        float by = cy + (float) (Math.sin(rad) * ringR);
        canvas.drawCircle(bx, by, 5.2f, fill);
      }
      canvas.drawLine(54f, 72f, 54f, 82f, stroke);
    } else {
      // Jadwal Sholat: crisp clock circle + hands centered at (54, 54)
      canvas.drawCircle(54f, 54f, 27f, stroke);
      canvas.drawLine(54f, 54f, 54f, 38f, stroke);
      canvas.drawLine(54f, 54f, 66f, 61f, stroke);
    }
    return bmp;
  }

  public static void refreshDynamicShortcuts(Context context, int primaryColor, int primaryContainerColor) {
    try {
      // Purge any stale cached shortcut bitmaps before re-publishing
      ShortcutManagerCompat.removeAllDynamicShortcuts(context);
      String[][] defs = new String[][]{
          {"dyn_nashira_quran", "Al-Qur'an", "Baca Al-Qur'an", "quran"},
          {"dyn_nashira_kiblat", "Kompas Kiblat", "Arah Kiblat", "kiblat"},
          {"dyn_nashira_tasbih", "Tasbih Digital", "Tasbih Digital", "tasbih"},
          {"dyn_nashira_jadwal", "Jadwal Sholat", "Jadwal Sholat", "jadwal"}
      };
      List<ShortcutInfoCompat> list = new ArrayList<>();
      for (String[] def : defs) {
        Intent i = new Intent(context, MainActivity.class);
        i.setAction(Intent.ACTION_VIEW);
        i.putExtra("routeTarget", def[3]);
        i.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        Bitmap iconBmp = renderThemedShortcutIcon(context, def[3], primaryColor, primaryContainerColor);
        ShortcutInfoCompat info = new ShortcutInfoCompat.Builder(context, def[0])
            .setShortLabel(def[1])
            .setLongLabel(def[2])
            .setIcon(IconCompat.createWithBitmap(iconBmp))
            .setIntent(i)
            .build();
        list.add(info);
      }
      ShortcutManagerCompat.setDynamicShortcuts(context, list);
    } catch (Throwable ignored) {}
  }

  public static void applySavedShortcuts(Context context) {
    try {
      SharedPreferences prefs = context.getSharedPreferences(PREFS_THEME, Context.MODE_PRIVATE);
      String slug = prefs.getString("active_palette_slug", "nashira_green");
      boolean isDark = prefs.getBoolean("active_is_dark", false);
      String primaryHex = prefs.getString("active_primary_hex", "");
      if (primaryHex == null || !primaryHex.trim().startsWith("#")) {
        primaryHex = resolvePalettePrimaryHex(slug, isDark);
      }
      String containerHex = prefs.getString("active_primary_container_hex", "");
      if (containerHex == null || !containerHex.trim().startsWith("#")) {
        containerHex = resolvePalettePrimaryContainerHex(slug, isDark);
      }
      refreshDynamicShortcuts(
          context,
          Color.parseColor(primaryHex.trim()),
          Color.parseColor(containerHex.trim())
      );
    } catch (Throwable ignored) {}
  }

  private void switchLauncherAliasIfChanged(String targetSlug) {
    try {
      PackageManager pm = activity.getPackageManager();
      String pkg = activity.getPackageName();
      String targetClass = pkg + ".MainActivityAlias_" + targetSlug;
      ComponentName targetCn = new ComponentName(pkg, targetClass);
      if (pm.getComponentEnabledSetting(targetCn) == PackageManager.COMPONENT_ENABLED_STATE_ENABLED) {
        return;
      }
      for (String slug : ALIAS_SLUGS) {
        ComponentName cn = new ComponentName(pkg, pkg + ".MainActivityAlias_" + slug);
        int state = slug.equals(targetSlug)
            ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
            : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
        pm.setComponentEnabledSetting(cn, state, PackageManager.DONT_KILL_APP);
      }
    } catch (Throwable ignored) {}
  }

  @JavascriptInterface
  public void syncThemeAppearanceFull(
      final String paletteId,
      final String primaryHex,
      final String primaryContainerHex,
      final String bgHex,
      final boolean isDark
  ) {
    try {
      final String slug = toSafeSlug(paletteId);
      final String safePrimaryHex = (primaryHex != null && primaryHex.trim().startsWith("#"))
          ? primaryHex.trim()
          : resolvePalettePrimaryHex(slug, isDark);
      final String safeContainerHex = (primaryContainerHex != null && primaryContainerHex.trim().startsWith("#"))
          ? primaryContainerHex.trim()
          : resolvePalettePrimaryContainerHex(slug, isDark);
      final String safeBgHex = (bgHex != null && bgHex.trim().startsWith("#"))
          ? bgHex.trim()
          : resolvePaletteBgHex(slug, isDark);
      SharedPreferences prefs = activity.getSharedPreferences(PREFS_THEME, Context.MODE_PRIVATE);
      prefs.edit()
          .putString("active_palette_slug", slug)
          .putString("active_primary_hex", safePrimaryHex)
          .putString("active_primary_container_hex", safeContainerHex)
          .putString("active_bg_hex", safeBgHex)
          .putBoolean("active_is_dark", isDark)
          .apply();

      int primaryColor = Color.parseColor(resolvePalettePrimaryHex(slug, isDark));
      int containerColor = Color.parseColor(resolvePalettePrimaryContainerHex(slug, isDark));
      try { primaryColor = Color.parseColor(safePrimaryHex); } catch (Throwable ignored) {}
      try { containerColor = Color.parseColor(safeContainerHex); } catch (Throwable ignored) {}
      switchLauncherAliasIfChanged(slug);
      refreshDynamicShortcuts(activity, primaryColor, containerColor);
    } catch (Throwable ignored) {}
  }

  @JavascriptInterface
  public void syncThemeAppearance(final String paletteId, final String primaryHex, final boolean isDark) {
    final String slug = toSafeSlug(paletteId);
    syncThemeAppearanceFull(
        paletteId,
        primaryHex,
        resolvePalettePrimaryContainerHex(slug, isDark),
        resolvePaletteBgHex(slug, isDark),
        isDark
    );
  }

  @JavascriptInterface
  public String getSystemPaletteJson(boolean isDark) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return "";
    try {
      if (isDark) {
        return String.format(
            Locale.US,
            "{\"primary\":\"%s\",\"onPrimary\":\"%s\",\"primaryContainer\":\"%s\",\"onPrimaryContainer\":\"%s\","
                + "\"secondary\":\"%s\",\"onSecondary\":\"%s\",\"secondaryContainer\":\"%s\",\"onSecondaryContainer\":\"%s\","
                + "\"tertiary\":\"%s\",\"background\":\"%s\",\"surface\":\"%s\",\"surfaceContainer\":\"%s\","
                + "\"surfaceContainerHigh\":\"%s\",\"onSurface\":\"%s\",\"onSurfaceMuted\":\"%s\",\"outline\":\"%s\"}",
            hex(android.R.color.system_accent1_200),
            hex(android.R.color.system_accent1_800),
            hex(android.R.color.system_accent1_700),
            hex(android.R.color.system_accent1_100),
            hex(android.R.color.system_accent2_200),
            hex(android.R.color.system_accent2_800),
            hex(android.R.color.system_accent2_700),
            hex(android.R.color.system_accent2_100),
            hex(android.R.color.system_accent3_200),
            hex(android.R.color.system_neutral1_900),
            hex(android.R.color.system_neutral1_900),
            hex(android.R.color.system_neutral1_800),
            hex(android.R.color.system_neutral1_700),
            hex(android.R.color.system_neutral1_50),
            hex(android.R.color.system_neutral2_200),
            hex(android.R.color.system_neutral2_700)
        );
      }
      return String.format(
          Locale.US,
          "{\"primary\":\"%s\",\"onPrimary\":\"#FFFFFF\",\"primaryContainer\":\"%s\",\"onPrimaryContainer\":\"%s\","
              + "\"secondary\":\"%s\",\"onSecondary\":\"#FFFFFF\",\"secondaryContainer\":\"%s\",\"onSecondaryContainer\":\"%s\","
              + "\"tertiary\":\"%s\",\"background\":\"%s\",\"surface\":\"%s\",\"surfaceContainer\":\"%s\","
              + "\"surfaceContainerHigh\":\"%s\",\"onSurface\":\"%s\",\"onSurfaceMuted\":\"%s\",\"outline\":\"%s\"}",
          hex(android.R.color.system_accent1_600),
          hex(android.R.color.system_accent1_100),
          hex(android.R.color.system_accent1_900),
          hex(android.R.color.system_accent2_600),
          hex(android.R.color.system_accent2_100),
          hex(android.R.color.system_accent2_900),
          hex(android.R.color.system_accent3_600),
          hex(android.R.color.system_neutral1_50),
          hex(android.R.color.system_neutral1_0),
          hex(android.R.color.system_neutral1_100),
          hex(android.R.color.system_neutral1_200),
          hex(android.R.color.system_neutral1_900),
          hex(android.R.color.system_neutral2_700),
          hex(android.R.color.system_neutral2_200)
      );
    } catch (Throwable ignored) {
      return "";
    }
  }

  @JavascriptInterface
  @SuppressWarnings("deprecation")
  public void syncSystemBars(final boolean isDark, final String bgHex) {
    activity.runOnUiThread(() -> {
      try {
        Window window = activity.getWindow();
        if (window == null) return;
        int parsedBg = Color.parseColor(isDark ? "#0E1C17" : "#F1F5F3");
        if (bgHex != null && !bgHex.trim().isEmpty()) {
          try {
            parsedBg = Color.parseColor(bgHex.trim());
          } catch (IllegalArgumentException ignored) {}
        }
        window.getDecorView().setBackgroundColor(parsedBg);
        WindowCompat.setDecorFitsSystemWindows(window, false);
        window.setStatusBarColor(Color.TRANSPARENT);
        window.setNavigationBarColor(Color.TRANSPARENT);
        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(window, window.getDecorView());
        if (controller != null) {
          controller.setAppearanceLightStatusBars(!isDark);
          controller.setAppearanceLightNavigationBars(!isDark);
        }
      } catch (Throwable ignored) {}
    });
  }
}
"""
(pkg_dir / "NashiraThemeBridge.java").write_text(theme_bridge_java, encoding="utf-8")

location_java = r"""package com.nashira.fsw;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.content.ContextCompat;
import com.google.android.gms.location.FusedLocationProviderClient;
import com.google.android.gms.location.LocationServices;
import com.google.android.gms.location.Priority;
import com.google.android.gms.tasks.CancellationTokenSource;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicBoolean;

public class NashiraLocationBridge {
  private final Activity activity;
  private final WebView webView;
  private final Handler mainHandler = new Handler(Looper.getMainLooper());
  private final FusedLocationProviderClient fusedClient;

  public NashiraLocationBridge(Activity activity, WebView webView) {
    this.activity = activity;
    this.webView = webView;
    this.fusedClient = LocationServices.getFusedLocationProviderClient(activity);
  }

  private boolean hasLocationPermission() {
    boolean hasFine = ContextCompat.checkSelfPermission(
        activity, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    boolean hasCoarse = ContextCompat.checkSelfPermission(
        activity, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    return hasFine || hasCoarse;
  }

  private void dispatchLocationResult(final String requestId, final Location loc) {
    if (webView == null) return;
    final String safeId = (requestId == null ? "" : requestId).replace("'", "");
    final String detail;
    if (loc != null) {
      detail = String.format(
          Locale.US,
          "{requestId:'%s',latitude:%.7f,longitude:%.7f,accuracy:%.1f,timestamp:%d}",
          safeId,
          loc.getLatitude(),
          loc.getLongitude(),
          loc.getAccuracy(),
          loc.getTime()
      );
    } else {
      detail = String.format(Locale.US, "{requestId:'%s'}", safeId);
    }
    final String js = "window.dispatchEvent(new CustomEvent('nashira-native-location-result',{detail:"
        + detail + "}));";
    mainHandler.post(() -> webView.evaluateJavascript(js, null));
  }

  @JavascriptInterface
  public String getCurrentPositionJson() {
    try {
      if (!hasLocationPermission()) return "";

      LocationManager lm = (LocationManager) activity.getSystemService(Context.LOCATION_SERVICE);
      if (lm == null) return "";

      Location best = null;
      String[] providers = new String[]{
          LocationManager.GPS_PROVIDER,
          LocationManager.NETWORK_PROVIDER,
          LocationManager.PASSIVE_PROVIDER
      };
      for (String provider : providers) {
        try {
          Location loc = lm.getLastKnownLocation(provider);
          if (loc == null) continue;
          if (best == null) {
            best = loc;
          } else if (loc.getTime() > best.getTime() + 120_000L) {
            best = loc;
          } else if (Math.abs(loc.getTime() - best.getTime()) <= 120_000L
              && loc.getAccuracy() < best.getAccuracy()) {
            best = loc;
          }
        } catch (Throwable ignored) {}
      }
      if (best == null) return "";
      return String.format(
          Locale.US,
          "{\"latitude\":%.7f,\"longitude\":%.7f,\"lat\":%.7f,\"lon\":%.7f,\"accuracy\":%.1f,\"timestamp\":%d}",
          best.getLatitude(),
          best.getLongitude(),
          best.getLatitude(),
          best.getLongitude(),
          best.getAccuracy(),
          best.getTime()
      );
    } catch (Throwable ignored) {
      return "";
    }
  }

  @JavascriptInterface
  @SuppressWarnings("MissingPermission")
  public boolean requestFreshPosition(final String requestId) {
    try {
      if (!hasLocationPermission()) {
        dispatchLocationResult(requestId, null);
        return false;
      }
      final AtomicBoolean done = new AtomicBoolean(false);
      final CancellationTokenSource cts = new CancellationTokenSource();

      mainHandler.postDelayed(() -> {
        if (done.compareAndSet(false, true)) {
          cts.cancel();
          dispatchLocationResult(requestId, null);
        }
      }, 6000L);

      fusedClient
          .getCurrentLocation(Priority.PRIORITY_HIGH_ACCURACY, cts.getToken())
          .addOnSuccessListener(loc -> {
            if (loc != null && done.compareAndSet(false, true)) {
              dispatchLocationResult(requestId, loc);
            } else if (loc == null && !done.get()) {
              requestViaLocationManager(requestId, done);
            }
          })
          .addOnFailureListener(err -> {
            if (!done.get()) {
              requestViaLocationManager(requestId, done);
            }
          });
      return true;
    } catch (Throwable ignored) {
      dispatchLocationResult(requestId, null);
      return false;
    }
  }

  @SuppressWarnings({"MissingPermission", "deprecation"})
  private void requestViaLocationManager(final String requestId, final AtomicBoolean done) {
    try {
      LocationManager lm = (LocationManager) activity.getSystemService(Context.LOCATION_SERVICE);
      if (lm == null) {
        if (done.compareAndSet(false, true)) dispatchLocationResult(requestId, null);
        return;
      }
      String provider = lm.isProviderEnabled(LocationManager.GPS_PROVIDER)
          ? LocationManager.GPS_PROVIDER
          : LocationManager.NETWORK_PROVIDER;
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        lm.getCurrentLocation(provider, null, ContextCompat.getMainExecutor(activity), loc -> {
          if (done.compareAndSet(false, true)) {
            dispatchLocationResult(requestId, loc);
          }
        });
      } else {
        lm.requestSingleUpdate(provider, new LocationListener() {
          @Override
          public void onLocationChanged(Location loc) {
            if (done.compareAndSet(false, true)) dispatchLocationResult(requestId, loc);
          }
          @Override
          public void onStatusChanged(String p, int s, Bundle e) {}
          @Override
          public void onProviderEnabled(String p) {}
          @Override
          public void onProviderDisabled(String p) {}
        }, Looper.getMainLooper());
      }
    } catch (Throwable ignored) {
      if (done.compareAndSet(false, true)) dispatchLocationResult(requestId, null);
    }
  }

  @JavascriptInterface
  public boolean openMaps(double lat, double lon, String label) {
    try {
      String cleanLabel = (label == null ? "Masjid & Mushola" : label)
          .replaceAll("[()\\[\\]]", " ")
          .replaceAll("\\s{2,}", " ")
          .trim();
      if (cleanLabel.isEmpty()) cleanLabel = "Masjid & Mushola";
      // Use geo:0,0?q=lat,lon(label) so Google Maps places an exact pin at the selected place coordinates
      Uri geoUri = Uri.parse(
          String.format(
              Locale.US,
              "geo:0,0?q=%.6f,%.6f(%s)",
              lat,
              lon,
              Uri.encode(cleanLabel)
          )
      );
      Intent mapsIntent = new Intent(Intent.ACTION_VIEW, geoUri);
      mapsIntent.setPackage("com.google.android.apps.maps");
      mapsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      if (mapsIntent.resolveActivity(activity.getPackageManager()) != null) {
        activity.startActivity(mapsIntent);
        return true;
      }
      Intent genericIntent = new Intent(Intent.ACTION_VIEW, geoUri);
      genericIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      if (genericIntent.resolveActivity(activity.getPackageManager()) != null) {
        activity.startActivity(genericIntent);
        return true;
      }
      Uri webUri = Uri.parse(
          String.format(Locale.US, "https://www.google.com/maps/search/?api=1&query=%.6f,%.6f", lat, lon)
      );
      Intent webIntent = new Intent(Intent.ACTION_VIEW, webUri);
      webIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      activity.startActivity(webIntent);
      return true;
    } catch (Throwable ignored) {
      return false;
    }
  }
}
"""
(pkg_dir / "NashiraLocationBridge.java").write_text(location_java, encoding="utf-8")

calendar_java = r"""package com.nashira.fsw;

import android.Manifest;
import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.provider.CalendarContract;
import android.webkit.JavascriptInterface;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;

public class NashiraCalendarBridge {
  public static final int REQ_CALENDAR_PERM = 4102;
  private static final String PREF_EVENTS = "nashira_selametan_calendar_events";
  private static final String PREF_PENDING = "nashira_selametan_calendar_pending";
  private final Activity activity;

  public NashiraCalendarBridge(Activity activity) {
    this.activity = activity;
  }

  private boolean hasCalendarPermission() {
    return ContextCompat.checkSelfPermission(activity, Manifest.permission.READ_CALENDAR) == PackageManager.PERMISSION_GRANTED
        && ContextCompat.checkSelfPermission(activity, Manifest.permission.WRITE_CALENDAR) == PackageManager.PERMISSION_GRANTED;
  }

  private long findPrimaryCalendarId() {
    ContentResolver cr = activity.getContentResolver();
    String[] projection = new String[]{
        CalendarContract.Calendars._ID,
        CalendarContract.Calendars.IS_PRIMARY,
        CalendarContract.Calendars.VISIBLE,
        CalendarContract.Calendars.CALENDAR_ACCESS_LEVEL
    };
    try (Cursor c = cr.query(CalendarContract.Calendars.CONTENT_URI, projection, null, null, null)) {
      if (c == null) return -1L;
      long fallbackId = -1L;
      while (c.moveToNext()) {
        long calId = c.getLong(0);
        int isPrimary = c.getInt(1);
        int visible = c.getInt(2);
        int access = c.getInt(3);
        if (access < CalendarContract.Calendars.CAL_ACCESS_CONTRIBUTOR) continue;
        if (isPrimary == 1) return calId;
        if (visible == 1 && fallbackId < 0L) fallbackId = calId;
        if (fallbackId < 0L) fallbackId = calId;
      }
      return fallbackId;
    } catch (Throwable ignored) {
      return -1L;
    }
  }

  private static long parseLocalDateTimeMillis(String dateIso, String timeLocal, int addMinutes) {
    String[] dParts = dateIso.split("-");
    String[] tParts = (timeLocal == null ? "18:30" : timeLocal).split(":");
    int year = dParts.length > 0 ? Integer.parseInt(dParts[0]) : 2026;
    int month = dParts.length > 1 ? Integer.parseInt(dParts[1]) - 1 : 0;
    int day = dParts.length > 2 ? Integer.parseInt(dParts[2]) : 1;
    int hour = tParts.length > 0 ? Integer.parseInt(tParts[0]) : 18;
    int minute = tParts.length > 1 ? Integer.parseInt(tParts[1]) : 30;
    Calendar cal = Calendar.getInstance();
    cal.set(year, month, day, hour, minute, 0);
    cal.set(Calendar.MILLISECOND, 0);
    if (addMinutes != 0) cal.add(Calendar.MINUTE, addMinutes);
    return cal.getTimeInMillis();
  }

  @JavascriptInterface
  public boolean deleteSelametanEvents(String recordId) {
    if (recordId == null || recordId.trim().isEmpty()) return false;
    SharedPreferences prefs = activity.getSharedPreferences(PREF_EVENTS, Context.MODE_PRIVATE);
    String stored = prefs.getString(recordId, "");
    boolean deletedAny = false;
    if (hasCalendarPermission() && stored != null && !stored.isEmpty()) {
      ContentResolver cr = activity.getContentResolver();
      for (String rawId : stored.split(",")) {
        try {
          long evId = Long.parseLong(rawId.trim());
          Uri uri = ContentUris.withAppendedId(CalendarContract.Events.CONTENT_URI, evId);
          if (cr.delete(uri, null, null) > 0) deletedAny = true;
        } catch (Throwable ignored) {}
      }
    }
    prefs.edit().remove(recordId).apply();
    return deletedAny;
  }

  @JavascriptInterface
  public String syncSelametanRecord(String recordId, String eventsJson) {
    if (recordId == null || eventsJson == null) return "error";
    deleteSelametanEvents(recordId);
    if (!hasCalendarPermission()) {
      activity.getSharedPreferences(PREF_PENDING, Context.MODE_PRIVATE)
          .edit()
          .putString("last_record_id", recordId)
          .putString("last_events_json", eventsJson)
          .apply();
      ActivityCompat.requestPermissions(
          activity,
          new String[]{Manifest.permission.READ_CALENDAR, Manifest.permission.WRITE_CALENDAR},
          REQ_CALENDAR_PERM
      );
      return "permission-requested";
    }
    return insertEventsInternal(recordId, eventsJson);
  }

  public void flushPendingIfGranted() {
    if (!hasCalendarPermission()) return;
    SharedPreferences pending = activity.getSharedPreferences(PREF_PENDING, Context.MODE_PRIVATE);
    String recordId = pending.getString("last_record_id", null);
    String eventsJson = pending.getString("last_events_json", null);
    if (recordId != null && eventsJson != null) {
      pending.edit().clear().apply();
      insertEventsInternal(recordId, eventsJson);
    }
  }

  private String insertEventsInternal(String recordId, String eventsJson) {
    long calId = findPrimaryCalendarId();
    if (calId < 0L) return "no-calendar";
    ContentResolver cr = activity.getContentResolver();
    String tzId = TimeZone.getDefault().getID();
    List<String> createdIds = new ArrayList<>();
    try {
      JSONArray arr = new JSONArray(eventsJson);
      for (int i = 0; i < arr.length(); i++) {
        JSONObject obj = arr.getJSONObject(i);
        String title = obj.optString("title", "Selametan & Tahlil");
        String desc = obj.optString("description", "");
        String dateIso = obj.optString("dateISO", "");
        String timeLocal = obj.optString("timeLocal", "18:30");
        String location = obj.optString("location", "Kediaman Keluarga");
        if (dateIso.isEmpty()) continue;

        long startMs = parseLocalDateTimeMillis(dateIso, timeLocal, 0);
        long endMs = parseLocalDateTimeMillis(dateIso, timeLocal, 90);

        ContentValues cv = new ContentValues();
        cv.put(CalendarContract.Events.CALENDAR_ID, calId);
        cv.put(CalendarContract.Events.TITLE, title);
        cv.put(CalendarContract.Events.DESCRIPTION, desc);
        cv.put(CalendarContract.Events.EVENT_LOCATION, location);
        cv.put(CalendarContract.Events.DTSTART, startMs);
        cv.put(CalendarContract.Events.DTEND, endMs);
        cv.put(CalendarContract.Events.EVENT_TIMEZONE, tzId);
        cv.put(CalendarContract.Events.HAS_ALARM, 1);

        Uri inserted = cr.insert(CalendarContract.Events.CONTENT_URI, cv);
        if (inserted != null) {
          long evId = Long.parseLong(inserted.getLastPathSegment());
          createdIds.add(String.valueOf(evId));

          ContentValues rem = new ContentValues();
          rem.put(CalendarContract.Reminders.EVENT_ID, evId);
          rem.put(CalendarContract.Reminders.MINUTES, 1440);
          rem.put(CalendarContract.Reminders.METHOD, CalendarContract.Reminders.METHOD_ALERT);
          cr.insert(CalendarContract.Reminders.CONTENT_URI, rem);
        }
      }
      if (!createdIds.isEmpty()) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < createdIds.size(); i++) {
          if (i > 0) sb.append(",");
          sb.append(createdIds.get(i));
        }
        activity.getSharedPreferences(PREF_EVENTS, Context.MODE_PRIVATE)
            .edit()
            .putString(recordId, sb.toString())
            .apply();
      }
      return "synced";
    } catch (Throwable ignored) {
      return "error";
    }
  }
}
"""
(pkg_dir / "NashiraCalendarBridge.java").write_text(calendar_java, encoding="utf-8")

google_auth_java = r"""package com.nashira.fsw;

import android.app.Activity;
import android.content.Intent;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInAccount;
import com.google.android.gms.auth.api.signin.GoogleSignInClient;
import com.google.android.gms.auth.api.signin.GoogleSignInOptions;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.CommonStatusCodes;
import com.google.android.gms.tasks.Task;
import org.json.JSONObject;

@SuppressWarnings("deprecation")
public class NashiraGoogleAuthBridge {
  private final MainActivity activity;
  private final WebView webView;
  private GoogleSignInClient currentClient;

  public NashiraGoogleAuthBridge(MainActivity activity, WebView webView) {
    this.activity = activity;
    this.webView = webView;
  }

  private void emitEvent(JSONObject payload) {
    if (webView == null) return;
    final String js =
        "window.dispatchEvent(new CustomEvent('nashira-native-google-auth',{detail:"
            + payload.toString()
            + "}));";
    webView.post(() -> webView.evaluateJavascript(js, null));
  }

  private void emitError(int code, String message, boolean cancelled) {
    try {
      JSONObject obj = new JSONObject();
      obj.put("ok", false);
      obj.put("code", code);
      obj.put("cancelled", cancelled);
      obj.put("message", message);
      emitEvent(obj);
    } catch (Throwable ignored) {}
  }

  @JavascriptInterface
  public boolean isAvailable() {
    return true;
  }

  @JavascriptInterface
  public void signIn(final String rawWebClientId) {
    final String webClientId = rawWebClientId != null ? rawWebClientId.trim() : "";
    if (webClientId.isEmpty()) {
      emitError(
          -1,
          "Google OAuth Client ID belum dikonfigurasi pada build APK. Tambahkan secret VITE_FIREBASE_OAUTH_CLIENT_ID atau gunakan Email/Password & Mode Offline.",
          false
      );
      return;
    }
    activity.runOnUiThread(() -> {
      try {
        GoogleSignInOptions gso = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
            .requestIdToken(webClientId)
            .requestEmail()
            .build();
        currentClient = GoogleSignIn.getClient(activity, gso);
        activity.launchGoogleSignInIntent(currentClient.getSignInIntent());
      } catch (Throwable ex) {
        emitError(-2, "Gagal membuka pemilih akun Google: " + ex.getMessage(), false);
      }
    });
  }

  public void handleSignInResult(int resultCode, Intent data) {
    if (data == null && resultCode == Activity.RESULT_CANCELED) {
      emitError(12501, "Proses masuk Google dibatalkan.", true);
      return;
    }
    try {
      Task<GoogleSignInAccount> task = GoogleSignIn.getSignedInAccountFromIntent(data);
      GoogleSignInAccount account = task.getResult(ApiException.class);
      String idToken = account != null ? account.getIdToken() : null;
      if (idToken == null || idToken.isEmpty()) {
        emitError(
            10,
            "Token Google tidak diterima. Pastikan Web Client ID dan SHA-1 keystore com.nashira.fsw sudah terdaftar di Firebase Console.",
            false
        );
        return;
      }
      JSONObject obj = new JSONObject();
      obj.put("ok", true);
      obj.put("idToken", idToken);
      obj.put("email", account.getEmail() != null ? account.getEmail() : "");
      obj.put("displayName", account.getDisplayName() != null ? account.getDisplayName() : "");
      obj.put("photoUrl", account.getPhotoUrl() != null ? account.getPhotoUrl().toString() : "");
      emitEvent(obj);
    } catch (ApiException ex) {
      int statusCode = ex.getStatusCode();
      if (statusCode == 12501 || resultCode == Activity.RESULT_CANCELED) {
        emitError(statusCode, "Proses masuk Google dibatalkan.", true);
      } else if (statusCode == CommonStatusCodes.NETWORK_ERROR || statusCode == 7) {
        emitError(statusCode, "Tidak ada koneksi internet. Kamu tetap bisa lanjut di Mode Offline.", false);
      } else if (statusCode == 10 || statusCode == CommonStatusCodes.DEVELOPER_ERROR) {
        emitError(
            statusCode,
            "Sidik jari SHA-1 atau aplikasi Android com.nashira.fsw belum terdaftar di Firebase Console (Project Settings → Add app → Android).",
            false
        );
      } else {
        emitError(statusCode, "Login Google gagal (kode " + statusCode + "). Coba lagi atau gunakan Email/Password.", false);
      }
    } catch (Throwable ex) {
      emitError(-3, "Login Google gagal: " + ex.getMessage(), false);
    }
  }

  @JavascriptInterface
  public void signOut() {
    activity.runOnUiThread(() -> {
      try {
        if (currentClient != null) {
          currentClient.signOut();
        } else {
          GoogleSignInOptions gso = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN).build();
          GoogleSignIn.getClient(activity, gso).signOut();
        }
      } catch (Throwable ignored) {}
    });
  }
}
"""
(pkg_dir / "NashiraGoogleAuthBridge.java").write_text(google_auth_java, encoding="utf-8")

# Facebook auth bridge (audit tahap 10). Real SDK bridge only when Meta
# secrets exist; otherwise a stub reporting unavailable so the APK
# shows an honest message instead of a broken web flow.
if os.environ.get("FACEBOOK_APP_ID", "").strip() and os.environ.get("FACEBOOK_CLIENT_TOKEN", "").strip():
    facebook_auth_java = r"""package com.nashira.fsw;

import android.content.Intent;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.facebook.AccessToken;
import com.facebook.CallbackManager;
import com.facebook.FacebookCallback;
import com.facebook.FacebookException;
import com.facebook.login.LoginManager;
import com.facebook.login.LoginResult;
import java.util.Arrays;
import org.json.JSONObject;

public class NashiraFacebookAuthBridge {
  private final MainActivity activity;
  private final WebView webView;
  private final CallbackManager callbackManager;

  public NashiraFacebookAuthBridge(MainActivity activity, WebView webView) {
    this.activity = activity;
    this.webView = webView;
    this.callbackManager = CallbackManager.Factory.create();
    LoginManager.getInstance().registerCallback(callbackManager,
        new FacebookCallback<LoginResult>() {
          @Override
          public void onSuccess(LoginResult result) {
            AccessToken token = result != null ? result.getAccessToken() : null;
            String value = token != null ? token.getToken() : null;
            if (value == null || value.isEmpty()) {
              emitError("Token Facebook tidak diterima. Coba lagi atau gunakan Google/Email.", false);
              return;
            }
            try {
              JSONObject obj = new JSONObject();
              obj.put("ok", true);
              obj.put("accessToken", value);
              emitEvent(obj);
            } catch (Throwable ignored) {}
          }

          @Override
          public void onCancel() {
            emitError("Proses masuk Facebook dibatalkan.", true);
          }

          @Override
          public void onError(FacebookException error) {
            String msg = error != null && error.getMessage() != null
                ? error.getMessage() : "Login Facebook gagal.";
            emitError("Login Facebook gagal: " + msg, false);
          }
        });
  }

  private void emitEvent(JSONObject payload) {
    if (webView == null) return;
    final String js =
        "window.dispatchEvent(new CustomEvent('nashira-native-facebook-auth',{detail:"
            + payload.toString()
            + "}));";
    webView.post(() -> webView.evaluateJavascript(js, null));
  }

  private void emitError(String message, boolean cancelled) {
    try {
      JSONObject obj = new JSONObject();
      obj.put("ok", false);
      obj.put("cancelled", cancelled);
      obj.put("message", message);
      emitEvent(obj);
    } catch (Throwable ignored) {}
  }

  @JavascriptInterface
  public boolean isAvailable() {
    return true;
  }

  @JavascriptInterface
  public void signIn() {
    activity.runOnUiThread(() -> {
      try {
        LoginManager.getInstance().logInWithReadPermissions(
            activity, Arrays.asList("email", "public_profile"));
      } catch (Throwable ex) {
        emitError("Gagal membuka halaman masuk Facebook: " + ex.getMessage(), false);
      }
    });
  }

  @JavascriptInterface
  public void signOut() {
    activity.runOnUiThread(() -> {
      try {
        LoginManager.getInstance().logOut();
      } catch (Throwable ignored) {}
    });
  }

  public void handleActivityResult(int requestCode, int resultCode, Intent data) {
    try {
      callbackManager.onActivityResult(requestCode, resultCode, data);
    } catch (Throwable ignored) {}
  }
}
"""
else:
    facebook_auth_java = r"""package com.nashira.fsw;

import android.content.Intent;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import org.json.JSONObject;

// Stub: Meta secrets (FACEBOOK_APP_ID / FACEBOOK_CLIENT_TOKEN) were not
// configured for this build, so Facebook login reports unavailable.
public class NashiraFacebookAuthBridge {
  private final WebView webView;

  public NashiraFacebookAuthBridge(MainActivity activity, WebView webView) {
    this.webView = webView;
  }

  @JavascriptInterface
  public boolean isAvailable() {
    return false;
  }

  @JavascriptInterface
  public void signIn() {
    if (webView == null) return;
    try {
      JSONObject obj = new JSONObject();
      obj.put("ok", false);
      obj.put("cancelled", false);
      obj.put("message", "Login Facebook di aplikasi Android memerlukan konfigurasi Meta (App ID) pada build APK. Gunakan Google, Email/Password, atau Lanjut Tanpa Akun (Mode Offline).");
      final String js =
          "window.dispatchEvent(new CustomEvent('nashira-native-facebook-auth',{detail:"
              + obj.toString()
              + "}));";
      webView.post(() -> webView.evaluateJavascript(js, null));
    } catch (Throwable ignored) {}
  }

  @JavascriptInterface
  public void signOut() {}

  public void handleActivityResult(int requestCode, int resultCode, Intent data) {}
}
"""
(pkg_dir / "NashiraFacebookAuthBridge.java").write_text(facebook_auth_java, encoding="utf-8")

main_act = pkg_dir / "MainActivity.java"
main_java = r"""package com.nashira.fsw;

import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.graphics.Insets;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.WebSettingsCompat;
import androidx.webkit.WebViewFeature;
import com.getcapacitor.BridgeActivity;
import com.google.android.material.color.DynamicColors;

public class MainActivity extends BridgeActivity {
  private float lastSafeTopDp = 0f;
  private float lastSafeBottomDp = 0f;
  private ActivityResultLauncher<Intent> googleSignInLauncher;
  private NashiraGoogleAuthBridge googleAuthBridge;
  private NashiraFacebookAuthBridge facebookAuthBridge;
  private NashiraCompassBridge compassBridge;

  public void launchGoogleSignInIntent(Intent intent) {
    if (googleSignInLauncher != null && intent != null) {
      googleSignInLauncher.launch(intent);
    }
  }

  private void pushSafeInsetsToWebView() {
    WebView webView = (this.bridge != null) ? this.bridge.getWebView() : null;
    if (webView == null) return;
    final String js = String.format(
        java.util.Locale.US,
        "if(window.__nashiraSetSafeInsets){window.__nashiraSetSafeInsets(%.2f,%.2f);}"
        + "else{document.documentElement.style.setProperty('--nashira-safe-top','%.2fpx');"
        + "document.documentElement.style.setProperty('--nashira-safe-bottom','%.2fpx');}",
        lastSafeTopDp, lastSafeBottomDp, lastSafeTopDp, lastSafeBottomDp
    );
    webView.post(() -> webView.evaluateJavascript(js, null));
  }

  public void notifyPermissionsUpdated() {
    WebView webView = (this.bridge != null) ? this.bridge.getWebView() : null;
    if (webView == null) return;
    webView.post(() -> webView.evaluateJavascript(
        "window.dispatchEvent(new CustomEvent('nashira-native-permissions-updated'));",
        null
    ));
  }

  private void dispatchNotificationRoute(Intent intent) {
    if (intent == null) return;
    final String target = intent.getStringExtra("routeTarget");
    if (target == null || target.isEmpty()) return;
    WebView webView = (this.bridge != null) ? this.bridge.getWebView() : null;
    if (webView == null) return;
    final String safeTarget = target.replace("'", "");
    final String jsImmediate = "window.__nashiraPendingNotificationRoute='" + safeTarget + "';"
        + "window.dispatchEvent(new CustomEvent('nashira-notification-route',{detail:{routeTarget:'" + safeTarget + "'}}));";
    webView.post(() -> webView.evaluateJavascript(jsImmediate, null));
    webView.postDelayed(() -> webView.evaluateJavascript(
        "if(window.__nashiraPendingNotificationRoute==='" + safeTarget + "'){"
        + "window.dispatchEvent(new CustomEvent('nashira-notification-route',{detail:{routeTarget:'" + safeTarget + "'}}));}",
        null
    ), 500);
    webView.postDelayed(() -> webView.evaluateJavascript(
        "if(window.__nashiraPendingNotificationRoute==='" + safeTarget + "'){"
        + "window.dispatchEvent(new CustomEvent('nashira-notification-route',{detail:{routeTarget:'" + safeTarget + "'}}));}",
        null
    ), 1200);
  }

  @Override
  @SuppressWarnings("deprecation")
  protected void onActivityResult(int requestCode, int resultCode, Intent data) {
    super.onActivityResult(requestCode, resultCode, data);
    if (facebookAuthBridge != null) {
      facebookAuthBridge.handleActivityResult(requestCode, resultCode, data);
    }
  }

  @Override
  @SuppressWarnings("deprecation")
  public void onCreate(Bundle savedInstanceState) {
    int nightMaskPre = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
    boolean sysDarkPre = (nightMaskPre == Configuration.UI_MODE_NIGHT_YES);
    int savedBgColor = NashiraThemeBridge.resolveSavedBgColor(this, sysDarkPre);
    if (getWindow() != null) {
      getWindow().setBackgroundDrawable(new ColorDrawable(savedBgColor));
      getWindow().getDecorView().setBackgroundColor(savedBgColor);
    }
    SplashScreen.installSplashScreen(this);
    setTheme(R.style.AppTheme_NoActionBar);
    DynamicColors.applyIfAvailable(this);
    super.onCreate(savedInstanceState);
    googleSignInLauncher = registerForActivityResult(
        new ActivityResultContracts.StartActivityForResult(),
        result -> {
          if (googleAuthBridge != null) {
            googleAuthBridge.handleSignInResult(result.getResultCode(), result.getData());
          }
        }
    );
    EdgeToEdge.enable(this);
    if (getSupportActionBar() != null) {
      getSupportActionBar().hide();
    }
    if (getWindow() != null) {
      getWindow().setBackgroundDrawable(new ColorDrawable(savedBgColor));
      getWindow().getDecorView().setBackgroundColor(savedBgColor);
    }
    NashiraNotificationBridge.ensureAllChannels(this);
    NashiraThemeBridge.applySavedShortcuts(this);

    if (this.bridge != null && this.bridge.getWebView() != null) {
      WebView webView = this.bridge.getWebView();
      webView.setBackgroundColor(savedBgColor);
      long currentVerCode = 0L;
      try {
        PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
        if (pi != null) {
          currentVerCode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
              ? pi.getLongVersionCode()
              : (long) pi.versionCode;
        }
      } catch (Throwable ignored) {}
      SharedPreferences metaPrefs = getSharedPreferences("nashira_app_meta", MODE_PRIVATE);
      long lastVerCode = metaPrefs.getLong("last_webview_version_code", -1L);
      if (currentVerCode > 0L && currentVerCode != lastVerCode) {
        webView.clearCache(true);
        metaPrefs.edit().putLong("last_webview_version_code", currentVerCode).apply();
      }

      webView.setVerticalScrollBarEnabled(false);
      webView.setHorizontalScrollBarEnabled(false);
      webView.setScrollBarStyle(View.SCROLLBARS_INSIDE_OVERLAY);
      webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
      webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
      try {
        if (WebViewFeature.isFeatureSupported(WebViewFeature.OFF_SCREEN_PRERASTER)) {
          WebSettingsCompat.setOffscreenPreRaster(webView.getSettings(), true);
        }
      } catch (Throwable ignored) {}

      webView.addJavascriptInterface(
          new NashiraUpdaterBridge(this, webView),
          "NashiraAndroidUpdater"
      );
      webView.addJavascriptInterface(
          new NashiraNotificationBridge(this),
          "NashiraAndroidNotifier"
      );
      webView.addJavascriptInterface(
          new NashiraBackBridge(this),
          "NashiraAndroidBack"
      );
      webView.addJavascriptInterface(
          new NashiraWidgetBridge(this),
          "NashiraAndroidWidget"
      );
      webView.addJavascriptInterface(
          new NashiraHapticBridge(this),
          "NashiraAndroidHaptic"
      );
      webView.addJavascriptInterface(
          new NashiraWakeLockBridge(this),
          "NashiraWakeLock"
      );
      webView.addJavascriptInterface(
          new NashiraLocationBridge(this, webView),
          "NashiraAndroidLocation"
      );
      webView.addJavascriptInterface(
          new NashiraThemeBridge(this),
          "NashiraAndroidTheme"
      );
      webView.addJavascriptInterface(
          new NashiraCalendarBridge(this),
          "NashiraAndroidCalendar"
      );
      googleAuthBridge = new NashiraGoogleAuthBridge(this, webView);
      webView.addJavascriptInterface(
          googleAuthBridge,
          "NashiraAndroidGoogleAuth"
      );
      facebookAuthBridge = new NashiraFacebookAuthBridge(this, webView);
      webView.addJavascriptInterface(
          facebookAuthBridge,
          "NashiraAndroidFacebookAuth"
      );
      webView.addJavascriptInterface(
          new NashiraBiometricBridge(this, webView),
          "NashiraAndroidBiometric"
      );
      compassBridge = new NashiraCompassBridge(this, webView);
      webView.addJavascriptInterface(
          compassBridge,
          "NashiraAndroidCompass"
      );
      webView.addJavascriptInterface(
          new NashiraMediaBridge(this, webView),
          "NashiraAndroidMedia"
      );

      View rootView = getWindow() != null ? getWindow().getDecorView() : webView;
      ViewCompat.setOnApplyWindowInsetsListener(rootView, (v, insets) -> {
        Insets sys = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
        float density = getResources().getDisplayMetrics().density;
        if (density <= 0f) density = 1f;
        lastSafeTopDp = Math.max(0f, sys.top / density);
        lastSafeBottomDp = Math.max(0f, sys.bottom / density);
        pushSafeInsetsToWebView();
        return insets;
      });
      ViewCompat.requestApplyInsets(rootView);
      webView.postDelayed(this::pushSafeInsetsToWebView, 350);
      webView.postDelayed(this::pushSafeInsetsToWebView, 1100);
    }

    dispatchNotificationRoute(getIntent());

    getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
      @Override
      public void handleOnBackPressed() {
        WebView webView = (bridge != null) ? bridge.getWebView() : null;
        if (webView != null) {
          webView.post(() -> webView.evaluateJavascript(
              "if(window.__nashiraOnNativeBack){window.__nashiraOnNativeBack();}else{window.dispatchEvent(new PopStateEvent('popstate'));}",
              null
          ));
        } else {
          finish();
        }
      }
    });
  }

  @Override
  public void onResume() {
    super.onResume();
    pushSafeInsetsToWebView();
    NashiraWidgetHelper.saveStateAndUpdateAll(this, null);
  }

  @Override
  public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
    super.onRequestPermissionsResult(requestCode, permissions, grantResults);
    if (requestCode == NashiraCalendarBridge.REQ_CALENDAR_PERM) {
      new NashiraCalendarBridge(this).flushPendingIfGranted();
    }
    if (requestCode == NashiraMediaBridge.REQ_STORAGE_PERM) {
      NashiraMediaBridge.flushPendingIfGranted(this, (bridge != null) ? bridge.getWebView() : null);
    }
    notifyPermissionsUpdated();
  }

  @Override
  protected void onNewIntent(Intent intent) {
    super.onNewIntent(intent);
    setIntent(intent);
    dispatchNotificationRoute(intent);
  }

  @Override
  public void onPause() {
    if (compassBridge != null) {
      compassBridge.pauseFromLifecycle();
    }
    super.onPause();
  }

  @Override
  public void onDestroy() {
    if (compassBridge != null) {
      compassBridge.pauseFromLifecycle();
    }
    super.onDestroy();
  }
}
"""
main_act.write_text(main_java, encoding="utf-8")

# 5b. Write native NashiraMediaBridge.java to save PNGs directly into Android Gallery (Pictures/NASHIRA)
media_bridge_java = r"""package com.nashira.fsw;

import android.Manifest;
import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageManager;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

public class NashiraMediaBridge {
  public static final int REQ_STORAGE_PERM = 92401;
  private static byte[] pendingBytes;
  private static String pendingFilename;
  private static String pendingMime;

  private final Activity activity;
  private final WebView webView;
  private static final Handler MAIN = new Handler(Looper.getMainLooper());

  public NashiraMediaBridge(Activity activity, WebView webView) {
    this.activity = activity;
    this.webView = webView;
  }

  @JavascriptInterface
  public String saveImageToGallery(String base64Data, String rawFilename, String rawMime) {
    try {
      if (base64Data == null || base64Data.isEmpty()) {
        return "{\"ok\":false,\"error\":\"empty\"}";
      }
      String cleanB64 = base64Data;
      int comma = cleanB64.indexOf(',');
      if (comma >= 0) {
        cleanB64 = cleanB64.substring(comma + 1);
      }
      byte[] bytes = Base64.decode(cleanB64, Base64.DEFAULT);
      String safeName = (rawFilename == null || rawFilename.isEmpty())
          ? ("nashira-insight-" + System.currentTimeMillis() + ".png")
          : rawFilename.replaceAll("[^a-zA-Z0-9._-]", "_");
      if (!safeName.toLowerCase().endsWith(".png") && !safeName.toLowerCase().endsWith(".jpg")) {
        safeName = safeName + ".png";
      }
      // Make unique filename so repeated saves always appear as new gallery entries
      int dot = safeName.lastIndexOf('.');
      String base = dot > 0 ? safeName.substring(0, dot) : safeName;
      String ext = dot > 0 ? safeName.substring(dot) : ".png";
      String uniqueName = base + "-" + (System.currentTimeMillis() % 1000000L) + ext;
      String mime = (rawMime != null && !rawMime.isEmpty()) ? rawMime : "image/png";

      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
        if (ContextCompat.checkSelfPermission(activity, Manifest.permission.WRITE_EXTERNAL_STORAGE)
            != PackageManager.PERMISSION_GRANTED) {
          pendingBytes = bytes;
          pendingFilename = uniqueName;
          pendingMime = mime;
          MAIN.post(() -> ActivityCompat.requestPermissions(
              activity,
              new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE},
              REQ_STORAGE_PERM
          ));
          return "{\"ok\":false,\"pendingPermission\":true}";
        }
      }

      boolean saved = writeBytesToGallery(activity, bytes, uniqueName, mime);
      return saved ? "{\"ok\":true}" : "{\"ok\":false,\"error\":\"write_failed\"}";
    } catch (Throwable ex) {
      return "{\"ok\":false,\"error\":\"exception\"}";
    }
  }

  public static void flushPendingIfGranted(Context ctx, WebView webView) {
    if (pendingBytes == null || pendingFilename == null) return;
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q
        && ContextCompat.checkSelfPermission(ctx, Manifest.permission.WRITE_EXTERNAL_STORAGE)
            != PackageManager.PERMISSION_GRANTED) {
      return;
    }
    final byte[] bytes = pendingBytes;
    final String name = pendingFilename;
    final String mime = pendingMime != null ? pendingMime : "image/png";
    pendingBytes = null;
    pendingFilename = null;
    pendingMime = null;
    boolean saved = writeBytesToGallery(ctx, bytes, name, mime);
    if (saved && webView != null) {
      MAIN.post(() -> webView.evaluateJavascript(
          "window.dispatchEvent(new CustomEvent('nashira-global-toast',{detail:{id:Date.now(),message:'Tersimpan ke Galeri',durationMs:2100,tone:'success',icon:'auto',bottomOffset:'navbar'}}));",
          null
      ));
    }
  }

  private static boolean writeBytesToGallery(Context ctx, byte[] bytes, String filename, String mime) {
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        ContentResolver resolver = ctx.getContentResolver();
        ContentValues values = new ContentValues();
        values.put(MediaStore.Images.Media.DISPLAY_NAME, filename);
        values.put(MediaStore.Images.Media.MIME_TYPE, mime);
        values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/NASHIRA");
        values.put(MediaStore.Images.Media.IS_PENDING, 1);
        Uri uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
        if (uri == null) return false;
        try (OutputStream out = resolver.openOutputStream(uri)) {
          if (out == null) return false;
          out.write(bytes);
          out.flush();
        }
        values.clear();
        values.put(MediaStore.Images.Media.IS_PENDING, 0);
        resolver.update(uri, values, null, null);
        return true;
      } else {
        File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES), "NASHIRA");
        if (!dir.exists() && !dir.mkdirs()) return false;
        File outFile = new File(dir, filename);
        try (FileOutputStream fos = new FileOutputStream(outFile)) {
          fos.write(bytes);
          fos.flush();
        }
        MediaScannerConnection.scanFile(ctx, new String[]{outFile.getAbsolutePath()}, new String[]{mime}, null);
        return true;
      }
    } catch (Throwable ignored) {
      return false;
    }
  }
}
"""
(pkg_dir / "NashiraMediaBridge.java").write_text(media_bridge_java, encoding="utf-8")

# 6. Write Native Android Home Screen Prayer Reminder Widgets (2x1 Compact, 4x1 Medium, 4x2 Large)
drawable_dir = Path("android/app/src/main/res/drawable")
layout_dir = Path("android/app/src/main/res/layout")
xml_dir = Path("android/app/src/main/res/xml")
xml_v31_dir = Path("android/app/src/main/res/xml-v31")
values_dir = Path("android/app/src/main/res/values")
values_night_dir = Path("android/app/src/main/res/values-night")
values_v31_dir = Path("android/app/src/main/res/values-v31")
values_night_v31_dir = Path("android/app/src/main/res/values-night-v31")
drawable_dir.mkdir(parents=True, exist_ok=True)
layout_dir.mkdir(parents=True, exist_ok=True)
xml_dir.mkdir(parents=True, exist_ok=True)
xml_v31_dir.mkdir(parents=True, exist_ok=True)
values_dir.mkdir(parents=True, exist_ok=True)
values_night_dir.mkdir(parents=True, exist_ok=True)
values_v31_dir.mkdir(parents=True, exist_ok=True)
values_night_v31_dir.mkdir(parents=True, exist_ok=True)

# Exact Light/Dark background tokens mirroring shared/design-tokens/tokens.json
splash_palettes = [
    ("nashira_green", "NashiraGreen", "#F5F8F5", "#0E1C17"),
    ("mint_lavender", "MintLavender", "#F5F8F7", "#101417"),
    ("samudra_blue", "SamudraBlue", "#F4F7FB", "#0C141E"),
    ("lavender_violet", "LavenderViolet", "#F8F6FC", "#13101A"),
    ("lime_citrus", "LimeCitrus", "#F7F9F1", "#11160B"),
    ("krem_hangat", "KremHangat", "#FAF7F2", "#18130E"),
    ("terracotta_coral", "TerracottaCoral", "#FBF6F4", "#1A110F"),
    ("rose_quartz", "RoseQuartz", "#FCF6F8", "#1A1014"),
    ("slate_monochrome", "SlateMonochrome", "#F5F6F8", "#101316"),
    ("burgundy", "Burgundy", "#FCF4F6", "#120A0D"),
]

light_color_lines = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<resources>',
    '    <color name="nashira_window_bg">#F5F8F5</color>',
    '    <color name="nashira_neutral_splash_bg">#F5F6F8</color>',
    '    <color name="nashira_notif_title">#10231C</color>',
    '    <color name="nashira_notif_body">#4B6359</color>',
    '    <color name="nashira_notif_time">#6A7F76</color>',
    '    <color name="nashira_notif_stop_btn_bg">#0F6B4F</color>',
    '    <color name="nashira_notif_stop_btn_bg_pressed">#0B523C</color>',
    '    <color name="nashira_notif_stop_btn_text">#FFFFFF</color>',
]
dark_color_lines = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<resources>',
    '    <color name="nashira_window_bg">#0E1C17</color>',
    '    <color name="nashira_neutral_splash_bg">#101316</color>',
    '    <color name="nashira_notif_title">#F2F7F5</color>',
    '    <color name="nashira_notif_body">#B6C7C0</color>',
    '    <color name="nashira_notif_time">#8FA59C</color>',
    '    <color name="nashira_notif_stop_btn_bg">#1E6F52</color>',
    '    <color name="nashira_notif_stop_btn_bg_pressed">#16543E</color>',
    '    <color name="nashira_notif_stop_btn_text">#FFFFFF</color>',
]
for slug, _style_name, light_bg, dark_bg in splash_palettes:
    light_color_lines.append(f'    <color name="nashira_splash_bg_{slug}">{light_bg}</color>')
    dark_color_lines.append(f'    <color name="nashira_splash_bg_{slug}">{dark_bg}</color>')
light_color_lines.append('</resources>')
dark_color_lines.append('</resources>')
(values_dir / "colors.xml").write_text("\n".join(light_color_lines) + "\n", encoding="utf-8")
(values_night_dir / "colors.xml").write_text("\n".join(dark_color_lines) + "\n", encoding="utf-8")

base_styles_lines = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<resources>',
    '    <style name="AppTheme" parent="Theme.Material3.DayNight.NoActionBar">',
    '        <item name="windowActionBar">false</item>',
    '        <item name="windowNoTitle">true</item>',
    '        <item name="android:windowActionBar">false</item>',
    '        <item name="android:windowNoTitle">true</item>',
    '        <item name="android:windowBackground">@color/nashira_neutral_splash_bg</item>',
    '    </style>',
    '',
    '    <style name="AppTheme.NoActionBar" parent="Theme.Material3.DayNight.NoActionBar">',
    '        <item name="windowActionBar">false</item>',
    '        <item name="windowNoTitle">true</item>',
    '        <item name="android:windowActionBar">false</item>',
    '        <item name="android:windowNoTitle">true</item>',
    '        <item name="android:background">@null</item>',
    '        <item name="android:windowBackground">@color/nashira_neutral_splash_bg</item>',
    '    </style>',
    '',
    '    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">',
    '        <item name="windowActionBar">false</item>',
    '        <item name="windowNoTitle">true</item>',
    '        <item name="android:windowActionBar">false</item>',
    '        <item name="android:windowNoTitle">true</item>',
    '        <item name="windowSplashScreenBackground">@color/nashira_neutral_splash_bg</item>',
    '        <item name="windowSplashScreenIconBackgroundColor">@android:color/transparent</item>',
    '        <item name="windowSplashScreenAnimatedIcon">@android:color/transparent</item>',
    '        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>',
    '        <item name="android:windowBackground">@color/nashira_neutral_splash_bg</item>',
    '    </style>',
]
v31_styles_lines = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<resources>',
    '    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">',
    '        <item name="windowActionBar">false</item>',
    '        <item name="windowNoTitle">true</item>',
    '        <item name="android:windowActionBar">false</item>',
    '        <item name="android:windowNoTitle">true</item>',
    '        <item name="android:windowSplashScreenBackground">@color/nashira_neutral_splash_bg</item>',
    '        <item name="android:windowSplashScreenIconBackgroundColor">@android:color/transparent</item>',
    '        <item name="android:windowSplashScreenAnimatedIcon">@android:color/transparent</item>',
    '        <item name="windowSplashScreenBackground">@color/nashira_neutral_splash_bg</item>',
    '        <item name="windowSplashScreenIconBackgroundColor">@android:color/transparent</item>',
    '        <item name="windowSplashScreenAnimatedIcon">@android:color/transparent</item>',
    '        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>',
    '        <item name="android:windowBackground">@color/nashira_neutral_splash_bg</item>',
    '    </style>',
]
for slug, style_name, _light_bg, _dark_bg in splash_palettes:
    base_styles_lines.extend([
        '',
        f'    <style name="Theme.Nashira.Splash.{style_name}" parent="Theme.SplashScreen">',
        '        <item name="windowActionBar">false</item>',
        '        <item name="windowNoTitle">true</item>',
        '        <item name="android:windowActionBar">false</item>',
        '        <item name="android:windowNoTitle">true</item>',
        f'        <item name="windowSplashScreenBackground">@color/nashira_splash_bg_{slug}</item>',
        '        <item name="windowSplashScreenIconBackgroundColor">@android:color/transparent</item>',
        f'        <item name="windowSplashScreenAnimatedIcon">@drawable/ic_splash_logo_{slug}</item>',
        '        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>',
        f'        <item name="android:windowBackground">@color/nashira_splash_bg_{slug}</item>',
        '    </style>',
    ])
    v31_styles_lines.extend([
        '',
        f'    <style name="Theme.Nashira.Splash.{style_name}" parent="Theme.SplashScreen">',
        '        <item name="windowActionBar">false</item>',
        '        <item name="windowNoTitle">true</item>',
        '        <item name="android:windowActionBar">false</item>',
        '        <item name="android:windowNoTitle">true</item>',
        f'        <item name="android:windowSplashScreenBackground">@color/nashira_splash_bg_{slug}</item>',
        '        <item name="android:windowSplashScreenIconBackgroundColor">@android:color/transparent</item>',
        f'        <item name="android:windowSplashScreenAnimatedIcon">@drawable/ic_splash_logo_{slug}</item>',
        f'        <item name="windowSplashScreenBackground">@color/nashira_splash_bg_{slug}</item>',
        '        <item name="windowSplashScreenIconBackgroundColor">@android:color/transparent</item>',
        f'        <item name="windowSplashScreenAnimatedIcon">@drawable/ic_splash_logo_{slug}</item>',
        '        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>',
        f'        <item name="android:windowBackground">@color/nashira_splash_bg_{slug}</item>',
        '    </style>',
    ])
base_styles_lines.append('</resources>')
v31_styles_lines.append('</resources>')
(values_dir / "styles.xml").write_text("\n".join(base_styles_lines) + "\n", encoding="utf-8")
(values_v31_dir / "styles.xml").write_text("\n".join(v31_styles_lines) + "\n", encoding="utf-8")
(values_night_v31_dir / "styles.xml").write_text("\n".join(v31_styles_lines) + "\n", encoding="utf-8")

shortcut_strings_xml = "\n".join([
    '<?xml version="1.0" encoding="utf-8"?>',
    '<resources>',
    '    <string name="shortcut_quran_short">Al-Qur’an</string>',
    '    <string name="shortcut_quran_long">Baca Al-Qur’an 30 Juz</string>',
    '    <string name="shortcut_kiblat_short">Kompas Kiblat</string>',
    '    <string name="shortcut_kiblat_long">Cek Arah Kiblat</string>',
    '    <string name="shortcut_tasbih_short">Tasbih Digital</string>',
    '    <string name="shortcut_tasbih_long">Buka Tasbih Digital</string>',
    '    <string name="shortcut_jadwal_short">Jadwal Sholat</string>',
    '    <string name="shortcut_jadwal_long">Lihat Jadwal Sholat</string>',
    '</resources>',
]) + "\n"
(values_dir / "shortcut_strings.xml").write_text(shortcut_strings_xml, encoding="utf-8")

widget_drawables = {
    "widget_bg_pagi.xml": '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="26dp" />
    <gradient android:angle="315" android:startColor="#1E4E79" android:centerColor="#2C748C" android:endColor="#C97A42" />
</shape>
''',
    "widget_bg_siang.xml": '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="26dp" />
    <gradient android:angle="315" android:startColor="#0D5B94" android:centerColor="#1676B8" android:endColor="#1E8C9E" />
</shape>
''',
    "widget_bg_sore.xml": '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="26dp" />
    <gradient android:angle="315" android:startColor="#273D66" android:centerColor="#5B3B63" android:endColor="#B85A3A" />
</shape>
''',
    "widget_bg_malam.xml": '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="26dp" />
    <gradient android:angle="315" android:startColor="#0B152C" android:centerColor="#14264A" android:endColor="#1C2E5A" />
</shape>
''',
    "widget_bg_dark.xml": '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="26dp" />
    <gradient android:angle="315" android:startColor="#0D182C" android:centerColor="#162642" android:endColor="#1E3254" />
</shape>
''',
    "widget_bg_material_you.xml": '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="26dp" />
    <gradient android:angle="315" android:startColor="#176B55" android:endColor="#0F4D3D" />
</shape>
''',
    "widget_border_overlay.xml": '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="26dp" />
    <solid android:color="#00000000" />
</shape>
''',
    "widget_slot_bg.xml": '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="16dp" />
    <solid android:color="#6B081024" />
</shape>
''',
    "widget_slot_active_bg.xml": '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="16dp" />
    <solid android:color="#F2FFFFFF" />
</shape>
''',
    "widget_pill_bg.xml": '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="999dp" />
    <solid android:color="#66081024" />
</shape>
''',
    "widget_badge_box.xml": '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="999dp" />
    <solid android:color="#38FFFFFF" />
</shape>
''',
    "widget_date_box.xml": '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="999dp" />
    <solid android:color="#61081024" />
</shape>
''',
    "ic_widget_pin.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="12dp" android:height="12dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#00000000" android:strokeColor="#E6FFFFFF" android:strokeWidth="2" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M20,10c0,4.993 -5.539,10.193 -7.399,11.799a1,1 0,0 1,-1.202 0C9.539,20.193 4,14.993 4,10a8,8 0,0 1,16 0" />
    <path android:fillColor="#00000000" android:strokeColor="#E6FFFFFF" android:strokeWidth="2" android:pathData="M12,10m-3,0a3,3 0,1 1,6 0a3,3 0,1 1,-6 0" />
</vector>
''',
    "ic_widget_calendar.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="13dp" android:height="13dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#00000000" android:strokeColor="#CCFFFFFF" android:strokeWidth="2" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M8,2v4M16,2v4M3,10h18M5,4h14a2,2 0,0 1,2 2v14a2,2 0,0 1,-2 2H5a2,2 0,0 1,-2 -2V6a2,2 0,0 1,2 -2z" />
</vector>
''',
    "ic_widget_moon.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="16dp" android:height="16dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#00000000" android:strokeColor="#FDE68A" android:strokeWidth="2" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M12,3a6,6 0,0 0,9 9,9 9,0 1,1 -9,-9Z" />
</vector>
''',
    "ic_widget_sun.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="16dp" android:height="16dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#00000000" android:strokeColor="#FDE68A" android:strokeWidth="2" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M12,12m-4,0a4,4 0,1 1,8 0a4,4 0,1 1,-8 0M12,2v2M12,20v2M4.93,4.93l1.41,1.41M17.66,17.66l1.41,1.41M2,12h2M20,12h2M6.34,17.66l-1.41,1.41M19.07,4.93l-1.41,1.41" />
</vector>
''',
    "ic_widget_partly_cloudy.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="16dp" android:height="16dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#00000000" android:strokeColor="#FDE68A" android:strokeWidth="2" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M12,2v2M4.93,4.93l1.41,1.41M20,12h2M19.07,4.93l-1.41,1.41M15.947,12.65a4,4 0,0 0,-5.925 -4.128" />
    <path android:fillColor="#00000000" android:strokeColor="#F8FAFC" android:strokeWidth="2" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M13,22H7a5,5 0,1 1,4.9 -6H13a3,3 0,0 1,0 6Z" />
</vector>
''',
    "ic_widget_cloud.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="16dp" android:height="16dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#00000000" android:strokeColor="#F1F5F9" android:strokeWidth="2" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M17.5,19H9a7,7 0,1 1,6.71 -9h1.79a4.5,4.5 0,1 1,0 9Z" />
</vector>
''',
    "ic_widget_overcast.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="16dp" android:height="16dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#00000000" android:strokeColor="#CBD5E1" android:strokeWidth="2.1" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M17.5,19H9a7,7 0,1 1,6.71 -9h1.79a4.5,4.5 0,1 1,0 9Z" />
</vector>
''',
    "ic_widget_rain.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="16dp" android:height="16dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#00000000" android:strokeColor="#BAE6FD" android:strokeWidth="2" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M4,14.899A7,7 0,1 1,15.71 8h1.79a4.5,4.5 0,0 1,2.5 8.242M16,14v6M8,14v6M12,16v6" />
</vector>
''',
    "ic_widget_heavy_rain.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="16dp" android:height="16dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#00000000" android:strokeColor="#7DD3FC" android:strokeWidth="2.1" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M4,14.899A7,7 0,1 1,15.71 8h1.79a4.5,4.5 0,0 1,2.5 8.242M8,13v8M12,14v8M16,13v8M20,16v4" />
</vector>
''',
    "ic_widget_storm.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="16dp" android:height="16dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#00000000" android:strokeColor="#FDE68A" android:strokeWidth="2" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M6,16.326A7,7 0,1 1,15.71 8h1.79a4.5,4.5 0,0 1,0.5 8.973M13,12l-3,5h4l-3,5" />
</vector>
''',
    "ic_widget_mist.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="16dp" android:height="16dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#00000000" android:strokeColor="#E2E8F0" android:strokeWidth="2" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M4,14.899A7,7 0,1 1,15.71 8h1.79a4.5,4.5 0,0 1,2.5 8.242M16,17H7M17,21H9" />
</vector>
''',
    "ic_widget_wind.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="16dp" android:height="16dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#00000000" android:strokeColor="#BAE6FD" android:strokeWidth="2" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M17.7,7.7a2.5,2.5 0,1 1,1.8 4.3H2M9.6,4.6A2,2 0,1 1,11 8H2M12.6,19.4A2,2 0,1 0,14 16H2" />
</vector>
''',
    "widget_mosque_preview.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="420dp"
    android:height="220dp"
    android:viewportWidth="420"
    android:viewportHeight="220">
    <path android:fillColor="#180F2942" android:pathData="M24,138h5v62h-5zM22,138l4.5,-14l4.5,14zM40,200v-22c0,-14 28,-14 28,0v22zM348,200v-24c0,-14 28,-14 28,0v24zM386,136h5v64h-5zM384,136l4.5,-14l4.5,14z" />
    <path android:fillColor="#96070D19" android:pathData="M112,128h9v84h-9zM109,144h15v3h-15zM110.5,128c0,-9 6,-15 6,-20c0,5 6,11 6,20zM299,112h11v100h-11zM296,130h17v3.2h-17zM297,162h15v2.8h-15zM297.5,112c0,-10 7,-18 7,-24c0,6 7,14 7,24z" />
    <path android:fillColor="#AA070D19" android:pathData="M134,176c-2,-14 9,-24 16,-29c7,5 18,15 16,29zM130,176h40v40h-40zM254,176c-2,-14 9,-24 16,-29c7,5 18,15 16,29zM250,176h40v40h-40zM174,166c-6,-24 18,-40 36,-54c18,14 42,30 36,54zM171,166h78v54h-78z" />
    <path android:fillColor="#48FDE68A" android:pathData="M356,18c-10,0 -18,8 -18,18s8,18 18,18c5,0 9,-2 12,-5c-9,0 -16,-6 -16,-15c0,-7 5,-13 13,-15c-3,-0.6 -6,-1 -9,-1z" />
    <path android:fillColor="#44F59E0B" android:pathData="M201,214v-18c0,-7 9,-12 9,-12s9,5 9,12v18z" />
    <path android:fillColor="#AA040813" android:pathData="M0,198c80,-10 156,-2 220,4c72,6 136,-12 200,-6v24H0z" />
</vector>
''',
    "ic_shortcut_quran.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#176B55" android:pathData="M12,1A11,11 0,1 1,1 12A11,11 0,0 1,12 1Z" />
    <path android:fillColor="#00000000" android:strokeColor="#FFFFFF" android:strokeWidth="1.9" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M6.5,7h3.8a2,2 0,0 1,1.7 0.9v9.1a2,2 0,0 0,-1.7 -0.8H6.5zM17.5,7h-3.8a2,2 0,0 0,-1.7 0.9v9.1a2,2 0,0 1,1.7 -0.8h3.8z" />
</vector>
''',
    "ic_shortcut_kiblat.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#176B55" android:pathData="M12,1A11,11 0,1 1,1 12A11,11 0,0 1,12 1Z" />
    <path android:fillColor="#00000000" android:strokeColor="#FFFFFF" android:strokeWidth="1.9" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M12,5.5a6.5,6.5 0,1 0,0 13a6.5,6.5 0,1 0,0 -13zM15.4,8.6l-2,4.8l-4.8,2l2,-4.8z" />
</vector>
''',
    "ic_shortcut_tasbih.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#176B55" android:pathData="M12,1A11,11 0,1 1,1 12A11,11 0,0 1,12 1Z" />
    <path android:fillColor="#FFFFFF" android:pathData="M12,6a2.1,2.1 0,1 1,-2.1 2.1a2.1,2.1 0,0 1,2.1 -2.1zM7.8,10.5a1.8,1.8 0,1 1,-1.8 1.8a1.8,1.8 0,0 1,1.8 -1.8zM16.2,10.5a1.8,1.8 0,1 1,-1.8 1.8a1.8,1.8 0,0 1,1.8 -1.8zM12,14.2a2,2 0,1 1,-2 2a2,2 0,0 1,2 -2z" />
</vector>
''',
    "ic_shortcut_jadwal.xml": '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#176B55" android:pathData="M12,1A11,11 0,1 1,1 12A11,11 0,0 1,12 1Z" />
    <path android:fillColor="#00000000" android:strokeColor="#FFFFFF" android:strokeWidth="1.9" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M12,7.2v4.8l3.2,1.9M6,12a6,6 0,1 0,12 0a6,6 0,1 0,-12 0" />
</vector>
''',
    "nashira_notif_stop_btn_bg.xml": '''<?xml version="1.0" encoding="utf-8"?>
<selector xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:state_pressed="true">
        <shape android:shape="rectangle">
            <solid android:color="@color/nashira_notif_stop_btn_bg_pressed" />
            <corners android:radius="999dp" />
        </shape>
    </item>
    <item>
        <shape android:shape="rectangle">
            <solid android:color="@color/nashira_notif_stop_btn_bg" />
            <corners android:radius="999dp" />
        </shape>
    </item>
</selector>
''',
}
for name, content in widget_drawables.items():
    (drawable_dir / name).write_text(content.strip() + "\n", encoding="utf-8")

widget_layouts = {
    "widget_prayer_compact.xml": '''<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:clipToOutline="true"
    android:foreground="@drawable/widget_border_overlay"
    android:background="@drawable/widget_bg_malam">

    <ImageView
        android:id="@+id/widget_backdrop_image"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:scaleType="centerCrop"
        android:src="@drawable/widget_mosque_preview"
        android:contentDescription="@null" />

    <LinearLayout
        android:id="@+id/widget_content_root"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:orientation="vertical"
        android:paddingStart="10dp"
        android:paddingTop="8dp"
        android:paddingEnd="10dp"
        android:paddingBottom="8dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">
            <FrameLayout
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginEnd="6dp">
                <LinearLayout
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:background="@drawable/widget_pill_bg"
                    android:gravity="center_vertical"
                    android:orientation="horizontal"
                    android:paddingStart="8dp"
                    android:paddingTop="3dp"
                    android:paddingEnd="8dp"
                    android:paddingBottom="3dp">
                    <ImageView
                        android:layout_width="10dp"
                        android:layout_height="10dp"
                        android:layout_marginEnd="4dp"
                        android:src="@drawable/ic_widget_pin" />
                    <TextView
                        android:id="@+id/widget_city"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:ellipsize="end"
                        android:maxLines="1"
                        android:text="Jakarta Pusat"
                        android:textColor="#F2FFFFFF"
                        android:textSize="9.5sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>

            <ImageView
                android:id="@+id/widget_sky_icon"
                android:layout_width="24dp"
                android:layout_height="24dp"
                android:background="@drawable/widget_badge_box"
                android:padding="5dp"
                android:scaleType="centerInside"
                android:src="@drawable/ic_widget_sun" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="0dp"
            android:layout_weight="1"
            android:gravity="bottom"
            android:orientation="horizontal">
            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:gravity="bottom"
                android:orientation="horizontal">
                <TextClock
                    android:id="@+id/widget_clock"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:format12Hour="HH:mm"
                    android:format24Hour="HH:mm"
                    android:textColor="#FFFFFF"
                    android:textSize="20sp"
                    android:textStyle="bold" />
                <TextView
                    android:id="@+id/widget_badge"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginStart="3dp"
                    android:text="WIB"
                    android:textColor="#D9FFFFFF"
                    android:textSize="9.5sp"
                    android:textStyle="bold" />
            </LinearLayout>

            <LinearLayout
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:gravity="end"
                android:orientation="vertical">
                <TextView
                    android:id="@+id/widget_next_label"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:maxLines="1"
                    android:text="Menuju Maghrib"
                    android:textColor="#E6FFFFFF"
                    android:textSize="9.5sp" />
                <TextView
                    android:id="@+id/widget_next_time"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="18:01"
                    android:textColor="#FFFFFF"
                    android:textSize="13.5sp"
                    android:textStyle="bold" />
            </LinearLayout>
        </LinearLayout>
    </LinearLayout>
</FrameLayout>
''',
    "widget_prayer_medium.xml": '''<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:clipToOutline="true"
    android:foreground="@drawable/widget_border_overlay"
    android:background="@drawable/widget_bg_malam">

    <ImageView
        android:id="@+id/widget_backdrop_image"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:scaleType="centerCrop"
        android:src="@drawable/widget_mosque_preview"
        android:contentDescription="@null" />

    <LinearLayout
        android:id="@+id/widget_content_root"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:gravity="center_vertical"
        android:orientation="vertical"
        android:paddingStart="11dp"
        android:paddingTop="8dp"
        android:paddingEnd="11dp"
        android:paddingBottom="8dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">
            <FrameLayout
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginEnd="6dp">
                <LinearLayout
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:background="@drawable/widget_pill_bg"
                    android:gravity="center_vertical"
                    android:orientation="horizontal"
                    android:paddingStart="8dp"
                    android:paddingTop="3dp"
                    android:paddingEnd="8dp"
                    android:paddingBottom="3dp">
                    <ImageView
                        android:layout_width="11dp"
                        android:layout_height="11dp"
                        android:layout_marginEnd="4dp"
                        android:src="@drawable/ic_widget_pin" />
                    <TextView
                        android:id="@+id/widget_city"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:ellipsize="end"
                        android:maxLines="1"
                        android:text="Jakarta Pusat · WIB"
                        android:textColor="#F2FFFFFF"
                        android:textSize="10sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>

            <TextClock
                android:id="@+id/widget_clock"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginEnd="6dp"
                android:format12Hour="HH:mm"
                android:format24Hour="HH:mm"
                android:textColor="#FFFFFF"
                android:textSize="13sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/widget_next_summary"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:background="@drawable/widget_pill_bg"
                android:paddingStart="8dp"
                android:paddingTop="3dp"
                android:paddingEnd="8dp"
                android:paddingBottom="3dp"
                android:text="Maghrib 18:01"
                android:textColor="#FFFFFF"
                android:textSize="10sp"
                android:textStyle="bold" />
        </LinearLayout>

        <LinearLayout
            android:id="@+id/widget_slots_row"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="7dp"
            android:orientation="horizontal">
            <FrameLayout
                android:id="@+id/slot_box_0"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginEnd="3dp">
                <ImageView
                    android:id="@+id/slot_bg_img_0"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_slot_bg"
                    android:contentDescription="@null" />
                <LinearLayout
                    android:id="@+id/slot_inner_0"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:paddingTop="5dp"
                    android:paddingBottom="5dp"
                    android:paddingStart="3dp"
                    android:paddingEnd="3dp">
                    <TextView android:id="@+id/slot_label_0" android:layout_width="wrap_content" android:layout_height="wrap_content" android:maxLines="1" android:text="Subuh" android:textColor="#E6FFFFFF" android:textSize="9.5sp" />
                    <TextView android:id="@+id/slot_time_0" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="04:30" android:textColor="#FFFFFF" android:textSize="10.5sp" android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>
            <FrameLayout
                android:id="@+id/slot_box_1"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginStart="3dp"
                android:layout_marginEnd="3dp">
                <ImageView
                    android:id="@+id/slot_bg_img_1"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_slot_bg"
                    android:contentDescription="@null" />
                <LinearLayout
                    android:id="@+id/slot_inner_1"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:paddingTop="5dp"
                    android:paddingBottom="5dp"
                    android:paddingStart="3dp"
                    android:paddingEnd="3dp">
                    <TextView android:id="@+id/slot_label_1" android:layout_width="wrap_content" android:layout_height="wrap_content" android:maxLines="1" android:text="Dzuhur" android:textColor="#E6FFFFFF" android:textSize="9.5sp" />
                    <TextView android:id="@+id/slot_time_1" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="11:55" android:textColor="#FFFFFF" android:textSize="10.5sp" android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>
            <FrameLayout
                android:id="@+id/slot_box_2"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginStart="3dp"
                android:layout_marginEnd="3dp">
                <ImageView
                    android:id="@+id/slot_bg_img_2"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_slot_bg"
                    android:contentDescription="@null" />
                <LinearLayout
                    android:id="@+id/slot_inner_2"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:paddingTop="5dp"
                    android:paddingBottom="5dp"
                    android:paddingStart="3dp"
                    android:paddingEnd="3dp">
                    <TextView android:id="@+id/slot_label_2" android:layout_width="wrap_content" android:layout_height="wrap_content" android:maxLines="1" android:text="Ashar" android:textColor="#E6FFFFFF" android:textSize="9.5sp" />
                    <TextView android:id="@+id/slot_time_2" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="15:18" android:textColor="#FFFFFF" android:textSize="10.5sp" android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>
            <FrameLayout
                android:id="@+id/slot_box_3"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginStart="3dp"
                android:layout_marginEnd="3dp">
                <ImageView
                    android:id="@+id/slot_bg_img_3"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_slot_active_bg"
                    android:contentDescription="@null" />
                <LinearLayout
                    android:id="@+id/slot_inner_3"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:paddingTop="5dp"
                    android:paddingBottom="5dp"
                    android:paddingStart="3dp"
                    android:paddingEnd="3dp">
                    <TextView android:id="@+id/slot_label_3" android:layout_width="wrap_content" android:layout_height="wrap_content" android:maxLines="1" android:text="Maghrib" android:textColor="#0B4B3A" android:textSize="9.5sp" android:textStyle="bold" />
                    <TextView android:id="@+id/slot_time_3" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="18:01" android:textColor="#0B4B3A" android:textSize="10.5sp" android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>
            <FrameLayout
                android:id="@+id/slot_box_4"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginStart="3dp">
                <ImageView
                    android:id="@+id/slot_bg_img_4"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_slot_bg"
                    android:contentDescription="@null" />
                <LinearLayout
                    android:id="@+id/slot_inner_4"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:paddingTop="5dp"
                    android:paddingBottom="5dp"
                    android:paddingStart="3dp"
                    android:paddingEnd="3dp">
                    <TextView android:id="@+id/slot_label_4" android:layout_width="wrap_content" android:layout_height="wrap_content" android:maxLines="1" android:text="Isya" android:textColor="#E6FFFFFF" android:textSize="9.5sp" />
                    <TextView android:id="@+id/slot_time_4" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="19:10" android:textColor="#FFFFFF" android:textSize="10.5sp" android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>
        </LinearLayout>
    </LinearLayout>
</FrameLayout>
''',
    "widget_prayer_large.xml": '''<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:clipToOutline="true"
    android:foreground="@drawable/widget_border_overlay"
    android:background="@drawable/widget_bg_malam">

    <ImageView
        android:id="@+id/widget_backdrop_image"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:scaleType="centerCrop"
        android:src="@drawable/widget_mosque_preview"
        android:contentDescription="@null" />

    <LinearLayout
        android:id="@+id/widget_content_root"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:gravity="center_vertical"
        android:orientation="vertical"
        android:paddingStart="12dp"
        android:paddingTop="10dp"
        android:paddingEnd="12dp"
        android:paddingBottom="10dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">
            <FrameLayout
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginEnd="8dp">
                <LinearLayout
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:background="@drawable/widget_pill_bg"
                    android:gravity="center_vertical"
                    android:orientation="horizontal"
                    android:paddingStart="9dp"
                    android:paddingTop="4dp"
                    android:paddingEnd="9dp"
                    android:paddingBottom="4dp">
                    <ImageView
                        android:layout_width="11dp"
                        android:layout_height="11dp"
                        android:layout_marginEnd="5dp"
                        android:src="@drawable/ic_widget_pin" />
                    <TextView
                        android:id="@+id/widget_city"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:ellipsize="end"
                        android:maxLines="1"
                        android:text="Jakarta Pusat · WIB"
                        android:textColor="#F2FFFFFF"
                        android:textSize="10.5sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>

            <ImageView
                android:id="@+id/widget_sky_icon"
                android:layout_width="30dp"
                android:layout_height="30dp"
                android:background="@drawable/widget_badge_box"
                android:padding="6dp"
                android:scaleType="centerInside"
                android:src="@drawable/ic_widget_sun" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="7dp"
            android:gravity="center_vertical"
            android:orientation="horizontal">
            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:gravity="bottom"
                android:orientation="horizontal">
                <TextClock
                    android:id="@+id/widget_clock"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:format12Hour="HH:mm"
                    android:format24Hour="HH:mm"
                    android:textColor="#FFFFFF"
                    android:textSize="28sp"
                    android:textStyle="bold" />
                <TextView
                    android:id="@+id/widget_badge"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginStart="4dp"
                    android:text="WIB"
                    android:textColor="#D9FFFFFF"
                    android:textSize="10.5sp"
                    android:textStyle="bold" />
            </LinearLayout>

            <TextView
                android:id="@+id/widget_next_label"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:background="@drawable/widget_pill_bg"
                android:ellipsize="end"
                android:maxLines="1"
                android:paddingStart="9dp"
                android:paddingTop="4dp"
                android:paddingEnd="9dp"
                android:paddingBottom="4dp"
                android:text="Menuju Maghrib · 18:01"
                android:textColor="#FFFFFF"
                android:textSize="11sp"
                android:textStyle="bold" />
        </LinearLayout>

        <LinearLayout
            android:id="@+id/widget_date_row"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:orientation="horizontal">
            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginEnd="6dp"
                android:background="@drawable/widget_date_box"
                android:gravity="center_vertical"
                android:orientation="horizontal"
                android:paddingStart="8dp"
                android:paddingTop="5dp"
                android:paddingEnd="8dp"
                android:paddingBottom="5dp">
                <ImageView
                    android:layout_width="12dp"
                    android:layout_height="12dp"
                    android:layout_marginEnd="5dp"
                    android:src="@drawable/ic_widget_calendar" />
                <TextView
                    android:id="@+id/widget_masehi"
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:ellipsize="end"
                    android:maxLines="1"
                    android:text="Kam, 10 Des 2026"
                    android:textColor="#F2FFFFFF"
                    android:textSize="10sp" />
            </LinearLayout>
            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:background="@drawable/widget_date_box"
                android:gravity="center_vertical"
                android:orientation="horizontal"
                android:paddingStart="8dp"
                android:paddingTop="5dp"
                android:paddingEnd="8dp"
                android:paddingBottom="5dp">
                <ImageView
                    android:layout_width="12dp"
                    android:layout_height="12dp"
                    android:layout_marginEnd="5dp"
                    android:src="@drawable/ic_widget_moon" />
                <TextView
                    android:id="@+id/widget_hijri"
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:ellipsize="end"
                    android:maxLines="1"
                    android:text="29 Jumadil Akhir 1448 H"
                    android:textColor="#F2FFFFFF"
                    android:textSize="10sp" />
            </LinearLayout>
        </LinearLayout>

        <LinearLayout
            android:id="@+id/widget_slots_row"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="10dp"
            android:orientation="horizontal">
            <FrameLayout
                android:id="@+id/slot_box_0"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginEnd="3dp">
                <ImageView
                    android:id="@+id/slot_bg_img_0"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_slot_bg"
                    android:contentDescription="@null" />
                <LinearLayout
                    android:id="@+id/slot_inner_0"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:paddingTop="7dp"
                    android:paddingBottom="7dp"
                    android:paddingStart="3dp"
                    android:paddingEnd="3dp">
                    <TextView android:id="@+id/slot_label_0" android:layout_width="wrap_content" android:layout_height="wrap_content" android:maxLines="1" android:text="Subuh" android:textColor="#E6FFFFFF" android:textSize="9.5sp" />
                    <TextView android:id="@+id/slot_time_0" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="04:30" android:textColor="#FFFFFF" android:textSize="10.5sp" android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>
            <FrameLayout
                android:id="@+id/slot_box_1"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginStart="3dp"
                android:layout_marginEnd="3dp">
                <ImageView
                    android:id="@+id/slot_bg_img_1"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_slot_bg"
                    android:contentDescription="@null" />
                <LinearLayout
                    android:id="@+id/slot_inner_1"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:paddingTop="7dp"
                    android:paddingBottom="7dp"
                    android:paddingStart="3dp"
                    android:paddingEnd="3dp">
                    <TextView android:id="@+id/slot_label_1" android:layout_width="wrap_content" android:layout_height="wrap_content" android:maxLines="1" android:text="Dzuhur" android:textColor="#E6FFFFFF" android:textSize="9.5sp" />
                    <TextView android:id="@+id/slot_time_1" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="11:55" android:textColor="#FFFFFF" android:textSize="10.5sp" android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>
            <FrameLayout
                android:id="@+id/slot_box_2"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginStart="3dp"
                android:layout_marginEnd="3dp">
                <ImageView
                    android:id="@+id/slot_bg_img_2"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_slot_bg"
                    android:contentDescription="@null" />
                <LinearLayout
                    android:id="@+id/slot_inner_2"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:paddingTop="7dp"
                    android:paddingBottom="7dp"
                    android:paddingStart="3dp"
                    android:paddingEnd="3dp">
                    <TextView android:id="@+id/slot_label_2" android:layout_width="wrap_content" android:layout_height="wrap_content" android:maxLines="1" android:text="Ashar" android:textColor="#E6FFFFFF" android:textSize="9.5sp" />
                    <TextView android:id="@+id/slot_time_2" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="15:18" android:textColor="#FFFFFF" android:textSize="10.5sp" android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>
            <FrameLayout
                android:id="@+id/slot_box_3"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginStart="3dp"
                android:layout_marginEnd="3dp">
                <ImageView
                    android:id="@+id/slot_bg_img_3"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_slot_active_bg"
                    android:contentDescription="@null" />
                <LinearLayout
                    android:id="@+id/slot_inner_3"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:paddingTop="7dp"
                    android:paddingBottom="7dp"
                    android:paddingStart="3dp"
                    android:paddingEnd="3dp">
                    <TextView android:id="@+id/slot_label_3" android:layout_width="wrap_content" android:layout_height="wrap_content" android:maxLines="1" android:text="Maghrib" android:textColor="#0B4B3A" android:textSize="9.5sp" android:textStyle="bold" />
                    <TextView android:id="@+id/slot_time_3" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="18:01" android:textColor="#0B4B3A" android:textSize="10.5sp" android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>
            <FrameLayout
                android:id="@+id/slot_box_4"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginStart="3dp">
                <ImageView
                    android:id="@+id/slot_bg_img_4"
                    android:layout_width="match_parent"
                    android:layout_height="match_parent"
                    android:scaleType="fitXY"
                    android:src="@drawable/widget_slot_bg"
                    android:contentDescription="@null" />
                <LinearLayout
                    android:id="@+id/slot_inner_4"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:gravity="center"
                    android:orientation="vertical"
                    android:paddingTop="7dp"
                    android:paddingBottom="7dp"
                    android:paddingStart="3dp"
                    android:paddingEnd="3dp">
                    <TextView android:id="@+id/slot_label_4" android:layout_width="wrap_content" android:layout_height="wrap_content" android:maxLines="1" android:text="Isya" android:textColor="#E6FFFFFF" android:textSize="9.5sp" />
                    <TextView android:id="@+id/slot_time_4" android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="19:10" android:textColor="#FFFFFF" android:textSize="10.5sp" android:textStyle="bold" />
                </LinearLayout>
            </FrameLayout>
        </LinearLayout>
    </LinearLayout>
</FrameLayout>
''',
    "notif_custom_collapsed.xml": '''<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:paddingStart="12dp"
    android:paddingEnd="14dp"
    android:paddingTop="10dp"
    android:paddingBottom="10dp">
    <LinearLayout
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <TextView
                android:id="@+id/notif_title"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:ellipsize="end"
                android:maxLines="1"
                android:textColor="@color/nashira_notif_title"
                android:textSize="14sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/notif_time"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginStart="8dp"
                android:textColor="@color/nashira_notif_time"
                android:textSize="11sp" />
        </LinearLayout>

        <TextView
            android:id="@+id/notif_body"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:ellipsize="end"
            android:maxLines="1"
            android:textColor="@color/nashira_notif_body"
            android:textSize="12.5sp" />
    </LinearLayout>
</LinearLayout>
''',
    "notif_custom_expanded.xml": '''<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:orientation="vertical"
    android:paddingStart="12dp"
    android:paddingEnd="14dp"
    android:paddingTop="11dp"
    android:paddingBottom="11dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal">
        <LinearLayout
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:orientation="vertical">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:gravity="center_vertical"
                android:orientation="horizontal">

                <TextView
                    android:id="@+id/notif_title"
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:ellipsize="end"
                    android:maxLines="2"
                    android:textColor="@color/nashira_notif_title"
                    android:textSize="14sp"
                    android:textStyle="bold" />

                <TextView
                    android:id="@+id/notif_time"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginStart="8dp"
                    android:textColor="@color/nashira_notif_time"
                    android:textSize="11sp" />
            </LinearLayout>

            <TextView
                android:id="@+id/notif_body"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="3dp"
                android:ellipsize="end"
                android:maxLines="4"
                android:textColor="@color/nashira_notif_body"
                android:textSize="12.5sp" />
        </LinearLayout>
    </LinearLayout>

    <ImageView
        android:id="@+id/notif_scene_image"
        android:layout_width="match_parent"
        android:layout_height="128dp"
        android:layout_marginTop="10dp"
        android:scaleType="centerCrop"
        android:visibility="gone"
        android:contentDescription="@null" />

    <Button
        android:id="@+id/notif_stop_btn"
        android:layout_width="wrap_content"
        android:layout_height="36dp"
        android:layout_marginTop="10dp"
        android:minHeight="36dp"
        android:paddingStart="18dp"
        android:paddingEnd="18dp"
        android:background="@drawable/nashira_notif_stop_btn_bg"
        android:backgroundTint="@null"
        android:elevation="0dp"
        android:stateListAnimator="@null"
        android:text="Hentikan Adzan"
        android:textAllCaps="false"
        android:textColor="#FFFFFF"
        android:textSize="12.5sp"
        android:textStyle="bold"
        android:visibility="gone" />
</LinearLayout>
''',
}
for name, content in widget_layouts.items():
    (layout_dir / name).write_text(content.strip() + "\n", encoding="utf-8")

widget_infos = {
    "widget_prayer_compact_info.xml": '''<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_prayer_compact"
    android:previewImage="@drawable/widget_preview_compact"
    android:minWidth="110dp"
    android:minHeight="48dp"
    android:minResizeWidth="110dp"
    android:minResizeHeight="40dp"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen" />
''',
    "widget_prayer_medium_info.xml": '''<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_prayer_medium"
    android:previewImage="@drawable/widget_preview_medium"
    android:minWidth="250dp"
    android:minHeight="48dp"
    android:minResizeWidth="180dp"
    android:minResizeHeight="40dp"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen" />
''',
    "widget_prayer_large_info.xml": '''<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_prayer_large"
    android:previewImage="@drawable/widget_preview_large"
    android:minWidth="250dp"
    android:minHeight="118dp"
    android:minResizeWidth="180dp"
    android:minResizeHeight="90dp"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen" />
''',
    "shortcuts.xml": '''<?xml version="1.0" encoding="utf-8"?>
<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">
    <shortcut
        android:shortcutId="nashira_quran"
        android:enabled="true"
        android:icon="@drawable/ic_shortcut_quran"
        android:shortcutShortLabel="@string/shortcut_quran_short"
        android:shortcutLongLabel="@string/shortcut_quran_long">
        <intent
            android:action="android.intent.action.VIEW"
            android:targetPackage="com.nashira.fsw"
            android:targetClass="com.nashira.fsw.MainActivity">
            <extra android:name="routeTarget" android:value="quran" />
        </intent>
    </shortcut>
    <shortcut
        android:shortcutId="nashira_kiblat"
        android:enabled="true"
        android:icon="@drawable/ic_shortcut_kiblat"
        android:shortcutShortLabel="@string/shortcut_kiblat_short"
        android:shortcutLongLabel="@string/shortcut_kiblat_long">
        <intent
            android:action="android.intent.action.VIEW"
            android:targetPackage="com.nashira.fsw"
            android:targetClass="com.nashira.fsw.MainActivity">
            <extra android:name="routeTarget" android:value="kiblat" />
        </intent>
    </shortcut>
    <shortcut
        android:shortcutId="nashira_tasbih"
        android:enabled="true"
        android:icon="@drawable/ic_shortcut_tasbih"
        android:shortcutShortLabel="@string/shortcut_tasbih_short"
        android:shortcutLongLabel="@string/shortcut_tasbih_long">
        <intent
            android:action="android.intent.action.VIEW"
            android:targetPackage="com.nashira.fsw"
            android:targetClass="com.nashira.fsw.MainActivity">
            <extra android:name="routeTarget" android:value="tasbih" />
        </intent>
    </shortcut>
    <shortcut
        android:shortcutId="nashira_jadwal"
        android:enabled="true"
        android:icon="@drawable/ic_shortcut_jadwal"
        android:shortcutShortLabel="@string/shortcut_jadwal_short"
        android:shortcutLongLabel="@string/shortcut_jadwal_long">
        <intent
            android:action="android.intent.action.VIEW"
            android:targetPackage="com.nashira.fsw"
            android:targetClass="com.nashira.fsw.MainActivity">
            <extra android:name="routeTarget" android:value="jadwal" />
        </intent>
    </shortcut>
</shortcuts>
''',
}
for name, content in widget_infos.items():
    (xml_dir / name).write_text(content.strip() + "\n", encoding="utf-8")

widget_infos_v31 = {
    "widget_prayer_compact_info.xml": '''<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_prayer_compact"
    android:previewImage="@drawable/widget_preview_compact"
    android:previewLayout="@layout/widget_prayer_compact"
    android:minWidth="110dp"
    android:minHeight="48dp"
    android:minResizeWidth="110dp"
    android:minResizeHeight="40dp"
    android:maxResizeWidth="520dp"
    android:maxResizeHeight="260dp"
    android:targetCellWidth="2"
    android:targetCellHeight="1"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen" />
''',
    "widget_prayer_medium_info.xml": '''<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_prayer_medium"
    android:previewImage="@drawable/widget_preview_medium"
    android:previewLayout="@layout/widget_prayer_medium"
    android:minWidth="250dp"
    android:minHeight="48dp"
    android:minResizeWidth="180dp"
    android:minResizeHeight="40dp"
    android:maxResizeWidth="560dp"
    android:maxResizeHeight="280dp"
    android:targetCellWidth="4"
    android:targetCellHeight="1"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen" />
''',
    "widget_prayer_large_info.xml": '''<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_prayer_large"
    android:previewImage="@drawable/widget_preview_large"
    android:previewLayout="@layout/widget_prayer_large"
    android:minWidth="250dp"
    android:minHeight="118dp"
    android:minResizeWidth="180dp"
    android:minResizeHeight="90dp"
    android:maxResizeWidth="560dp"
    android:maxResizeHeight="420dp"
    android:targetCellWidth="4"
    android:targetCellHeight="2"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen" />
''',
}
for name, content in widget_infos_v31.items():
    (xml_v31_dir / name).write_text(content.strip() + "\n", encoding="utf-8")

widget_helper_java = r"""package com.nashira.fsw;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorMatrix;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;
import android.os.Build;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;
import java.io.InputStream;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;

public class NashiraWidgetHelper {
  private static final String PREFS = "nashira_widget_prefs";
  private static final String KEY_JSON = "widget_state_json";
  private static final String KEY_STABLE = "widget_state_stable_sig";
  private static final String KEY_LAST_HOUR = "widget_last_hour";
  private static final int WIDGET_ALARM_REQ_CODE = 77401;

  private static String stripVolatility(String rawJson) {
    if (rawJson == null) return "";
    return rawJson.replaceAll(",?\"updatedAtIso\":\"[^\"]*\"", "");
  }

  public static void scheduleNextBoundaryAlarm(Context context, String tzLabel, long nextPrayerTimestampMs) {
    try {
      AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
      if (am == null) return;
      TimeZone tz = TimeZone.getTimeZone(resolveIanaTimeZone(tzLabel));
      Calendar cal = Calendar.getInstance(tz);
      cal.set(Calendar.MINUTE, 0);
      cal.set(Calendar.SECOND, 2);
      cal.set(Calendar.MILLISECOND, 0);
      cal.add(Calendar.HOUR_OF_DAY, 1);
      long now = System.currentTimeMillis();
      long triggerAt = cal.getTimeInMillis();
      if (nextPrayerTimestampMs > now + 2000L && (nextPrayerTimestampMs + 1500L) < triggerAt) {
        triggerAt = nextPrayerTimestampMs + 1500L;
      }
      int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
        piFlags |= PendingIntent.FLAG_IMMUTABLE;
      }
      Intent intent = new Intent(context, NashiraWidgetUpdateReceiver.class);
      PendingIntent pi = PendingIntent.getBroadcast(context, WIDGET_ALARM_REQ_CODE, intent, piFlags);
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
        am.setAndAllowWhileIdle(AlarmManager.RTC, triggerAt, pi);
      } else {
        am.set(AlarmManager.RTC, triggerAt, pi);
      }
    } catch (Throwable ignored) {}
  }

  public static void updateAllWidgetsAndReschedule(Context context) {
    SharedPreferences sp = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    String rawJson = sp.getString(KEY_JSON, "");
    String tzLabel = "WIB";
    long nextTs = 0L;
    try {
      if (rawJson != null && !rawJson.isEmpty()) {
        JSONObject obj = new JSONObject(rawJson);
        tzLabel = obj.optString("timezone", tzLabel);
        nextTs = obj.optLong("nextPrayerTimestampMs", 0L);
      }
    } catch (Throwable ignored) {}
    int currentHour = resolveCurrentHourForZone(tzLabel);
    sp.edit().putInt(KEY_LAST_HOUR, currentHour).apply();
    updateWidgetsForProvider(context, NashiraPrayerWidgetCompactProvider.class, "compact");
    updateWidgetsForProvider(context, NashiraPrayerWidgetMediumProvider.class, "medium");
    updateWidgetsForProvider(context, NashiraPrayerWidgetLargeProvider.class, "large");
    scheduleNextBoundaryAlarm(context, tzLabel, nextTs);
  }

  public static void saveStateAndUpdateAll(Context context, String jsonPayload) {
    SharedPreferences sp = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    String effectiveJson = jsonPayload;
    if (effectiveJson == null || effectiveJson.isEmpty()) {
      effectiveJson = sp.getString(KEY_JSON, "");
    }
    String tzLabel = "WIB";
    long nextTs = 0L;
    try {
      if (effectiveJson != null && !effectiveJson.isEmpty()) {
        JSONObject obj = new JSONObject(effectiveJson);
        tzLabel = obj.optString("timezone", tzLabel);
        nextTs = obj.optLong("nextPrayerTimestampMs", 0L);
      }
    } catch (Throwable ignored) {}

    int currentHour = resolveCurrentHourForZone(tzLabel);
    int lastHour = sp.getInt(KEY_LAST_HOUR, -1);

    if (jsonPayload != null && !jsonPayload.isEmpty()) {
      String incomingStable = stripVolatility(jsonPayload);
      String prevStable = sp.getString(KEY_STABLE, "");
      if (incomingStable.equals(prevStable) && lastHour == currentHour) {
        scheduleNextBoundaryAlarm(context, tzLabel, nextTs);
        return;
      }
      sp.edit()
          .putString(KEY_JSON, jsonPayload)
          .putString(KEY_STABLE, incomingStable)
          .putInt(KEY_LAST_HOUR, currentHour)
          .apply();
    } else {
      boolean crossedPrayer = nextTs > 0L && System.currentTimeMillis() >= nextTs;
      if (lastHour == currentHour && !crossedPrayer) {
        scheduleNextBoundaryAlarm(context, tzLabel, nextTs);
        return;
      }
      sp.edit().putInt(KEY_LAST_HOUR, currentHour).apply();
    }

    updateWidgetsForProvider(context, NashiraPrayerWidgetCompactProvider.class, "compact");
    updateWidgetsForProvider(context, NashiraPrayerWidgetMediumProvider.class, "medium");
    updateWidgetsForProvider(context, NashiraPrayerWidgetLargeProvider.class, "large");
    scheduleNextBoundaryAlarm(context, tzLabel, nextTs);
  }

  public static void updateWidgetsForProvider(Context context, Class<?> providerClass, String sizeKind) {
    AppWidgetManager mgr = AppWidgetManager.getInstance(context);
    int[] ids = mgr.getAppWidgetIds(new ComponentName(context, providerClass));
    if (ids == null || ids.length == 0) return;
    for (int id : ids) {
      mgr.updateAppWidget(id, buildRemoteViews(context, sizeKind, id));
    }
  }

  private static String resolveFallbackPeriod(int hour) {
    if (hour >= 4 && hour < 10) return "pagi";
    if (hour >= 10 && hour < 15) return "siang";
    if (hour >= 15 && hour < 18) return "sore";
    return "malam";
  }

  private static String resolveFallbackPhase(String period) {
    if ("pagi".equals(period)) return "pagi-cerah";
    if ("siang".equals(period)) return "siang-terik";
    if ("sore".equals(period)) return "senja-maghrib";
    return "malam-berbintang";
  }

  private static String resolveIanaTimeZone(String tzLabel) {
    if ("WITA".equalsIgnoreCase(tzLabel)) return "Asia/Makassar";
    if ("WIT".equalsIgnoreCase(tzLabel)) return "Asia/Jayapura";
    return "Asia/Jakarta";
  }

  private static int resolveCurrentHourForZone(String tzLabel) {
    try {
      Calendar cal = Calendar.getInstance(TimeZone.getTimeZone(resolveIanaTimeZone(tzLabel)));
      return Math.max(0, Math.min(23, cal.get(Calendar.HOUR_OF_DAY)));
    } catch (Throwable ignored) {
      return Math.max(0, Math.min(23, Calendar.getInstance().get(Calendar.HOUR_OF_DAY)));
    }
  }

  private static final int[] UMMALQURA_MONTH_MASKS = new int[]{
    0xeaa, 0xe94, 0xd2a, 0xc56, 0x4ae, 0xa6d, 0x56a, 0xd55, 0xd4a, 0xa93, 0x52b, 0xa5b, 0x53a, 0x6b5,
    0xea9, 0xd52, 0xd29, 0xa55, 0x4ad, 0x56d, 0xaea, 0x6e4, 0xed1, 0xda2, 0xaaa, 0x95a, 0x2da, 0x5b9,
    0xbb2, 0x764, 0x6c9, 0x555, 0x2ab, 0x4db, 0xaba, 0x5b4, 0xda9, 0xd52, 0xaa5, 0x92d, 0x26d, 0x8ed,
    0x2da, 0xad5, 0xaa5, 0xa4b, 0x497, 0x937, 0x2b6, 0x975, 0xd69, 0xd52, 0xc95, 0x92b, 0x25b, 0x4db,
    0x9d5, 0x5d2, 0xda5, 0xd4a, 0xa95, 0x54d, 0xaad, 0x3aa, 0xbd2, 0xbc4, 0xb89, 0xa95, 0x52d, 0x5ad,
    0xb6a, 0x6d4, 0xdc9, 0xd92, 0xaa6, 0x956, 0x2ae, 0x56d, 0x36a, 0xb55, 0xaaa, 0x94d, 0x49d, 0x95d,
    0x2ba, 0x5b5, 0x5aa, 0xd55, 0xa9a, 0x92e, 0x26e, 0x55d, 0xada, 0x6d4, 0x6a5, 0xb27, 0xa4d, 0x4ad,
    0x56d, 0xb5a, 0x754, 0xf49, 0xe92, 0xd26, 0xa56, 0x356, 0x6b5, 0xbaa, 0xb92, 0xb25, 0x68b, 0xa9b,
    0x55a, 0xada, 0x5b4, 0xda9, 0xb52, 0xa9a, 0x536, 0x276, 0x575, 0xaf2, 0x6d4, 0x6a9, 0x555, 0x2ad,
    0x4bd, 0x9ba, 0x574, 0xb69, 0xb52, 0xa95, 0x52d, 0xa5d, 0x4da, 0xad9, 0x6b2, 0xe95, 0xe2a, 0xc96,
    0x92e, 0xaad, 0x56a, 0xd65, 0xd4a
  };
  private static final String[] HIJRI_MONTHS_ID = new String[]{
    "Muharram", "Shafar", "Rabiul Awal", "Rabiul Akhir", "Jumadil Awal", "Jumadil Akhir",
    "Rajab", "Sya’ban", "Ramadhan", "Syawal", "Dzulqa’dah", "Dzulhijjah"
  };

  private static String formatHijriDateForCalendar(Calendar zoneCal) {
    try {
      Calendar utcCal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
      utcCal.clear();
      utcCal.set(
          zoneCal.get(Calendar.YEAR),
          zoneCal.get(Calendar.MONTH),
          zoneCal.get(Calendar.DAY_OF_MONTH),
          0,
          0,
          0
      );
      long utcDay = utcCal.getTimeInMillis() / 86_400_000L;
      long rel = utcDay - (-11981L);
      if (rel >= 0L) {
        for (int i = 0; i < UMMALQURA_MONTH_MASKS.length; i++) {
          int mask = UMMALQURA_MONTH_MASKS[i];
          int yearDays = 0;
          for (int m = 0; m < 12; m++) {
            yearDays += ((mask & (1 << m)) != 0) ? 30 : 29;
          }
          if (rel < yearDays) {
            int rem = (int) rel;
            for (int m = 0; m < 12; m++) {
              int mLen = ((mask & (1 << m)) != 0) ? 30 : 29;
              if (rem < mLen) {
                return (rem + 1) + " " + HIJRI_MONTHS_ID[m] + " " + (1356 + i) + " H";
              }
              rem -= mLen;
            }
          }
          rel -= yearDays;
        }
      }
    } catch (Throwable ignored) {}
    return "";
  }

  private static String formatTodayMasehiForZone(Calendar zoneCal, TimeZone tz) {
    try {
      SimpleDateFormat sdf = new SimpleDateFormat("EEE, d MMM yyyy", new Locale("id", "ID"));
      sdf.setTimeZone(tz);
      return sdf.format(zoneCal.getTime());
    } catch (Throwable ignored) {
      return "";
    }
  }

  private static int parseSlotMinutes(String hhmm) {
    if (hhmm == null || hhmm.isEmpty()) return -1;
    try {
      String[] parts = hhmm.trim().split(":");
      if (parts.length < 2) return -1;
      int h = Integer.parseInt(parts[0].trim());
      int m = Integer.parseInt(parts[1].trim());
      if (h < 0 || h > 23 || m < 0 || m > 59) return -1;
      return h * 60 + m;
    } catch (Throwable ignored) {
      return -1;
    }
  }

  private static boolean isUpdatedTodayInZone(String updatedAtIso, Calendar nowZoneCal, TimeZone tz) {
    if (updatedAtIso == null || updatedAtIso.isEmpty()) return false;
    try {
      SimpleDateFormat isoFmt = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US);
      isoFmt.setTimeZone(TimeZone.getTimeZone("UTC"));
      String prefix = updatedAtIso.length() >= 19 ? updatedAtIso.substring(0, 19) : updatedAtIso;
      java.util.Date parsed = isoFmt.parse(prefix);
      if (parsed == null) return false;
      Calendar savedCal = Calendar.getInstance(tz);
      savedCal.setTime(parsed);
      return savedCal.get(Calendar.YEAR) == nowZoneCal.get(Calendar.YEAR)
          && savedCal.get(Calendar.DAY_OF_YEAR) == nowZoneCal.get(Calendar.DAY_OF_YEAR);
    } catch (Throwable ignored) {
      return false;
    }
  }

  private static int resolveBackgroundRes(Context context, String themeStyle, String skyPeriod) {
    String name = "widget_bg_malam";
    if ("dark-elegant".equals(themeStyle)) {
      name = "widget_bg_dark";
    } else if ("material-you".equals(themeStyle)) {
      name = "widget_bg_material_you";
    } else if ("pagi".equals(skyPeriod)) {
      name = "widget_bg_pagi";
    } else if ("siang".equals(skyPeriod)) {
      name = "widget_bg_siang";
    } else if ("sore".equals(skyPeriod)) {
      name = "widget_bg_sore";
    }
    int resId = context.getResources().getIdentifier(name, "drawable", context.getPackageName());
    return resId != 0 ? resId : android.R.color.background_dark;
  }

  private static int resolveWeatherIconDrawable(Context context, String weather, String skyPeriod) {
    String iconName = "ic_widget_sun";
    if ("storm".equals(weather)) iconName = "ic_widget_storm";
    else if ("heavy-rain".equals(weather)) iconName = "ic_widget_heavy_rain";
    else if ("light-rain".equals(weather) || "moderate-rain".equals(weather) || "rain".equals(weather)) iconName = "ic_widget_rain";
    else if ("windy".equals(weather)) iconName = "ic_widget_wind";
    else if ("overcast".equals(weather)) iconName = "ic_widget_overcast";
    else if ("cloudy".equals(weather)) iconName = "ic_widget_cloud";
    else if ("partly-cloudy".equals(weather)) iconName = "malam".equals(skyPeriod) ? "ic_widget_cloud" : "ic_widget_partly_cloudy";
    else if ("mist".equals(weather)) iconName = "ic_widget_mist";
    else if ("malam".equals(skyPeriod)) iconName = "ic_widget_moon";
    return context.getResources().getIdentifier(iconName, "drawable", context.getPackageName());
  }

  private static int safeParseColor(String hex, int fallback) {
    if (hex == null || hex.isEmpty()) return fallback;
    try {
      return Color.parseColor(hex.trim());
    } catch (Throwable ignored) {
      return fallback;
    }
  }

  private static Bitmap decodeAssetBitmap(Context context, String assetPath, int sampleSize) {
    try (InputStream is = context.getAssets().open(assetPath)) {
      BitmapFactory.Options opts = new BitmapFactory.Options();
      opts.inSampleSize = Math.max(1, sampleSize);
      opts.inPreferredConfig = Bitmap.Config.ARGB_8888;
      return BitmapFactory.decodeStream(is, null, opts);
    } catch (Throwable ignored) {
      return null;
    }
  }

  private static void drawCenterCroppedBitmap(Canvas canvas, Bitmap src, int dstW, int dstH, Paint paint) {
    if (src == null || src.getWidth() <= 0 || src.getHeight() <= 0) return;
    float srcAspect = (float) src.getWidth() / (float) src.getHeight();
    float dstAspect = (float) dstW / (float) dstH;
    int sx = 0;
    int sy = 0;
    int sw = src.getWidth();
    int sh = src.getHeight();
    if (srcAspect > dstAspect) {
      sw = Math.max(1, Math.round(src.getHeight() * dstAspect));
      sx = Math.max(0, (src.getWidth() - sw) / 2);
    } else if (srcAspect < dstAspect) {
      sh = Math.max(1, Math.round(src.getWidth() / dstAspect));
      sy = Math.max(0, (src.getHeight() - sh) / 2);
    }
    canvas.drawBitmap(src, new Rect(sx, sy, sx + sw, sy + sh), new RectF(0f, 0f, dstW, dstH), paint);
  }

  private static void drawTintedCloudSprite(
      Canvas canvas,
      Bitmap cloud,
      float left,
      float top,
      float targetW,
      float targetH,
      int alpha,
      float brightnessScale
  ) {
    if (cloud == null) return;
    Paint cp = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    cp.setAlpha(alpha);
    if (brightnessScale < 0.99f) {
      ColorMatrix cm = new ColorMatrix(new float[]{
          brightnessScale, 0f, 0f, 0f, 0f,
          0f, brightnessScale, 0f, 0f, 0f,
          0f, 0f, brightnessScale, 0f, 0f,
          0f, 0f, 0f, 1f, 0f
      });
      cp.setColorFilter(new ColorMatrixColorFilter(cm));
    }
    canvas.drawBitmap(
        cloud,
        new Rect(0, 0, cloud.getWidth(), cloud.getHeight()),
        new RectF(left, top, left + targetW, top + targetH),
        cp
    );
  }

  public static Bitmap renderAtmosphericBackdropBitmap(
      Context context,
      int widthPx,
      int heightPx,
      int hourOfDay,
      String themeStyle,
      String skyPeriod,
      String skyPhase,
      String weatherCondition,
      String customTopHex,
      String customMidHex,
      String customBotHex
  ) {
    int w = Math.max(200, Math.min(420, widthPx));
    int h = Math.max(100, Math.min(205, heightPx));
    Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
    Canvas c = new Canvas(bmp);
    c.save();

    boolean isMaterialYou = "material-you".equals(themeStyle);
    boolean isDarkElegant = "dark-elegant".equals(themeStyle);
    boolean useSkyPhoto = !isMaterialYou && !isDarkElegant;

    String hh = String.format(Locale.US, "%02d", Math.max(0, Math.min(23, hourOfDay)));
    Bitmap photoBmp = useSkyPhoto ? decodeAssetBitmap(context, "public/backdrops/jam_" + hh + ".webp", 2) : null;
    boolean hasHourlyPhoto = photoBmp != null;
    String weather = (weatherCondition == null || weatherCondition.isEmpty()) ? "clear" : weatherCondition;

    if (hasHourlyPhoto) {
      Paint photoPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
      drawCenterCroppedBitmap(c, photoBmp, w, h, photoPaint);
      try { photoBmp.recycle(); } catch (Throwable ignored) {}

      if ("storm".equals(weather)) {
        Paint tint = new Paint(); tint.setColor(Color.argb(92, 10, 18, 36)); c.drawRect(0f, 0f, w, h, tint);
      } else if ("heavy-rain".equals(weather)) {
        Paint tint = new Paint(); tint.setColor(Color.argb(74, 12, 26, 52)); c.drawRect(0f, 0f, w, h, tint);
      } else if ("overcast".equals(weather)) {
        Paint tint = new Paint(); tint.setColor(Color.argb(62, 20, 32, 52)); c.drawRect(0f, 0f, w, h, tint);
      } else if ("moderate-rain".equals(weather) || "rain".equals(weather)) {
        Paint tint = new Paint(); tint.setColor(Color.argb(52, 15, 34, 64)); c.drawRect(0f, 0f, w, h, tint);
      } else if ("light-rain".equals(weather)) {
        Paint tint = new Paint(); tint.setColor(Color.argb(36, 22, 46, 80)); c.drawRect(0f, 0f, w, h, tint);
      } else if ("cloudy".equals(weather)) {
        Paint tint = new Paint(); tint.setColor(Color.argb(30, 30, 41, 59)); c.drawRect(0f, 0f, w, h, tint);
      } else if ("mist".equals(weather)) {
        Paint tint = new Paint(); tint.setColor(Color.argb(42, 226, 232, 240)); c.drawRect(0f, 0f, w, h, tint);
      } else if ("windy".equals(weather)) {
        Paint tint = new Paint(); tint.setColor(Color.argb(26, 14, 52, 74)); c.drawRect(0f, 0f, w, h, tint);
      }
    } else {
      int cTop = Color.parseColor("#0B1733");
      int cMid = Color.parseColor("#15284D");
      int cBot = Color.parseColor("#1C3059");

      if (isDarkElegant) {
        cTop = Color.parseColor("#090C12");
        cMid = Color.parseColor("#121722");
        cBot = Color.parseColor("#192130");
      } else if (isMaterialYou) {
        cTop = Color.parseColor("#DCECE6");
        cMid = Color.parseColor("#CFE4DD");
        cBot = Color.parseColor("#C2DDD4");
      } else if ("pagi".equals(skyPeriod)) {
        cTop = Color.parseColor("#126CA1"); cMid = Color.parseColor("#2692AB"); cBot = Color.parseColor("#DE9245");
      } else if ("siang".equals(skyPeriod)) {
        cTop = Color.parseColor("#0B69AD"); cMid = Color.parseColor("#1687CC"); cBot = Color.parseColor("#2096BD");
      } else if ("sore".equals(skyPeriod)) {
        cTop = Color.parseColor("#262559"); cMid = Color.parseColor("#803460"); cBot = Color.parseColor("#E35D36");
      }

      cTop = safeParseColor(customTopHex, cTop);
      cMid = safeParseColor(customMidHex, cMid);
      cBot = safeParseColor(customBotHex, cBot);

      Paint bgPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
      bgPaint.setShader(new LinearGradient(0f, 0f, w * 0.35f, h, new int[]{cTop, cMid, cBot}, new float[]{0f, 0.55f, 1f}, Shader.TileMode.CLAMP));
      c.drawRect(0f, 0f, w, h, bgPaint);

      if (isDarkElegant) {
        // Subtle mosque dome & minaret silhouette watermark
        Paint silPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        silPaint.setColor(Color.argb(26, 255, 255, 255));
        Path mp = new Path();
        float baseY = h * 0.98f;
        mp.moveTo(w * 0.56f, baseY);
        mp.lineTo(w * 0.56f, h * 0.66f);
        mp.quadTo(w * 0.68f, h * 0.32f, w * 0.80f, h * 0.66f);
        mp.lineTo(w * 0.80f, baseY);
        mp.close();
        c.drawPath(mp, silPaint);
        c.drawRect(w * 0.86f, h * 0.38f, w * 0.90f, baseY, silPaint);
        c.drawCircle(w * 0.88f, h * 0.36f, w * 0.025f, silPaint);
      } else if (!isMaterialYou) {
        int glowColor = ("malam".equals(skyPeriod)) ? Color.argb(62, 129, 140, 248) : Color.argb(85, 253, 186, 116);
        Paint glowPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        glowPaint.setShader(new RadialGradient(w * 0.5f, h * 0.84f, Math.max(w, h) * 0.58f, glowColor, Color.TRANSPARENT, Shader.TileMode.CLAMP));
        c.drawRect(0f, 0f, w, h, glowPaint);
      }
    }

    // Static lightweight weather layer ONLY for realtime-sky mode
    boolean isStorm = useSkyPhoto && "storm".equals(weather);
    boolean isHeavyRain = useSkyPhoto && "heavy-rain".equals(weather);
    boolean isModerateRain = useSkyPhoto && ("moderate-rain".equals(weather) || "rain".equals(weather));
    boolean isLightRain = useSkyPhoto && "light-rain".equals(weather);
    boolean isAnyRain = isStorm || isHeavyRain || isModerateRain || isLightRain;
    boolean isOvercast = useSkyPhoto && "overcast".equals(weather);
    boolean isCloudy = useSkyPhoto && "cloudy".equals(weather);
    boolean isPartlyCloudy = useSkyPhoto && "partly-cloudy".equals(weather);
    boolean isWindy = useSkyPhoto && "windy".equals(weather);
    boolean isMist = useSkyPhoto && "mist".equals(weather);

    Bitmap cloud1 = null;
    Bitmap cloud2 = null;
    Bitmap cloud3 = null;
    try {
      if (isAnyRain || isOvercast || isCloudy || isPartlyCloudy || isWindy) {
        float bright = (isStorm || isHeavyRain) ? 0.56f : (isOvercast || isModerateRain ? 0.74f : (hourOfDay >= 19 || hourOfDay <= 4 ? 0.78f : 1.0f));
        cloud1 = decodeAssetBitmap(context, "public/weather-clouds/cloud_1.png", 3);
        drawTintedCloudSprite(c, cloud1, -w * 0.04f, -h * 0.02f, w * 0.42f, h * 0.30f, isPartlyCloudy ? 132 : (isStorm ? 168 : 196), bright);
        if (!isPartlyCloudy) {
          cloud2 = decodeAssetBitmap(context, "public/weather-clouds/cloud_2.png", 3);
          drawTintedCloudSprite(c, cloud2, w * 0.56f, h * 0.02f, w * 0.40f, h * 0.28f, isOvercast ? 196 : 168, bright);
        }
        if (isCloudy || isOvercast || isModerateRain || isHeavyRain || isStorm) {
          cloud3 = decodeAssetBitmap(context, "public/weather-clouds/cloud_3.png", 3);
          drawTintedCloudSprite(c, cloud3, w * 0.26f, h * 0.14f, w * 0.32f, h * 0.24f, isOvercast ? 174 : 138, bright);
        }
      }
      if (isAnyRain) {
        Paint rainPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        rainPaint.setColor((isStorm || isHeavyRain) ? Color.argb(182, 224, 242, 254) : Color.argb(148, 224, 242, 254));
        rainPaint.setStrokeWidth(isLightRain ? Math.max(1.2f, w * 0.005f) : Math.max(1.6f, w * 0.007f));
        rainPaint.setStrokeCap(Paint.Cap.ROUND);
        int drops = (isStorm || isHeavyRain) ? 24 : (isModerateRain ? 16 : 9);
        for (int i = 0; i < drops; i++) {
          float rx = ((i * 23 + 11) % 94 + 3) * (w / 100f);
          float ry = ((i * 31 + 7) % 72 + 4) * (h / 100f);
          c.drawLine(rx, ry, rx - w * 0.028f, ry + h * 0.14f, rainPaint);
        }
      } else if (isWindy) {
        Paint windPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        windPaint.setStyle(Paint.Style.STROKE);
        windPaint.setColor(Color.argb(156, 224, 242, 254));
        windPaint.setStrokeWidth(Math.max(1.6f, h * 0.015f));
        windPaint.setStrokeCap(Paint.Cap.ROUND);
        for (int i = 0; i < 3; i++) {
          float wy = h * (0.24f + i * 0.18f);
          Path wp = new Path();
          wp.moveTo(w * (0.06f + i * 0.08f), wy);
          wp.quadTo(w * 0.36f, wy - h * 0.05f, w * (0.64f + i * 0.05f), wy);
          c.drawPath(wp, windPaint);
        }
      } else if (isMist) {
        Paint mistPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        mistPaint.setColor(Color.argb(62, 226, 232, 240));
        c.drawRoundRect(new RectF(-w * 0.04f, h * 0.56f, w * 0.66f, h * 0.67f), 10f, 10f, mistPaint);
        mistPaint.setColor(Color.argb(68, 241, 245, 249));
        c.drawRoundRect(new RectF(w * 0.32f, h * 0.69f, w * 1.04f, h * 0.80f), 10f, 10f, mistPaint);
      } else if (("clear".equals(weather) || isPartlyCloudy) && (hourOfDay >= 19 || hourOfDay <= 4)) {
        Paint starPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        float[][] stars = {{0.16f, 0.16f}, {0.36f, 0.12f}, {0.58f, 0.19f}, {0.74f, 0.14f}, {0.26f, 0.27f}};
        for (int i = 0; i < stars.length; i++) {
          starPaint.setColor(Color.argb(190, 248, 250, 252));
          c.drawCircle(w * stars[i][0], h * stars[i][1], Math.max(1.2f, h * 0.012f), starPaint);
        }
      }
    } catch (Throwable ignored) {
    } finally {
      if (cloud1 != null) try { cloud1.recycle(); } catch (Throwable ignored) {}
      if (cloud2 != null) try { cloud2.recycle(); } catch (Throwable ignored) {}
      if (cloud3 != null) try { cloud3.recycle(); } catch (Throwable ignored) {}
    }

    boolean isBrightDay = hourOfDay >= 7 && hourOfDay <= 16;
    Paint scrimPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    scrimPaint.setShader(new LinearGradient(
        0f, 0f, 0f, h,
        new int[]{
            Color.argb(isBrightDay ? 68 : 48, 4, 9, 24),
            Color.argb(isBrightDay ? 18 : 10, 4, 9, 24),
            Color.argb(isBrightDay ? 104 : 76, 4, 9, 24)
        },
        new float[]{0f, 0.48f, 1f},
        Shader.TileMode.CLAMP
    ));
    c.drawRect(0f, 0f, w, h, scrimPaint);

    c.restore();
    return bmp;
  }

  private static int dpToPx(Context context, int dp) {
    return Math.round(dp * context.getResources().getDisplayMetrics().density);
  }

  private static Bitmap createRoundedSlotBitmap(int widthPx, int heightPx, float radiusPx, int fillColor) {
    int w = Math.max(56, Math.min(260, widthPx));
    int h = Math.max(40, Math.min(160, heightPx));
    float r = Math.max(0f, Math.min(radiusPx, Math.min(w, h) * 0.45f));
    Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
    Canvas canvas = new Canvas(bmp);
    Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    paint.setStyle(Paint.Style.FILL);
    paint.setColor(fillColor);
    canvas.drawRoundRect(new RectF(0f, 0f, w, h), r, r, paint);
    return bmp;
  }

  private static void setTextSizeSp(Context context, RemoteViews views, String idName, float sp) {
    int resId = context.getResources().getIdentifier(idName, "id", context.getPackageName());
    if (resId != 0) {
      views.setTextViewTextSize(resId, TypedValue.COMPLEX_UNIT_SP, sp);
    }
  }

  private static void applyDynamicLayoutMetrics(
      Context context,
      RemoteViews views,
      String sizeKind,
      int minW,
      int minH,
      String nextLabel,
      String nextTime
  ) {
    int contentId = context.getResources().getIdentifier("widget_content_root", "id", context.getPackageName());
    if ("compact".equals(sizeKind)) {
      boolean isTight = (minW > 0 && minW < 150) || (minH > 0 && minH < 64);
      boolean isLarge = minW >= 230 || minH >= 105;
      if (contentId != 0) {
        int pH = dpToPx(context, isTight ? 8 : (isLarge ? 12 : 10));
        int pV = dpToPx(context, isTight ? 6 : (isLarge ? 10 : 8));
        views.setViewPadding(contentId, pH, pV, pH, pV);
      }
      setTextSizeSp(context, views, "widget_city", isTight ? 8.5f : (isLarge ? 11f : 9.5f));
      setTextSizeSp(context, views, "widget_clock", isTight ? 18f : (isLarge ? 26f : 21f));
      setTextSizeSp(context, views, "widget_badge", isTight ? 8.5f : (isLarge ? 11f : 9.5f));
      setTextSizeSp(context, views, "widget_next_label", isTight ? 8.5f : (isLarge ? 11f : 9.5f));
      setTextSizeSp(context, views, "widget_next_time", isTight ? 12f : (isLarge ? 16f : 13.5f));
      return;
    }

    if ("medium".equals(sizeKind)) {
      boolean isShort = minH > 0 && minH < 44;
      boolean isTall = minH >= 100;
      boolean isNarrow = minW > 0 && minW < 235;
      int slotsId = context.getResources().getIdentifier("widget_slots_row", "id", context.getPackageName());
      if (slotsId != 0) {
        views.setViewVisibility(slotsId, isShort ? View.GONE : View.VISIBLE);
      }
      if (contentId != 0) {
        int pH = dpToPx(context, isNarrow ? 8 : (isTall ? 12 : 10));
        int pV = dpToPx(context, isShort ? 6 : (isTall ? 9 : 8));
        views.setViewPadding(contentId, pH, pV, pH, pV);
      }
      setTextSizeSp(context, views, "widget_city", isNarrow ? 9f : (isTall ? 11f : 10f));
      setTextSizeSp(context, views, "widget_clock", isNarrow ? 12f : (isTall ? 16f : 13.5f));
      setTextSizeSp(context, views, "widget_next_summary", isNarrow ? 9f : (isTall ? 11f : 10f));
      float sLbl = isNarrow ? 8.5f : (isTall ? 10.5f : 9.5f);
      float sTime = isNarrow ? 9.5f : (isTall ? 12f : 10.5f);
      int slotPadV = dpToPx(context, isTall ? 7 : 5);
      int slotPadH = dpToPx(context, isNarrow ? 2 : 3);
      for (int i = 0; i < 5; i++) {
        setTextSizeSp(context, views, "slot_label_" + i, sLbl);
        setTextSizeSp(context, views, "slot_time_" + i, sTime);
        int innerId = context.getResources().getIdentifier("slot_inner_" + i, "id", context.getPackageName());
        if (innerId != 0) {
          views.setViewPadding(innerId, slotPadH, slotPadV, slotPadH, slotPadV);
        } else {
          int boxId = context.getResources().getIdentifier("slot_box_" + i, "id", context.getPackageName());
          if (boxId != 0) views.setViewPadding(boxId, slotPadH, slotPadV, slotPadH, slotPadV);
        }
      }
      return;
    }

    // large (4x2 & freely resizable) — tight balanced proportions, 52-56dp slot feel, 28-32sp clock
    boolean hideDates = minH > 0 && minH < 104;
    boolean isNarrow = minW > 0 && minW < 225;
    boolean isExpanded = minW >= 320 && minH >= 165;
    int dateRowId = context.getResources().getIdentifier("widget_date_row", "id", context.getPackageName());
    if (dateRowId != 0) {
      views.setViewVisibility(dateRowId, hideDates ? View.GONE : View.VISIBLE);
    }
    if (contentId != 0) {
      int pH = dpToPx(context, isNarrow ? 9 : (isExpanded ? 12 : 11));
      int pV = dpToPx(context, hideDates ? 8 : (isExpanded ? 11 : 10));
      views.setViewPadding(contentId, pH, pV, pH, pV);
    }
    if (isNarrow) {
      setTextByName(context, views, "widget_next_label", nextLabel + " · " + nextTime);
    }
    setTextSizeSp(context, views, "widget_city", isNarrow ? 9.5f : (isExpanded ? 11.5f : 10.5f));
    setTextSizeSp(context, views, "widget_clock", isNarrow ? 22f : (isExpanded ? 32f : 28f));
    setTextSizeSp(context, views, "widget_badge", isNarrow ? 9.5f : (isExpanded ? 11.5f : 10.5f));
    setTextSizeSp(context, views, "widget_next_label", isNarrow ? 9.5f : (isExpanded ? 12f : 11f));
    setTextSizeSp(context, views, "widget_masehi", isExpanded ? 11f : 10f);
    setTextSizeSp(context, views, "widget_hijri", isExpanded ? 11f : 10f);
    float sLbl = isNarrow ? 8.5f : (isExpanded ? 10.5f : 9.5f);
    float sTime = isNarrow ? 9.5f : (isExpanded ? 12f : 10.5f);
    int slotPadV = dpToPx(context, isExpanded ? 11 : 9);
    int slotPadH = dpToPx(context, isNarrow ? 2 : 3);
    for (int i = 0; i < 5; i++) {
      setTextSizeSp(context, views, "slot_label_" + i, sLbl);
      setTextSizeSp(context, views, "slot_time_" + i, sTime);
      int innerId = context.getResources().getIdentifier("slot_inner_" + i, "id", context.getPackageName());
      if (innerId != 0) {
        views.setViewPadding(innerId, slotPadH, slotPadV, slotPadH, slotPadV);
      } else {
        int boxId = context.getResources().getIdentifier("slot_box_" + i, "id", context.getPackageName());
        if (boxId != 0) views.setViewPadding(boxId, slotPadH, slotPadV, slotPadH, slotPadV);
      }
    }
  }

  public static RemoteViews buildRemoteViews(Context context, String sizeKind) {
    return buildRemoteViews(context, sizeKind, AppWidgetManager.INVALID_APPWIDGET_ID);
  }

  public static RemoteViews buildRemoteViews(Context context, String sizeKind, int appWidgetId) {
    String layoutName = "widget_prayer_large";
    if ("compact".equals(sizeKind)) layoutName = "widget_prayer_compact";
    else if ("medium".equals(sizeKind)) layoutName = "widget_prayer_medium";

    int layoutId = context.getResources().getIdentifier(layoutName, "layout", context.getPackageName());
    RemoteViews views = new RemoteViews(context.getPackageName(), layoutId);

    SharedPreferences sp = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    String rawJson = sp.getString(KEY_JSON, "");

    String city = "Jakarta Pusat";
    String timezone = "WIB";
    String nextLabel = "Maghrib";
    String nextTime = "18:01";
    String masehiDate = "Hari ini";
    String hijriDate = "Kalender Hijriah";
    int liveHour = resolveCurrentHourForZone(timezone);
    String skyPeriod = resolveFallbackPeriod(liveHour);
    String skyPhase = resolveFallbackPhase(skyPeriod);
    String weatherCondition = "clear";
    String themeStyle = "realtime-sky";
    String bgTopColor = "";
    String bgMidColor = "";
    String bgBotColor = "";
    String textColorHex = "#FFFFFF";
    String mutedTextColorHex = "#E6FFFFFF";
    String activeSlotBgColorHex = "#FFFFFF";
    String activeSlotTextColor = "#0B4B3A";
    String surfaceColorHex = "";
    JSONArray slots = new JSONArray();

    try {
      if (rawJson != null && !rawJson.isEmpty()) {
        JSONObject obj = new JSONObject(rawJson);
        city = obj.optString("cityName", city);
        timezone = obj.optString("timezone", timezone);
        liveHour = resolveCurrentHourForZone(timezone);
        nextLabel = obj.optString("nextPrayerLabel", nextLabel);
        nextTime = obj.optString("nextPrayerTime", nextTime);
        masehiDate = obj.optString("masehiDate", masehiDate);
        hijriDate = obj.optString("hijriDate", hijriDate);
        skyPeriod = obj.optString("skyPeriod", resolveFallbackPeriod(liveHour));
        skyPhase = obj.optString("skyPhase", resolveFallbackPhase(skyPeriod));
        weatherCondition = obj.optString("weatherCondition", weatherCondition);
        themeStyle = obj.optString("themeStyle", themeStyle);
        bgTopColor = obj.optString("bgTopColor", "");
        bgMidColor = obj.optString("bgMidColor", "");
        bgBotColor = obj.optString("bgBotColor", "");
        textColorHex = obj.optString("textColor", textColorHex);
        mutedTextColorHex = obj.optString("mutedTextColor", mutedTextColorHex);
        activeSlotBgColorHex = obj.optString("activeSlotBgColor", activeSlotBgColorHex);
        activeSlotTextColor = obj.optString("activeSlotTextColor", activeSlotTextColor);
        surfaceColorHex = obj.optString("surfaceColor", surfaceColorHex);
        JSONArray parsedSlots = obj.optJSONArray("slots");
        if (parsedSlots != null) slots = parsedSlots;
        String updatedAtIso = obj.optString("updatedAtIso", "");
        TimeZone activeTz = TimeZone.getTimeZone(resolveIanaTimeZone(timezone));
        Calendar nowZoneCal = Calendar.getInstance(activeTz);
        if (!isUpdatedTodayInZone(updatedAtIso, nowZoneCal, activeTz)) {
          String rolledMasehi = formatTodayMasehiForZone(nowZoneCal, activeTz);
          String rolledHijri = formatHijriDateForCalendar(nowZoneCal);
          if (!rolledMasehi.isEmpty()) masehiDate = rolledMasehi;
          if (!rolledHijri.isEmpty()) hijriDate = rolledHijri;
          skyPeriod = resolveFallbackPeriod(liveHour);
          skyPhase = resolveFallbackPhase(skyPeriod);
        }
        if (slots.length() >= 5) {
          int nowMinutes = nowZoneCal.get(Calendar.HOUR_OF_DAY) * 60 + nowZoneCal.get(Calendar.MINUTE);
          int computedNext = -1;
          for (int idx = 0; idx < 5; idx++) {
            JSONObject slotObj = slots.optJSONObject(idx);
            if (slotObj == null) continue;
            int slotMin = parseSlotMinutes(slotObj.optString("time", ""));
            if (slotMin > nowMinutes) {
              computedNext = idx;
              break;
            }
          }
          if (computedNext < 0) computedNext = 0;
          JSONObject nextObj = slots.optJSONObject(computedNext);
          if (nextObj != null) {
            nextLabel = nextObj.optString("label", nextLabel);
            nextTime = nextObj.optString("time", nextTime);
            for (int idx = 0; idx < 5; idx++) {
              JSONObject slotObj = slots.optJSONObject(idx);
              if (slotObj != null) {
                slotObj.put("isNext", idx == computedNext);
              }
            }
          }
        }
      }
    } catch (Throwable ignored) {}

    int rootId = context.getResources().getIdentifier("widget_root", "id", context.getPackageName());
    int bgRes = resolveBackgroundRes(context, themeStyle, skyPeriod);
    views.setInt(rootId, "setBackgroundResource", bgRes);

    int optMinW = 0;
    int optMinH = 0;
    int optMaxW = 0;
    int bmpW = "compact".equals(sizeKind) ? 320 : 400;
    int bmpH = "large".equals(sizeKind) ? 196 : ("medium".equals(sizeKind) ? 120 : 148);
    if (appWidgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
      try {
        Bundle opts = AppWidgetManager.getInstance(context).getAppWidgetOptions(appWidgetId);
        if (opts != null) {
          optMinW = opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
          optMaxW = opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, 0);
          optMinH = opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0);
          int targetW = Math.max(optMinW, optMaxW);
          if (targetW > 40 && optMinH > 30) {
            bmpW = Math.min(420, Math.max(200, (targetW * 6) / 5));
            bmpH = Math.min(205, Math.max(100, (optMinH * 6) / 5));
          }
        }
      } catch (Throwable ignored) {}
    }

    int backdropId = context.getResources().getIdentifier("widget_backdrop_image", "id", context.getPackageName());
    if (backdropId != 0) {
      Bitmap backdropBmp = renderAtmosphericBackdropBitmap(
          context,
          bmpW,
          bmpH,
          liveHour,
          themeStyle,
          skyPeriod,
          skyPhase,
          weatherCondition,
          bgTopColor,
          bgMidColor,
          bgBotColor
      );
      views.setImageViewBitmap(backdropId, backdropBmp);
    }

    int clockId = context.getResources().getIdentifier("widget_clock", "id", context.getPackageName());
    if (clockId != 0) {
      try {
        views.setString(clockId, "setTimeZone", resolveIanaTimeZone(timezone));
      } catch (Throwable ignored) {}
    }

    Intent launchIntent = new Intent(context, MainActivity.class);
    launchIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
    launchIntent.putExtra("routeTarget", "ibadah");
    PendingIntent pi = PendingIntent.getActivity(
        context,
        sizeKind.hashCode(),
        launchIntent,
        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
    );
    views.setOnClickPendingIntent(rootId, pi);

    int skyIconId = context.getResources().getIdentifier("widget_sky_icon", "id", context.getPackageName());
    if (skyIconId != 0) {
      int skyDrawable = resolveWeatherIconDrawable(context, weatherCondition, skyPeriod);
      if (skyDrawable != 0) {
        views.setImageViewResource(skyIconId, skyDrawable);
      }
    }

    if ("compact".equals(sizeKind)) {
      setTextByName(context, views, "widget_city", city);
      setTextByName(context, views, "widget_badge", timezone);
      setTextByName(context, views, "widget_next_label", "Menuju " + nextLabel);
      setTextByName(context, views, "widget_next_time", nextTime);
      applyDynamicLayoutMetrics(context, views, sizeKind, optMinW, optMinH, nextLabel, nextTime);
      return views;
    }

    if ("medium".equals(sizeKind)) {
      setTextByName(context, views, "widget_city", city + " · " + timezone);
      setTextByName(context, views, "widget_next_summary", nextLabel + " " + nextTime);
    } else {
      setTextByName(context, views, "widget_city", city + " · " + timezone);
      setTextByName(context, views, "widget_badge", timezone);
      setTextByName(context, views, "widget_next_label", "Menuju " + nextLabel + " · " + nextTime);
      setTextByName(context, views, "widget_masehi", masehiDate);
      setTextByName(context, views, "widget_hijri", hijriDate);
    }

    int normalBg = context.getResources().getIdentifier("widget_slot_bg", "drawable", context.getPackageName());
    int activeBg = context.getResources().getIdentifier("widget_slot_active_bg", "drawable", context.getPackageName());
    int primaryTxtColor = safeParseColor(textColorHex, Color.parseColor("#FFFFFF"));
    int mutedTxtColor = safeParseColor(mutedTextColorHex, Color.parseColor("#E6FFFFFF"));
    int activeSlotBgInt = safeParseColor(activeSlotBgColorHex, Color.parseColor("#FFFFFF"));
    int activeTxtColor = safeParseColor(activeSlotTextColor, Color.parseColor("#0B4B3A"));
    int inactiveSlotBgInt = Color.parseColor("#6B081024");
    if ("material-you".equals(themeStyle)) {
      int parsedSurf = safeParseColor(surfaceColorHex, Color.argb(145, 255, 255, 255));
      inactiveSlotBgInt = Color.argb(175, Color.red(parsedSurf), Color.green(parsedSurf), Color.blue(parsedSurf));
    } else if ("dark-elegant".equals(themeStyle)) {
      int parsedSurf = safeParseColor(surfaceColorHex, Color.parseColor("#161C29"));
      inactiveSlotBgInt = Color.argb(205, Color.red(parsedSurf), Color.green(parsedSurf), Color.blue(parsedSurf));
    }

    float slotRenderScale = 2.0f;
    int slotOuterWidthDp = optMinW > 0 ? optMinW : ("medium".equals(sizeKind) ? 268 : 292);
    int slotPadOuterDp = "medium".equals(sizeKind) ? 11 : 12;
    int slotWidthDp = Math.max(46, Math.round((slotOuterWidthDp - (slotPadOuterDp * 2) - 24) / 5f));
    int slotHeightDp = "medium".equals(sizeKind) ? 38 : (optMinH >= 165 ? 48 : 44);
    int slotBmpW = Math.round(slotWidthDp * slotRenderScale);
    int slotBmpH = Math.round(slotHeightDp * slotRenderScale);
    Bitmap activeSlotBmp = createRoundedSlotBitmap(slotBmpW, slotBmpH, 16f * slotRenderScale, activeSlotBgInt);
    Bitmap inactiveSlotBmp = createRoundedSlotBitmap(slotBmpW, slotBmpH, 14f * slotRenderScale, inactiveSlotBgInt);

    if ("material-you".equals(themeStyle) || "dark-elegant".equals(themeStyle)) {
      int cityId = context.getResources().getIdentifier("widget_city", "id", context.getPackageName());
      int clkId = context.getResources().getIdentifier("widget_clock", "id", context.getPackageName());
      int badgeId = context.getResources().getIdentifier("widget_badge", "id", context.getPackageName());
      int nxtLblId = context.getResources().getIdentifier("widget_next_label", "id", context.getPackageName());
      int nxtSumId = context.getResources().getIdentifier("widget_next_summary", "id", context.getPackageName());
      int masId = context.getResources().getIdentifier("widget_masehi", "id", context.getPackageName());
      int hijId = context.getResources().getIdentifier("widget_hijri", "id", context.getPackageName());
      if (cityId != 0) views.setTextColor(cityId, primaryTxtColor);
      if (clkId != 0) views.setTextColor(clkId, primaryTxtColor);
      if (badgeId != 0) views.setTextColor(badgeId, mutedTxtColor);
      if (nxtLblId != 0) views.setTextColor(nxtLblId, primaryTxtColor);
      if (nxtSumId != 0) views.setTextColor(nxtSumId, primaryTxtColor);
      if (masId != 0) views.setTextColor(masId, mutedTxtColor);
      if (hijId != 0) views.setTextColor(hijId, mutedTxtColor);
    }

    String[] defLabels = new String[]{"Subuh", "Dzuhur", "Ashar", "Maghrib", "Isya"};
    String[] defTimes = new String[]{"04:30", "11:55", "15:18", "18:01", "19:10"};

    for (int i = 0; i < 5; i++) {
      String lbl = defLabels[i];
      String tm = defTimes[i];
      boolean isNext = (i == 3);
      if (i < slots.length()) {
        JSONObject s = slots.optJSONObject(i);
        if (s != null) {
          lbl = s.optString("label", lbl);
          tm = s.optString("time", tm);
          isNext = s.optBoolean("isNext", isNext);
        }
      }
      setTextByName(context, views, "slot_label_" + i, lbl);
      setTextByName(context, views, "slot_time_" + i, tm);

      int slotBgImgId = context.getResources().getIdentifier("slot_bg_img_" + i, "id", context.getPackageName());
      int boxId = context.getResources().getIdentifier("slot_box_" + i, "id", context.getPackageName());
      int lblId = context.getResources().getIdentifier("slot_label_" + i, "id", context.getPackageName());
      int tmId = context.getResources().getIdentifier("slot_time_" + i, "id", context.getPackageName());
      if (slotBgImgId != 0) {
        views.setImageViewBitmap(slotBgImgId, isNext ? activeSlotBmp : inactiveSlotBmp);
      } else if (boxId != 0) {
        views.setInt(boxId, "setBackgroundResource", isNext ? activeBg : normalBg);
      }
      if (lblId != 0) views.setTextColor(lblId, isNext ? activeTxtColor : mutedTxtColor);
      if (tmId != 0) views.setTextColor(tmId, isNext ? activeTxtColor : primaryTxtColor);
    }
    applyDynamicLayoutMetrics(context, views, sizeKind, optMinW, optMinH, nextLabel, nextTime);
    return views;
  }

  private static void setTextByName(Context context, RemoteViews views, String idName, String text) {
    int resId = context.getResources().getIdentifier(idName, "id", context.getPackageName());
    if (resId != 0) {
      views.setTextViewText(resId, text);
    }
  }

  public static void updateThemeStyle(Context context, String themeStyle) {
    if (themeStyle == null || themeStyle.trim().isEmpty()) return;
    try {
      SharedPreferences sp = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
      String raw = sp.getString(KEY_JSON, "");
      if (raw != null && !raw.isEmpty()) {
        JSONObject obj = new JSONObject(raw);
        obj.put("themeStyle", themeStyle.trim());
        saveStateAndUpdateAll(context, obj.toString());
      }
    } catch (Throwable ignored) {}
  }
}
"""
(pkg_dir / "NashiraWidgetHelper.java").write_text(widget_helper_java, encoding="utf-8")

widget_receiver_java = r"""package com.nashira.fsw;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class NashiraWidgetUpdateReceiver extends BroadcastReceiver {
  @Override
  public void onReceive(Context context, Intent intent) {
    NashiraWidgetHelper.updateAllWidgetsAndReschedule(context);
  }
}
"""
(pkg_dir / "NashiraWidgetUpdateReceiver.java").write_text(widget_receiver_java, encoding="utf-8")

for cls_name, size_key in [
    ("NashiraPrayerWidgetCompactProvider", "compact"),
    ("NashiraPrayerWidgetMediumProvider", "medium"),
    ("NashiraPrayerWidgetLargeProvider", "large"),
]:
    provider_java = f"""package com.nashira.fsw;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.os.Bundle;

public class {cls_name} extends AppWidgetProvider {{
  @Override
  public void onEnabled(Context context) {{
    super.onEnabled(context);
    NashiraWidgetHelper.updateAllWidgetsAndReschedule(context);
  }}

  @Override
  public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {{
    for (int appWidgetId : appWidgetIds) {{
      appWidgetManager.updateAppWidget(
          appWidgetId,
          NashiraWidgetHelper.buildRemoteViews(context, "{size_key}", appWidgetId)
      );
    }}
    NashiraWidgetHelper.scheduleNextBoundaryAlarm(context, "WIB", 0L);
  }}

  @Override
  public void onAppWidgetOptionsChanged(Context context, AppWidgetManager appWidgetManager, int appWidgetId, Bundle newOptions) {{
    appWidgetManager.updateAppWidget(
        appWidgetId,
        NashiraWidgetHelper.buildRemoteViews(context, "{size_key}", appWidgetId)
    );
  }}
}}
"""
    (pkg_dir / f"{cls_name}.java").write_text(provider_java, encoding="utf-8")

widget_bridge_java = r"""package com.nashira.fsw;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.widget.RemoteViews;

public class NashiraWidgetBridge {
  private final Activity activity;

  public NashiraWidgetBridge(Activity activity) {
    this.activity = activity;
  }

  @JavascriptInterface
  public void syncWidgetState(String jsonPayload) {
    NashiraWidgetHelper.saveStateAndUpdateAll(activity, jsonPayload);
  }

  @JavascriptInterface
  public boolean isPinSupported() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return false;
    AppWidgetManager mgr = AppWidgetManager.getInstance(activity);
    return mgr != null && mgr.isRequestPinAppWidgetSupported();
  }

  @JavascriptInterface
  public boolean requestPinWidget(String size) {
    return requestPinWidget(size, "");
  }

  @JavascriptInterface
  public boolean requestPinWidget(String size, String themeStyle) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return false;
    AppWidgetManager mgr = AppWidgetManager.getInstance(activity);
    if (mgr == null || !mgr.isRequestPinAppWidgetSupported()) return false;
    if (themeStyle != null && !themeStyle.trim().isEmpty()) {
      NashiraWidgetHelper.updateThemeStyle(activity, themeStyle);
    }
    String safeSize = "large";
    Class<?> provider = NashiraPrayerWidgetLargeProvider.class;
    if ("compact".equals(size)) {
      safeSize = "compact";
      provider = NashiraPrayerWidgetCompactProvider.class;
    } else if ("medium".equals(size)) {
      safeSize = "medium";
      provider = NashiraPrayerWidgetMediumProvider.class;
    }
    ComponentName component = new ComponentName(activity, provider);
    try {
      RemoteViews preview = NashiraWidgetHelper.buildRemoteViews(activity, safeSize);
      Bundle extras = new Bundle();
      extras.putParcelable(AppWidgetManager.EXTRA_APPWIDGET_PREVIEW, preview);
      return mgr.requestPinAppWidget(component, extras, null);
    } catch (Throwable ignored) {
      return mgr.requestPinAppWidget(component, null, null);
    }
  }
}
"""
(pkg_dir / "NashiraWidgetBridge.java").write_text(widget_bridge_java, encoding="utf-8")

# Write native NashiraBiometricBridge.java using official AndroidX BiometricPrompt
biometric_bridge_java = r"""package com.nashira.fsw;

import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.fragment.app.FragmentActivity;
import java.util.concurrent.Executor;

public class NashiraBiometricBridge {
  private final FragmentActivity activity;
  private final WebView webView;
  private final Handler mainHandler = new Handler(Looper.getMainLooper());

  public NashiraBiometricBridge(FragmentActivity activity, WebView webView) {
    this.activity = activity;
    this.webView = webView;
  }

  private static String escapeJson(String input) {
    if (input == null) return "";
    return input.replace("\\", "\\\\").replace("'", "\\'").replace("\"", "\\\"").replace("\n", " ").replace("\r", " ");
  }

  private void emitResult(String jsonPayload) {
    final String js = "window.dispatchEvent(new CustomEvent('nashira-native-biometric',{detail:" + jsonPayload + "}));";
    mainHandler.post(() -> {
      if (webView != null) {
        webView.evaluateJavascript(js, null);
      }
    });
  }

  @JavascriptInterface
  public String getAvailabilityStatus() {
    try {
      BiometricManager manager = BiometricManager.from(activity);
      int result = manager.canAuthenticate(
          BiometricManager.Authenticators.BIOMETRIC_STRONG
              | BiometricManager.Authenticators.BIOMETRIC_WEAK
      );
      if (result == BiometricManager.BIOMETRIC_SUCCESS) {
        return "available";
      }
      if (result == BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED) {
        return "not-enrolled";
      }
      if (result == BiometricManager.BIOMETRIC_ERROR_NO_HARDWARE
          || result == BiometricManager.BIOMETRIC_ERROR_UNSUPPORTED) {
        return "no-hardware";
      }
      return "unavailable";
    } catch (Throwable ignored) {
      return "unavailable";
    }
  }

  @JavascriptInterface
  public boolean isAvailable() {
    return "available".equals(getAvailabilityStatus());
  }

  @JavascriptInterface
  public void verifyIdentity(final String title, final String subtitle, final String cancelLabel) {
    mainHandler.post(() -> {
      try {
        if (!isAvailable()) {
          emitResult("{\"ok\":false,\"cancelled\":false,\"message\":\"Biometrik tidak tersedia atau belum terdaftar di perangkat ini.\"}");
          return;
        }
        Executor executor = ContextCompat.getMainExecutor(activity);
        BiometricPrompt prompt = new BiometricPrompt(activity, executor, new BiometricPrompt.AuthenticationCallback() {
          @Override
          public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
            super.onAuthenticationSucceeded(result);
            emitResult("{\"ok\":true,\"cancelled\":false,\"message\":\"Verifikasi biometrik berhasil.\"}");
          }

          @Override
          public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) {
            super.onAuthenticationError(errorCode, errString);
            boolean cancelled = errorCode == BiometricPrompt.ERROR_NEGATIVE_BUTTON
                || errorCode == BiometricPrompt.ERROR_USER_CANCELED
                || errorCode == BiometricPrompt.ERROR_CANCELED;
            String msg = cancelled ? "Verifikasi biometrik dibatalkan." : String.valueOf(errString);
            emitResult("{\"ok\":false,\"cancelled\":" + cancelled + ",\"errorCode\":" + errorCode + ",\"message\":\"" + escapeJson(msg) + "\"}");
          }

          @Override
          public void onAuthenticationFailed() {
            super.onAuthenticationFailed();
          }
        });

        BiometricPrompt.PromptInfo.Builder info = new BiometricPrompt.PromptInfo.Builder()
            .setTitle(title != null && !title.isEmpty() ? title : "Verifikasi Identitas")
            .setSubtitle(subtitle != null && !subtitle.isEmpty() ? subtitle : "Pindai sidik jari atau wajah untuk melanjutkan")
            .setNegativeButtonText(cancelLabel != null && !cancelLabel.isEmpty() ? cancelLabel : "Batal")
            .setAllowedAuthenticators(
                BiometricManager.Authenticators.BIOMETRIC_STRONG
                    | BiometricManager.Authenticators.BIOMETRIC_WEAK
            );

        prompt.authenticate(info.build());
      } catch (Throwable ex) {
        emitResult("{\"ok\":false,\"cancelled\":false,\"message\":\"" + escapeJson(ex.getMessage()) + "\"}");
      }
    });
  }
}
"""
(pkg_dir / "NashiraBiometricBridge.java").write_text(biometric_bridge_java, encoding="utf-8")

# Write native NashiraCompassBridge.java using Android Rotation Vector sensor (fused gyro+accel+mag)
compass_bridge_java = r"""package com.nashira.fsw;

import android.app.Activity;
import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Handler;
import android.os.Looper;
import android.view.Surface;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.util.Locale;

public class NashiraCompassBridge implements SensorEventListener {
  private final Activity activity;
  private final WebView webView;
  private final SensorManager sensorManager;
  private final Sensor rotationSensor;
  private final Handler mainHandler = new Handler(Looper.getMainLooper());
  private final float[] rotationMatrix = new float[9];
  private final float[] remappedMatrix = new float[9];
  private final float[] orientation = new float[3];
  private volatile boolean listening = false;
  private volatile int lastAccuracy = SensorManager.SENSOR_STATUS_ACCURACY_MEDIUM;
  private volatile long lastEmitAt = 0L;

  public NashiraCompassBridge(Activity activity, WebView webView) {
    this.activity = activity;
    this.webView = webView;
    this.sensorManager = (SensorManager) activity.getSystemService(Context.SENSOR_SERVICE);
    Sensor primary = sensorManager != null
        ? sensorManager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR)
        : null;
    if (primary == null && sensorManager != null) {
      primary = sensorManager.getDefaultSensor(Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR);
    }
    this.rotationSensor = primary;
  }

  @JavascriptInterface
  public boolean isAvailable() {
    return sensorManager != null && rotationSensor != null;
  }

  @JavascriptInterface
  public void start() {
    mainHandler.post(() -> {
      if (!isAvailable() || listening) return;
      try {
        sensorManager.registerListener(this, rotationSensor, SensorManager.SENSOR_DELAY_UI);
        listening = true;
      } catch (Throwable ignored) {
        listening = false;
      }
    });
  }

  @JavascriptInterface
  public void stop() {
    mainHandler.post(this::pauseFromLifecycle);
  }

  public void pauseFromLifecycle() {
    if (!listening || sensorManager == null) return;
    try {
      sensorManager.unregisterListener(this);
    } catch (Throwable ignored) {}
    listening = false;
  }

  @Override
  public void onAccuracyChanged(Sensor sensor, int accuracy) {
    lastAccuracy = accuracy;
  }

  @Override
  @SuppressWarnings("deprecation")
  public void onSensorChanged(SensorEvent event) {
    if (event == null || event.values == null || event.values.length < 3) return;
    long now = System.currentTimeMillis();
    if (now - lastEmitAt < 40L) return;
    lastEmitAt = now;

    try {
      SensorManager.getRotationMatrixFromVector(rotationMatrix, event.values);
      int rotation = Surface.ROTATION_0;
      WindowManager wm = (WindowManager) activity.getSystemService(Context.WINDOW_SERVICE);
      if (wm != null && wm.getDefaultDisplay() != null) {
        rotation = wm.getDefaultDisplay().getRotation();
      }

      float[] activeMatrix = rotationMatrix;
      if (rotation == Surface.ROTATION_90) {
        SensorManager.remapCoordinateSystem(rotationMatrix, SensorManager.AXIS_Y, SensorManager.AXIS_MINUS_X, remappedMatrix);
        activeMatrix = remappedMatrix;
      } else if (rotation == Surface.ROTATION_180) {
        SensorManager.remapCoordinateSystem(rotationMatrix, SensorManager.AXIS_MINUS_X, SensorManager.AXIS_MINUS_Y, remappedMatrix);
        activeMatrix = remappedMatrix;
      } else if (rotation == Surface.ROTATION_270) {
        SensorManager.remapCoordinateSystem(rotationMatrix, SensorManager.AXIS_MINUS_Y, SensorManager.AXIS_X, remappedMatrix);
        activeMatrix = remappedMatrix;
      }

      SensorManager.getOrientation(activeMatrix, orientation);
      double azimuth = (Math.toDegrees(orientation[0]) + 360.0) % 360.0;
      double pitchDeg = Math.toDegrees(orientation[1]);
      double rollDeg = Math.toDegrees(orientation[2]);

      final String js = String.format(
          Locale.US,
          "window.dispatchEvent(new CustomEvent('nashira-native-compass',{detail:{azimuth:%.2f,pitchDeg:%.2f,rollDeg:%.2f,accuracy:%d,source:'native-rotation-vector'}}));",
          azimuth,
          pitchDeg,
          rollDeg,
          lastAccuracy
      );
      mainHandler.post(() -> {
        if (webView != null && listening) {
          webView.evaluateJavascript(js, null);
        }
      });
    } catch (Throwable ignored) {}
  }
}
"""
(pkg_dir / "NashiraCompassBridge.java").write_text(compass_bridge_java, encoding="utf-8")

# Ensure safe R8/ProGuard keep rules for BiometricPrompt & JS bridges
proguard_path = Path("android/app/proguard-rules.pro")
pg_existing = proguard_path.read_text(encoding="utf-8") if proguard_path.exists() else ""
pg_addition = (
    "\n# NASHIRA Biometric & WebView JS bridge keep rules\n"
    "-keepattributes JavascriptInterface\n"
    "-keepclassmembers class com.nashira.fsw.** { @android.webkit.JavascriptInterface <methods>; }\n"
    "-keep class androidx.biometric.** { *; }\n"
    "-dontwarn androidx.biometric.**\n"
)
if "Nashira Biometric" not in pg_existing and "NASHIRA Biometric" not in pg_existing:
    proguard_path.write_text(pg_existing + pg_addition, encoding="utf-8")
