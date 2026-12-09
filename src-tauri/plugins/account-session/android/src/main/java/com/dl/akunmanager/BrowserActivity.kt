package com.dl.akunmanager

import android.annotation.SuppressLint
import android.app.DownloadManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.view.Gravity
import android.view.ViewGroup
import android.view.inputmethod.EditorInfo
import android.webkit.URLUtil
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ProgressBar
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity

// v0.6.7-ID: browser ringan yang tetap di dalam aplikasi — WebView milik
// aplikasi sendiri, bukan Chrome Custom Tabs (yang membuka UI Chrome dan
// terasa pindah ke aplikasi lain). Tidak memakai sesi/profil akun: cookie
// browser ini terpisah dari cookie akun DL Akun Manager.
class BrowserActivity : AppCompatActivity() {
  companion object {
    const val EXTRA_URL = "com.dl.akunmanager.browser.URL"
  }

  private lateinit var webView: WebView
  private lateinit var urlBar: EditText
  private lateinit var backButton: Button
  private lateinit var forwardButton: Button
  private lateinit var progressBar: ProgressBar

  private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

  private fun normalizeBrowserUrl(raw: String): String {
    val t = raw.trim()
    if (t.isEmpty()) return ""
    if (t.startsWith("http://", ignoreCase = true) || t.startsWith("https://", ignoreCase = true)) {
      return t
    }
    if (t.contains(" ") || !t.contains(".")) {
      return "https://www.google.com/search?q=" + Uri.encode(t)
    }
    return "https://$t"
  }

  private fun loadBrowserUrl(raw: String) {
    val url = normalizeBrowserUrl(raw)
    if (url.isNotEmpty()) {
      webView.loadUrl(url)
    }
  }

  private fun refreshNavButtons() {
    backButton.isEnabled = webView.canGoBack()
    forwardButton.isEnabled = webView.canGoForward()
  }

  private fun navButton(label: String): Button {
    return Button(this).apply {
      text = label
      setPadding(dp(10), 0, dp(10), 0)
      minimumWidth = 0
    }
  }

  @SuppressLint("SetJavaScriptEnabled")
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    backButton = navButton("‹").apply { setOnClickListener { if (webView.canGoBack()) webView.goBack() } }
    forwardButton = navButton("›").apply { setOnClickListener { if (webView.canGoForward()) webView.goForward() } }
    val reloadButton = navButton("↻").apply { setOnClickListener { webView.reload() } }
    val closeButton = navButton("✕").apply { setOnClickListener { finish() } }
    urlBar = EditText(this).apply {
      setSingleLine()
      imeOptions = EditorInfo.IME_ACTION_GO
      inputType = android.text.InputType.TYPE_TEXT_VARIATION_URI
      hint = "Alamat web"
      setOnEditorActionListener { _, actionId, _ ->
        if (actionId == EditorInfo.IME_ACTION_GO) {
          loadBrowserUrl(text.toString())
          true
        } else {
          false
        }
      }
    }

    val toolbar = LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
      gravity = Gravity.CENTER_VERTICAL
      setPadding(dp(4), dp(4), dp(4), dp(4))
      addView(backButton)
      addView(forwardButton)
      addView(reloadButton)
      addView(
        urlBar,
        LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f),
      )
      addView(closeButton)
    }

    progressBar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
      max = 100
      layoutParams = LinearLayout.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        dp(3),
      )
    }

    webView = WebView(this).apply {
      settings.apply {
        javaScriptEnabled = true
        domStorageEnabled = true
        databaseEnabled = true
        useWideViewPort = true
        loadWithOverviewMode = true
        mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
        allowFileAccess = false
        allowContentAccess = false
        mediaPlaybackRequiresUserGesture = false
      }
      webViewClient = object : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
          val scheme = request.url.scheme?.lowercase() ?: ""
          return if (scheme == "http" || scheme == "https") {
            false // tetap di WebView ini
          } else {
            runCatching { startActivity(Intent(Intent.ACTION_VIEW, request.url)) }
            true
          }
        }

        override fun onPageFinished(view: WebView, url: String) {
          urlBar.setText(url)
          refreshNavButtons()
        }
      }
      webChromeClient = object : WebChromeClient() {
        override fun onProgressChanged(view: WebView, newProgress: Int) {
          progressBar.progress = newProgress
          progressBar.visibility = if (newProgress >= 100) ProgressBar.GONE else ProgressBar.VISIBLE
        }
      }
      setDownloadListener { url, userAgent, contentDisposition, mimeType, _ ->
        runCatching {
          val fileName = URLUtil.guessFileName(url, contentDisposition, mimeType)
          val request = DownloadManager.Request(Uri.parse(url))
            .setMimeType(mimeType)
            .addRequestHeader("User-Agent", userAgent)
            .setTitle(fileName)
            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName)
          (getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager).enqueue(request)
        }
      }
    }

    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      addView(toolbar)
      addView(progressBar)
      addView(
        webView,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          0,
          1f,
        ),
      )
    }
    setContentView(root)

    onBackPressedDispatcher.addCallback(
      this,
      object : OnBackPressedCallback(true) {
        override fun handleOnBackPressed() {
          if (webView.canGoBack()) {
            webView.goBack()
          } else {
            isEnabled = false
            onBackPressedDispatcher.onBackPressed()
          }
        }
      },
    )

    val initial = intent.getStringExtra(EXTRA_URL).orEmpty()
    if (initial.isNotBlank()) {
      loadBrowserUrl(initial)
    }
    refreshNavButtons()
  }

  override fun onDestroy() {
    if (::webView.isInitialized) {
      webView.destroy()
    }
    super.onDestroy()
  }
}
