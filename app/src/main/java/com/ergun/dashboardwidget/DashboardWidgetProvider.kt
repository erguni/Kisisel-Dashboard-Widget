package com.ergun.dashboardwidget

import android.Manifest
import android.app.ActivityManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.os.BatteryManager
import android.os.Environment
import android.os.StatFs
import android.provider.CalendarContract
import android.widget.RemoteViews
import androidx.core.content.ContextCompat
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

class DashboardWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        for (appWidgetId in appWidgetIds) {
            updateWidget(context, manager, appWidgetId)
        }
    }

    companion object {
        fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val views = RemoteViews(context.packageName, R.layout.widget_dashboard)
            val prefs = context.getSharedPreferences("wa_widget_prefs", Context.MODE_PRIVATE)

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
            val tempC = tempTenths / 10
            views.setTextViewText(R.id.tv_battery, "🔋 %$level")
            views.setTextViewText(R.id.tv_temp_val, "${tempC}°C")

            views.setTextViewText(R.id.tv_weather_val, prefs.getString("weather_val", "24°C ☀️"))
            views.setTextViewText(R.id.tv_weather_desc, prefs.getString("weather_desc", "Güneşli"))

            val cal = Calendar.getInstance(Locale("tr"))
            val monthFormat = SimpleDateFormat("MMMM yyyy", Locale("tr"))
            views.setTextViewText(R.id.tv_month_title, "◀  ${monthFormat.format(cal.time).replaceFirstChar { it.uppercase() }}  ▶")
            views.setTextViewText(R.id.tv_calendar_grid, buildMonthGrid(cal))

            views.setTextViewText(R.id.tv_wa_sender1, prefs.getString("sender1", "Henüz mesaj yok"))
            views.setTextViewText(R.id.tv_wa_msg1, prefs.getString("msg1", "Bildirim bekleniyor..."))
            views.setTextViewText(R.id.tv_wa_time1, prefs.getString("time1", ""))

            views.setTextViewText(R.id.tv_wa_sender2, prefs.getString("sender2", ""))
            views.setTextViewText(R.id.tv_wa_msg2, prefs.getString("msg2", ""))
            views.setTextViewText(R.id.tv_wa_time2, prefs.getString("time2", ""))

            views.removeAllViews(R.id.ll_events_container)
            val events = fetchUpcomingEvents(context, 8)
            for ((title, timeDesc) in events) {
                val rowView = RemoteViews(context.packageName, R.layout.item_event_row)
                rowView.setTextViewText(R.id.tv_event_title, title)
                rowView.setTextViewText(R.id.tv_event_time, timeDesc)
                views.addView(R.id.ll_events_container, rowView)
            }

            val refreshIntent = Intent(context, DashboardWidgetProvider::class.java).apply {
                action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, intArrayOf(widgetId))
            }
            val pendingIntent = PendingIntent.getBroadcast(
                context, widgetId, refreshIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.tv_storage_val, pendingIntent)

            manager.updateAppWidget(widgetId, views)
        }

        private fun buildMonthGrid(now: Calendar): String {
            val sb = StringBuilder(" P   S   Ç   P   C   C   P\n")
            val tempCal = now.clone() as Calendar
            val today = now.get(Calendar.DAY_OF_MONTH)
            tempCal.set(Calendar.DAY_OF_MONTH, 1)

            val firstDayOfWeek = (tempCal.get(Calendar.DAY_OF_WEEK) + 5) % 7
            val maxDays = tempCal.getActualMaximum(Calendar.DAY_OF_MONTH)

            for (i in 0 until firstDayOfWeek) sb.append("    ")
            for (day in 1..maxDays) {
                if (day == today) {
                    sb.append(String.format("[%2d]", day))
                } else {
                    sb.append(String.format(" %2d ", day))
                }
                if ((firstDayOfWeek + day) % 7 == 0) sb.append("\n")
            }
            return sb.toString()
        }

        private fun fetchUpcomingEvents(context: Context, limit: Int): List<Pair<String, String>> {
            val list = mutableListOf<Pair<String, String>>()
            if (ContextCompat.checkSelfPermission(context, Manifest.permission.READ_CALENDAR)
                != PackageManager.PERMISSION_GRANTED
            ) {
                list.add("Takvim izni gerekli" to "Uygulamayı açıp izin verin")
                return list
            }

            val startMillis = System.currentTimeMillis() - (24 * 60 * 60 * 1000L)
            val projection = arrayOf(
                CalendarContract.Events.TITLE,
                CalendarContract.Events.DTSTART,
                CalendarContract.Events.ALL_DAY
            )
            val selection = "${CalendarContract.Events.DTSTART} >= ?"
            val selectionArgs = arrayOf(startMillis.toString())
            val sortOrder = "${CalendarContract.Events.DTSTART} ASC LIMIT $limit"

            context.contentResolver.query(
                CalendarContract.Events.CONTENT_URI,
                projection, selection, selectionArgs, sortOrder
            )?.use { cursor ->
                val timeFmt = SimpleDateFormat("HH:mm", Locale("tr"))
                while (cursor.moveToNext()) {
                    val title = cursor.getString(0) ?: "Etkinlik"
                    val dtStart = cursor.getLong(1)
                    val allDay = cursor.getInt(2) == 1
                    val timeLabel = if (allDay) "Tüm gün" else timeFmt.format(Date(dtStart))
                    list.add(title to timeLabel)
                }
            }
            return list
        }
    }
}
