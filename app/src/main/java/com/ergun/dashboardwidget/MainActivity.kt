package com.ergun.dashboardwidget

import android.Manifest
import android.app.ActivityManager
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.location.Location
import android.location.LocationManager
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.StatFs
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.CheckBox
import android.widget.LinearLayout
import android.widget.RadioButton
import android.widget.RadioGroup
import android.widget.ScrollView
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.core.app.ActivityCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import java.util.concurrent.TimeUnit

class MainActivity : ComponentActivity() {
    private val preferences by lazy { getSharedPreferences(PREFERENCES_NAME, MODE_PRIVATE) }
    private lateinit var notificationStatus: TextView
    private lateinit var calendarStatus: TextView
    private lateinit var calendarOptions: LinearLayout
    private lateinit var locationStatus: TextView
    private lateinit var paletteOptions: LinearLayout

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val detailSection = intent.getStringExtra(EXTRA_DETAIL_SECTION)

        val weatherRequest = PeriodicWorkRequestBuilder<WeatherWorker>(30, TimeUnit.MINUTES).build()
        WorkManager.getInstance(this).enqueueUniquePeriodicWork(
            "weather_refresh",
            ExistingPeriodicWorkPolicy.KEEP,
            weatherRequest
        )

        setContentView(
            if (detailSection == null) createSettingsScreen()
            else createDetailScreen(detailSection)
        )
        refreshAllWidgets()
        if (detailSection == null) {
            refreshPermissionStatus()
            renderPaletteOptions()
            if (hasLocationPermission()) requestWeatherLocation()
        }
    }

    private fun enqueueWeatherRefresh() {
        WorkManager.getInstance(this).enqueue(OneTimeWorkRequestBuilder<WeatherWorker>().build())
    }

    private fun requestWeatherLocation() {
        val locationManager = getSystemService(LOCATION_SERVICE) as LocationManager
        val hasFineLocation = ContextCompat.checkSelfPermission(
            this, Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val providers = if (hasFineLocation) {
            listOf(LocationManager.NETWORK_PROVIDER, LocationManager.GPS_PROVIDER)
        } else {
            listOf(LocationManager.NETWORK_PROVIDER)
        }
        val provider = providers.firstOrNull {
            runCatching { locationManager.isProviderEnabled(it) }.getOrDefault(false)
        }
        if (provider == null) {
            locationStatus.text = "Konum hizmeti kapalı. Telefon ayarlarından açıp tekrar deneyin."
            return
        }

        locationStatus.text = "Konum alınıyor…"
        val cached = runCatching { locationManager.getLastKnownLocation(provider) }.getOrNull()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            runCatching {
                locationManager.getCurrentLocation(provider, null, mainExecutor) { location ->
                    saveWeatherLocation(location ?: cached)
                }
            }.onFailure {
                saveWeatherLocation(cached)
            }
        } else {
            saveWeatherLocation(cached)
        }
    }

    private fun saveWeatherLocation(location: Location?) {
        if (location == null) {
            locationStatus.text = "Konum alınamadı. Konum hizmetini açıp tekrar deneyin."
            return
        }
        preferences.edit()
            .putString("weather_latitude", location.latitude.toString())
            .putString("weather_longitude", location.longitude.toString())
            .putString(
                "weather_location",
                String.format(java.util.Locale.getDefault(), "Konum: %.3f, %.3f", location.latitude, location.longitude)
            )
            .apply()
        refreshPermissionStatus()
        enqueueWeatherRefresh()
    }

    private fun hasLocationPermission(): Boolean =
        ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) ==
            PackageManager.PERMISSION_GRANTED ||
            ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) ==
            PackageManager.PERMISSION_GRANTED

    override fun onResume() {
        super.onResume()
        if (::notificationStatus.isInitialized) {
            refreshPermissionStatus()
            refreshAllWidgets()
        }
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == REQUEST_CALENDAR) {
            refreshPermissionStatus()
            refreshAllWidgets()
        } else if (requestCode == REQUEST_LOCATION) {
            refreshPermissionStatus()
            if (grantResults.any { it == PackageManager.PERMISSION_GRANTED }) {
                requestWeatherLocation()
            }
        }
    }

    private fun createSettingsScreen(): View {
        val scrollView = ScrollView(this).apply {
            setBackgroundColor(Color.rgb(244, 246, 250))
            isFillViewport = true
        }
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(28), dp(20), dp(28))
        }
        scrollView.addView(content)

        content.addView(text("Kişisel Dashboard", 28, Color.rgb(25, 34, 52), true))
        content.addView(text("Widget'ını kendine göre düzenle ve gerekli erişimleri buradan aç.", 15,
            Color.rgb(91, 101, 117), false, dp(6)))

        val appearance = section(content, "Görünüm", "Seçimler kaydedilir ve ana ekrandaki widget'a uygulanır.")
        appearance.addView(text("Vurgu rengi", 14, Color.rgb(45, 54, 68), true, dp(14)))
        paletteOptions = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        appearance.addView(paletteOptions)

        appearance.addView(text("Yazı renk şeması", 14, Color.rgb(45, 54, 68), true, dp(16)))
        appearance.addView(optionGroup(
            listOf(
                "Otomatik" to WidgetTextColors.SCHEME_AUTO,
                "Mavi" to WidgetTextColors.SCHEME_BLUE,
                "Yeşil" to WidgetTextColors.SCHEME_GREEN,
                "Mor" to WidgetTextColors.SCHEME_PURPLE,
                "Turuncu" to WidgetTextColors.SCHEME_ORANGE
            ),
            preferences.getString(WidgetSettings.KEY_TEXT_SCHEME, WidgetTextColors.SCHEME_AUTO)
                ?: WidgetTextColors.SCHEME_AUTO,
            orientation = RadioGroup.VERTICAL
        ) {
            preferences.edit().putString(WidgetSettings.KEY_TEXT_SCHEME, it).apply()
            refreshAllWidgets()
        })

        appearance.addView(text("Widget teması", 14, Color.rgb(45, 54, 68), true, dp(16)))
        appearance.addView(optionGroup(
            listOf("Açık" to "light", "Koyu" to "dark"),
            preferences.getString(KEY_THEME, THEME_LIGHT) ?: THEME_LIGHT
        ) { preferences.edit().putString(KEY_THEME, it).apply(); refreshAllWidgets() })

        appearance.addView(text("Köşe şekli", 14, Color.rgb(45, 54, 68), true, dp(12)))
        appearance.addView(optionGroup(
            listOf("Yuvarlak" to "rounded", "Kare" to "square"),
            preferences.getString(KEY_SHAPE, SHAPE_ROUNDED) ?: SHAPE_ROUNDED
        ) { preferences.edit().putString(KEY_SHAPE, it).apply(); refreshAllWidgets() })

        appearance.addView(text("Arka plan", 14, Color.rgb(45, 54, 68), true, dp(12)))
        appearance.addView(optionGroup(
            listOf(
                "Normal" to BACKGROUND_NORMAL,
                "Cam efekti" to BACKGROUND_GLASS,
                "Şeffaf" to BACKGROUND_TRANSPARENT
            ),
            preferences.getString(KEY_BACKGROUND, BACKGROUND_NORMAL) ?: BACKGROUND_NORMAL
        ) { preferences.edit().putString(KEY_BACKGROUND, it).apply(); refreshAllWidgets() })
        appearance.addView(text(
            "Cam efekti, ana ekranı hafifçe gösteren yarı saydam bir yüzey kullanır.",
            12, Color.rgb(104, 113, 127), false, dp(4)
        ))

        val widgetParts = section(
            content,
            "Widget bölümleri",
            "İhtiyacın olmayan alanları gizleyerek widget'ı sadeleştir."
        )
        listOf(
            "Pil seviyesi" to WidgetSettings.KEY_SHOW_BATTERY,
            "Depolama" to WidgetSettings.KEY_SHOW_STORAGE,
            "RAM" to WidgetSettings.KEY_SHOW_RAM,
            "Cihaz sıcaklığı" to WidgetSettings.KEY_SHOW_TEMPERATURE,
            "Hava durumu" to WidgetSettings.KEY_SHOW_WEATHER,
            "Takvim" to WidgetSettings.KEY_SHOW_CALENDAR,
            "Saat ve tarih" to WidgetSettings.KEY_SHOW_CLOCK,
            "WhatsApp bildirimleri" to WidgetSettings.KEY_SHOW_WHATSAPP,
            "Gmail bildirimleri" to WidgetSettings.KEY_SHOW_EMAILS,
            "Bugünün etkinlikleri" to WidgetSettings.KEY_SHOW_EVENTS
        ).forEach { (label, key) ->
            addWidgetVisibilityOption(widgetParts, label, key)
        }

        val clockSettings = section(content, "Saat biçimi", "Widget saatinin gösterim biçimini seç.")
        clockSettings.addView(optionGroup(
            listOf("Cihaz ayarı" to "system", "24 saat" to "24h", "12 saat" to "12h"),
            preferences.getString(WidgetSettings.KEY_CLOCK_FORMAT, "system") ?: "system"
        ) {
            preferences.edit().putString(WidgetSettings.KEY_CLOCK_FORMAT, it).apply()
            refreshAllWidgets()
        })

        val access = section(
            content,
            "Widget verileri",
            "WhatsApp mesajlarıyla Gmail gönderici/konu bilgileri cihazında saklanır; e-posta içeriği okunmaz veya gönderilmez."
        )
        notificationStatus = text("", 14, Color.rgb(65, 74, 88), false)
        access.addView(notificationStatus)
        access.addView(button("Bildirim erişimini aç") {
            startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
        })
        access.addView(text(
            "E-posta için Gmail uygulamasında bildirimlerini görmek istediğin hesapları aç. Widget yalnızca Gmail bildiriminde görünen gönderici ve konu satırını kaydeder.",
            13, Color.rgb(65, 74, 88), false, dp(8)
        ))
        access.addView(button("Gmail bildirim ayarları") {
            startActivity(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(
                Settings.EXTRA_APP_PACKAGE, "com.google.android.gm"
            ))
        })
        access.addView(button("WhatsApp bildirim ayarları") {
            val intent = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(
                Settings.EXTRA_APP_PACKAGE, WHATSAPP_PACKAGE
            )
            startActivity(intent)
        })

        calendarStatus = text("", 14, Color.rgb(65, 74, 88), false, dp(12))
        access.addView(calendarStatus)
        access.addView(button("Takvim erişimini ver") {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CALENDAR)
                != PackageManager.PERMISSION_GRANTED
            ) {
                ActivityCompat.requestPermissions(
                    this,
                    arrayOf(Manifest.permission.READ_CALENDAR),
                    REQUEST_CALENDAR
                )
            } else {
                refreshPermissionStatus()
            }
        })
        val calendarSelection = section(
            content,
            "Etkinliklerde kullanılacak takvimler",
            "Bir veya daha fazla takvim seç. Hiç seçim yapılmadıysa tüm görünür takvimler kullanılır."
        )
        calendarOptions = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
        }
        calendarSelection.addView(calendarOptions)
        calendarSelection.addView(button("Tüm takvimleri seç") {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CALENDAR) !=
                PackageManager.PERMISSION_GRANTED
            ) return@button
            val allCalendarIds = WidgetCalendars.available(this).map { it.id.toString() }.toSet()
            preferences.edit()
                .putStringSet(WidgetCalendars.KEY_SELECTED_CALENDARS, allCalendarIds)
                .apply()
            renderCalendarOptions()
            refreshAllWidgets()
        })

        locationStatus = text("", 14, Color.rgb(65, 74, 88), false, dp(12))
        access.addView(locationStatus)
        access.addView(button("Bulunduğum yerin hava durumu için konum izni ver") {
            ActivityCompat.requestPermissions(
                this,
                arrayOf(Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION),
                REQUEST_LOCATION
            )
        })

        val widgetGuide = section(content, "Widget'ı ana ekrana ekle", "Ana ekranda boş bir alana basılı tut → Widget'lar → Kişisel Dashboard → widget'ı seçip ekle.")
        widgetGuide.addView(text("Widget ekledikten sonra boyutunu sürükleyerek ayarlayabilirsin.", 14,
            Color.rgb(65, 74, 88), false))

        content.addView(button("Widget'ı şimdi yenile") { refreshAllWidgets() })
        return scrollView
    }

    private fun createDetailScreen(section: String): View {
        val scrollView = ScrollView(this).apply {
            setBackgroundColor(Color.rgb(244, 246, 250))
            isFillViewport = true
        }
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(28), dp(20), dp(28))
        }
        scrollView.addView(content)

        val (title, subtitle) = when (section) {
            "storage" -> "Depolama" to "Dahili depolama kullanımının cihazdan alınan özeti."
            "ram" -> "RAM Optimizasyonu" to "Bellek durumu ve cihazın arka plan uygulaması optimizasyon ayarları."
            else -> "Hava Durumu" to "Widget için kaydedilen hava durumu bilgileri."
        }
        content.addView(text(title, 28, Color.rgb(25, 34, 52), true))
        content.addView(text(subtitle, 15, Color.rgb(91, 101, 117), false, dp(6)))
        val card = section(content, title, "")

        when (section) {
            "storage" -> {
                val stat = StatFs(Environment.getDataDirectory().path)
                val total = stat.blockSizeLong * stat.blockCountLong
                val free = stat.blockSizeLong * stat.availableBlocksLong
                val used = (total - free).coerceAtLeast(0L)
                val usedPercent = if (total > 0) (used * 100 / total).toInt() else 0
                card.addView(detailRow("Toplam", formatBytes(total)))
                card.addView(detailRow("Kullanılan", "${formatBytes(used)} — %$usedPercent"))
                card.addView(detailRow("Boş", formatBytes(free)))
                card.addView(button("Depolama ayarlarını aç") {
                    startActivity(Intent(Settings.ACTION_INTERNAL_STORAGE_SETTINGS))
                })
            }
            "ram" -> {
                val actManager = getSystemService(ACTIVITY_SERVICE) as ActivityManager
                val memInfo = ActivityManager.MemoryInfo()
                actManager.getMemoryInfo(memInfo)
                val used = (memInfo.totalMem - memInfo.availMem).coerceAtLeast(0L)
                val usedPercent = if (memInfo.totalMem > 0) (used * 100 / memInfo.totalMem).toInt() else 0
                card.addView(detailRow("Toplam RAM", formatBytes(memInfo.totalMem)))
                card.addView(detailRow("Kullanılan", "${formatBytes(used)} — %$usedPercent"))
                card.addView(detailRow("Boş RAM", formatBytes(memInfo.availMem)))
                card.addView(button("RAM ve uygulama ayarlarını aç") {
                    startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                        data = android.net.Uri.parse("package:$packageName")
                    })
                })
                card.addView(button("Pil ve arka plan uygulama ayarları") {
                    startActivity(Intent(Settings.ACTION_BATTERY_SAVER_SETTINGS))
                })
                card.addView(button("Cihaz bakımını / optimizasyonu aç") {
                    val deviceCare = packageManager.getLaunchIntentForPackage("com.samsung.android.lool")
                        ?: packageManager.getLaunchIntentForPackage("com.samsung.android.sm")
                        ?: Intent(Settings.ACTION_APPLICATION_SETTINGS)
                    startActivity(deviceCare)
                })
            }
            else -> {
                card.addView(detailRow("Sıcaklık", preferences.getString("weather_val", "24°C ☀️") ?: "24°C"))
                card.addView(detailRow("Durum", preferences.getString("weather_desc", "Güneşli") ?: "Güneşli"))
                card.addView(text(
                    preferences.getString("weather_location", "Konum izni verildiğinde bulunduğun yer") ?: "",
                    14, Color.rgb(65, 74, 88), false, dp(8)
                ))
                card.addView(button("Widget'ı şimdi yenile") { refreshAllWidgets() })
            }
        }

        content.addView(button("Ayarlara dön") { finish() })
        return scrollView
    }

    private fun detailRow(label: String, value: String): TextView =
        text("$label\n$value", 16, Color.rgb(45, 54, 68), true, dp(10))

    private fun formatBytes(bytes: Long): String {
        val units = arrayOf("B", "KB", "MB", "GB", "TB")
        var value = bytes.toDouble()
        var unit = 0
        while (value >= 1024 && unit < units.lastIndex) {
            value /= 1024
            unit++
        }
        return "%.1f %s".format(value, units[unit])
    }

    private fun section(parent: LinearLayout, title: String, description: String): LinearLayout {
        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(18), dp(16), dp(18), dp(16))
            setBackgroundColor(Color.WHITE)
        }
        val params = LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(18) }
        parent.addView(card, params)
        card.addView(text(title, 18, Color.rgb(25, 34, 52), true))
        card.addView(text(description, 13, Color.rgb(104, 113, 127), false, dp(4)))
        return card
    }

    private fun optionGroup(
        options: List<Pair<String, String>>,
        selected: String,
        orientation: Int = RadioGroup.HORIZONTAL,
        onSelected: (String) -> Unit
    ): RadioGroup {
        return RadioGroup(this).apply {
            this.orientation = orientation
            options.forEach { (label, value) ->
                val radio = RadioButton(this@MainActivity).apply {
                    id = View.generateViewId()
                    text = label
                    isChecked = value == selected
                    setOnClickListener { onSelected(value) }
                }
                addView(radio)
            }
        }
    }

    private fun addWidgetVisibilityOption(parent: LinearLayout, label: String, key: String) {
        parent.addView(CheckBox(this).apply {
            text = label
            isChecked = preferences.getBoolean(key, true)
            setOnCheckedChangeListener { _, checked ->
                preferences.edit().putBoolean(key, checked).apply()
                refreshAllWidgets()
            }
        })
    }

    private fun renderPaletteOptions() {
        paletteOptions.removeAllViews()
        val selected = preferences.getString(KEY_ACCENT, ACCENT_BLUE) ?: ACCENT_BLUE
        PALETTES.forEach { palette ->
            val chip = TextView(this).apply {
                text = if (palette.key == selected) "✓" else " "
                textSize = 18f
                gravity = Gravity.CENTER
                setTextColor(Color.WHITE)
                setBackgroundColor(palette.color)
                contentDescription = palette.label
                setOnClickListener {
                    preferences.edit().putString(KEY_ACCENT, palette.key).apply()
                    renderPaletteOptions()
                    refreshAllWidgets()
                }
            }
            paletteOptions.addView(chip, LinearLayout.LayoutParams(dp(42), dp(42)).apply {
                marginEnd = dp(12)
            })
        }
        paletteOptions.addView(text(PALETTES.first { it.key == selected }.label, 13,
            Color.rgb(65, 74, 88), true))
    }

    private fun refreshPermissionStatus() {
        val listenerEnabled = NotificationManagerCompat.getEnabledListenerPackages(this)
            .contains(packageName)
        notificationStatus.text = if (listenerEnabled) {
            "✅ Bildirim erişimi açık. WhatsApp mesajları ve Gmail bildirimleri widget'ta görünür."
        } else {
            "⚠️ WhatsApp ve Gmail bildirimlerini göstermek için Android ayarlarında Kişisel Dashboard bildirim erişimini aç."
        }
        val calendarEnabled = ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CALENDAR) ==
            PackageManager.PERMISSION_GRANTED
        calendarStatus.text = if (calendarEnabled) {
            "✅ Takvim erişimi açık."
        } else {
            "⚠️ Etkinlikleri göstermek için takvim izni gerekiyor."
        }
        locationStatus.text = if (hasLocationPermission()) {
            "✅ Konum izni açık. ${preferences.getString("weather_location", "Konum henüz alınmadı")}"
        } else {
            "⚠️ Yerel hava durumu için konum izni gerekli."
        }
        if (::calendarOptions.isInitialized) renderCalendarOptions()
    }

    private fun renderCalendarOptions() {
        calendarOptions.removeAllViews()
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CALENDAR) !=
            PackageManager.PERMISSION_GRANTED
        ) {
            calendarOptions.addView(text(
                "Takvimleri seçmek için önce takvim erişimini ver.",
                14, Color.rgb(65, 74, 88), false
            ))
            return
        }

        val calendars = WidgetCalendars.available(this)
        if (calendars.isEmpty()) {
            calendarOptions.addView(text(
                "Cihazda görünür takvim bulunamadı.",
                14, Color.rgb(65, 74, 88), false
            ))
            return
        }

        val selected = WidgetCalendars.selectedIds(this)
        val checkboxes = mutableMapOf<Long, CheckBox>()
        calendars.forEach { calendar ->
            val label = if (calendar.accountName.isBlank()) {
                calendar.name
            } else {
                "${calendar.name} (${calendar.accountName})"
            }
            val checkbox = CheckBox(this).apply {
                text = label
                isChecked = selected == null || calendar.id in selected
                setOnCheckedChangeListener { _, _ ->
                    val updated = checkboxes.filterValues { it.isChecked }
                        .keys.map { it.toString() }.toSet()
                    preferences.edit()
                        .putStringSet(WidgetCalendars.KEY_SELECTED_CALENDARS, updated)
                        .apply()
                    refreshAllWidgets()
                }
                tag = calendar.id
            }
            checkboxes[calendar.id] = checkbox
            calendarOptions.addView(checkbox)
        }
    }

    private fun refreshAllWidgets() {
        val manager = AppWidgetManager.getInstance(this)
        val ids = manager.getAppWidgetIds(ComponentName(this, DashboardWidgetProvider::class.java))
        ids.forEach { DashboardWidgetProvider.updateWidget(this, manager, it) }
        if (ids.isNotEmpty()) {
            manager.notifyAppWidgetViewDataChanged(ids, R.id.lv_whatsapp)
            manager.notifyAppWidgetViewDataChanged(ids, R.id.lv_emails)
            manager.notifyAppWidgetViewDataChanged(ids, R.id.lv_events)
        }
    }

    private fun button(label: String, action: () -> Unit): Button =
        Button(this).apply {
            text = label
            setOnClickListener { action() }
        }

    private fun text(
        value: String,
        sizeSp: Int,
        color: Int,
        bold: Boolean,
        topMargin: Int = 0
    ): TextView = TextView(this).apply {
        text = value
        textSize = sizeSp.toFloat()
        setTextColor(color)
        if (bold) setTypeface(typeface, Typeface.BOLD)
        if (topMargin > 0) {
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { this.topMargin = topMargin }
        }
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    private data class Palette(val key: String, val label: String, val color: Int)

    companion object {
        const val EXTRA_DETAIL_SECTION = "detail_section"
        private const val REQUEST_CALENDAR = 1001
        private const val REQUEST_LOCATION = 1002
        private const val PREFERENCES_NAME = "wa_widget_prefs"
        private const val KEY_ACCENT = "widget_accent"
        private const val KEY_THEME = "widget_theme"
        private const val KEY_SHAPE = "widget_shape"
        private const val KEY_BACKGROUND = "widget_background"
        private const val THEME_LIGHT = "light"
        private const val SHAPE_ROUNDED = "rounded"
        private const val BACKGROUND_NORMAL = "normal"
        private const val BACKGROUND_GLASS = "glass"
        private const val BACKGROUND_TRANSPARENT = "transparent"
        private const val WHATSAPP_PACKAGE = "com.whatsapp"
        private const val ACCENT_BLUE = "blue"
        private val PALETTES = listOf(
            Palette(ACCENT_BLUE, "Mavi", Color.rgb(41, 98, 255)),
            Palette("green", "Yeşil", Color.rgb(0, 168, 89)),
            Palette("purple", "Mor", Color.rgb(124, 77, 255)),
            Palette("orange", "Turuncu", Color.rgb(239, 108, 0))
        )
    }
}
