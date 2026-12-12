package com.ergun.dashboardwidget

import android.app.ActivityManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ContentUris
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Color
import android.net.Uri
import android.os.BatteryManager
import android.os.Environment
import android.os.StatFs
import android.provider.AlarmClock
import android.provider.CalendarContract
import android.widget.RemoteViews
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

class DashboardWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        for (appWidgetId in appWidgetIds) {
            updateWidget(context, manager, appWidgetId)
        }
        manager.notifyAppWidgetViewDataChanged(appWidgetIds, R.id.lv_whatsapp)
        manager.notifyAppWidgetViewDataChanged(appWidgetIds, R.id.lv_emails)
        manager.notifyAppWidgetViewDataChanged(appWidgetIds, R.id.lv_events)
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_MONTH_PREV || intent.action == ACTION_MONTH_NEXT) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val offset = prefs.getInt(KEY_MONTH_OFFSET, 0)
            val delta = if (intent.action == ACTION_MONTH_NEXT) 1 else -1
            prefs.edit().putInt(KEY_MONTH_OFFSET, offset + delta).apply()
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(
                android.content.ComponentName(context, DashboardWidgetProvider::class.java)
            )
            ids.forEach { updateWidget(context, manager, it) }
            return
        }
        if (intent.action == ACTION_OPEN_EVENT) {
            val eventId = intent.getLongExtra("event_id", -1L)
            val calIntent = if (eventId > 0L) {
                val uri = ContentUris.withAppendedId(CalendarContract.Events.CONTENT_URI, eventId)
                Intent(Intent.ACTION_VIEW, uri)
            } else {
                val builder = CalendarContract.CONTENT_URI.buildUpon().appendPath("time")
                ContentUris.appendId(builder, System.currentTimeMillis())
                Intent(Intent.ACTION_VIEW, builder.build())
            }
            calIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            try {
                context.startActivity(calIntent)
            } catch (_: Exception) { }
        }
    }

    companion object {
        const val ACTION_OPEN_EVENT = "com.ergun.dashboardwidget.ACTION_OPEN_EVENT"
        const val ACTION_MONTH_PREV = "com.ergun.dashboardwidget.ACTION_MONTH_PREV"
        const val ACTION_MONTH_NEXT = "com.ergun.dashboardwidget.ACTION_MONTH_NEXT"
        private const val PREFS_NAME = "wa_widget_prefs"
        private const val KEY_MONTH_OFFSET = "calendar_month_offset"

        fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val views = RemoteViews(context.packageName, R.layout.widget_dashboard)
            val prefs = context.getSharedPreferences("wa_widget_prefs", Context.MODE_PRIVATE)
            val options = manager.getAppWidgetOptions(widgetId)
            val widthDp = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 320)
            val heightDp = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 280)
            val scale = ((minOf(widthDp / 320f, heightDp / 280f)).coerceIn(0.72f, 1.45f))
            fun sp(base: Float): Float = (base * scale)
            fun dp(base: Int): Int = (base * context.resources.displayMetrics.density * scale).toInt()

            views.setViewPadding(R.id.widget_root, dp(10), dp(10), dp(10), dp(10))
            views.setTextViewTextSize(R.id.tv_battery, android.util.TypedValue.COMPLEX_UNIT_SP, sp(12f))
            views.setTextViewTextSize(R.id.tv_storage_val, android.util.TypedValue.COMPLEX_UNIT_SP, sp(17f))
            views.setTextViewTextSize(R.id.tv_storage_label, android.util.TypedValue.COMPLEX_UNIT_SP, sp(11f))
            views.setTextViewTextSize(R.id.tv_ram_val, android.util.TypedValue.COMPLEX_UNIT_SP, sp(17f))
            views.setTextViewTextSize(R.id.tv_ram_label, android.util.TypedValue.COMPLEX_UNIT_SP, sp(11f))
            views.setTextViewTextSize(R.id.tv_temp_val, android.util.TypedValue.COMPLEX_UNIT_SP, sp(17f))
            views.setTextViewTextSize(R.id.tv_temp_label, android.util.TypedValue.COMPLEX_UNIT_SP, sp(11f))
            views.setTextViewTextSize(R.id.tv_weather_val, android.util.TypedValue.COMPLEX_UNIT_SP, sp(17f))
            views.setTextViewTextSize(R.id.tv_weather_desc, android.util.TypedValue.COMPLEX_UNIT_SP, sp(11f))
            views.setTextViewTextSize(R.id.tc_clock, android.util.TypedValue.COMPLEX_UNIT_SP, sp(46f))
            views.setTextViewTextSize(R.id.tc_date, android.util.TypedValue.COMPLEX_UNIT_SP, sp(13f))
            views.setTextViewTextSize(R.id.tv_month_title, android.util.TypedValue.COMPLEX_UNIT_SP, sp(11f))
            val weekdayIds = intArrayOf(
                R.id.calendar_weekday_1, R.id.calendar_weekday_2, R.id.calendar_weekday_3,
                R.id.calendar_weekday_4, R.id.calendar_weekday_5, R.id.calendar_weekday_6,
                R.id.calendar_weekday_7
            )
            val calendarDayIds = intArrayOf(
                R.id.calendar_day_1, R.id.calendar_day_2, R.id.calendar_day_3,
                R.id.calendar_day_4, R.id.calendar_day_5, R.id.calendar_day_6,
                R.id.calendar_day_7, R.id.calendar_day_8, R.id.calendar_day_9,
                R.id.calendar_day_10, R.id.calendar_day_11, R.id.calendar_day_12,
                R.id.calendar_day_13, R.id.calendar_day_14, R.id.calendar_day_15,
                R.id.calendar_day_16, R.id.calendar_day_17, R.id.calendar_day_18,
                R.id.calendar_day_19, R.id.calendar_day_20, R.id.calendar_day_21,
                R.id.calendar_day_22, R.id.calendar_day_23, R.id.calendar_day_24,
                R.id.calendar_day_25, R.id.calendar_day_26, R.id.calendar_day_27,
                R.id.calendar_day_28, R.id.calendar_day_29, R.id.calendar_day_30,
                R.id.calendar_day_31, R.id.calendar_day_32, R.id.calendar_day_33,
                R.id.calendar_day_34, R.id.calendar_day_35, R.id.calendar_day_36,
                R.id.calendar_day_37, R.id.calendar_day_38, R.id.calendar_day_39,
                R.id.calendar_day_40, R.id.calendar_day_41, R.id.calendar_day_42
            )
            val calendarWeekIds = intArrayOf(
                R.id.calendar_week_1, R.id.calendar_week_2, R.id.calendar_week_3,
                R.id.calendar_week_4, R.id.calendar_week_5, R.id.calendar_week_6
            )
            (weekdayIds + calendarDayIds).forEach {
                views.setTextViewTextSize(it, android.util.TypedValue.COMPLEX_UNIT_SP, sp(11f))
            }
            views.setTextViewTextSize(R.id.tv_events_header, android.util.TypedValue.COMPLEX_UNIT_SP, sp(12f))
            views.setTextViewTextSize(R.id.tv_email_header, android.util.TypedValue.COMPLEX_UNIT_SP, sp(10f))
            val isDark = prefs.getString("widget_theme", "light") == "dark"
            val isRounded = prefs.getString("widget_shape", "rounded") == "rounded"
            val textScheme = prefs.getString(WidgetSettings.KEY_TEXT_SCHEME, WidgetTextColors.SCHEME_AUTO)
                ?: WidgetTextColors.SCHEME_AUTO
            val accentColor = when (prefs.getString("widget_accent", "blue")) {
                "green" -> Color.rgb(0, 168, 89)
                "purple" -> Color.rgb(124, 77, 255)
                "orange" -> Color.rgb(239, 108, 0)
                else -> Color.rgb(41, 98, 255)
            }
            val primaryTextColor = WidgetTextColors.primary(isDark, textScheme)
            val secondaryTextColor = WidgetTextColors.secondary(isDark, textScheme)
            when (prefs.getString("widget_background", "normal")) {
                "transparent" -> views.setInt(R.id.widget_root, "setBackgroundColor", Color.TRANSPARENT)
                "glass" -> {
                    val backgroundResource = when {
                        isDark && isRounded -> R.drawable.widget_background_glass_rounded_dark
                        isDark -> R.drawable.widget_background_glass_square_dark
                        isRounded -> R.drawable.widget_background_glass_rounded_light
                        else -> R.drawable.widget_background_glass_square_light
                    }
                    views.setInt(R.id.widget_root, "setBackgroundResource", backgroundResource)
                }
                else -> {
                    val backgroundResource = when {
                        isDark && isRounded -> R.drawable.widget_background_rounded_dark
                        isDark -> R.drawable.widget_background_square_dark
                        isRounded -> R.drawable.widget_background_rounded_light
                        else -> R.drawable.widget_background_square_light
                    }
                    views.setInt(R.id.widget_root, "setBackgroundResource", backgroundResource)
                }
            }
            listOf(
                R.id.tv_storage_val, R.id.tv_ram_val, R.id.tv_temp_val,
                R.id.tv_battery, R.id.tc_clock,
                R.id.tv_storage_label, R.id.tv_ram_label, R.id.tv_temp_label,
                R.id.tv_weather_val
            ).forEach { views.setTextColor(it, primaryTextColor) }
            views.setTextColor(R.id.tv_weather_desc, secondaryTextColor)
            listOf(R.id.tv_month_title, R.id.tc_date, R.id.tv_events_header).forEach {
                views.setTextColor(it, accentColor)
            }
            views.setTextColor(R.id.tv_email_header, accentColor)
            weekdayIds.forEach { views.setTextColor(it, secondaryTextColor) }
            calendarDayIds.forEach { views.setTextColor(it, primaryTextColor) }

            views.setViewVisibility(
                R.id.top_battery_bar,
                if (prefs.getBoolean(WidgetSettings.KEY_SHOW_BATTERY, true)) android.view.View.VISIBLE
                else android.view.View.GONE
            )
            listOf(
                R.id.storage_cell to WidgetSettings.KEY_SHOW_STORAGE,
                R.id.ram_cell to WidgetSettings.KEY_SHOW_RAM,
                R.id.temp_cell to WidgetSettings.KEY_SHOW_TEMPERATURE,
                R.id.box_weather to WidgetSettings.KEY_SHOW_WEATHER
            ).forEach { (viewId, key) ->
                views.setViewVisibility(
                    viewId,
                    if (prefs.getBoolean(key, true)) android.view.View.VISIBLE else android.view.View.GONE
                )
            }
            val hasTopStats = listOf(
                WidgetSettings.KEY_SHOW_STORAGE,
                WidgetSettings.KEY_SHOW_RAM,
                WidgetSettings.KEY_SHOW_TEMPERATURE,
                WidgetSettings.KEY_SHOW_WEATHER
            ).any { prefs.getBoolean(it, true) }
            views.setViewVisibility(
                R.id.top_stats_bar,
                if (hasTopStats) android.view.View.VISIBLE else android.view.View.GONE
            )
            views.setViewVisibility(
                R.id.box_calendar,
                if (prefs.getBoolean(WidgetSettings.KEY_SHOW_CALENDAR, true)) android.view.View.VISIBLE
                else android.view.View.GONE
            )
            views.setViewVisibility(
                R.id.box_clock,
                if (prefs.getBoolean(WidgetSettings.KEY_SHOW_CLOCK, true)) android.view.View.VISIBLE
                else android.view.View.GONE
            )
            views.setViewVisibility(
                R.id.lv_whatsapp,
                if (prefs.getBoolean(WidgetSettings.KEY_SHOW_WHATSAPP, true)) android.view.View.VISIBLE
                else android.view.View.GONE
            )
            val showEmails = prefs.getBoolean(WidgetSettings.KEY_SHOW_EMAILS, true)
            views.setViewVisibility(
                R.id.tv_email_header,
                if (showEmails) android.view.View.VISIBLE else android.view.View.GONE
            )
            views.setViewVisibility(
                R.id.lv_emails,
                if (showEmails) android.view.View.VISIBLE else android.view.View.GONE
            )
            views.setViewVisibility(
                R.id.events_column,
                if (prefs.getBoolean(WidgetSettings.KEY_SHOW_EVENTS, true)) android.view.View.VISIBLE
                else android.view.View.GONE
            )
            val clockFormat = prefs.getString(WidgetSettings.KEY_CLOCK_FORMAT, "system") ?: "system"
            val (clock24, clock12) = when (clockFormat) {
                "24h" -> "HH:mm" to "HH:mm"
                "12h" -> "h:mm a" to "h:mm a"
                else -> "HH:mm" to "h:mm a"
            }
            views.setCharSequence(R.id.tc_clock, "setFormat24Hour", clock24)
            views.setCharSequence(R.id.tc_clock, "setFormat12Hour", clock12)

            // 1. Depolama, RAM, Batarya, Hava Durumu
            val stat = StatFs(Environment.getDataDirectory().path)
            val totalBytes = stat.blockSizeLong * stat.blockCountLong
            val availBytes = stat.blockSizeLong * stat.availableBlocksLong
            val usedStoragePct = (((totalBytes - availBytes).toDouble() / totalBytes) * 100).toInt()
            views.setTextViewText(R.id.tv_storage_val, "$usedStoragePct%")

            val actManager = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val memInfo = ActivityManager.MemoryInfo()
            actManager.getMemoryInfo(memInfo)
            val usedRamPct = (((memInfo.totalMem - memInfo.availMem).toDouble() / memInfo.totalMem) * 100).toInt()
            views.setTextViewText(R.id.tv_ram_val, "$usedRamPct%")

            val batIntent = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
            val level = batIntent?.getIntExtra(BatteryManager.EXTRA_LEVEL, 0) ?: 0
            val tempTenths = batIntent?.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) ?: 0
            views.setTextViewText(R.id.tv_battery, "🔋 %$level")
            views.setTextViewText(R.id.tv_temp_val, "${tempTenths / 10}°C")

            views.setTextViewText(R.id.tv_weather_val, prefs.getString("weather_val", "24°C ☀️"))
            views.setTextViewText(R.id.tv_weather_desc, prefs.getString("weather_desc", "Güneşli"))

            // 2. Takvim Ay Izgarası
            val cal = Calendar.getInstance(Locale("tr"))
            cal.add(Calendar.MONTH, prefs.getInt(KEY_MONTH_OFFSET, 0))
            val monthFormat = SimpleDateFormat("MMMM yyyy", Locale("tr"))
            views.setTextViewText(R.id.tv_month_title,
                monthFormat.format(cal.time).replaceFirstChar { it.uppercase() })
            val firstDayOfWeek = (cal.clone() as Calendar).apply {
                set(Calendar.DAY_OF_MONTH, 1)
            }.let { ((it.get(Calendar.DAY_OF_WEEK) + 5) % 7) }
            val daysInMonth = cal.getActualMaximum(Calendar.DAY_OF_MONTH)
            val today = cal.get(Calendar.DAY_OF_MONTH)
            for (index in calendarDayIds.indices) {
                val day = index - firstDayOfWeek + 1
                val isVisible = day in 1..daysInMonth
                views.setViewVisibility(
                    calendarDayIds[index],
                    if (isVisible) android.view.View.VISIBLE else android.view.View.INVISIBLE
                )
                if (isVisible) views.setTextViewText(calendarDayIds[index], day.toString())
                if (isVisible && prefs.getInt(KEY_MONTH_OFFSET, 0) == 0 && day == today) {
                    views.setTextColor(calendarDayIds[index], accentColor)
                }
            }
            calendarWeekIds.forEachIndexed { index, weekId ->
                val firstIndex = index * 7
                views.setViewVisibility(
                    weekId,
                    if (firstIndex < firstDayOfWeek + daysInMonth) android.view.View.VISIBLE
                    else android.view.View.GONE
                )
            }

            val prevPending = PendingIntent.getBroadcast(
                context, 201,
                Intent(context, DashboardWidgetProvider::class.java).setAction(ACTION_MONTH_PREV),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            val nextPending = PendingIntent.getBroadcast(
                context, 202,
                Intent(context, DashboardWidgetProvider::class.java).setAction(ACTION_MONTH_NEXT),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.tv_month_prev, prevPending)
            views.setOnClickPendingIntent(R.id.tv_month_next, nextPending)

            // 3. Kaydırılabilir WhatsApp Listesi Bağlantısı
            val waServiceIntent = Intent(context, WhatsAppListService::class.java).apply {
                putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)
                data = Uri.parse(toUri(Intent.URI_INTENT_SCHEME))
            }
            views.setRemoteAdapter(R.id.lv_whatsapp, waServiceIntent)

            // WhatsApp satırına dokununca WhatsApp açılsın
            val waLaunchIntent = context.packageManager.getLaunchIntentForPackage("com.whatsapp")
                ?: Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/"))
            val waPending = PendingIntent.getActivity(
                context, 101, waLaunchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setPendingIntentTemplate(R.id.lv_whatsapp, waPending)

            val emailServiceIntent = Intent(context, EmailsListService::class.java).apply {
                putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)
                data = Uri.parse(toUri(Intent.URI_INTENT_SCHEME))
            }
            views.setRemoteAdapter(R.id.lv_emails, emailServiceIntent)
            val emailLaunchIntent = context.packageManager.getLaunchIntentForPackage("com.google.android.gm")
                ?: Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_APP_EMAIL)
            val emailPending = PendingIntent.getActivity(
                context, 109, emailLaunchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setPendingIntentTemplate(R.id.lv_emails, emailPending)

            // 4. Kaydırılabilir Etkinlikler Listesi Bağlantısı
            val evServiceIntent = Intent(context, EventsListService::class.java).apply {
                putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)
                data = Uri.parse(toUri(Intent.URI_INTENT_SCHEME))
            }
            views.setRemoteAdapter(R.id.lv_events, evServiceIntent)

            // Etkinlik satırına dokununca o etkinliğin takvim kaydı açılsın
            val evBroadcastIntent = Intent(context, DashboardWidgetProvider::class.java).apply {
                action = ACTION_OPEN_EVENT
            }
            val evPending = PendingIntent.getBroadcast(
                context, 102, evBroadcastIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setPendingIntentTemplate(R.id.lv_events, evPending)

            // 5. Saate ve Tarihe Dokununca Saat Uygulamasını Aç
            val clockIntent = context.packageManager.getLaunchIntentForPackage("com.sec.android.app.clockpackage")
                ?: Intent(AlarmClock.ACTION_SHOW_ALARMS)
            val clockPending = PendingIntent.getActivity(
                context, 103, clockIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.box_clock, clockPending)

            // 6. Takvim Izgarasına veya "ETKİNLİKLER" Başlığına Dokununca Takvimi Aç
            val calBuilder = CalendarContract.CONTENT_URI.buildUpon().appendPath("time")
            ContentUris.appendId(calBuilder, System.currentTimeMillis())
            val calendarIntent = Intent(Intent.ACTION_VIEW, calBuilder.build())
            val calPending = PendingIntent.getActivity(
                context, 104, calendarIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.box_calendar, calPending)
            views.setOnClickPendingIntent(R.id.tv_events_header, calPending)

            // 7. Üst kartlara dokununca uygulamada ayrıntı ekranını aç
            fun detailPending(section: String, requestCode: Int): PendingIntent {
                val detailIntent = Intent(context, MainActivity::class.java).apply {
                    putExtra(MainActivity.EXTRA_DETAIL_SECTION, section)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                }
                return PendingIntent.getActivity(
                    context, requestCode, detailIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            }
            views.setOnClickPendingIntent(R.id.storage_cell, detailPending("storage", 105))
            views.setOnClickPendingIntent(R.id.ram_cell, detailPending("ram", 106))
            views.setOnClickPendingIntent(R.id.temp_cell, detailPending("ram", 107))

            val weatherIntent = context.packageManager.getLaunchIntentForPackage("com.sec.android.daemonapp")
                ?: context.packageManager.getLaunchIntentForPackage("com.google.android.apps.weather")
                ?: Intent(Intent.ACTION_VIEW, Uri.parse("https://www.google.com/search?q=weather"))
            val weatherPending = PendingIntent.getActivity(
                context, 108, weatherIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.box_weather, weatherPending)

            manager.updateAppWidget(widgetId, views)
        }

    }
}
