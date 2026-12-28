package app.swingverse.android

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.SslErrorHandler
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast

class MainActivity : Activity() {
    private lateinit var root: FrameLayout
    private lateinit var webView: WebView
    private lateinit var progress: ProgressBar
    private var errorOverlay: View? = null
    private var lastLoadFailed = false

    companion object {
        private const val GAME_URL = "https://swingverse.app/"
        private const val GAME_HOST = "swingverse.app"
        private val BG = Color.rgb(24, 21, 47)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        enterImmersiveMode()
        buildShell()
        createGameView()
        if (savedInstanceState == null) {
            webView.loadUrl(GAME_URL)
        } else {
            webView.restoreState(savedInstanceState)
            if (webView.url.isNullOrBlank()) webView.loadUrl(GAME_URL)
        }
    }

    private fun buildShell() {
        root = FrameLayout(this).apply {
            setBackgroundColor(BG)
            keepScreenOn = true
        }
        progress = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            isIndeterminate = true
            progressTintList = android.content.res.ColorStateList.valueOf(Color.rgb(255, 139, 121))
            indeterminateTintList = android.content.res.ColorStateList.valueOf(Color.rgb(255, 139, 121))
        }
        setContentView(root)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun createGameView() {
        webView = WebView(this).apply {
            setBackgroundColor(BG)
            setLayerType(View.LAYER_TYPE_HARDWARE, null)
            isFocusable = true
            isFocusableInTouchMode = true
            keepScreenOn = true

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                javaScriptCanOpenWindowsAutomatically = false
                setSupportMultipleWindows(false)
                loadsImagesAutomatically = true
                blockNetworkImage = false
                allowFileAccess = false
                allowContentAccess = false
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
                useWideViewPort = true
                loadWithOverviewMode = false
                mediaPlaybackRequiresUserGesture = true
                cacheMode = WebSettings.LOAD_DEFAULT
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            }

            CookieManager.getInstance().setAcceptCookie(true)
            CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)

            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                    val uri = request.url
                    val scheme = uri.scheme?.lowercase()
                    val host = uri.host?.lowercase()
                    if (scheme == "https" && (host == GAME_HOST || host == "www.$GAME_HOST")) {
                        return false
                    }
                    if (scheme == "http" || scheme == "https" || scheme == "mailto" || scheme == "tel") {
                        return openExternal(uri)
                    }
                    return true
                }

                override fun onPageStarted(view: WebView, url: String, favicon: android.graphics.Bitmap?) {
                    lastLoadFailed = false
                    hideError()
                    progress.setVisibility(View.VISIBLE)
                }

                override fun onPageCommitVisible(view: WebView, url: String) {
                    hideError()
                }

                override fun onPageFinished(view: WebView, url: String) {
                    progress.setVisibility(View.GONE)
                    if (!lastLoadFailed) hideError()
                }

                override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                    if (request.isForMainFrame) {
                        lastLoadFailed = true
                        progress.setVisibility(View.GONE)
                        showError("Não foi possível carregar o Swingverse. Verifique sua conexão e tente novamente.")
                    }
                }

                override fun onReceivedSslError(view: WebView, handler: SslErrorHandler, error: android.net.http.SslError) {
                    handler.cancel()
                    lastLoadFailed = true
                    progress.setVisibility(View.GONE)
                    showError("A conexão segura com o site não pôde ser confirmada.")
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onProgressChanged(view: WebView, newProgress: Int) {
                    if (newProgress >= 100) progress.setVisibility(View.GONE)
                    else {
                        progress.setVisibility(View.VISIBLE)
                        progress.isIndeterminate = false
                        progress.progress = newProgress
                    }
                }
            }
        }

        root.addView(webView, FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ))
        root.addView(progress, FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            dp(3),
            Gravity.TOP
        ))
    }

    private fun openExternal(uri: Uri): Boolean {
        return try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
            true
        } catch (_: Exception) {
            Toast.makeText(this, "Não há aplicativo disponível para abrir este link.", Toast.LENGTH_SHORT).show()
            true
        }
    }

    private fun showError(message: String) {
        hideError()
        val panel = FrameLayout(this).apply {
            setBackgroundColor(BG)
            isClickable = true
            isFocusable = true
        }
        val content = android.widget.LinearLayout(this).apply {
            orientation = android.widget.LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(dp(28), dp(28), dp(28), dp(28))
        }
        val title = TextView(this).apply {
            text = "SWINGVERSE"
            textSize = 25f
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
            letterSpacing = 0.16f
        }
        val detail = TextView(this).apply {
            text = message
            textSize = 15f
            setTextColor(Color.rgb(220, 216, 232))
            gravity = Gravity.CENTER
            setPadding(0, dp(18), 0, dp(24))
        }
        val retry = TextView(this).apply {
            text = "TENTAR NOVAMENTE"
            textSize = 14f
            setTextColor(Color.rgb(24, 21, 47))
            gravity = Gravity.CENTER
            setPadding(dp(26), dp(15), dp(26), dp(15))
            setBackgroundColor(Color.rgb(255, 177, 140))
            isClickable = true
            isFocusable = true
            setOnClickListener {
                hideError()
                webView.loadUrl(GAME_URL)
            }
        }
        content.addView(title)
        content.addView(detail)
        content.addView(retry, android.widget.LinearLayout.LayoutParams(
            android.widget.LinearLayout.LayoutParams.WRAP_CONTENT,
            android.widget.LinearLayout.LayoutParams.WRAP_CONTENT
        ))
        panel.addView(content, FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ))
        errorOverlay = panel
        root.addView(panel, FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ))
    }

    private fun hideError() {
        errorOverlay?.let { root.removeView(it) }
        errorOverlay = null
    }

    private fun enterImmersiveMode() {
        @Suppress("DEPRECATION")
        window.decorView.systemUiVisibility = (
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                or View.SYSTEM_UI_FLAG_FULLSCREEN
                or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            )
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) enterImmersiveMode()
    }

    @Deprecated("Deprecated in Android API")
    override fun onBackPressed() {
        if (::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        if (::webView.isInitialized) webView.saveState(outState)
        super.onSaveInstanceState(outState)
    }

    override fun onPause() {
        if (::webView.isInitialized) webView.onPause()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        if (::webView.isInitialized) webView.onResume()
        enterImmersiveMode()
    }

    override fun onDestroy() {
        if (::webView.isInitialized) {
            root.removeView(webView)
            webView.stopLoading()
            webView.webChromeClient = null
            webView.webViewClient = WebViewClient()
            webView.destroy()
        }
        super.onDestroy()
    }
}
