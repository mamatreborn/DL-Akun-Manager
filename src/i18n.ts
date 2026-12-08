import { english } from "./locales/en";
import { indonesian } from "./locales/id";

export type AppLanguage = "en" | "id";

const LANGUAGE_STORAGE_KEY = "dl.akunmanager_language";
const LEGACY_LANGUAGE_STORAGE_KEY = "maam_language";
const SUPPORTED_LANGUAGES: readonly AppLanguage[] = ["en", "id"];

// Source strings are Simplified Chinese (internal lookup keys only);
// there is no zh-CN language option any more: only "en" and "id".
const catalogs: Readonly<Record<AppLanguage, Readonly<Record<string, string>>>> = {
  en: english,
  id: indonesian,
};

export function isAppLanguage(value: unknown): value is AppLanguage {
  return typeof value === "string" && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

function loadLanguage(): AppLanguage {
  try {
    // Migrasi kunci storage internal lama ke kunci baru DL Akun Manager (selalu jalan).
    migrateStorageKey("maam_unread_counts_v1", "dl.akunmanager_unread_counts_v1");
    migrateStorageKey("maam_theme_mode", "dl.akunmanager_theme_mode");
    migrateStorageKey("maam_desktop_sidebar_layout_v1", "dl.akunmanager_desktop_sidebar_layout_v1");
    migrateStorageKey("maam_chat_platform_filter_v1", "dl.akunmanager_chat_platform_filter_v1");
    migrateStorageKey("maam_sync_relay_url", "dl.akunmanager_sync_relay_url");
    migrateStorageKey("maam.mobile.collapsedGroups", "dl.akunmanager.mobile.collapsedGroups");
    migrateStorageKey("maam.desktop.collapsedGroups", "dl.akunmanager.desktop.collapsedGroups");
    migrateStorageKey("maam.desktop.pinnedIds", "dl.akunmanager.desktop.pinnedIds");
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isAppLanguage(saved)) return saved;
    // Migrasi sekali dari kunci lama (v0.6.1-ID awal): baca lalu simpan ke kunci baru.
    const legacy = localStorage.getItem(LEGACY_LANGUAGE_STORAGE_KEY);
    if (isAppLanguage(legacy)) {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, legacy);
      localStorage.removeItem(LEGACY_LANGUAGE_STORAGE_KEY);
      return legacy;
    }
    // Bahasa Mandarin sudah dihapus (v0.6.2-ID): nilai lama "zh-CN"/"zh" dialihkan ke Indonesia.
    const legacyZh = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (legacyZh === "zh-CN" || legacyZh === "zh") {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, "id");
      return "id";
    }
    const legacyZh2 = localStorage.getItem(LEGACY_LANGUAGE_STORAGE_KEY);
    if (legacyZh2 === "zh-CN" || legacyZh2 === "zh") {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, "id");
      localStorage.removeItem(LEGACY_LANGUAGE_STORAGE_KEY);
      return "id";
    }
  } catch {
  }
  // Default selalu Bahasa Indonesia, apa pun bahasa sistemnya.
  return "id";
}

function migrateStorageKey(oldKey: string, newKey: string): void {
  try {
    if (localStorage.getItem(newKey) === null) {
      const oldVal = localStorage.getItem(oldKey);
      if (oldVal !== null) localStorage.setItem(newKey, oldVal);
    }
    localStorage.removeItem(oldKey);
  } catch {
  }
}

function lookup(source: string): string | undefined {
  const catalog = catalogs[language];
  if (Object.hasOwn(catalog, source)) return catalog[source];
  // Strings missing from a non-English catalog fall back to English rather than raw Chinese.
  return Object.hasOwn(catalogs.en, source) ? catalogs.en[source] : undefined;
}

let language = loadLanguage();
document.documentElement.lang = language;
document.title = "DL Akun Manager";

export function getLanguage(): AppLanguage {
  return language;
}

export function setLanguage(next: AppLanguage): void {
  language = next;
  document.documentElement.lang = next;
  document.title = "DL Akun Manager";
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
  } catch {
  }
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type MessageValue = string | number | boolean | null | undefined;

function interpolate(message: string, values: MessageValue[]): string {
  if (values.length === 0) return message;
  return message.replace(/\{(\d+)\}/g, (placeholder, index) =>
    Number(index) < values.length ? String(values[Number(index)]) : placeholder
  );
}

export function t(source: string, ...values: MessageValue[]): string {
  return interpolate(lookup(source) ?? source, values);
}

export function tHtml(source: string, ...values: MessageValue[]): string {
  const translated = lookup(source);
  return interpolate(translated === undefined ? source : escapeHtml(translated), values);
}

const CJK_RE = /[\u4e00-\u9fff]/;

const BACKEND_EXACT_EN: Readonly<Record<string, string>> = {
  "每日上限": "Daily limit",
  "每月上限": "Monthly limit",
  "周限额": "Weekly limit",
  "5小时限额": "5h limit",
  "5小时": "5h",
  "每日": "Daily",
  "月上限": "Monthly",
  "额外": "Extra",
  "额外的使用额度": "Extra usage quota",
  "额外额度": "Extra quota",
  "基础额度": "Base quota",
  "免费额度": "Free quota",
  "订阅版": "Subscribed",
  "赠送版": "Complimentary",
  "免费版": "Free",
  "无限额度": "Unlimited",
  "额度充足": "Sufficient quota",
  "额度偏低": "Low quota",
  "额度已用尽": "Quota depleted",
  "已用尽": "Depleted",
  "已满": "Full",
  "用尽": "Depleted",
  "已限额": "Rate limited",
  "从不过期": "Never expires",
  "正在同步额度…": "Syncing quota…",
  "协议已连接": "Connected",
  "Dot 已连接": "Dot connected",
  "ChatGPT Dot 原生通道": "ChatGPT Dot Protocol",
  "ChatGPT 订阅": "ChatGPT Plan",
  "Hark 额度": "Hark Quota",
  "Hark 用量": "Hark Usage",
  "小豆额度": "Xiaodou Quota",
  "即将重置": "Resetting soon",
  "Credits 可用": "Credits available",
  "Credits 无限": "Unlimited credits",
  "正常": "Normal",
  "可用": "Available",
  "套餐": "Plan",
  "今日": "Today",
  "周": "Weekly",
  "云端连接测试通过": "Cloud connection verified",
  "WebDAV 连接测试通过": "WebDAV connection verified",
  "已手动加密上传至云端": "Encrypted & uploaded to cloud",
  "已从云端拉取并合并": "Pulled and merged from cloud",
  "自动静默同步完成": "Auto sync completed",
  "登录态变更已自动同步至云端": "Session update synced to cloud",
  "自动同步已关闭": "Auto sync is off",
  "云端尚无备份，变更后将自动创建": "No cloud backup yet; will create after changes",
  "Cue 登录成功，已接入原生协议通道": "Cue signed in via direct protocol",
  "Hark Google 登录成功，正在打开账号…": "Hark Google sign-in succeeded. Opening account…",
  "已同步 ChatGPT Dot 协议状态与额度信息": "Synced ChatGPT Dot status and quota",
  "已同步 Hark 轻量协议状态与额度": "Synced Hark status and quota",
  "已同步 Muse 轻量协议状态与额度": "Synced Muse status and quota",
  "已同步小豆协议状态与额度": "Synced Xiaodou status and quota",
  "已通过 Cookie 更新账号登录态并刷新页面": "Session updated via cookie and page reloaded",
  "已通过 Cookie 更新账号登录态，点击账号即可加载": "Session updated via cookie. Click the account to load",
  "已通过 Cookie 更新账号登录态，点击账号即可进入": "Session updated via cookie. Click the account to open",
  "已通过 Cookie 添加一个账号": "Account added via cookie",
  "已保存并启用全局前置线路中转代理": "Global relay proxy saved and enabled",
  "已关闭全局前置线路中转代理": "Global relay proxy disabled",
  "已开启协议抓包诊断：请在账号页面触发一次授权点击或文件上传，再到设置中导出抓包": "Packet diagnostics enabled. Trigger an auth click or upload, then export from Settings.",
  "已关闭协议抓包诊断": "Packet diagnostics disabled",
  "已在应用内打开 Google 授权弹窗，完成授权后将自动返回…": "Google sign-in popup opened. Returns automatically after completion…",
  "已在系统浏览器打开 Google 授权页；完成授权后本页连接器状态会自动同步（如回调页提示登录，请在系统浏览器登录同一 Muse 账号）": "Google sign-in opened in system browser. Sign in to the same Muse account to sync automatically.",
  "Google OAuth 按政策禁止内嵌 WebView，请使用邮箱、手机号登录，或点击账号设置使用「导入 Cookie」载入系统浏览器登录态": "Google OAuth blocks embedded WebViews. Sign in with email/phone or import cookies in Account Settings.",
  "Google OAuth 按政策需使用系统浏览器，请使用邮箱/手机号登录，或在账号设置中通过「导入 Cookie」载入登录态": "Google OAuth requires the system browser. Sign in with email/phone or import cookies in Account Settings.",
  "OpenAI 浏览器授权等待超时（10 分钟），可重新点击登录": "OpenAI browser sign-in timed out (10 min). Try signing in again.",
  "该账号正在清理本地资料，请稍后重试或重新创建": "Account local data is still cleaning up. Retry shortly or recreate.",
  "账号归属核对失败，已回到管理页": "Account ownership check failed; returned to manager.",
  "上次已提交账号的系统 Profile 已丢失，已停留在管理页": "Saved account system profile is missing; stayed on manager.",
  "上次已提交账号的 Windows WebView2 资料目录缺失，已停留在管理页": "Saved Windows WebView2 profile folder is missing; stayed on manager.",
  "上次记录的账号键不存在或已清理，已回到管理页": "Last active account no longer exists; returned to manager.",
  "HTTP 端点认证失败（401/403），请检查认证头与令牌": "HTTP endpoint auth failed (401/403). Check auth header and token.",
  "HTTP 端点认证失败（401/403）": "HTTP endpoint auth failed (401/403)",
  "远端尚无备份文件（404）": "No remote backup file found (404)",
  "远端 HTTP 备份内容为空": "Remote HTTP backup is empty",
  "远端 HTTP 备份体积超出限制": "Remote HTTP backup exceeds size limit",
  "HTTP 同步端点连接成功，已检测到远端加密备份": "HTTP sync endpoint connected; remote encrypted backup found",
  "HTTP 同步端点连通（远端尚无备份，可点击上传创建）": "HTTP sync endpoint reachable (no remote backup yet; click upload to create)",
  "Cloudflare 槽位访问口令不匹配（401/403）": "Cloudflare slot access token mismatch (401/403)",
  "Cloudflare 槽位尚无备份文件（404）": "No backup in Cloudflare slot (404)",
  "Cloudflare 槽位内容为空": "Cloudflare slot content is empty",
  "Cloudflare 槽位体积超出限制": "Cloudflare slot payload exceeds size limit",
  "同步包超过 Cloudflare Worker 大小上限": "Sync bundle exceeds Cloudflare Worker size limit",
  "GitHub Token 无效或缺少 gist 权限": "GitHub Token invalid or missing gist scope",
  "GitHub Token 无效或已过期": "GitHub Token invalid or expired",
  "GitHub 认证失败或缺少 gist 权限（401/403）": "GitHub auth failed or missing gist scope (401/403)",
  "GitHub Token 无效或无权读取该 Gist（401/403）": "GitHub Token invalid or cannot read Gist (401/403)",
  "找不到指定的 GitHub Gist（404）": "GitHub Gist not found (404)",
  "找不到指定的 Gist ID（404），可留空以便上传时自动创建私有 Gist": "Gist ID not found (404). Leave blank to auto-create a private Gist on upload.",
  "找不到指定的 Gist ID（404），请清空 Gist ID 以重新自动创建私有 Gist": "Gist ID not found (404). Clear Gist ID to auto-create a private Gist.",
  "尚未绑定 GitHub Gist ID，请先从源设备上传或填写已有 Gist ID": "GitHub Gist ID is not bound yet. Upload from source device first or enter an existing Gist ID.",
  "尚未绑定 GitHub Gist ID，请先在源设备上传或填写 Gist ID": "GitHub Gist ID is not bound yet. Upload from source device first or enter an existing Gist ID.",
  "请填写有效的 GitHub Token（需包含 gist 权限）": "Enter a valid GitHub Token (with gist scope)",
  "请填写 GitHub Token（需具备 gist 权限）": "Enter a GitHub Token (with gist scope)",
  "请填写 GitHub Token": "Enter a GitHub Token",
  "Cloudflare 槽位访问口令至少需要 8 个字符": "Cloudflare access token must be at least 8 characters",
  "Cloudflare 槽位名仅支持 1~64 位字母、数字、下划线或连字符": "Cloudflare slot ID supports 1–64 alphanumeric, _ or - chars only",
  "正在连接下载服务器...": "Connecting to download server…",
  "正在下载安装包...": "Downloading installer…",
  "正在校验安装包完整性...": "Verifying installer integrity…",
  "安装包 SHA-256 校验失败，请重试": "Installer SHA-256 verification failed. Please retry.",
  "更新包 SHA-256 校验失败，请重试": "Update package SHA-256 verification failed. Please retry.",
  "请先开启“允许安装未知来源应用”，开启后返回再次点击安装": "Enable \"Install unknown apps\" in settings, then return and tap Install again.",
  "已调起系统安装器，请按提示完成覆盖更新": "System installer opened. Follow prompts to update.",
  "已有更新任务正在进行中": "An update task is already in progress",
  "当前仓库尚未发布任何 GitHub Release 版本。": "No GitHub Release has been published yet.",
  "已下载更新包并打开文件": "Update downloaded and opened",
  "已启动安装程序，正在退出并完成替换...": "Installer launched, exiting to update…",
  "已在 Safari 打开新版 IPA 下载地址，下载后请通过自签工具覆盖安装": "Opened new IPA URL in Safari. Install via your sideloading tool.",
  "已打开 DMG 镜像，请将应用拖入 Applications 完成覆盖安装": "Opened DMG image. Drag the app into Applications to update.",
  "Cue 会话有效": "Cue session active",
  "Cue 用户登录态无效": "Cue session invalid",
  "Cue 未找到可用 Agent 会话": "No available Cue agent session found",
  "Cue Agent 返回错误": "Cue Agent returned an error",
  "Cue 未返回有效回复": "Cue did not return a valid reply",
  "ChatGPT Dot 鉴权已过期，请重新登录": "ChatGPT Dot auth expired. Please sign in again.",
  "ChatGPT 当前未登录，请重新授权登录": "ChatGPT is not signed in. Please authorize again.",
  "ChatGPT 触发风控验证，请切回网页端窗口手动完成验证": "ChatGPT triggered verification. Switch to web view to complete it.",
  "Hark 会话无效": "Hark session invalid",
  "Hark 未登录": "Hark is not signed in",
  "Hark 登录已过期": "Hark sign-in expired",
  "Muse 会话未登录": "Muse is not signed in",
  "Muse 登录已过期": "Muse sign-in expired",
  "Muse CVM 机密实例需走网页端": "Muse CVM instance requires web view",
  "Muse VM 暂未分配，回退 WebView": "Muse VM not ready; fell back to WebView",
  "小豆登录态已失效，请重新登录或导入 Cookie": "Xiaodou session expired. Sign in again or import cookies.",
  "小豆未返回有效文本内容": "Xiaodou returned empty text",
  "小豆流式回复失败": "Xiaodou stream reply failed",
  "缺少 Hark 登录 Cookie": "Missing Hark sign-in cookie",
  "缺少小豆（豆包）登录 Cookie": "Missing Xiaodou (Doubao) sign-in cookie",
  "所选代理池内没有可用节点（如已勾选订阅节点请先保存代理池）": "No available nodes in the selected proxy pool (save pool first if using subscription nodes)",
  "当前平台不支持内置 sing-box 二级链式代理测试": "Chained sing-box proxy testing is not supported on this platform",
  "仅账号管理页可以拉取云端同步": "Only Account Manager can pull cloud sync",
  "仅账号管理页可以生成云同步配置二维码": "Only Account Manager can generate cloud sync config QR",
  "仅账号管理页可以导入云同步配置": "Only Account Manager can import cloud sync config",
  "仅账号管理页可以保存云端同步配置": "Only Account Manager can save cloud sync config",
  "仅账号管理页可以测试云端连接": "Only Account Manager can test cloud connection",
  "仅账号管理页可以推送云端同步": "Only Account Manager can push cloud sync",
  "仅账号管理页可以配置浏览器伴侣": "Only Account Manager can configure browser companion",
  "仅账号管理页可以打开浏览器扩展目录": "Only Account Manager can open browser extension folder",
  "仅账号管理页可以预热账号": "Only Account Manager can prewarm accounts",
  "仅账号管理页可以批量切换轻量模式": "Only Account Manager can batch switch lightweight mode",
  "当前没有需要切换的账号": "No accounts need switching",
  "仅账号管理页可以读取媒体缓存": "Only Account Manager can read cached media",
  "仅账号管理页可以保存附件": "Only Account Manager can save attachments",
  "仅账号管理页可以保存消息通道配置": "Only Account Manager can save messaging channel settings",
  "仅账号管理页可以删除消息通道": "Only Account Manager can delete messaging channels",
  "仅账号管理页可以查看消息通道状态": "Only Account Manager can view messaging channel status",
  "仅账号管理页可以发起微信扫码绑定": "Only Account Manager can start WeChat QR sign-in",
  "仅账号管理页可以轮询微信扫码状态": "Only Account Manager can poll WeChat QR sign-in",
  "仅账号管理页可以保存笔记": "Only Account Manager can save notes",
  "仅账号管理页可以删除笔记": "Only Account Manager can delete notes",
  "仅账号管理页可以导出笔记": "Only Account Manager can export notes",
  "仅账号管理页可以切换 AI 笔记本权限": "Only Account Manager can change AI notebook permissions",
  "仅账号管理页可以处理 AI 笔记请求": "Only Account Manager can resolve AI note actions",
  "仅账号管理页可以撤销 AI 笔记操作": "Only Account Manager can undo AI note actions",
  "仅账号管理页可以处理群聊授权": "Only Account Manager can resolve group approvals",
  "仅账号管理页可以查看浏览器伴侣状态": "Only Account Manager can view browser companion status",
  "外部消息通道仅支持桌面端": "External messaging channels are desktop-only",
  "微信 iLink 通道仅支持桌面端": "WeChat iLink channel is desktop-only",
  "浏览器伴侣仅支持桌面端": "Browser companion is desktop-only",
  "无效的缓存文件名": "Invalid cache filename",
  "缓存媒体文件不存在": "Cached media file not found",
  "缓存文件体积过大，请使用保存功能到本地查看": "Cached file is too large for inline preview; use Save to open locally",
  "当前平台暂不支持保存到下载目录": "Saving to Downloads is not supported on this platform",
  "缓存文件已被清理或不存在": "Cached file was cleared or does not exist",
  "仅账号管理页可以刷新代理会话": "Only Account Manager can rotate proxy sessions",
  "代理池名称不能为空": "Proxy pool name cannot be empty",
  "请至少输入一条有效代理地址，或拉取并勾选至少 1 个订阅节点": "Enter at least one valid proxy address, or fetch and select at least 1 subscription node",
  "仅账号管理页可以配置代理池": "Only Account Manager can configure proxy pools",
  "仅账号管理页可以删除代理池": "Only Account Manager can delete proxy pools",
  "仅账号管理页可以测试代理池": "Only Account Manager can test proxy pools",
  "仅账号管理页可以保存代理池": "Only Account Manager can save proxy pools",
  "代理池内没有可用节点，已阻止直连": "No available nodes in the proxy pool; direct connection blocked",
  "叠号 · 通知测试": "DL Akun Manager · Notification Test",
  "AI 回复通知已启用": "AI reply notifications are enabled",
  "请至少开启「系统弹窗通知」或「提示音」中的一项": "Enable at least one of \"System popup notifications\" or \"Notification sound\"",
  "系统通知权限未授予，请在系统设置中允许「叠号」发送通知": "System notification permission not granted. Allow \"DL Akun Manager\" to send notifications in system settings",
  "收到新回复": "New reply received",
  "[收到图片/附件回复]": "[Image/attachment reply received]",
  "登录态已失效，请在看板中重新登录或切换其他可用账号": "Session expired. Sign in again from the dashboard or switch to another available account",
  "当前账号额度已耗尽，建议在看板中一键切换到其他可用账号": "This account's quota is depleted. Switch to another available account from the dashboard",
  "Cookie 已过期，请及时刷新或重新登录": "Cookie expired. Refresh it or sign in again soon",
  "Cookie 将在 24 小时内过期，建议提前续签": "Cookie expires within 24 hours. Renew it early",
  "DL Akun Manager · Tes Notifikasi": "DL Akun Manager · Notification Test",
  "Notifikasi balasan AI telah diaktifkan": "AI reply notifications are enabled",
  "Aktifkan setidaknya salah satu dari \"Notifikasi popup sistem\" atau \"Suara notifikasi\"": "Enable at least one of \"System popup notifications\" or \"Notification sound\"",
  "Izin notifikasi sistem belum diberikan, izinkan \"DL Akun Manager\" mengirim notifikasi di pengaturan sistem": "System notification permission not granted. Allow \"DL Akun Manager\" to send notifications in system settings",
  "[Balasan gambar/lampiran diterima]": "[Image/attachment reply received]",
  "Balasan baru diterima": "New reply received",
  "Sesi login kedaluwarsa, silakan login ulang di dashboard atau beralih ke akun lain yang tersedia": "Session expired. Sign in again from the dashboard or switch to another available account",
  "Kuota akun saat ini habis, disarankan beralih ke akun lain yang tersedia di dashboard": "This account's quota is depleted. Switch to another available account from the dashboard",
  "Cookie kedaluwarsa, segera segarkan atau login ulang": "Cookie expired. Refresh it or sign in again soon",
  "Cookie akan kedaluwarsa dalam 24 jam, disarankan memperbarui lebih awal": "Cookie expires within 24 hours. Renew it early",
  // v0.6.3-ID: pesan error Rust sinkronisasi (sudah Bahasa Indonesia di sumber) -> English.
  "Isi cadangan sinkronisasi tidak boleh kosong": "Sync backup content must not be empty",
  "File cadangan sinkronisasi terlalu besar": "Sync backup file is too large",
  "Format cadangan sinkronisasi tidak valid, pastikan memakai file terenkripsi .dlam": "Invalid sync backup format, make sure to use an encrypted .dlam file",
  "Versi cadangan sinkronisasi tidak didukung": "Unsupported sync backup version",
  "Algoritma enkripsi tidak didukung": "Unsupported encryption algorithm",
  "Parameter enkripsi cadangan sinkronisasi tidak valid": "Invalid sync backup encryption parameters",
  "Data cadangan sinkronisasi rusak (salt)": "Sync backup data is corrupted (salt)",
  "Data cadangan sinkronisasi rusak (nonce)": "Sync backup data is corrupted (nonce)",
  "Data cadangan sinkronisasi rusak (ciphertext)": "Sync backup data is corrupted (ciphertext)",
  "Panjang nonce cadangan sinkronisasi tidak valid": "Invalid sync backup nonce length",
  "Gagal menginisialisasi dekripsi": "Failed to initialize decryption",
  "Kata sandi salah atau file cadangan rusak": "Wrong passphrase or backup file is corrupted",
  "Gagal mengurai isi cadangan sinkronisasi": "Failed to parse sync backup content",
  "Masukkan alamat sinkronisasi LAN yang valid (mis. 192.168.1.10:52345)": "Enter a valid LAN sync address (e.g. 192.168.1.10:52345)",
  "Hanya alamat IPv4 LAN yang didukung": "Only LAN IPv4 addresses are supported",
  "Demi keamanan, sinkronisasi LAN hanya mengizinkan alamat IPv4 internal atau lokal": "For security, LAN sync only allows internal or local IPv4 addresses",
  "Nomor port sinkronisasi tidak valid": "Invalid sync port number",
  "Format string sinkronisasi relay tidak valid": "Invalid relay sync string format",
  "Nama file GitHub Gist hanya boleh satu tingkat (mis. dlam-sync.dlam)": "GitHub Gist filename must be a single-level filename (e.g. dlam-sync.dlam)",
  "Hanya halaman pengelola akun yang dapat mengekspor cadangan sinkronisasi": "Only the account manager page can export sync backups",
  "Hanya halaman pengelola akun yang dapat menyimpan cadangan sinkronisasi": "Only the account manager page can save sync backups",
  "Nama file cadangan tidak valid (harus .dlam)": "Invalid backup filename (must be .dlam)",
  "Platform ini tidak mendukung membuka folder lokal": "This platform does not support opening the local folder",
};

const BACKEND_EXACT_ID: Readonly<Record<string, string>> = {
  "每日上限": "Batas harian",
  "每月上限": "Batas bulanan",
  "周限额": "Batas mingguan",
  "5小时限额": "Batas 5 jam",
  "5小时": "5 jam",
  "每日": "Harian",
  "月上限": "Bulanan",
  "额外": "Tambahan",
  "额外的使用额度": "Kuota penggunaan tambahan",
  "额外额度": "Kuota tambahan",
  "基础额度": "Kuota dasar",
  "免费额度": "Kuota gratis",
  "订阅版": "Berlangganan",
  "赠送版": "Hadiah",
  "免费版": "Gratis",
  "无限额度": "Tanpa batas",
  "额度充足": "Kuota mencukupi",
  "额度偏低": "Kuota rendah",
  "额度已用尽": "Kuota habis",
  "已用尽": "Habis",
  "已满": "Penuh",
  "用尽": "Habis",
  "已限额": "Dibatasi",
  "从不过期": "Tidak pernah kedaluwarsa",
  "正在同步额度…": "Menyinkronkan kuota…",
  "协议已连接": "Terhubung",
  "Dot 已连接": "Dot terhubung",
  "ChatGPT Dot 原生通道": "Protokol Native ChatGPT Dot",
  "ChatGPT 订阅": "Paket ChatGPT",
  "Hark 额度": "Kuota Hark",
  "Hark 用量": "Penggunaan Hark",
  "小豆额度": "Kuota Xiaodou",
  "即将重置": "Segera reset",
  "Credits 可用": "Kredit tersedia",
  "Credits 无限": "Kredit tanpa batas",
  "正常": "Normal",
  "可用": "Tersedia",
  "套餐": "Paket",
  "今日": "Hari ini",
  "周": "Mingguan",
  "云端连接测试通过": "Koneksi cloud terverifikasi",
  "WebDAV 连接测试通过": "Koneksi WebDAV terverifikasi",
  "已手动加密上传至云端": "Terenkripsi & diunggah ke cloud",
  "已从云端拉取并合并": "Ditarik dan digabungkan dari cloud",
  "自动静默同步完成": "Sinkronisasi otomatis selesai",
  "登录态变更已自动同步至云端": "Perubahan sesi login tersinkron otomatis ke cloud",
  "自动同步已关闭": "Sinkronisasi otomatis nonaktif",
  "云端尚无备份，变更后将自动创建": "Belum ada cadangan di cloud; akan dibuat otomatis setelah ada perubahan",
  "Cue 登录成功，已接入原生协议通道": "Cue berhasil login melalui protokol native",
  "Hark Google 登录成功，正在打开账号…": "Login Google Hark berhasil. Membuka akun…",
  "已同步 ChatGPT Dot 协议状态与额度信息": "Status dan kuota protokol ChatGPT Dot tersinkron",
  "已同步 Hark 轻量协议状态与额度": "Status dan kuota protokol ringan Hark tersinkron",
  "已同步 Muse 轻量协议状态与额度": "Status dan kuota protokol ringan Muse tersinkron",
  "已同步小豆协议状态与额度": "Status dan kuota protokol Xiaodou tersinkron",
  "已通过 Cookie 更新账号登录态并刷新页面": "Sesi login akun diperbarui via Cookie dan halaman dimuat ulang",
  "已通过 Cookie 更新账号登录态，点击账号即可加载": "Sesi login akun diperbarui via Cookie. Klik akun untuk memuat",
  "已通过 Cookie 更新账号登录态，点击账号即可进入": "Sesi login akun diperbarui via Cookie. Klik akun untuk masuk",
  "已通过 Cookie 添加一个账号": "Akun ditambahkan via Cookie",
  "已保存并启用全局前置线路中转代理": "Proxy relay jalur global disimpan dan diaktifkan",
  "已关闭全局前置线路中转代理": "Proxy relay jalur global dinonaktifkan",
  "已开启协议抓包诊断：请在账号页面触发一次授权点击或文件上传，再到设置中导出抓包": "Diagnostik tangkapan paket protokol diaktifkan: picu sekali klik otorisasi atau unggah file di halaman akun, lalu ekspor hasil tangkapan di Pengaturan",
  "已关闭协议抓包诊断": "Diagnostik tangkapan paket protokol dinonaktifkan",
  "已在应用内打开 Google 授权弹窗，完成授权后将自动返回…": "Popup otorisasi Google telah dibuka di dalam aplikasi. Akan kembali otomatis setelah otorisasi selesai…",
  "已在系统浏览器打开 Google 授权页；完成授权后本页连接器状态会自动同步（如回调页提示登录，请在系统浏览器登录同一 Muse 账号）": "Halaman otorisasi Google telah dibuka di browser sistem. Setelah otorisasi selesai, status konektor di halaman ini akan tersinkron otomatis (jika halaman callback meminta login, silakan login akun Muse yang sama di browser sistem)",
  "Google OAuth 按政策禁止内嵌 WebView，请使用邮箱、手机号登录，或点击账号设置使用「导入 Cookie」载入系统浏览器登录态": "Kebijakan Google OAuth melarang WebView tersemat. Silakan login dengan email/nomor ponsel, atau klik pengaturan akun dan gunakan \"Impor Cookie\" untuk memuat sesi login dari browser sistem",
  "Google OAuth 按政策需使用系统浏览器，请使用邮箱/手机号登录，或在账号设置中通过「导入 Cookie」载入登录态": "Kebijakan Google OAuth mengharuskan penggunaan browser sistem. Silakan login dengan email/nomor ponsel, atau muat sesi login melalui \"Impor Cookie\" di pengaturan akun",
  "OpenAI 浏览器授权等待超时（10 分钟），可重新点击登录": "Waktu tunggu otorisasi browser OpenAI habis (10 menit). Silakan klik login lagi",
  "该账号正在清理本地资料，请稍后重试或重新创建": "Akun ini sedang membersihkan data lokal. Coba lagi sebentar atau buat ulang",
  "账号归属核对失败，已回到管理页": "Pemeriksaan kepemilikan akun gagal; kembali ke halaman pengelolaan",
  "上次已提交账号的系统 Profile 已丢失，已停留在管理页": "Profil sistem akun yang terakhir dikirim hilang; tetap di halaman pengelolaan",
  "上次已提交账号的 Windows WebView2 资料目录缺失，已停留在管理页": "Folder data WebView2 Windows akun yang terakhir dikirim tidak ada; tetap di halaman pengelolaan",
  "上次记录的账号键不存在或已清理，已回到管理页": "Kunci akun yang terakhir tercatat tidak ada atau sudah dibersihkan; kembali ke halaman pengelolaan",
  "HTTP 端点认证失败（401/403），请检查认证头与令牌": "Autentikasi endpoint HTTP gagal (401/403). Periksa header autentikasi dan token",
  "HTTP 端点认证失败（401/403）": "Autentikasi endpoint HTTP gagal (401/403)",
  "远端尚无备份文件（404）": "Belum ada file cadangan di server jauh (404)",
  "远端 HTTP 备份内容为空": "Isi cadangan HTTP jauh kosong",
  "远端 HTTP 备份体积超出限制": "Ukuran cadangan HTTP jauh melebihi batas",
  "HTTP 同步端点连接成功，已检测到远端加密备份": "Endpoint sinkronisasi HTTP terhubung; cadangan terenkripsi di server jauh ditemukan",
  "HTTP 同步端点连通（远端尚无备份，可点击上传创建）": "Endpoint sinkronisasi HTTP terjangkau (belum ada cadangan di server jauh; klik unggah untuk membuat)",
  "Cloudflare 槽位访问口令不匹配（401/403）": "Token akses slot Cloudflare tidak cocok (401/403)",
  "Cloudflare 槽位尚无备份文件（404）": "Belum ada cadangan di slot Cloudflare (404)",
  "Cloudflare 槽位内容为空": "Isi slot Cloudflare kosong",
  "Cloudflare 槽位体积超出限制": "Ukuran data slot Cloudflare melebihi batas",
  "同步包超过 Cloudflare Worker 大小上限": "Paket sinkronisasi melebihi batas ukuran Cloudflare Worker",
  "GitHub Token 无效或缺少 gist 权限": "GitHub Token tidak valid atau tidak memiliki izin gist",
  "GitHub Token 无效或已过期": "GitHub Token tidak valid atau sudah kedaluwarsa",
  "GitHub 认证失败或缺少 gist 权限（401/403）": "Autentikasi GitHub gagal atau tidak memiliki izin gist (401/403)",
  "GitHub Token 无效或无权读取该 Gist（401/403）": "GitHub Token tidak valid atau tidak berhak membaca Gist ini (401/403)",
  "找不到指定的 GitHub Gist（404）": "GitHub Gist yang ditentukan tidak ditemukan (404)",
  "找不到指定的 Gist ID（404），可留空以便上传时自动创建私有 Gist": "Gist ID tidak ditemukan (404). Biarkan kosong agar Gist privat dibuat otomatis saat mengunggah",
  "找不到指定的 Gist ID（404），请清空 Gist ID 以重新自动创建私有 Gist": "Gist ID tidak ditemukan (404). Kosongkan Gist ID agar Gist privat dibuat ulang secara otomatis",
  "尚未绑定 GitHub Gist ID，请先从源设备上传或填写已有 Gist ID": "GitHub Gist ID belum terikat. Unggah dulu dari perangkat sumber atau isi Gist ID yang sudah ada",
  "尚未绑定 GitHub Gist ID，请先在源设备上传或填写 Gist ID": "GitHub Gist ID belum terikat. Unggah dulu di perangkat sumber atau isi Gist ID",
  "请填写有效的 GitHub Token（需包含 gist 权限）": "Isi GitHub Token yang valid (harus memiliki izin gist)",
  "请填写 GitHub Token（需具备 gist 权限）": "Isi GitHub Token (harus memiliki izin gist)",
  "请填写 GitHub Token": "Isi GitHub Token",
  "Cloudflare 槽位访问口令至少需要 8 个字符": "Token akses slot Cloudflare minimal 8 karakter",
  "Cloudflare 槽位名仅支持 1~64 位字母、数字、下划线或连字符": "Nama slot Cloudflare hanya mendukung 1–64 karakter huruf, angka, garis bawah, atau tanda hubung",
  "正在连接下载服务器...": "Menghubungkan ke server unduhan...",
  "正在下载安装包...": "Mengunduh paket instalasi...",
  "正在校验安装包完整性...": "Memverifikasi integritas paket instalasi...",
  "安装包 SHA-256 校验失败，请重试": "Verifikasi SHA-256 paket instalasi gagal. Silakan coba lagi",
  "更新包 SHA-256 校验失败，请重试": "Verifikasi SHA-256 paket pembaruan gagal. Silakan coba lagi",
  "请先开启“允许安装未知来源应用”，开启后返回再次点击安装": "Aktifkan dulu “Izinkan instalasi aplikasi dari sumber tidak dikenal”, lalu kembali dan ketuk Instal lagi",
  "已调起系统安装器，请按提示完成覆盖更新": "Pemasang sistem telah dibuka. Ikuti petunjuk untuk menyelesaikan pembaruan",
  "已有更新任务正在进行中": "Sudah ada tugas pembaruan yang sedang berjalan",
  "当前仓库尚未发布任何 GitHub Release 版本。": "Repositori ini belum merilis versi GitHub Release apa pun.",
  "已下载更新包并打开文件": "Paket pembaruan telah diunduh dan dibuka",
  "已启动安装程序，正在退出并完成替换...": "Pemasang telah diluncurkan, keluar untuk menyelesaikan penggantian...",
  "已在 Safari 打开新版 IPA 下载地址，下载后请通过自签工具覆盖安装": "Alamat unduhan IPA versi baru telah dibuka di Safari. Setelah diunduh, instal menimpa dengan alat self-sign",
  "已打开 DMG 镜像，请将应用拖入 Applications 完成覆盖安装": "Citra DMG telah dibuka. Seret aplikasi ke Applications untuk menyelesaikan instalasi menimpa",
  "Cue 会话有效": "Sesi Cue aktif",
  "Cue 用户登录态无效": "Sesi login pengguna Cue tidak valid",
  "Cue 未找到可用 Agent 会话": "Cue tidak menemukan sesi Agent yang tersedia",
  "Cue Agent 返回错误": "Cue Agent mengembalikan kesalahan",
  "Cue 未返回有效回复": "Cue tidak mengembalikan balasan yang valid",
  "ChatGPT Dot 鉴权已过期，请重新登录": "Autentikasi ChatGPT Dot kedaluwarsa. Silakan login lagi",
  "ChatGPT 当前未登录，请重新授权登录": "ChatGPT saat ini belum login. Silakan otorisasi ulang untuk login",
  "ChatGPT 触发风控验证，请切回网页端窗口手动完成验证": "ChatGPT memicu verifikasi keamanan. Beralihlah ke jendela web untuk menyelesaikan verifikasi secara manual",
  "Hark 会话无效": "Sesi Hark tidak valid",
  "Hark 未登录": "Hark belum login",
  "Hark 登录已过期": "Login Hark kedaluwarsa",
  "Muse 会话未登录": "Muse belum login",
  "Muse 登录已过期": "Login Muse kedaluwarsa",
  "Muse CVM 机密实例需走网页端": "Instans rahasia Muse CVM harus melalui tampilan web",
  "Muse VM 暂未分配，回退 WebView": "VM Muse belum dialokasikan, kembali ke WebView",
  "小豆登录态已失效，请重新登录或导入 Cookie": "Sesi login Xiaodou kedaluwarsa. Silakan login lagi atau impor Cookie",
  "小豆未返回有效文本内容": "Xiaodou tidak mengembalikan konten teks yang valid",
  "小豆流式回复失败": "Balasan streaming Xiaodou gagal",
  "缺少 Hark 登录 Cookie": "Cookie login Hark tidak ada",
  "缺少小豆（豆包）登录 Cookie": "Cookie login Xiaodou (Doubao) tidak ada",
  "所选代理池内没有可用节点（如已勾选订阅节点请先保存代理池）": "Tidak ada node yang tersedia di kumpulan proxy yang dipilih (jika node langganan sudah dicentang, simpan dulu kumpulan proxy)",
  "当前平台不支持内置 sing-box 二级链式代理测试": "Platform saat ini tidak mendukung pengujian proxy berantai dua tingkat sing-box bawaan",
  "仅账号管理页可以拉取云端同步": "Hanya halaman Pengelola Akun yang dapat menarik sinkronisasi cloud",
  "仅账号管理页可以生成云同步配置二维码": "Hanya halaman Pengelola Akun yang dapat membuat kode QR konfigurasi sinkronisasi cloud",
  "仅账号管理页可以导入云同步配置": "Hanya halaman Pengelola Akun yang dapat mengimpor konfigurasi sinkronisasi cloud",
  "仅账号管理页可以保存云端同步配置": "Hanya halaman Pengelola Akun yang dapat menyimpan konfigurasi sinkronisasi cloud",
  "仅账号管理页可以测试云端连接": "Hanya halaman Pengelola Akun yang dapat menguji koneksi cloud",
  "仅账号管理页可以推送云端同步": "Hanya halaman Pengelola Akun yang dapat mendorong sinkronisasi cloud",
  "仅账号管理页可以配置浏览器伴侣": "Hanya halaman Pengelola Akun yang dapat mengonfigurasi pendamping browser",
  "仅账号管理页可以打开浏览器扩展目录": "Hanya halaman Pengelola Akun yang dapat membuka folder ekstensi browser",
  "仅账号管理页可以预热账号": "Hanya halaman Pengelola Akun yang dapat melakukan pemanasan akun",
  "仅账号管理页可以批量切换轻量模式": "Hanya halaman Pengelola Akun yang dapat mengalihkan mode ringan secara massal",
  "当前没有需要切换的账号": "Saat ini tidak ada akun yang perlu dialihkan",
  "仅账号管理页可以读取媒体缓存": "Hanya halaman Pengelola Akun yang dapat membaca media cache",
  "仅账号管理页可以保存附件": "Hanya halaman Pengelola Akun yang dapat menyimpan lampiran",
  "仅账号管理页可以保存消息通道配置": "Hanya halaman Pengelola Akun yang dapat menyimpan pengaturan kanal pesan",
  "仅账号管理页可以删除消息通道": "Hanya halaman Pengelola Akun yang dapat menghapus kanal pesan",
  "仅账号管理页可以查看消息通道状态": "Hanya halaman Pengelola Akun yang dapat melihat status kanal pesan",
  "仅账号管理页可以发起微信扫码绑定": "Hanya halaman Pengelola Akun yang dapat memulai pengikatan WeChat dengan kode QR",
  "仅账号管理页可以轮询微信扫码状态": "Hanya halaman Pengelola Akun yang dapat memeriksa status kode QR WeChat",
  "仅账号管理页可以保存笔记": "Hanya halaman Pengelola Akun yang dapat menyimpan catatan",
  "仅账号管理页可以删除笔记": "Hanya halaman Pengelola Akun yang dapat menghapus catatan",
  "仅账号管理页可以导出笔记": "Hanya halaman Pengelola Akun yang dapat mengekspor catatan",
  "仅账号管理页可以切换 AI 笔记本权限": "Hanya halaman Pengelola Akun yang dapat mengubah izin Notebook AI",
  "仅账号管理页可以处理 AI 笔记请求": "Hanya halaman Pengelola Akun yang dapat memproses permintaan catatan AI",
  "仅账号管理页可以撤销 AI 笔记操作": "Hanya halaman Pengelola Akun yang dapat membatalkan operasi catatan AI",
  "仅账号管理页可以处理群聊授权": "Hanya halaman Pengelola Akun yang dapat memproses persetujuan grup",
  "仅账号管理页可以查看浏览器伴侣状态": "Hanya halaman Pengelola Akun yang dapat melihat status pendamping browser",
  "外部消息通道仅支持桌面端": "Kanal pesan eksternal hanya mendukung desktop",
  "微信 iLink 通道仅支持桌面端": "Kanal WeChat iLink hanya mendukung desktop",
  "浏览器伴侣仅支持桌面端": "Pendamping browser hanya mendukung desktop",
  "无效的缓存文件名": "Nama file cache tidak valid",
  "缓存媒体文件不存在": "File media cache tidak ditemukan",
  "缓存文件体积过大，请使用保存功能到本地查看": "File cache terlalu besar. Gunakan fungsi Simpan untuk melihatnya secara lokal",
  "当前平台暂不支持保存到下载目录": "Platform saat ini belum mendukung penyimpanan ke folder Unduhan",
  "缓存文件已被清理或不存在": "File cache sudah dibersihkan atau tidak ada",
  "仅账号管理页可以刷新代理会话": "Hanya halaman Pengelola Akun yang dapat menyegarkan sesi proxy",
  "代理池名称不能为空": "Nama kumpulan proxy tidak boleh kosong",
  "请至少输入一条有效代理地址，或拉取并勾选至少 1 个订阅节点": "Masukkan setidaknya satu alamat proxy yang valid, atau tarik dan centang setidaknya 1 node langganan",
  "仅账号管理页可以配置代理池": "Hanya halaman Pengelola Akun yang dapat mengonfigurasi kumpulan proxy",
  "仅账号管理页可以删除代理池": "Hanya halaman Pengelola Akun yang dapat menghapus kumpulan proxy",
  "仅账号管理页可以测试代理池": "Hanya halaman Pengelola Akun yang dapat menguji kumpulan proxy",
  "仅账号管理页可以保存代理池": "Hanya halaman Pengelola Akun yang dapat menyimpan kumpulan proxy",
  "代理池内没有可用节点，已阻止直连": "Tidak ada node yang tersedia di kumpulan proxy; koneksi langsung diblokir",
  "叠号 · 通知测试": "DL Akun Manager · Tes Notifikasi",
  "AI 回复通知已启用": "Notifikasi balasan AI telah diaktifkan",
  "请至少开启「系统弹窗通知」或「提示音」中的一项": "Aktifkan setidaknya salah satu dari \"Notifikasi popup sistem\" atau \"Suara notifikasi\"",
  "系统通知权限未授予，请在系统设置中允许「叠号」发送通知": "Izin notifikasi sistem belum diberikan, izinkan \"DL Akun Manager\" mengirim notifikasi di pengaturan sistem",
  "收到新回复": "Balasan baru diterima",
  "[收到图片/附件回复]": "[Balasan gambar/lampiran diterima]",
  "登录态已失效，请在看板中重新登录或切换其他可用账号": "Sesi login kedaluwarsa, silakan login ulang di dashboard atau beralih ke akun lain yang tersedia",
  "当前账号额度已耗尽，建议在看板中一键切换到其他可用账号": "Kuota akun saat ini habis, disarankan beralih ke akun lain yang tersedia di dashboard",
  "Cookie 已过期，请及时刷新或重新登录": "Cookie kedaluwarsa, segera segarkan atau login ulang",
  "Cookie 将在 24 小时内过期，建议提前续签": "Cookie akan kedaluwarsa dalam 24 jam, disarankan memperbarui lebih awal",
};

const BACKEND_PATTERN_RULES: ReadonlyArray<readonly [RegExp, (...args: string[]) => string]> = [
  [/^(.+?)\s*·\s*每日$/, (_, p) => `${tBackend(p)} · Daily`],
  [/^(.+?)\s*·\s*每月$/, (_, p) => `${tBackend(p)} · Monthly`],
  [/^(?:已使用|已用)\s*(\d+(?:\.\d+)?)%$/, (_, pct) => `Used ${pct}%`],
  [/^已用\s*(.+?)\s*\/\s*(.+)$/, (_, u, total) => `Used ${u} / ${total}`],
  [/^(\d+(?:\.\d+)?)%（剩余\s*(.+?)）$/, (_, pct, rem) => `${pct}% (${rem} left)`],
  [/^剩余\s*(\d+(?:\.\d+)?)%$/, (_, pct) => `${pct}% left`],
  [/^剩余(?:额度)?\s*(.+)$/, (_, rem) => `${rem} left`],
  [/^余\s*(.+?)\s*积分$/, (_, rem) => `${rem} credits left`],
  [/^余\s*(.+)$/, (_, rem) => `${rem} left`],
  [/^(.+?)\s*积分$/, (_, n) => `${n} credits`],
  [/^Credits 余额\s*(.+)$/, (_, bal) => `Credits: ${bal}`],
  [/^当前\s*(.+?)\s*\/\s*(.+)$/, (_, cur, max) => `${cur} / ${max}`],
  [/^今天\s*(.+?)\s*重置$/, (_, tm) => `Resets today ${tm}`],
  [/^明天\s*(.+?)\s*重置$/, (_, tm) => `Resets tomorrow ${tm}`],
  [/^(?:将在\s*)?(\d{4})年(\d{1,2})月(\d{1,2})日(?:\s*([0-9:]+))?\s*重置$/, (_, y, m, d, tm) => (tm ? `Resets ${y}-${m}-${d} ${tm}` : `Resets ${y}-${m}-${d}`)],
  [/^(?:将在\s*)?(\d{1,2})月(\d{1,2})日(?:\s*([0-9:]+))?\s*重置$/, (_, m, d, tm) => (tm ? `Resets ${m}/${d} ${tm}` : `Resets ${m}/${d}`)],
  [/^(?:每周限额将在|周限额重置时间[:：]?|将在)\s*(.+?)\s*重置$/, (_, val) => `Resets ${val}`],
  [/^(?:每周限额将在|周限额重置时间[:：]?|将在)\s*(.+)$/, (_, val) => `Resets ${val}`],
  [/^约\s*(\d+)\s*天后重置$/, (_, d) => `Resets in ~${d}d`],
  [/^约\s*(\d+)\s*小时\s*(\d+)\s*分\s*后重置$/, (_, h, m) => `Resets in ~${h}h ${m}m`],
  [/^约\s*(\d+)\s*小时后重置$/, (_, h) => `Resets in ~${h}h`],
  [/^约\s*(\d+)\s*分钟后重置$/, (_, m) => `Resets in ~${m}m`],
  [/^(.+?)\s*重置$/, (_, tm) => `Resets ${tm}`],
  [/^周期[:：]\s*(.+)$/, (_, period) => `Period: ${period}`],
  [/^有效期至\s*(.+)$/, (_, d) => `Valid until ${d}`],
  [/^(.+?)额度$/, (_, name) => `${tBackend(name)} quota`],
  [/^已开启自动同步（每\s*(\d+)\s*分钟\s*\/\s*登录变更即时触发）$/, (_, mins) => `Auto sync on (every ${mins} min / instant on sign-in)`],
  [/^已开启自动同步（每\s*(\d+)\s*分钟）$/, (_, mins) => `Auto sync on (every ${mins} min)`],
  [/^(启动|恢复)检查：本地已是最新$/, (_, phase) => `${phase === "启动" ? "Startup" : "Resume"} check: up to date`],
  [
    /^(启动|恢复)已自动合并（新增\s*(\d+)\s*\/\s*更新\s*(\d+)\s*账号(?:\s*\/\s*同步\s*(\d+)\s*登录态)?）$/,
    (_, phase, a, u, c) =>
      `${phase === "启动" ? "Startup" : "Resume"} auto-merged (+${a} added, ${u} updated${c ? `, ${c} sessions` : ""})`,
  ],
  [/^(启动|恢复)自动拉取跳过：(.*)$/, (_, phase, reason) => `${phase === "启动" ? "Startup" : "Resume"} auto-pull skipped: ${tBackend(reason)}`],
  [/^(启动|恢复)自动合并失败：(.*)$/, (_, phase, reason) => `${phase === "启动" ? "Startup" : "Resume"} auto-merge failed: ${tBackend(reason)}`],
  [
    /^同步完成：新增\s*(\d+)\s*个账号，更新\s*(\d+)\s*个账号，写入\s*(\d+)\s*个账号登录态(?:，合并\s*(\d+)\s*个代理池)?(?:，(\d+)\s*个账号登录态写入失败（(.*)）)?$/,
    (_, a, u, c, pools, failCnt, failErr) =>
      `Synced: +${a} added, ${u} updated, ${c} sessions written${pools ? `, ${pools} proxy pools merged` : ""}${failCnt ? `, ${failCnt} failed (${tBackend(failErr || "")})` : ""}`,
  ],
  [/^自动(上传|加密|解密|同步打包)失败：(.*)$/, (_, kind, reason) => {
    const map: Record<string, string> = { "上传": "upload", "加密": "encryption", "解密": "decryption", "同步打包": "packaging" };
    return `Auto-${map[kind] ?? "sync"} failed: ${tBackend(reason)}`;
  }],
  [/^已同步 Cue Agent\/角色列表（共\s*(\d+)\s*个）$/, (_, count) => `Synced Cue roles (${count} total)`],
  [/^已为「(.+?)」开启原生轻量单聊，已释放网页视图$/, (_, alias) => `Enabled lightweight chat for "${alias}" and released webview`],
  [/^已将「(.+?)」切换回网页端模式$/, (_, alias) => `Switched "${alias}" back to web view`],
  [/^已为「(.+?)」刷新代理会话 IP$/, (_, alias) => `Rotated proxy session IP for "${alias}"`],
  [/^已切换 Cue 角色：(.+)$/, (_, name) => `Switched Cue role: ${name}`],
  [/^已切换到话题：(.+)$/, (_, title) => `Switched topic: ${title}`],
  [/^已归档并开启新的\s*(.+?)\s*对话$/, (_, name) => `Archived and started a new ${tBackend(name)} chat`],
  [/^已添加自定义隔离站点「(.+?)」$/, (_, name) => `Added custom site "${name}"`],
  [/^已删除自定义站点「(.+?)」$/, (_, name) => `Deleted custom site "${name}"`],
  [/^已导出对话记录至下载目录：(.+)$/, (_, file) => `Exported chat to Downloads: ${file}`],
  [/^已导出抓包诊断（(\d+)\s*条请求\/帧，(\d+)\s*条脚本线索）：(.+)$/, (_, r, s, p) => `Exported diagnostics (${r} requests/frames, ${s} script hints): ${p}`],
  [/^Cloudflare 槽位 \[(.+?)\] 连接成功，已检测到云端备份$/, (_, slot) => `Connected to Cloudflare slot [${slot}]; remote backup found`],
  [/^Cloudflare 槽位 \[(.+?)\] 可用（尚无数据，上传后将自动绑定此口令）$/, (_, slot) => `Cloudflare slot [${slot}] ready (empty; first upload binds this token)`],
  [/^GitHub Gist 连接成功，已检测到文件\s*(.+)$/, (_, file) => `Connected to GitHub Gist; found file ${file}`],
  [/^GitHub Gist 连接成功（尚未包含\s*(.+?)，上传后将写入）$/, (_, file) => `Connected to GitHub Gist (${file} not found yet; will create on upload)`],
  [/^GitHub Token 验证通过（(.+?)），首次上传将自动创建私有 Gist$/, (_, login) => `GitHub Token verified (${login}); first upload will create a private Gist`],
  [/^(打开独立会话页面失败|连接云同步服务失败|页面加载失败|OpenAI 授权失败|拉起系统浏览器完成 Google 授权失败|提交账号记录写盘失败|下载更新包失败|网络请求失败|拉取交流群配置失败|加密上传失败|上传到 Cloudflare 槽位失败|上传到 GitHub Gist 失败|上传到 HTTP 端点失败|从 GitHub Gist 拉取失败|从 Cloudflare 槽位拉取失败|从 HTTP 端点拉取失败)[:：]?\s*(.*)$/, (_, prefix, rest) => {
    const labelMap: Record<string, string> = {
      "打开独立会话页面失败": "Failed to open session",
      "连接云同步服务失败": "Cloud sync connection failed",
      "页面加载失败": "Page load failed",
      "OpenAI 授权失败": "OpenAI auth failed",
      "拉起系统浏览器完成 Google 授权失败": "Failed to open system browser for Google sign-in",
      "提交账号记录写盘失败": "Failed to save account record",
      "下载更新包失败": "Failed to download update",
      "网络请求失败": "Network request failed",
      "拉取交流群配置失败": "Failed to fetch community info",
      "加密上传失败": "Encrypted upload failed",
      "上传到 Cloudflare 槽位失败": "Cloudflare upload failed",
      "上传到 GitHub Gist 失败": "GitHub Gist upload failed",
      "上传到 HTTP 端点失败": "HTTP endpoint upload failed",
      "从 GitHub Gist 拉取失败": "GitHub Gist pull failed",
      "从 Cloudflare 槽位拉取失败": "Cloudflare pull failed",
      "从 HTTP 端点拉取失败": "HTTP endpoint pull failed",
    };
    const head = labelMap[prefix] ?? "Operation failed";
    return rest ? `${head}: ${tBackend(rest)}` : head;
  }],
  [/^(?:ChatGPT|Cue) 登录已失效 \(HTTP (\d+)\)$/, (_, code) => `Sign-in expired (HTTP ${code})`],
  [/^小豆(?:会话|登录态)已失效\s*\(([^)]+)\)$/, (_, code) => `Xiaodou session expired (${code})`],
  [/^(.+?)（HTTP\s*(\d+)）$/, (_, msg, code) => `${tBackend(msg)} (HTTP ${code})`],
  [/^(.+?)\s*\(HTTP\s*(\d+)\)$/, (_, msg, code) => `${tBackend(msg)} (HTTP ${code})`],
  [/^解析上传附件「(.+?)」失败[:：]\s*(.*)$/, (_, name, err) => `Failed to parse attachment "${name}": ${tBackend(err)}`],
  [/^缓存上传附件「(.+?)」失败[:：]\s*(.*)$/, (_, name, err) => `Failed to cache attachment "${name}": ${tBackend(err)}`],
  [/^读取缓存媒体失败[:：]\s*(.*)$/, (_, err) => `Failed to read cached media: ${tBackend(err)}`],
  [/^保存文件失败[:：]\s*(.*)$/, (_, err) => `Failed to save file: ${tBackend(err)}`],
  [/^指挥派单\s*·\s*R(\d+)$/, (_, r) => `Commander Dispatch · R${r}`],
  [/^Gagal mengirim notifikasi tes[:：]\s*(.*)$/, (_, err) => `Failed to send test notification: ${tBackend(err)}`],
  [/^Gagal membuat paket terenkripsi[:：]\s*(.*)$/, (_, err) => `Failed to create encrypted package: ${tBackend(err)}`],
  [/^Gagal menyimpan file cadangan[:：]\s*(.*)$/, (_, err) => `Failed to save backup file: ${tBackend(err)}`],
  [/^已将\s*(\d+)\s*个账号切换为原生轻量模式$/, (_, n) => `Switched ${n} accounts to native lightweight mode`],
  [/^已将\s*(\d+)\s*个账号切回网页端模式$/, (_, n) => `Switched ${n} accounts back to web view mode`],
];
const BACKEND_PATTERN_ID: ReadonlyArray<readonly [RegExp, (...args: string[]) => string]> = [
  [/^(.+?)\s*·\s*每日$/, (_, p) => `${tBackend(p)} · Harian`],
  [/^(.+?)\s*·\s*每月$/, (_, p) => `${tBackend(p)} · Bulanan`],
  [/^(?:已使用|已用)\s*(\d+(?:\.\d+)?)%$/, (_, pct) => `Terpakai ${pct}%`],
  [/^已用\s*(.+?)\s*\/\s*(.+)$/, (_, u, total) => `Terpakai ${u} / ${total}`],
  [/^(\d+(?:\.\d+)?)%（剩余\s*(.+?)）$/, (_, pct, rem) => `${pct}% (sisa ${rem})`],
  [/^剩余\s*(\d+(?:\.\d+)?)%$/, (_, pct) => `Sisa ${pct}%`],
  [/^剩余(?:额度)?\s*(.+)$/, (_, rem) => `Sisa ${rem}`],
  [/^余\s*(.+?)\s*积分$/, (_, rem) => `Sisa ${rem} kredit`],
  [/^余\s*(.+)$/, (_, rem) => `Sisa ${rem}`],
  [/^(.+?)\s*积分$/, (_, n) => `${n} kredit`],
  [/^Credits 余额\s*(.+)$/, (_, bal) => `Kredit: ${bal}`],
  [/^当前\s*(.+?)\s*\/\s*(.+)$/, (_, cur, max) => `${cur} / ${max}`],
  [/^今天\s*(.+?)\s*重置$/, (_, tm) => `Reset hari ini ${tm}`],
  [/^明天\s*(.+?)\s*重置$/, (_, tm) => `Reset besok ${tm}`],
  [/^(?:将在\s*)?(\d{4})年(\d{1,2})月(\d{1,2})日(?:\s*([0-9:]+))?\s*重置$/, (_, y, m, d, tm) => (tm ? `Reset ${y}-${m}-${d} ${tm}` : `Reset ${y}-${m}-${d}`)],
  [/^(?:将在\s*)?(\d{1,2})月(\d{1,2})日(?:\s*([0-9:]+))?\s*重置$/, (_, m, d, tm) => (tm ? `Reset ${m}/${d} ${tm}` : `Reset ${m}/${d}`)],
  [/^(?:每周限额将在|周限额重置时间[:：]?|将在)\s*(.+?)\s*重置$/, (_, val) => `Reset ${val}`],
  [/^(?:每周限额将在|周限额重置时间[:：]?|将在)\s*(.+)$/, (_, val) => `Reset ${val}`],
  [/^约\s*(\d+)\s*天后重置$/, (_, d) => `Reset sekitar ${d} hari lagi`],
  [/^约\s*(\d+)\s*小时\s*(\d+)\s*分\s*后重置$/, (_, h, m) => `Reset sekitar ${h} jam ${m} menit lagi`],
  [/^约\s*(\d+)\s*小时后重置$/, (_, h) => `Reset sekitar ${h} jam lagi`],
  [/^约\s*(\d+)\s*分钟后重置$/, (_, m) => `Reset sekitar ${m} menit lagi`],
  [/^(.+?)\s*重置$/, (_, tm) => `Reset ${tm}`],
  [/^周期[:：]\s*(.+)$/, (_, period) => `Periode: ${period}`],
  [/^有效期至\s*(.+)$/, (_, d) => `Berlaku hingga ${d}`],
  [/^(.+?)额度$/, (_, name) => `Kuota ${tBackend(name)}`],
  [/^已开启自动同步（每\s*(\d+)\s*分钟\s*\/\s*登录变更即时触发）$/, (_, mins) => `Sinkronisasi otomatis aktif (setiap ${mins} menit / langsung saat login berubah)`],
  [/^已开启自动同步（每\s*(\d+)\s*分钟）$/, (_, mins) => `Sinkronisasi otomatis aktif (setiap ${mins} menit)`],
  [/^(启动|恢复)检查：本地已是最新$/, (_, phase) => `${phase === "启动" ? "Mulai" : "Lanjutkan"} memeriksa: sudah terbaru`],
  [
    /^(启动|恢复)已自动合并（新增\s*(\d+)\s*\/\s*更新\s*(\d+)\s*账号(?:\s*\/\s*同步\s*(\d+)\s*登录态)?）$/,
    (_, phase, a, u, c) =>
      `${phase === "启动" ? "Mulai" : "Lanjutkan"} penggabungan otomatis (+${a} ditambahkan, ${u} diperbarui${c ? `, ${c} sesi login` : ""})`,
  ],
  [/^(启动|恢复)自动拉取跳过：(.*)$/, (_, phase, reason) => `${phase === "启动" ? "Mulai" : "Lanjutkan"} penarikan otomatis dilewati: ${tBackend(reason)}`],
  [/^(启动|恢复)自动合并失败：(.*)$/, (_, phase, reason) => `${phase === "启动" ? "Mulai" : "Lanjutkan"} penggabungan otomatis gagal: ${tBackend(reason)}`],
  [
    /^同步完成：新增\s*(\d+)\s*个账号，更新\s*(\d+)\s*个账号，写入\s*(\d+)\s*个账号登录态(?:，合并\s*(\d+)\s*个代理池)?(?:，(\d+)\s*个账号登录态写入失败（(.*)）)?$/,
    (_, a, u, c, pools, failCnt, failErr) =>
      `Tersinkron: +${a} ditambahkan, ${u} diperbarui, ${c} sesi login ditulis${pools ? `, ${pools} kumpulan proxy digabungkan` : ""}${failCnt ? `, ${failCnt} gagal (${tBackend(failErr || "")})` : ""}`,
  ],
  [/^自动(上传|加密|解密|同步打包)失败：(.*)$/, (_, kind, reason) => {
    const map: Record<string, string> = { "上传": "unggah", "加密": "enkripsi", "解密": "dekripsi", "同步打包": "pengemasan" };
    return `Gagal otomatis-${map[kind] ?? "sinkron"}: ${tBackend(reason)}`;
  }],
  [/^已同步 Cue Agent\/角色列表（共\s*(\d+)\s*个）$/, (_, count) => `Daftar peran Cue tersinkron (${count} total)`],
  [/^已为「(.+?)」开启原生轻量单聊，已释放网页视图$/, (_, alias) => `Obrolan ringan native diaktifkan untuk "${alias}", tampilan web dilepas`],
  [/^已将「(.+?)」切换回网页端模式$/, (_, alias) => `"${alias}" dikembalikan ke mode tampilan web`],
  [/^已为「(.+?)」刷新代理会话 IP$/, (_, alias) => `IP sesi proxy untuk "${alias}" telah dirotasi`],
  [/^已切换 Cue 角色：(.+)$/, (_, name) => `Peran Cue diganti: ${name}`],
  [/^已切换到话题：(.+)$/, (_, title) => `Topik diganti: ${title}`],
  [/^已归档并开启新的\s*(.+?)\s*对话$/, (_, name) => `Diarsipkan dan memulai obrolan ${tBackend(name)} baru`],
  [/^已添加自定义隔离站点「(.+?)」$/, (_, name) => `Situs kustom "${name}" ditambahkan`],
  [/^已删除自定义站点「(.+?)」$/, (_, name) => `Situs kustom "${name}" dihapus`],
  [/^已导出对话记录至下载目录：(.+)$/, (_, file) => `Riwayat obrolan diekspor ke folder Unduhan: ${file}`],
  [/^已导出抓包诊断（(\d+)\s*条请求\/帧，(\d+)\s*条脚本线索）：(.+)$/, (_, r, s, p) => `Diagnostik diekspor (${r} permintaan/frame, ${s} petunjuk skrip): ${p}`],
  [/^Cloudflare 槽位 \[(.+?)\] 连接成功，已检测到云端备份$/, (_, slot) => `Terhubung ke slot Cloudflare [${slot}]; cadangan cloud ditemukan`],
  [/^Cloudflare 槽位 \[(.+?)\] 可用（尚无数据，上传后将自动绑定此口令）$/, (_, slot) => `Slot Cloudflare [${slot}] siap (masih kosong; unggahan pertama akan mengikat token ini)`],
  [/^GitHub Gist 连接成功，已检测到文件\s*(.+)$/, (_, file) => `Terhubung ke GitHub Gist; file ditemukan: ${file}`],
  [/^GitHub Gist 连接成功（尚未包含\s*(.+?)，上传后将写入）$/, (_, file) => `Terhubung ke GitHub Gist (${file} belum ada; akan dibuat saat unggah)`],
  [/^GitHub Token 验证通过（(.+?)），首次上传将自动创建私有 Gist$/, (_, login) => `GitHub Token terverifikasi (${login}); unggahan pertama akan membuat Gist privat`],
  [/^(打开独立会话页面失败|连接云同步服务失败|页面加载失败|OpenAI 授权失败|拉起系统浏览器完成 Google 授权失败|提交账号记录写盘失败|下载更新包失败|网络请求失败|拉取交流群配置失败|加密上传失败|上传到 Cloudflare 槽位失败|上传到 GitHub Gist 失败|上传到 HTTP 端点失败|从 GitHub Gist 拉取失败|从 Cloudflare 槽位拉取失败|从 HTTP 端点拉取失败)[:：]?\s*(.*)$/, (_, prefix, rest) => {
    const labelMap: Record<string, string> = {
      "打开独立会话页面失败": "Gagal membuka sesi",
      "连接云同步服务失败": "Gagal terhubung ke layanan sinkronisasi cloud",
      "页面加载失败": "Gagal memuat halaman",
      "OpenAI 授权失败": "Autentikasi OpenAI gagal",
      "拉起系统浏览器完成 Google 授权失败": "Gagal membuka browser sistem untuk login Google",
      "提交账号记录写盘失败": "Gagal menyimpan catatan akun",
      "下载更新包失败": "Gagal mengunduh paket pembaruan",
      "网络请求失败": "Permintaan jaringan gagal",
      "拉取交流群配置失败": "Gagal mengambil konfigurasi komunitas",
      "加密上传失败": "Gagal mengunggah terenkripsi",
      "上传到 Cloudflare 槽位失败": "Gagal mengunggah ke slot Cloudflare",
      "上传到 GitHub Gist 失败": "Gagal mengunggah ke GitHub Gist",
      "上传到 HTTP 端点失败": "Gagal mengunggah ke endpoint HTTP",
      "从 GitHub Gist 拉取失败": "Gagal menarik dari GitHub Gist",
      "从 Cloudflare 槽位拉取失败": "Gagal menarik dari slot Cloudflare",
      "从 HTTP 端点拉取失败": "Gagal menarik dari endpoint HTTP",
    };
    const head = labelMap[prefix] ?? "Operasi gagal";
    return rest ? `${head}: ${tBackend(rest)}` : head;
  }],
  [/^(?:ChatGPT|Cue) 登录已失效 \(HTTP (\d+)\)$/, (_, code) => `Sesi login kedaluwarsa (HTTP ${code})`],
  [/^小豆(?:会话|登录态)已失效\s*\(([^)]+)\)$/, (_, code) => `Sesi Xiaodou kedaluwarsa (${code})`],
  [/^(.+?)（HTTP\s*(\d+)）$/, (_, msg, code) => `${tBackend(msg)} (HTTP ${code})`],
  [/^(.+?)\s*\(HTTP\s*(\d+)\)$/, (_, msg, code) => `${tBackend(msg)} (HTTP ${code})`],
  [/^解析上传附件「(.+?)」失败[:：]\s*(.*)$/, (_, name, err) => `Gagal mengurai lampiran "${name}": ${tBackend(err)}`],
  [/^缓存上传附件「(.+?)」失败[:：]\s*(.*)$/, (_, name, err) => `Gagal menyimpan lampiran "${name}" ke cache: ${tBackend(err)}`],
  [/^读取缓存媒体失败[:：]\s*(.*)$/, (_, err) => `Gagal membaca media cache: ${tBackend(err)}`],
  [/^保存文件失败[:：]\s*(.*)$/, (_, err) => `Gagal menyimpan file: ${tBackend(err)}`],
  [/^指挥派单\s*·\s*R(\d+)$/, (_, r) => `Perintah Komandan · R${r}`],
  [/^已将\s*(\d+)\s*个账号切换为原生轻量模式$/, (_, n) => `${n} akun dialihkan ke mode ringan native`],
  [/^已将\s*(\d+)\s*个账号切回网页端模式$/, (_, n) => `${n} akun dikembalikan ke mode tampilan web`],
];

export function tBackend(source: string): string {
  if (!source) return source;
  // Pesan backend baru sudah berbahasa Indonesia; untuk pengguna English,
  // terjemahkan dulu lewat peta Indonesia -> English di bawah.
  if (language === "en" && Object.hasOwn(BACKEND_EXACT_EN, source.trim())) {
    return BACKEND_EXACT_EN[source.trim()];
  }
  if (!CJK_RE.test(source)) {
    return source;
  }
  const trimmed = source.trim();
  const localized = lookup(trimmed);
  if (localized !== undefined) {
    return localized;
  }
  if (language === "id") {
    if (Object.hasOwn(BACKEND_EXACT_ID, trimmed)) {
      return BACKEND_EXACT_ID[trimmed];
    }
    for (const [re, formatter] of BACKEND_PATTERN_ID) {
      const match = trimmed.match(re);
      if (match) {
        return formatter(...match);
      }
    }
  }
  if (Object.hasOwn(BACKEND_EXACT_EN, trimmed)) {
    return BACKEND_EXACT_EN[trimmed];
  }
  for (const [re, formatter] of BACKEND_PATTERN_RULES) {
    const match = trimmed.match(re);
    if (match) {
      return formatter(...match);
    }
  }
  return source;
}

export function tError(err: unknown): string {
  return tBackend(String(err));
}
