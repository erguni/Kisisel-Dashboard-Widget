package com.ergun.dashboardwidget

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.provider.CalendarContract
import android.widget.RemoteViews
import android.widget.RemoteViewsService
import androidx.core.content.ContextCompat
import org.json.JSONArray
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class WhatsAppListService : RemoteViewsService() {
    override fun onGetViewFactory(intent: Intent): RemoteViewsFactory =
        WhatsAppListFactory(applicationContext)
}

class WhatsAppListFactory(private val context: Context) : RemoteViewsService.RemoteViewsFactory {
    private data class WaItem(val sender: String, val msg: String, val time: String)
    private val items = mutableListOf<WaItem>()

    override fun onCreate() {}

    override fun onDataSetChanged() {
        items.clear()
        val prefs = context.getSharedPreferences("wa_widget_prefs", Context.MODE_PRIVATE)
        val raw = prefs.getString("wa_history_json", "[]") ?: "[]"
        try {
            val arr = JSONArray(raw)
            for (i in 0 until arr.length()) {
                val obj = arr.getJSONObject(i)
                items.add(
                    WaItem(
                        obj.optString("sender", ""),
                        obj.optString("msg", ""),
                        obj.optString("time", "")
                    )
                )
            }
        } catch (_: Exception) { }

        if (items.isEmpty()) {
            items.add(WaItem("Henüz mesaj yok", "Yeni WhatsApp bildirimi bekleniyor...", ""))
        }
    }

    override fun onDestroy() { items.clear() }
    override fun getCount(): Int = items.size

    override fun getViewAt(position: Int): RemoteViews {
        val views = RemoteViews(context.packageName, R.layout.item_whatsapp_row)
        val isDark = context.getSharedPreferences("wa_widget_prefs", Context.MODE_PRIVATE)
            .getString("widget_theme", "light") == "dark"
        val scheme = context.getSharedPreferences("wa_widget_prefs", Context.MODE_PRIVATE)
            .getString(WidgetSettings.KEY_TEXT_SCHEME, WidgetTextColors.SCHEME_AUTO)
            ?: WidgetTextColors.SCHEME_AUTO
        val primaryColor = WidgetTextColors.primary(isDark, scheme)
        val secondaryColor = WidgetTextColors.secondary(isDark, scheme)
        views.setTextColor(R.id.tv_wa_sender, primaryColor)
        views.setTextColor(R.id.tv_wa_msg, secondaryColor)
        views.setTextColor(R.id.tv_wa_time, secondaryColor)
        if (position < items.size) {
            val item = items[position]
            views.setTextViewText(R.id.tv_wa_sender, item.sender)
            views.setTextViewText(R.id.tv_wa_msg, item.msg)
            views.setTextViewText(R.id.tv_wa_time, item.time)
        }
        // Satıra dokunulduğunda WhatsApp açılsın
        views.setOnClickFillInIntent(R.id.wa_row_root, Intent())
        return views
    }

    override fun getLoadingView(): RemoteViews? = null
    override fun getViewTypeCount(): Int = 1
    override fun getItemId(position: Int): Long = position.toLong()
    override fun hasStableIds(): Boolean = true
}

class EventsListService : RemoteViewsService() {
    override fun onGetViewFactory(intent: Intent): RemoteViewsFactory =
        EventsListFactory(applicationContext)
}

class EventsListFactory(private val context: Context) : RemoteViewsService.RemoteViewsFactory {
    private data class EventItem(val id: Long, val title: String, val timeLabel: String)
    private val items = mutableListOf<EventItem>()

    override fun onCreate() {}

    override fun onDataSetChanged() {
        items.clear()
        if (ContextCompat.checkSelfPermission(context, Manifest.permission.READ_CALENDAR)
            != PackageManager.PERMISSION_GRANTED
        ) {
            items.add(EventItem(-1L, "Takvim izni gerekli", "Uygulamayı açıp izin verin"))
            return
        }

        val startMillis = System.currentTimeMillis() - (24 * 60 * 60 * 1000L)
        val projection = arrayOf(
            CalendarContract.Events._ID,
            CalendarContract.Events.TITLE,
            CalendarContract.Events.DTSTART,
            CalendarContract.Events.ALL_DAY
        )
        val selection = "${CalendarContract.Events.DTSTART} >= ?"
        val selectionArgs = arrayOf(startMillis.toString())
        val sortOrder = "${CalendarContract.Events.DTSTART} ASC LIMIT 30"

        context.contentResolver.query(
            CalendarContract.Events.CONTENT_URI,
            projection, selection, selectionArgs, sortOrder
        )?.use { cursor ->
            val timeFmt = SimpleDateFormat("dd.MM HH:mm", Locale("tr"))
            val dateFmt = SimpleDateFormat("dd.MM.yyyy", Locale("tr"))
            while (cursor.moveToNext()) {
                val id = cursor.getLong(0)
                val title = cursor.getString(1) ?: "Etkinlik"
                val dtStart = cursor.getLong(2)
                val allDay = cursor.getInt(3) == 1
                val label = if (allDay) "Tüm gün (${dateFmt.format(Date(dtStart))})" else timeFmt.format(Date(dtStart))
                items.add(EventItem(id, title, label))
            }
        }
    }

    override fun onDestroy() { items.clear() }
    override fun getCount(): Int = items.size

    override fun getViewAt(position: Int): RemoteViews {
        val views = RemoteViews(context.packageName, R.layout.item_event_row)
        val prefs = context.getSharedPreferences("wa_widget_prefs", Context.MODE_PRIVATE)
        val isDark = prefs.getString("widget_theme", "light") == "dark"
        val scheme = prefs.getString(WidgetSettings.KEY_TEXT_SCHEME, WidgetTextColors.SCHEME_AUTO)
            ?: WidgetTextColors.SCHEME_AUTO
        val primaryColor = WidgetTextColors.primary(isDark, scheme)
        val secondaryColor = WidgetTextColors.secondary(isDark, scheme)
        val accentColor = when (prefs.getString("widget_accent", "blue")) {
            "green" -> Color.rgb(0, 168, 89)
            "purple" -> Color.rgb(124, 77, 255)
            "orange" -> Color.rgb(239, 108, 0)
            else -> Color.rgb(41, 98, 255)
        }
        views.setTextColor(R.id.tv_event_title, primaryColor)
        views.setTextColor(R.id.tv_event_time, secondaryColor)
        views.setInt(R.id.tv_event_accent, "setBackgroundColor", accentColor)
        if (position < items.size) {
            val item = items[position]
            views.setTextViewText(R.id.tv_event_title, item.title)
            views.setTextViewText(R.id.tv_event_time, item.timeLabel)

            // İlgili etkinliğe dokununca doğrudan takvimde o etkinliği aç
            val fillIntent = Intent().apply {
                putExtra("event_id", item.id)
            }
            views.setOnClickFillInIntent(R.id.event_row_root, fillIntent)
        }
        return views
    }

    override fun getLoadingView(): RemoteViews? = null
    override fun getViewTypeCount(): Int = 1
    override fun getItemId(position: Int): Long = position.toLong()
    override fun hasStableIds(): Boolean = true
}
