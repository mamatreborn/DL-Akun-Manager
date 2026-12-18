// Kontrol Desktop: screenshot layar utama + simulasi mouse/keyboard untuk
// fitur agen AI. Desktop saja (Windows/macOS/Linux); di Android/iOS semua
// perintah mengembalikan error jujur "tidak tersedia".
//
// Mesin: enigo (input) + xcap (screenshot) + image (resize/encode JPEG),
// ketiganya hanya ditarik pada target desktop (lihat Cargo.toml).
// Screenshot hanya hidup di memori sebagai data URL, tidak pernah ditulis
// ke disk. Multi-monitor: versi dasar ini hanya layar utama (primary).

use serde::{Deserialize, Serialize};
#[cfg(desktop)]
use std::sync::atomic::{AtomicBool, Ordering};
#[cfg(desktop)]
use tauri::AppHandle;

const UNAVAILABLE: &str = "Kontrol Desktop tidak tersedia di perangkat ini";

#[cfg(any(desktop, test))]
const MAX_SCREENSHOT_WIDTH: u32 = 1600;
#[cfg(any(desktop, test))]
const MAX_TEXT_CHARS: usize = 2000;
#[cfg(any(desktop, test))]
const MAX_SCROLL_AMOUNT: i32 = 20;

// ---------------------------------------------------------------------------
// Bentuk data kontrak frontend (camelCase persis seperti yang dipakai UI)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DesktopControlStatus {
  pub available: bool,
  pub platform: String,
  pub active_window_title: Option<String>,
  pub active_process: Option<String>,
  pub note: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DesktopScreenshot {
  pub data_url: String,
  pub width: u32,
  pub height: u32,
  pub original_width: u32,
  pub original_height: u32,
  pub active_window_title: Option<String>,
  pub active_process: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DesktopAction {
  #[serde(rename = "type")]
  pub action_type: String,
  pub x: Option<i32>,
  pub y: Option<i32>,
  pub text: Option<String>,
  pub key: Option<String>,
  pub direction: Option<String>,
  pub amount: Option<i32>,
  pub screenshot_width: i32,
  pub screenshot_height: i32,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DesktopActionRequest {
  pub action: DesktopAction,
  #[serde(default)]
  pub blocklist: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DesktopActionResult {
  pub ok: bool,
  pub blocked: bool,
  pub message: String,
  pub active_window_title: Option<String>,
  pub active_process: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DesktopEmergencyResult {
  pub ok: bool,
  pub message: String,
}

// ---------------------------------------------------------------------------
// Logika murni (tanpa display; diuji unit test, dipakai jalur desktop)
// ---------------------------------------------------------------------------

/// Petakan satu sumbu koordinat piksel screenshot ke piksel layar asli.
/// Mengembalikan None bila koordinat di luar batas screenshot atau ukuran
/// tidak masuk akal. Memakai titik tengah piksel agar tepi kanan/bawah
/// tidak melompat keluar layar.
#[cfg(any(desktop, test))]
fn map_coordinate(value: i32, screenshot_dim: i32, screen_dim: i32) -> Option<i32> {
  if screenshot_dim <= 0 || screen_dim <= 0 || value < 0 || value >= screenshot_dim {
    return None;
  }
  let mapped = ((2 * i64::from(value) + 1) * i64::from(screen_dim)) / (2 * i64::from(screenshot_dim));
  Some((mapped as i32).clamp(0, screen_dim - 1))
}

/// Cocokkan blocklist (substring, tidak peka huruf besar/kecil) terhadap
/// judul jendela aktif ATAU nama proses. Mengembalikan entri yang cocok.
#[cfg(any(desktop, test))]
fn blocklist_match(
  blocklist: &[String],
  title: Option<&str>,
  process: Option<&str>,
) -> Option<String> {
  let title_lc = title.unwrap_or_default().to_lowercase();
  let process_lc = process.unwrap_or_default().to_lowercase();
  for entry in blocklist {
    let needle = entry.trim().to_lowercase();
    if needle.is_empty() {
      continue;
    }
    if (!title_lc.is_empty() && title_lc.contains(&needle))
      || (!process_lc.is_empty() && process_lc.contains(&needle))
    {
      return Some(entry.trim().to_string());
    }
  }
  None
}

#[cfg(any(desktop, test))]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Modifier {
  Ctrl,
  Alt,
  Shift,
  Meta,
}

#[cfg(any(desktop, test))]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum NamedKey {
  Enter,
  Tab,
  Escape,
  Backspace,
  Delete,
  Space,
  Up,
  Down,
  Left,
  Right,
  Home,
  End,
  PageUp,
  PageDown,
  F(u8),
}

#[cfg(any(desktop, test))]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum ParsedKey {
  Named(NamedKey),
  Char(char),
}

#[cfg(any(desktop, test))]
#[derive(Debug, Clone, PartialEq, Eq)]
struct KeyCombo {
  modifiers: Vec<Modifier>,
  key: ParsedKey,
}

/// Parse kombinasi tombol dari daftar putih, mis. "Enter", "Ctrl+C",
/// "Alt+Tab", "Shift+F5", "Cmd+V". Modifier hanya boleh di depan, tepat
/// satu tombol utama di akhir (nama tombol putih atau satu huruf/angka).
#[cfg(any(desktop, test))]
fn parse_key_combo(raw: &str) -> Result<KeyCombo, String> {
  let parts: Vec<&str> = raw.split('+').map(str::trim).collect();
  if parts.is_empty() || parts.len() > 4 || parts.iter().any(|p| p.is_empty()) {
    return Err(format!("Kombinasi tombol tidak valid: {raw:?}"));
  }
  let mut modifiers: Vec<Modifier> = Vec::new();
  for part in &parts[..parts.len() - 1] {
    let modifier = match part.to_lowercase().as_str() {
      "ctrl" | "control" => Modifier::Ctrl,
      "alt" | "option" => Modifier::Alt,
      "shift" => Modifier::Shift,
      "cmd" | "command" | "meta" | "super" | "win" | "windows" => Modifier::Meta,
      _ => return Err(format!("Modifier tidak dikenal: {part:?}")),
    };
    if modifiers.contains(&modifier) {
      return Err(format!("Modifier ganda dalam kombinasi: {raw:?}"));
    }
    modifiers.push(modifier);
  }
  let last = parts[parts.len() - 1];
  let key = match last.to_lowercase().as_str() {
    "enter" | "return" => ParsedKey::Named(NamedKey::Enter),
    "tab" => ParsedKey::Named(NamedKey::Tab),
    "escape" | "esc" => ParsedKey::Named(NamedKey::Escape),
    "backspace" => ParsedKey::Named(NamedKey::Backspace),
    "delete" | "del" => ParsedKey::Named(NamedKey::Delete),
    "space" => ParsedKey::Named(NamedKey::Space),
    "up" | "arrowup" | "uparrow" => ParsedKey::Named(NamedKey::Up),
    "down" | "arrowdown" | "downarrow" => ParsedKey::Named(NamedKey::Down),
    "left" | "arrowleft" | "leftarrow" => ParsedKey::Named(NamedKey::Left),
    "right" | "arrowright" | "rightarrow" => ParsedKey::Named(NamedKey::Right),
    "home" => ParsedKey::Named(NamedKey::Home),
    "end" => ParsedKey::Named(NamedKey::End),
    "pageup" | "pgup" => ParsedKey::Named(NamedKey::PageUp),
    "pagedown" | "pgdn" => ParsedKey::Named(NamedKey::PageDown),
    other => {
      if let Some(num) = other.strip_prefix('f') {
        if let Ok(n) = num.parse::<u8>() {
          if (1..=12).contains(&n) {
            return Ok(KeyCombo {
              modifiers,
              key: ParsedKey::Named(NamedKey::F(n)),
            });
          }
        }
      }
      let mut chars = other.chars();
      match (chars.next(), chars.next()) {
        (Some(c), None) if c.is_ascii_alphanumeric() => {
          ParsedKey::Char(c.to_ascii_lowercase())
        }
        _ => return Err(format!("Tombol tidak ada di daftar putih: {last:?}")),
      }
    }
  };
  Ok(KeyCombo { modifiers, key })
}

#[cfg(any(desktop, test))]
fn validate_text(text: &str) -> Result<(), String> {
  if text.is_empty() {
    return Err("Teks kosong".to_string());
  }
  if text.chars().count() > MAX_TEXT_CHARS {
    return Err(format!(
      "Teks terlalu panjang (maks {MAX_TEXT_CHARS} karakter)"
    ));
  }
  Ok(())
}

#[cfg(any(desktop, test))]
fn validate_scroll(direction: Option<&str>, amount: Option<i32>) -> Result<i32, String> {
  let amount = amount.unwrap_or(3);
  if !(1..=MAX_SCROLL_AMOUNT).contains(&amount) {
    return Err(format!(
      "Jumlah scroll harus 1..={MAX_SCROLL_AMOUNT}, diterima {amount}"
    ));
  }
  // enigo: positif = scroll ke bawah, negatif = ke atas.
  match direction.map(str::trim) {
    Some("down") => Ok(amount),
    Some("up") => Ok(-amount),
    _ => Err("Arah scroll harus \"up\" atau \"down\"".to_string()),
  }
}

// ---------------------------------------------------------------------------
// Jendela aktif (judul + proses) untuk blocklist
// ---------------------------------------------------------------------------

#[cfg(desktop)]
struct ActiveWindow {
  title: Option<String>,
  process: Option<String>,
}

#[cfg(desktop)]
fn non_empty(value: String) -> Option<String> {
  let trimmed = value.trim().to_string();
  if trimmed.is_empty() {
    None
  } else {
    Some(trimmed)
  }
}

/// Jendela terfokus menurut xcap (Linux X11: _NET_ACTIVE_WINDOW; macOS:
/// aplikasi frontmost). Dipakai di Linux, dan di macOS hanya untuk judul
/// (judul butuh izin Screen Recording, bisa kosong).
#[cfg(all(desktop, not(windows)))]
fn active_window_xcap() -> ActiveWindow {
  let empty = ActiveWindow {
    title: None,
    process: None,
  };
  let Ok(windows) = xcap::Window::all() else {
    return empty;
  };
  for window in windows {
    if window.is_focused().unwrap_or(false) {
      return ActiveWindow {
        title: window.title().ok().and_then(non_empty),
        process: window.app_name().ok().and_then(non_empty),
      };
    }
  }
  empty
}

#[cfg(windows)]
fn active_window() -> ActiveWindow {
  use windows::core::PWSTR;
  use windows::Win32::Foundation::CloseHandle;
  use windows::Win32::System::Threading::{
    OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32,
    PROCESS_QUERY_LIMITED_INFORMATION,
  };
  use windows::Win32::UI::WindowsAndMessaging::{
    GetForegroundWindow, GetWindowTextW, GetWindowThreadProcessId,
  };

  unsafe {
    let hwnd = GetForegroundWindow();
    if hwnd.is_invalid() {
      return ActiveWindow {
        title: None,
        process: None,
      };
    }
    let mut title_buf = [0u16; 512];
    let title_len = GetWindowTextW(hwnd, &mut title_buf);
    let title = if title_len > 0 {
      non_empty(String::from_utf16_lossy(
        &title_buf[..title_len as usize],
      ))
    } else {
      None
    };

    let mut pid: u32 = 0;
    GetWindowThreadProcessId(hwnd, Some(&mut pid));
    let mut process = None;
    if pid != 0 {
      if let Ok(handle) = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) {
        let mut path_buf = [0u16; 1024];
        let mut size = path_buf.len() as u32;
        let ok = QueryFullProcessImageNameW(
          handle,
          PROCESS_NAME_WIN32,
          PWSTR(path_buf.as_mut_ptr()),
          &mut size,
        )
        .is_ok();
        let _ = CloseHandle(handle);
        if ok {
          let end = path_buf
            .iter()
            .position(|&c| c == 0)
            .unwrap_or(size as usize)
            .min(size as usize);
          let full = String::from_utf16_lossy(&path_buf[..end]);
          process = full
            .rsplit(['\\', '/'])
            .next()
            .map(str::to_string)
            .and_then(non_empty);
        }
      }
    }
    ActiveWindow { title, process }
  }
}

#[cfg(target_os = "macos")]
fn active_window() -> ActiveWindow {
  // Proses dari NSWorkspace (selalu tersedia, tanpa izin khusus); judul
  // dicoba dari xcap (butuh izin Screen Recording, jujur None bila kosong).
  let process = objc2_app_kit::NSWorkspace::sharedWorkspace()
    .frontmostApplication()
    .and_then(|app| {
      app.localizedName()
        .map(|name| name.to_string())
        .and_then(non_empty)
        .or_else(|| {
          app.bundleIdentifier()
            .map(|id| id.to_string())
            .and_then(non_empty)
        })
    });
  let from_xcap = active_window_xcap();
  ActiveWindow {
    title: from_xcap.title,
    process: process.or(from_xcap.process),
  }
}

#[cfg(all(desktop, not(windows), not(target_os = "macos")))]
fn active_window() -> ActiveWindow {
  // Linux: X11 lewat xcap (_NET_ACTIVE_WINDOW). Di Wayland murni daftar
  // jendela biasanya kosong/gagal -> None + catatan jujur di status.
  active_window_xcap()
}

#[cfg(desktop)]
fn platform_note() -> Option<String> {
  #[cfg(windows)]
  {
    Some(
      "Layar utama saja. Catatan: Ctrl+Shift+Esc juga membuka Task Manager Windows."
        .to_string(),
    )
  }
  #[cfg(target_os = "macos")]
  {
    Some(
      "Layar utama saja. Butuh izin Screen Recording (screenshot/judul jendela) dan \
       Accessibility (klik/ketik) di Pengaturan Sistem > Privasi & Keamanan."
        .to_string(),
    )
  }
  #[cfg(all(desktop, not(windows), not(target_os = "macos")))]
  {
    if std::env::var_os("WAYLAND_DISPLAY").is_some() {
      Some(
        "Sesi Wayland: screenshot bisa ditolak portal dan simulasi input X11 \
         mungkin tidak bekerja di jendela Wayland murni. Layar utama saja."
          .to_string(),
      )
    } else {
      Some("Layar utama saja (sesi X11).".to_string())
    }
  }
}

// ---------------------------------------------------------------------------
// Screenshot (memori saja, data URL JPEG lebar maks 1600)
// ---------------------------------------------------------------------------

#[cfg(desktop)]
fn screenshot_impl() -> Result<DesktopScreenshot, String> {
  use base64::Engine;
  use std::io::Cursor;

  let monitors = xcap::Monitor::all()
    .map_err(|e| format!("Gagal membaca daftar monitor: {e}"))?;
  let monitor = monitors
    .iter()
    .find(|m| m.is_primary().unwrap_or(false))
    .or_else(|| monitors.first())
    .ok_or_else(|| "Tidak ada monitor yang terdeteksi".to_string())?;

  let captured = monitor.capture_image().map_err(|e| {
    #[cfg(target_os = "macos")]
    {
      format!(
        "Screenshot gagal: {e}. Periksa izin Screen Recording untuk aplikasi ini \
         di Pengaturan Sistem > Privasi & Keamanan."
      )
    }
    #[cfg(not(target_os = "macos"))]
    {
      format!("Screenshot gagal: {e}")
    }
  })?;

  let original_width = captured.width();
  let original_height = captured.height();
  let resized = if original_width > MAX_SCREENSHOT_WIDTH {
    let new_height = ((u64::from(original_height) * u64::from(MAX_SCREENSHOT_WIDTH))
      / u64::from(original_width.max(1)))
    .max(1) as u32;
    image::imageops::resize(
      &captured,
      MAX_SCREENSHOT_WIDTH,
      new_height,
      image::imageops::FilterType::Triangle,
    )
  } else {
    captured
  };
  let (width, height) = (resized.width(), resized.height());

  // JPEG tidak punya kanal alpha: buang alpha dulu.
  let rgb = image::DynamicImage::ImageRgba8(resized).to_rgb8();
  let mut jpeg: Vec<u8> = Vec::new();
  image::codecs::jpeg::JpegEncoder::new_with_quality(Cursor::new(&mut jpeg), 80)
    .encode_image(&rgb)
    .map_err(|e| format!("Gagal mengenkode screenshot JPEG: {e}"))?;

  let active = active_window();
  Ok(DesktopScreenshot {
    data_url: format!(
      "data:image/jpeg;base64,{}",
      base64::engine::general_purpose::STANDARD.encode(&jpeg)
    ),
    width,
    height,
    original_width,
    original_height,
    active_window_title: active.title,
    active_process: active.process,
  })
}

// ---------------------------------------------------------------------------
// Aksi input (enigo)
// ---------------------------------------------------------------------------

#[cfg(desktop)]
fn enigo_key(key: ParsedKey) -> enigo::Key {
  match key {
    ParsedKey::Char(c) => enigo::Key::Unicode(c),
    ParsedKey::Named(named) => match named {
      NamedKey::Enter => enigo::Key::Return,
      NamedKey::Tab => enigo::Key::Tab,
      NamedKey::Escape => enigo::Key::Escape,
      NamedKey::Backspace => enigo::Key::Backspace,
      NamedKey::Delete => enigo::Key::Delete,
      NamedKey::Space => enigo::Key::Space,
      NamedKey::Up => enigo::Key::UpArrow,
      NamedKey::Down => enigo::Key::DownArrow,
      NamedKey::Left => enigo::Key::LeftArrow,
      NamedKey::Right => enigo::Key::RightArrow,
      NamedKey::Home => enigo::Key::Home,
      NamedKey::End => enigo::Key::End,
      NamedKey::PageUp => enigo::Key::PageUp,
      NamedKey::PageDown => enigo::Key::PageDown,
      NamedKey::F(1) => enigo::Key::F1,
      NamedKey::F(2) => enigo::Key::F2,
      NamedKey::F(3) => enigo::Key::F3,
      NamedKey::F(4) => enigo::Key::F4,
      NamedKey::F(5) => enigo::Key::F5,
      NamedKey::F(6) => enigo::Key::F6,
      NamedKey::F(7) => enigo::Key::F7,
      NamedKey::F(8) => enigo::Key::F8,
      NamedKey::F(9) => enigo::Key::F9,
      NamedKey::F(10) => enigo::Key::F10,
      NamedKey::F(11) => enigo::Key::F11,
      _ => enigo::Key::F12,
    },
  }
}

#[cfg(desktop)]
fn enigo_modifier(modifier: Modifier) -> enigo::Key {
  match modifier {
    Modifier::Ctrl => enigo::Key::Control,
    Modifier::Alt => enigo::Key::Alt,
    Modifier::Shift => enigo::Key::Shift,
    Modifier::Meta => enigo::Key::Meta,
  }
}

#[cfg(desktop)]
fn input_error(context: &str, err: impl std::fmt::Display) -> String {
  #[cfg(target_os = "macos")]
  {
    format!(
      "{context} gagal: {err}. Periksa izin Accessibility untuk aplikasi ini \
       di Pengaturan Sistem > Privasi & Keamanan."
    )
  }
  #[cfg(all(desktop, not(target_os = "macos")))]
  {
    format!("{context} gagal: {err}")
  }
}

#[cfg(desktop)]
fn action_impl(request: DesktopActionRequest) -> DesktopActionResult {
  use enigo::{Axis, Button, Coordinate, Direction, Enigo, Keyboard, Mouse, Settings};

  let active = active_window();
  let result = |ok: bool, blocked: bool, message: String| DesktopActionResult {
    ok,
    blocked,
    message,
    active_window_title: active.title.clone(),
    active_process: active.process.clone(),
  };

  // Blocklist dicek paling dulu: jendela terlarang tidak pernah disentuh,
  // apa pun isi aksinya.
  if let Some(matched) = blocklist_match(
    &request.blocklist,
    active.title.as_deref(),
    active.process.as_deref(),
  ) {
    return result(
      false,
      true,
      format!(
        "Aksi diblokir: jendela aktif cocok dengan blocklist {matched:?} \
         (judul: {:?}, proses: {:?})",
        active.title.as_deref().unwrap_or("-"),
        active.process.as_deref().unwrap_or("-")
      ),
    );
  }

  let action = &request.action;
  let mut enigo = match Enigo::new(&Settings::default()) {
    Ok(enigo) => enigo,
    Err(e) => return result(false, false, input_error("Inisialisasi input", e)),
  };

  // Petakan koordinat screenshot -> layar asli. Ukuran layar asli diambil
  // dari enigo (satuan yang sama dengan move_mouse: piksel fisik Windows/
  // Linux, poin logis macOS) agar klik tepat meski screenshot Retina 2x
  // atau sudah diperkecil ke lebar 1600.
  let map_point = |enigo: &Enigo, x: Option<i32>, y: Option<i32>| -> Result<(i32, i32), String> {
    let (x, y) = match (x, y) {
      (Some(x), Some(y)) => (x, y),
      _ => return Err("Aksi ini butuh koordinat x dan y".to_string()),
    };
    let (screen_w, screen_h) = enigo
      .main_display()
      .map_err(|e| input_error("Membaca ukuran layar", e))?;
    let mapped_x = map_coordinate(x, action.screenshot_width, screen_w).ok_or_else(|| {
      format!(
        "Koordinat x={x} di luar batas screenshot (lebar {})",
        action.screenshot_width
      )
    })?;
    let mapped_y = map_coordinate(y, action.screenshot_height, screen_h).ok_or_else(|| {
      format!(
        "Koordinat y={y} di luar batas screenshot (tinggi {})",
        action.screenshot_height
      )
    })?;
    Ok((mapped_x, mapped_y))
  };

  let outcome: Result<String, String> = (|| {
    match action.action_type.trim() {
      "move" => {
        let (x, y) = map_point(&enigo, action.x, action.y)?;
        enigo
          .move_mouse(x, y, Coordinate::Abs)
          .map_err(|e| input_error("Gerak mouse", e))?;
        Ok(format!("Mouse dipindah ke ({x}, {y})"))
      }
      "click" | "double_click" | "right_click" => {
        let (x, y) = map_point(&enigo, action.x, action.y)?;
        enigo
          .move_mouse(x, y, Coordinate::Abs)
          .map_err(|e| input_error("Gerak mouse", e))?;
        let (button, clicks, label) = match action.action_type.trim() {
          "double_click" => (Button::Left, 2, "Klik ganda"),
          "right_click" => (Button::Right, 1, "Klik kanan"),
          _ => (Button::Left, 1, "Klik"),
        };
        for i in 0..clicks {
          if i > 0 {
            std::thread::sleep(std::time::Duration::from_millis(70));
          }
          enigo
            .button(button, Direction::Click)
            .map_err(|e| input_error(label, e))?;
        }
        Ok(format!("{label} di ({x}, {y})"))
      }
      "type" => {
        let text = action.text.as_deref().unwrap_or_default();
        validate_text(text)?;
        enigo
          .text(text)
          .map_err(|e| input_error("Mengetik teks", e))?;
        Ok(format!("Mengetik {} karakter", text.chars().count()))
      }
      "key" => {
        let raw = action.key.as_deref().unwrap_or_default();
        let combo = parse_key_combo(raw)?;
        let mut pressed: Vec<enigo::Key> = Vec::new();
        let mut press_result: Result<(), String> = Ok(());
        for modifier in &combo.modifiers {
          let key = enigo_modifier(*modifier);
          match enigo.key(key, Direction::Press) {
            Ok(()) => pressed.push(key),
            Err(e) => {
              press_result = Err(input_error("Menekan modifier", e));
              break;
            }
          }
        }
        if press_result.is_ok() {
          press_result = enigo
            .key(enigo_key(combo.key), Direction::Click)
            .map_err(|e| input_error("Menekan tombol", e));
        }
        // Modifier selalu dilepas, juga bila tombol utama gagal.
        for key in pressed.iter().rev() {
          let _ = enigo.key(*key, Direction::Release);
        }
        press_result?;
        Ok(format!("Tombol {raw:?} ditekan"))
      }
      "scroll" => {
        let delta = validate_scroll(action.direction.as_deref(), action.amount)?;
        if action.x.is_some() || action.y.is_some() {
          let (x, y) = map_point(&enigo, action.x, action.y)?;
          enigo
            .move_mouse(x, y, Coordinate::Abs)
            .map_err(|e| input_error("Gerak mouse", e))?;
        }
        enigo
          .scroll(delta, Axis::Vertical)
          .map_err(|e| input_error("Scroll", e))?;
        Ok(format!(
          "Scroll {} sebanyak {}",
          if delta > 0 { "ke bawah" } else { "ke atas" },
          delta.abs()
        ))
      }
      other => Err(format!("Jenis aksi tidak dikenal: {other:?}")),
    }
  })();

  match outcome {
    Ok(message) => result(true, false, message),
    Err(message) => result(false, false, message),
  }
}

// ---------------------------------------------------------------------------
// Pintasan darurat global (Ctrl+Shift+Esc / Cmd+Shift+Esc)
// ---------------------------------------------------------------------------

#[cfg(desktop)]
static EMERGENCY_ENABLED: AtomicBool = AtomicBool::new(false);

#[cfg(desktop)]
fn emergency_shortcut() -> &'static str {
  #[cfg(target_os = "macos")]
  {
    "Cmd+Shift+Escape"
  }
  #[cfg(not(target_os = "macos"))]
  {
    "Ctrl+Shift+Escape"
  }
}

/// Daftarkan pintasan darurat tanpa menyentuh pintasan lain. Plugin
/// global-shortcut menyimpan handler per pintasan, jadi ini aman berdampingan
/// dengan pintasan tampil/sembunyi jendela di session_manager — asal tidak
/// ada yang memanggil unregister_all (lihat reapply_emergency_if_enabled).
#[cfg(desktop)]
fn register_emergency_inner(app: &AppHandle) -> Result<(), String> {
  use tauri::Emitter;
  use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};

  let gs = app.global_shortcut();
  // Cabut milik sendiri dulu agar daftar ulang tidak error "sudah terdaftar".
  let _ = gs.unregister(emergency_shortcut());
  gs.on_shortcut(emergency_shortcut(), |app_cb, _hotkey, event| {
    if event.state == ShortcutState::Pressed {
      let _ = app_cb.emit("desktop-control-emergency-stop", ());
    }
  })
  .map_err(|e| {
    format!(
      "Gagal mendaftarkan pintasan darurat {}: {e}",
      emergency_shortcut()
    )
  })
}

/// session_manager memanggil unregister_all() setiap pintasan utama
/// diterapkan ulang; itu ikut mencabut pintasan darurat. Fungsi ini
/// mendaftarkannya kembali bila sedang aktif, dipanggil session_manager
/// tepat setelah unregister_all + daftar ulang pintasan utama.
#[cfg(desktop)]
pub(crate) fn reapply_emergency_if_enabled(app: &AppHandle) {
  if EMERGENCY_ENABLED.load(Ordering::SeqCst) {
    if let Err(err) = register_emergency_inner(app) {
      eprintln!("[desktop-control] {err}");
    }
  }
}

#[cfg(desktop)]
fn register_emergency_impl(app: &AppHandle, enabled: bool) -> DesktopEmergencyResult {
  use tauri_plugin_global_shortcut::GlobalShortcutExt;

  if enabled {
    match register_emergency_inner(app) {
      Ok(()) => {
        EMERGENCY_ENABLED.store(true, Ordering::SeqCst);
        DesktopEmergencyResult {
          ok: true,
          message: format!("Pintasan darurat {} aktif", emergency_shortcut()),
        }
      }
      Err(message) => {
        EMERGENCY_ENABLED.store(false, Ordering::SeqCst);
        DesktopEmergencyResult {
          ok: false,
          message,
        }
      }
    }
  } else {
    EMERGENCY_ENABLED.store(false, Ordering::SeqCst);
    let _ = app.global_shortcut().unregister(emergency_shortcut());
    DesktopEmergencyResult {
      ok: true,
      message: format!("Pintasan darurat {} dicabut", emergency_shortcut()),
    }
  }
}

// ---------------------------------------------------------------------------
// Perintah Tauri (kontrak frontend)
// ---------------------------------------------------------------------------

#[tauri::command]
pub async fn desktop_control_status() -> Result<DesktopControlStatus, String> {
  #[cfg(desktop)]
  {
    tokio::task::spawn_blocking(|| {
      let active = active_window();
      DesktopControlStatus {
        available: true,
        platform: crate::platform::current_platform_name().to_string(),
        active_window_title: active.title,
        active_process: active.process,
        note: platform_note(),
      }
    })
    .await
    .map_err(|e| format!("Status Kontrol Desktop terputus: {e}"))
  }
  #[cfg(not(desktop))]
  {
    Ok(DesktopControlStatus {
      available: false,
      platform: crate::platform::current_platform_name().to_string(),
      active_window_title: None,
      active_process: None,
      note: Some(UNAVAILABLE.to_string()),
    })
  }
}

#[tauri::command]
pub async fn desktop_control_screenshot() -> Result<DesktopScreenshot, String> {
  #[cfg(desktop)]
  {
    tokio::task::spawn_blocking(screenshot_impl)
      .await
      .map_err(|e| format!("Screenshot terputus: {e}"))?
  }
  #[cfg(not(desktop))]
  {
    Err(UNAVAILABLE.to_string())
  }
}

#[tauri::command]
pub async fn desktop_control_action(
  request: DesktopActionRequest,
) -> Result<DesktopActionResult, String> {
  #[cfg(desktop)]
  {
    tokio::task::spawn_blocking(move || action_impl(request))
      .await
      .map_err(|e| format!("Aksi Kontrol Desktop terputus: {e}"))
  }
  #[cfg(not(desktop))]
  {
    let _ = request;
    Err(UNAVAILABLE.to_string())
  }
}

#[tauri::command]
pub async fn desktop_control_register_emergency(
  app: tauri::AppHandle,
  enabled: bool,
) -> Result<DesktopEmergencyResult, String> {
  #[cfg(desktop)]
  {
    tokio::task::spawn_blocking(move || register_emergency_impl(&app, enabled))
      .await
      .map_err(|e| format!("Pintasan darurat terputus: {e}"))
  }
  #[cfg(not(desktop))]
  {
    let _ = (app, enabled);
    Err(UNAVAILABLE.to_string())
  }
}

// ---------------------------------------------------------------------------
// Unit test logika murni (tanpa display)
// ---------------------------------------------------------------------------

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn map_coordinate_identity_and_scale() {
    assert_eq!(map_coordinate(0, 1600, 1600), Some(0));
    assert_eq!(map_coordinate(800, 1600, 1600), Some(800));
    // Screenshot diperkecil separuh: piksel 400 -> layar 800.
    assert_eq!(map_coordinate(400, 800, 1600), Some(801));
    // Retina: screenshot 3200 dipetakan ke poin logis 1600.
    assert_eq!(map_coordinate(1600, 3200, 1600), Some(800));
    // Piksel terakhir tidak keluar layar.
    assert_eq!(map_coordinate(1599, 1600, 1600), Some(1599));
    assert_eq!(map_coordinate(3199, 3200, 1600), Some(1599));
  }

  #[test]
  fn map_coordinate_rejects_out_of_bounds() {
    assert_eq!(map_coordinate(-1, 1600, 900), None);
    assert_eq!(map_coordinate(1600, 1600, 900), None);
    assert_eq!(map_coordinate(10, 0, 900), None);
    assert_eq!(map_coordinate(10, 1600, 0), None);
  }

  #[test]
  fn blocklist_matches_title_or_process_case_insensitive() {
    let list = vec!["bank".to_string(), "KeePass".to_string(), "  ".to_string()];
    assert_eq!(
      blocklist_match(&list, Some("Login - BANK BCA"), Some("chrome.exe")),
      Some("bank".to_string())
    );
    assert_eq!(
      blocklist_match(&list, Some("Database"), Some("keepass.exe")),
      Some("KeePass".to_string())
    );
    assert_eq!(
      blocklist_match(&list, Some("Dokumen"), Some("notepad.exe")),
      None
    );
    assert_eq!(blocklist_match(&list, None, None), None);
    assert_eq!(blocklist_match(&[], Some("bank"), None), None);
  }

  #[test]
  fn parse_key_combo_whitelist() {
    assert_eq!(
      parse_key_combo("Enter"),
      Ok(KeyCombo {
        modifiers: vec![],
        key: ParsedKey::Named(NamedKey::Enter)
      })
    );
    assert_eq!(
      parse_key_combo("Ctrl+C"),
      Ok(KeyCombo {
        modifiers: vec![Modifier::Ctrl],
        key: ParsedKey::Char('c')
      })
    );
    assert_eq!(
      parse_key_combo("alt+Tab"),
      Ok(KeyCombo {
        modifiers: vec![Modifier::Alt],
        key: ParsedKey::Named(NamedKey::Tab)
      })
    );
    assert_eq!(
      parse_key_combo("Cmd+Shift+F5"),
      Ok(KeyCombo {
        modifiers: vec![Modifier::Meta, Modifier::Shift],
        key: ParsedKey::Named(NamedKey::F(5))
      })
    );
    assert_eq!(
      parse_key_combo("PageDown").unwrap().key,
      ParsedKey::Named(NamedKey::PageDown)
    );
  }

  #[test]
  fn parse_key_combo_rejects_unsafe() {
    assert!(parse_key_combo("").is_err());
    assert!(parse_key_combo("Ctrl").is_err()); // modifier sendirian = tombol tak dikenal
    assert!(parse_key_combo("Ctrl+Ctrl+C").is_err());
    assert!(parse_key_combo("Win+R+Extra").is_err());
    assert!(parse_key_combo("F13").is_err());
    assert!(parse_key_combo("Ctrl+;").is_err());
    assert!(parse_key_combo("Hyper+C").is_err());
    assert!(parse_key_combo("C+Ctrl").is_err());
  }

  #[test]
  fn validate_text_and_scroll_bounds() {
    assert!(validate_text("halo").is_ok());
    assert!(validate_text("").is_err());
    assert!(validate_text(&"a".repeat(2000)).is_ok());
    assert!(validate_text(&"a".repeat(2001)).is_err());
    assert_eq!(validate_scroll(Some("down"), Some(5)), Ok(5));
    assert_eq!(validate_scroll(Some("up"), None), Ok(-3));
    assert!(validate_scroll(Some("down"), Some(0)).is_err());
    assert!(validate_scroll(Some("down"), Some(21)).is_err());
    assert!(validate_scroll(Some("left"), Some(3)).is_err());
    assert!(validate_scroll(None, Some(3)).is_err());
  }
}
