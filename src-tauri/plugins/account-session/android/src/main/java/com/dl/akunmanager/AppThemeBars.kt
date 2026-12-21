package com.dl.akunmanager

import android.app.Activity
import android.content.Context
import android.content.res.Configuration
import androidx.core.view.WindowCompat

// v0.7.18-ID: tema efektif aplikasi (gelap/terang) dicerminkan ke
// SharedPreferences oleh setStatusBarAppearance (jalur yang sudah ada sejak
// v0.6.9-ID untuk ikon status bar jendela utama), supaya activity native
// (BrowserActivity + AccountWebActivity) memakai latar bilah + ikon status
// bar yang sama dengan tema aplikasi — bukan selalu terang seperti
// sebelumnya, yang membuat status bar terlihat menyatu/ketutupan.
internal object AppThemeBars {
    private const val PREFS_NAME = "dl.akunmanager_ui_prefs"
    private const val PREF_DARK_KEY = "ui_effective_dark"

    fun saveEffectiveDark(context: Context, dark: Boolean) {
        context.applicationContext
            .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putBoolean(PREF_DARK_KEY, dark)
            .apply()
    }

    fun isDark(context: Context): Boolean {
        val prefs = context.applicationContext
            .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        if (prefs.contains(PREF_DARK_KEY)) {
            return prefs.getBoolean(PREF_DARK_KEY, false)
        }
        // Belum pernah diset frontend (mis. activity dipulihkan sistem):
        // ikuti mode malam sistem.
        val night = context.resources.configuration.uiMode and
            Configuration.UI_MODE_NIGHT_MASK
        return night == Configuration.UI_MODE_NIGHT_YES
    }

    // Ikon status bar + navbar: terang di tema gelap, gelap di tema terang.
    // Warna latar bar diset juga untuk Android lama (sebelum edge-to-edge
    // dipaksakan); di Android baru latar di belakang bar digambar toolbar.
    fun applyToWindow(activity: Activity, dark: Boolean) {
        runCatching {
            val window = activity.window
            val controller = WindowCompat.getInsetsController(window, window.decorView)
            controller.isAppearanceLightStatusBars = !dark
            controller.isAppearanceLightNavigationBars = !dark
            @Suppress("DEPRECATION")
            window.statusBarColor = palette(dark).barBg
            @Suppress("DEPRECATION")
            window.navigationBarColor = palette(dark).barBg
        }
    }

    data class Palette(
        val barBg: Int,
        val pageBg: Int,
        val capsuleBg: Int,
        val text: Int,
        val hint: Int,
        val divider: Int,
    )

    fun palette(dark: Boolean): Palette = if (dark) {
        Palette(
            barBg = 0xFF121922.toInt(),
            pageBg = 0xFF0B0F14.toInt(),
            capsuleBg = 0xFF1F2733.toInt(),
            text = 0xFFF2F5F9.toInt(),
            hint = 0xFF9AA7B4.toInt(),
            divider = 0xFF2A3442.toInt(),
        )
    } else {
        Palette(
            barBg = 0xFFEDF0F4.toInt(),
            pageBg = 0xFFF7F7F7.toInt(),
            capsuleBg = 0xFFFFFFFF.toInt(),
            text = 0xFF191919.toInt(),
            hint = 0xFF6B7280.toInt(),
            divider = 0xFFD3D9E2.toInt(),
        )
    }
}
