package com.ergun.dashboardwidget

import android.app.Notification
import android.appwidget.AppWidgetManager
import android.os.Bundle
import android.content.ComponentName
import android.content.Context
import android.service.notification.NotificationListenerService
import android.service.notification.NotificationListenerService.RankingMap
import android.service.notification.StatusBarNotification
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class WhatsAppNotificationListener : NotificationListenerService() {

    override fun onListenerConnected() {
        super.onListenerConnected()
        activeNotifications
            ?.filter {
                it.packageName == WHATSAPP_PACKAGE ||
                    it.packageName == WHATSAPP_BUSINESS_PACKAGE ||
                    it.packageName == GMAIL_PACKAGE
            }
            ?.forEach(::onNotificationPosted)
    }

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        if (sbn?.packageName == GMAIL_PACKAGE) saveEmailNotification(sbn)
        else saveNotification(sbn)
    }

    override fun onNotificationRemoved(sbn: StatusBarNotification?, rankingMap: RankingMap?, reason: Int) {
        if (sbn == null) return
        if (sbn.packageName == GMAIL_PACKAGE) {
            removeEmailNotification(sbn.key)
            return
        }
        if (sbn.packageName != WHATSAPP_PACKAGE && sbn.packageName != WHATSAPP_BUSINESS_PACKAGE) return

        val preferences = getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)
        val existing = try {
            JSONArray(preferences.getString(HISTORY_KEY, "[]") ?: "[]")
        } catch (exception: org.json.JSONException) {
            JSONArray()
        }
        val updated = JSONArray()
        for (index in 0 until existing.length()) {
            val item = existing.optJSONObject(index) ?: continue
            val notificationKey = item.optString("notification_key")
            val isSameNotification = notificationKey == sbn.key ||
                item.optString("id").startsWith("${sbn.key}:")
            if (!isSameNotification) updated.put(item)
        }
        if (updated.length() == existing.length()) return

        preferences.edit().putString(HISTORY_KEY, updated.toString()).apply()
        val manager = AppWidgetManager.getInstance(applicationContext)
        val ids = manager.getAppWidgetIds(
            ComponentName(applicationContext, DashboardWidgetProvider::class.java)
        )
        if (ids.isNotEmpty()) manager.notifyAppWidgetViewDataChanged(ids, R.id.lv_whatsapp)
    }

    private fun removeEmailNotification(notificationKey: String) {
        val preferences = getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)
        val existing = try {
            JSONArray(preferences.getString(EMAIL_HISTORY_KEY, "[]") ?: "[]")
        } catch (_: org.json.JSONException) {
            JSONArray()
        }
        val updated = JSONArray()
        for (index in 0 until existing.length()) {
            val item = existing.optJSONObject(index) ?: continue
            if (item.optString("notification_key") != notificationKey) updated.put(item)
        }
        if (updated.length() == existing.length()) return

        preferences.edit().putString(EMAIL_HISTORY_KEY, updated.toString()).apply()
        val manager = AppWidgetManager.getInstance(applicationContext)
        val ids = manager.getAppWidgetIds(
            ComponentName(applicationContext, DashboardWidgetProvider::class.java)
        )
        if (ids.isNotEmpty()) manager.notifyAppWidgetViewDataChanged(ids, R.id.lv_emails)
    }

    private fun saveNotification(sbn: StatusBarNotification?) {
        if (sbn == null || (sbn.packageName != WHATSAPP_PACKAGE &&
                    sbn.packageName != WHATSAPP_BUSINESS_PACKAGE)
        ) return
        if (sbn.notification.flags and Notification.FLAG_GROUP_SUMMARY != 0) return

        val extras = sbn.notification.extras
        val fallbackTitle = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString()
            ?.takeIf { it.isNotBlank() }
            ?: extras.getCharSequence(Notification.EXTRA_CONVERSATION_TITLE)?.toString()
                ?.takeIf { it.isNotBlank() }
            ?: "WhatsApp"

        val latestMessage = extras.getParcelableArray(Notification.EXTRA_MESSAGES)
            ?.mapNotNull { it as? Bundle }
            ?.lastOrNull { !it.getCharSequence("text").isNullOrBlank() }
        val sender = latestMessage?.getCharSequence("sender")?.toString()
            ?.takeIf { it.isNotBlank() }
            ?: fallbackTitle
        val message = latestMessage?.getCharSequence("text")?.toString()
            ?.takeIf { it.isNotBlank() }
            ?: extras.getCharSequence(Notification.EXTRA_BIG_TEXT)?.toString()
                ?.takeIf { it.isNotBlank() }
            ?: extras.getCharSequence(Notification.EXTRA_TEXT)?.toString()
                ?.takeIf { it.isNotBlank() }
            ?: extras.getCharSequenceArray(Notification.EXTRA_TEXT_LINES)
                ?.lastOrNull()?.toString()?.takeIf { it.isNotBlank() }
            ?: return

        if (isNotificationSummary(message)) return

        val messageTime = latestMessage?.getLong("time")?.takeIf { it > 0L } ?: sbn.postTime
        val timestamp = SimpleDateFormat("HH:mm", Locale("tr")).format(Date(messageTime))
        val entryId = "${sbn.key}:$messageTime:$sender:$message"
        val preferences = getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)
        val existing = try {
            JSONArray(preferences.getString(HISTORY_KEY, "[]") ?: "[]")
        } catch (exception: org.json.JSONException) {
            JSONArray()
        }
        if ((0 until existing.length()).any { existing.optJSONObject(it)?.optString("id") == entryId }) return

        val updated = JSONArray().put(JSONObject().apply {
            put("id", entryId)
            put("notification_key", sbn.key)
            put("sender", sender)
            put("msg", message)
            put("time", timestamp)
        })
        for (index in 0 until minOf(existing.length(), MAX_MESSAGES - 1)) {
            existing.optJSONObject(index)?.let { updated.put(it) }
        }
        preferences.edit().putString(HISTORY_KEY, updated.toString()).apply()

        val manager = AppWidgetManager.getInstance(applicationContext)
        val ids = manager.getAppWidgetIds(
            ComponentName(applicationContext, DashboardWidgetProvider::class.java)
        )
        if (ids.isNotEmpty()) manager.notifyAppWidgetViewDataChanged(ids, R.id.lv_whatsapp)
    }

    private fun saveEmailNotification(sbn: StatusBarNotification?) {
        if (sbn == null || sbn.packageName != GMAIL_PACKAGE) return
        if (sbn.notification.flags and Notification.FLAG_GROUP_SUMMARY != 0) return

        val extras = sbn.notification.extras
        val sender = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString()
            ?.takeIf { it.isNotBlank() }
            ?: return
        val subject = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString()
            ?.takeIf { it.isNotBlank() }
            ?: return
        if (isEmailSummary(sender) || isEmailSummary(subject)) return

        val timestamp = SimpleDateFormat("HH:mm", Locale("tr")).format(Date(sbn.postTime))
        val preferences = getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)
        val existing = try {
            JSONArray(preferences.getString(EMAIL_HISTORY_KEY, "[]") ?: "[]")
        } catch (_: org.json.JSONException) {
            JSONArray()
        }
        if ((0 until existing.length()).any {
                existing.optJSONObject(it)?.optString("notification_key") == sbn.key
            }
        ) return

        val updated = JSONArray().put(JSONObject().apply {
            put("notification_key", sbn.key)
            put("sender", sender)
            put("subject", subject)
            put("time", timestamp)
        })
        for (index in 0 until minOf(existing.length(), MAX_EMAILS - 1)) {
            existing.optJSONObject(index)?.let { updated.put(it) }
        }
        preferences.edit().putString(EMAIL_HISTORY_KEY, updated.toString()).apply()

        val manager = AppWidgetManager.getInstance(applicationContext)
        val ids = manager.getAppWidgetIds(
            ComponentName(applicationContext, DashboardWidgetProvider::class.java)
        )
        if (ids.isNotEmpty()) manager.notifyAppWidgetViewDataChanged(ids, R.id.lv_emails)
    }

    private fun isEmailSummary(text: String): Boolean =
        text.trim().matches(Regex("""(?i)^\d+\s+(new\s+)?(messages?|ileti|iletişim)$"""))

    private fun isNotificationSummary(text: String): Boolean =
        text.trim().matches(
            Regex("""(?i)^\d+\s+(new\s+)?(messages?|yeni mesaj|yeni mesajınız|mesajlar?)$""")
        )

    companion object {
        private const val PREFERENCES_NAME = "wa_widget_prefs"
        private const val HISTORY_KEY = "wa_history_json"
        private const val EMAIL_HISTORY_KEY = "email_history_json"
        private const val MAX_MESSAGES = 15
        private const val MAX_EMAILS = 10
        private const val WHATSAPP_PACKAGE = "com.whatsapp"
        private const val WHATSAPP_BUSINESS_PACKAGE = "com.whatsapp.w4b"
        private const val GMAIL_PACKAGE = "com.google.android.gm"
    }
}
