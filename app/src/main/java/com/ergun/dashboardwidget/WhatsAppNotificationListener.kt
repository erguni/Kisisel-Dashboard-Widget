package com.ergun.dashboardwidget

import android.app.Notification
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class WhatsAppNotificationListener : NotificationListenerService() {

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        val pkg = sbn?.packageName ?: return
        if (pkg != "com.whatsapp" && pkg != "com.whatsapp.w4b") return

        val extras = sbn.notification.extras
        val title = extras.getString(Notification.EXTRA_TITLE) ?: return
        val text = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString() ?: return

        if (text.contains("yeni mesaj", ignoreCase = true) || title == "WhatsApp") return

        val timeStr = SimpleDateFormat("HH:mm", Locale("tr")).format(Date(sbn.postTime))
        val prefs = getSharedPreferences("wa_widget_prefs", Context.MODE_PRIVATE)

        val oldArr = try {
            JSONArray(prefs.getString("wa_history_json", "[]") ?: "[]")
        } catch (_: Exception) {
            JSONArray()
        }

        val newArr = JSONArray()
        val newObj = JSONObject().apply {
            put("sender", title)
            put("msg", text)
            put("time", timeStr)
        }
        newArr.put(newObj)

        // Son 15 mesajı koru
        val limit = minOf(oldArr.length(), 14)
        for (i in 0 until limit) {
            newArr.put(oldArr.getJSONObject(i))
        }

        prefs.edit().putString("wa_history_json", newArr.toString()).apply()

        val manager = AppWidgetManager.getInstance(applicationContext)
        val ids = manager.getAppWidgetIds(
            ComponentName(applicationContext, DashboardWidgetProvider::class.java)
        )
        manager.notifyAppWidgetViewDataChanged(ids, R.id.lv_whatsapp)
    }
}
