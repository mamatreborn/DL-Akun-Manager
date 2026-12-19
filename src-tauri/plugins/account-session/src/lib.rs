#[cfg(mobile)]
use serde::{Deserialize, Serialize};
#[cfg(mobile)]
use tauri::{
  ipc::Channel,
  plugin::{Builder, PluginHandle, TauriPlugin},
  AppHandle, Manager, Runtime,
};

#[cfg(target_os = "ios")]
tauri::ios_plugin_binding!(init_plugin_account_session);

#[cfg(mobile)]
pub struct MobileSessionBridge<R: Runtime>(pub PluginHandle<R>);

// v0.6.8-ID: batas waktu untuk semua panggilan plugin mobile. Sebelumnya
// tidak ada satu pun timeout di sisi Rust — bila thread UI native macet
// (mis. export cookie saat WebView sibuk), turn grup menggantung tanpa batas
// dan pesan stuck. Timeout per metode: operasi yang menunggu pengguna
// (QR/login/unduh APK) diberi batas panjang, bukan tanpa batas.
#[cfg(mobile)]
trait PluginCallTimeout: std::future::Future {
  async fn with_timeout(self, secs: u64, method: &str) -> Result<Self::Output, String>
  where
    Self: Sized,
  {
    tokio::time::timeout(std::time::Duration::from_secs(secs), self)
      .await
      .map_err(|_| {
        format!("Operasi {method} kehabisan waktu ({secs} dtk) — coba lagi.")
      })
  }
}

#[cfg(mobile)]
impl<F: std::future::Future> PluginCallTimeout for F {}

#[cfg(mobile)]
fn plugin_timeout_secs(method: &str) -> u64 {
  match method {
    "exportProfileCookies" => 20,
    "fetchText" | "httpRequest" => 75,
    "openAccountSession" => 60,
    "importProfileCookies" | "deleteProfile" => 60,
    "saveToDownloads" => 120,
    "scanQrCode" => 300,
    "authenticateWebSession" => 600,
    "downloadAndInstallApk" => 900,
    _ => 30,
  }
}

#[cfg(mobile)]
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SwitchableAccount {
  pub provider_id: String,
  pub uuid: String,
  pub alias: String,
}

#[cfg(mobile)]
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OpenMobileAccountPayload {
  pub provider_id: String,
  pub provider_name: String,
  pub uuid: String,
  pub alias: String,
  pub auto_alias: bool,
  pub entry_url: String,
  pub allowed_hosts: Vec<String>,
  pub proxy_url: Option<String>,
  pub timezone: Option<String>,
  pub timezone_init_script: Option<String>,
  pub switch_seq: u64,
  pub view_instance_id: u64,
  pub is_cold_start: bool,
  // v0.6.4-ID: daftar akun untuk dialog Ganti Akun di webview native.
  pub switchable_accounts: Vec<SwitchableAccount>,
}

#[cfg(mobile)]
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MobileCapabilitiesResponse {
  pub multi_profile_supported: bool,
  pub profile_names: Vec<String>,
}

#[cfg(mobile)]
#[derive(Debug, Clone, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum MobileSessionEvent {
  #[serde(rename_all = "camelCase")]
  PageCommitVisible {
    provider_id: String,
    uuid: String,
    switch_seq: u64,
    view_instance_id: u64,
    url: String,
  },
  #[serde(rename_all = "camelCase")]
  IdentityDetected {
    provider_id: String,
    uuid: String,
    switch_seq: u64,
    view_instance_id: u64,
    identity: String,
    #[serde(default)]
    avatar_url: Option<String>,
    #[serde(default)]
    quota_text: Option<String>,
    #[serde(default)]
    quota_percent: Option<u8>,
    #[serde(default)]
    quota_detail_json: Option<String>,
  },
  #[serde(rename_all = "camelCase")]
  SessionFailed {
    switch_seq: u64,
    view_instance_id: u64,
    reason: String,
  },
  #[serde(rename_all = "camelCase")]
  ActivityClosed {
    switch_seq: u64,
    view_instance_id: u64,
  },
  #[serde(rename_all = "camelCase")]
  ExternalAuthUnavailable {
    switch_seq: u64,
    view_instance_id: u64,
    reason: String,
    #[serde(default)]
    url: Option<String>,
  },
  #[serde(rename_all = "camelCase")]
  OAuthCallback {
    url: String,
  },
  #[serde(rename_all = "camelCase")]
  RecreateRequested {
    previous_switch_seq: u64,
  },
  #[serde(rename_all = "camelCase")]
  UpdateProgress {
    stage: String,
    downloaded: u64,
    #[serde(default)]
    total: Option<u64>,
    #[serde(default)]
    percent: Option<u8>,
    message: String,
  },
  #[serde(rename_all = "camelCase")]
  SessionLoggedOut {
    provider_id: String,
    uuid: String,
    switch_seq: u64,
    view_instance_id: u64,
  },
  // v0.6.4-ID: pengguna memilih akun lain di dialog Ganti Akun webview native.
  #[serde(rename_all = "camelCase")]
  SwitchAccountRequested {
    provider_id: String,
    uuid: String,
    switch_seq: u64,
    view_instance_id: u64,
  },
}

#[cfg(mobile)]
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MobileFetchTextResponse {
  pub status: u16,
  pub body: String,
}

#[cfg(target_os = "android")]
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AndroidInstallApkResponse {
  pub status: String,
  pub message: String,
}

#[cfg(mobile)]
pub fn init<R: Runtime>() -> TauriPlugin<R> {
  Builder::new("account-session")
    .setup(|app, api| {
      #[cfg(target_os = "android")]
      let handle =
        api.register_android_plugin("com.dl.akunmanager", "AccountSessionPlugin")?;
      #[cfg(target_os = "ios")]
      let handle = api.register_ios_plugin(init_plugin_account_session)?;
      app.manage(MobileSessionBridge(handle));
      Ok(())
    })
    .build()
}

#[cfg(mobile)]
pub async fn subscribe_events(
  app: &AppHandle,
  channel: Channel<serde_json::Value>,
) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>(
      "subscribeEvents",
      serde_json::json!({ "channel": channel }),
    )
    .with_timeout(plugin_timeout_secs("subscribeEvents"), "subscribeEvents").await?
    .map(|_| ())
    .map_err(|e| e.to_string())
}

#[cfg(mobile)]
pub async fn set_ui_language(app: &AppHandle, language: &str) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>(
      "setUiLanguage",
      serde_json::json!({ "language": language, "english": language == "en" }),
    )
    .with_timeout(plugin_timeout_secs("setUiLanguage"), "setUiLanguage").await?
    .map(|_| ())
    .map_err(|err| err.to_string())
}

#[cfg(mobile)]
pub async fn set_status_bar_appearance(app: &AppHandle, dark: bool) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>(
      "setStatusBarAppearance",
      serde_json::json!({ "dark": dark }),
    )
    .with_timeout(plugin_timeout_secs("setStatusBarAppearance"), "setStatusBarAppearance").await?
    .map(|_| ())
    .map_err(|err| err.to_string())
}

#[cfg(mobile)]
pub async fn check_capabilities(app: &AppHandle) -> Result<MobileCapabilitiesResponse, String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async("checkCapabilities", serde_json::json!({}))
    .with_timeout(plugin_timeout_secs("checkCapabilities"), "checkCapabilities").await?
    .map_err(|e| e.to_string())
}

// v0.6.4-ID-fix5: simpan file ke folder Unduhan publik Android lewat
// MediaStore (metode Kotlin `saveToDownloads`). Hanya Android — iOS dan
// desktop tetap memakai tulis langsung ke folder Download.
#[cfg(target_os = "android")]
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveToDownloadsResponse {
  pub path: String,
}

#[cfg(target_os = "android")]
pub async fn save_to_downloads(
  app: &AppHandle,
  source_path: &str,
  file_name: &str,
  mime_type: &str,
) -> Result<String, String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  let res: SaveToDownloadsResponse = bridge
    .0
    .run_mobile_plugin_async(
      "saveToDownloads",
      serde_json::json!({ "sourcePath": source_path, "fileName": file_name, "mimeType": mime_type }),
    )
    .with_timeout(plugin_timeout_secs("saveToDownloads"), "saveToDownloads").await?
    .map_err(|e| e.to_string())?;
  Ok(res.path)
}

#[cfg(mobile)]
pub async fn open_account_session(
  app: &AppHandle,
  payload: OpenMobileAccountPayload,
) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>("openAccountSession", payload)
    .with_timeout(plugin_timeout_secs("openAccountSession"), "openAccountSession").await?
    .map(|_| ())
    .map_err(|e| e.to_string())
}

#[cfg(mobile)]
pub async fn update_account_title(
  app: &AppHandle,
  switch_seq: u64,
  title: &str,
) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>(
      "updateAccountTitle",
      serde_json::json!({ "switchSeq": switch_seq, "title": title }),
    )
    .with_timeout(plugin_timeout_secs("updateAccountTitle"), "updateAccountTitle").await?
    .map(|_| ())
    .map_err(|e| e.to_string())
}

#[cfg(mobile)]
pub async fn close_active_session(app: &AppHandle, switch_seq: u64) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>(
      "closeActiveSession",
      serde_json::json!({ "switchSeq": switch_seq }),
    )
    .with_timeout(plugin_timeout_secs("closeActiveSession"), "closeActiveSession").await?
    .map(|_| ())
    .map_err(|e| e.to_string())
}

#[cfg(mobile)]
pub async fn set_app_lock_state(
  app: &AppHandle,
  enabled: bool,
  auto_lock: &str,
) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>(
      "setAppLockState",
      serde_json::json!({ "enabled": enabled, "autoLock": auto_lock }),
    )
    .with_timeout(plugin_timeout_secs("setAppLockState"), "setAppLockState").await?
    .map(|_| ())
    .map_err(|e| e.to_string())
}

// v0.7.15: cermin 🛡️ Wajib VPN/Proxy ke lapisan native Android.
// Activity akun yang uuid-nya terblokir menutup diri dan halaman
// parkirnya dibuang; status disimpan di SharedPreferences agar tetap
// berlaku saat proses dibuat ulang. iOS tidak mengimplementasikan
// metode ini (tidak ada activity terpisah) — pemanggil mengabaikan
// errornya dan gerbang Rust/frontend tetap berlaku di sana.
#[cfg(mobile)]
pub async fn set_kill_switch_state(
  app: &AppHandle,
  enabled: bool,
  blocked_uuids: &[String],
) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>(
      "setKillSwitchState",
      serde_json::json!({ "enabled": enabled, "blockedUuids": blocked_uuids }),
    )
    .with_timeout(plugin_timeout_secs("setKillSwitchState"), "setKillSwitchState").await?
    .map(|_| ())
    .map_err(|e| e.to_string())
}

#[cfg(mobile)]
pub async fn delete_profile(app: &AppHandle, uuid: &str) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>(
      "deleteProfile",
      serde_json::json!({ "uuid": uuid }),
    )
    .with_timeout(plugin_timeout_secs("deleteProfile"), "deleteProfile").await?
    .map(|_| ())
    .map_err(|e| e.to_string())
}

#[cfg(mobile)]
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MobileImportedCookie {
  pub name: String,
  pub value: String,
  pub domain: String,
  pub path: String,
  pub secure: bool,
  pub http_only: bool,
  pub same_site: Option<String>,
  pub max_age_secs: Option<i64>,
}

#[cfg(mobile)]
pub async fn copy_profile_cookie(
  app: &AppHandle,
  uuid: &str,
  url: &str,
  text: Option<String>,
) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>(
      "copyProfileCookie",
      serde_json::json!({ "uuid": uuid, "url": url, "text": text }),
    )
    .with_timeout(plugin_timeout_secs("copyProfileCookie"), "copyProfileCookie").await?
    .map(|_| ())
    .map_err(|e| e.to_string())
}

#[cfg(mobile)]
pub async fn import_profile_cookies(
  app: &AppHandle,
  uuid: &str,
  url: &str,
  cookies: Vec<String>,
  cookie_specs: Vec<MobileImportedCookie>,
) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>(
      "importProfileCookies",
      serde_json::json!({
        "uuid": uuid,
        "url": url,
        "cookies": cookies,
        "cookieSpecs": cookie_specs,
      }),
    )
    .with_timeout(plugin_timeout_secs("importProfileCookies"), "importProfileCookies").await?
    .map(|_| ())
    .map_err(|e| e.to_string())
}

#[cfg(mobile)]
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MobileExportedCookie {
  pub name: String,
  pub value: String,
  pub domain: String,
  pub path: String,
  pub secure: bool,
  pub http_only: bool,
  pub same_site: Option<String>,
  pub max_age_secs: Option<i64>,
}

#[cfg(mobile)]
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct MobileExportCookiesResponse {
  cookies: Vec<MobileExportedCookie>,
}

#[cfg(mobile)]
pub async fn export_profile_cookies(
  app: &AppHandle,
  uuid: &str,
  allowed_hosts: Vec<String>,
  urls: Vec<String>,
) -> Result<Vec<MobileExportedCookie>, String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  let resp: MobileExportCookiesResponse = bridge
    .0
    .run_mobile_plugin_async(
      "exportProfileCookies",
      serde_json::json!({ "uuid": uuid, "allowedHosts": allowed_hosts, "urls": urls }),
    )
    .with_timeout(plugin_timeout_secs("exportProfileCookies"), "exportProfileCookies").await?
    .map_err(|e| e.to_string())?;
  Ok(resp.cookies)
}

#[cfg(mobile)]
pub async fn open_external_url(app: &AppHandle, url: &str) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>(
      "openExternalUrl",
      serde_json::json!({ "url": url }),
    )
    .with_timeout(plugin_timeout_secs("openExternalUrl"), "openExternalUrl").await?
    .map(|_| ())
    .map_err(|e| e.to_string())
}

#[cfg(target_os = "android")]
pub async fn open_auth_tab(app: &AppHandle, url: &str) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>(
      "openAuthTab",
      serde_json::json!({ "url": url }),
    )
    .with_timeout(plugin_timeout_secs("openAuthTab"), "openAuthTab").await?
    .map(|_| ())
    .map_err(|e| e.to_string())
}

// v0.6.7-ID: browser di dalam aplikasi — WebView milik aplikasi (Android:
// BrowserActivity; iOS: BrowserViewController), bukan Custom Tabs/Safari.
#[cfg(any(target_os = "android", target_os = "ios"))]
pub async fn open_browser_webview(app: &AppHandle, url: &str) -> Result<(), String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async::<serde_json::Value>(
      "openBrowserWebView",
      serde_json::json!({ "url": url }),
    )
    .with_timeout(plugin_timeout_secs("openBrowserWebView"), "openBrowserWebView").await?
    .map(|_| ())
    .map_err(|e| e.to_string())
}

#[cfg(target_os = "ios")]
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct MobileWebAuthResponse {
  callback_url: String,
}

#[cfg(target_os = "ios")]
pub async fn authenticate_web_session(
  app: &AppHandle,
  url: &str,
  callback_scheme: &str,
  ephemeral: bool,
) -> Result<String, String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  let resp: MobileWebAuthResponse = bridge
    .0
    .run_mobile_plugin_async(
      "authenticateWebSession",
      serde_json::json!({
        "url": url,
        "callbackScheme": callback_scheme,
        "ephemeral": ephemeral,
      }),
    )
    .with_timeout(plugin_timeout_secs("authenticateWebSession"), "authenticateWebSession").await?
    .map_err(|e| e.to_string())?;
  Ok(resp.callback_url)
}

#[cfg(mobile)]
pub async fn fetch_text(
  app: &AppHandle,
  url: &str,
  user_agent: &str,
  accept: Option<&str>,
) -> Result<MobileFetchTextResponse, String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async(
      "fetchText",
      serde_json::json!({
        "url": url,
        "userAgent": user_agent,
        "accept": accept,
      }),
    )
    .with_timeout(plugin_timeout_secs("fetchText"), "fetchText").await?
    .map_err(|e| e.to_string())
}

#[cfg(mobile)]
pub async fn http_request(
  app: &AppHandle,
  method: &str,
  url: &str,
  headers: std::collections::HashMap<String, String>,
  body: Option<String>,
) -> Result<MobileFetchTextResponse, String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async(
      "httpRequest",
      serde_json::json!({
        "method": method,
        "url": url,
        "headers": headers,
        "body": body,
      }),
    )
    .with_timeout(plugin_timeout_secs("httpRequest"), "httpRequest").await?
    .map_err(|e| e.to_string())
}

#[cfg(mobile)]
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MobileScanQrResponse {
  pub content: String,
  pub cancelled: bool,
}

#[cfg(mobile)]
pub async fn scan_qr_code(app: &AppHandle) -> Result<MobileScanQrResponse, String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async("scanQrCode", serde_json::json!({}))
    .with_timeout(plugin_timeout_secs("scanQrCode"), "scanQrCode").await?
    .map_err(|e| e.to_string())
}

#[cfg(target_os = "android")]
pub async fn download_and_install_apk(
  app: &AppHandle,
  url: &str,
  sha256: Option<&str>,
  filename: &str,
  user_agent: &str,
) -> Result<AndroidInstallApkResponse, String> {
  let bridge = app.state::<MobileSessionBridge<tauri::Wry>>();
  bridge
    .0
    .run_mobile_plugin_async(
      "downloadAndInstallApk",
      serde_json::json!({
        "url": url,
        "sha256": sha256,
        "filename": filename,
        "userAgent": user_agent,
      }),
    )
    .with_timeout(plugin_timeout_secs("downloadAndInstallApk"), "downloadAndInstallApk").await?
    .map_err(|e| e.to_string())
}
