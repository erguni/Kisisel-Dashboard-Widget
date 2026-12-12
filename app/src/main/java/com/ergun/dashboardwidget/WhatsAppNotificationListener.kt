package com.ergun.dashboardwidget

import android.app.Notification
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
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

        val prevSender = prefs.getString("sender1", "") ?: ""
        val prevMsg = prefs.getString("msg1", "") ?: ""
        val prevTime = prefs.getString("time1", "") ?: ""

        prefs.edit()
            .putString("sender2", prevSender)
            .putString("msg2", prevMsg)
            .putString("time2", prevTime)
            .putString("sender1", title)
            .putString("msg1", text)
            .putString("time1", timeStr)
            .apply()

        val intent = Intent(this, DashboardWidgetProvider::class.java).apply {
            action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
            val ids = AppWidgetManager.getInstance(application)
                .getAppWidgetIds(ComponentName(application, DashboardWidgetProvider::class.java))
            putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)
        }
        sendBroadcast(intent)
    }
}

