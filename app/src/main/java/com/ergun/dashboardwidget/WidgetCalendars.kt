package com.ergun.dashboardwidget

import android.content.Context
import android.provider.CalendarContract

internal data class DashboardCalendar(
    val id: Long,
    val name: String,
    val accountName: String
)

internal object WidgetCalendars {
    const val KEY_SELECTED_CALENDARS = "widget_selected_calendars"

    fun available(context: Context): List<DashboardCalendar> {
        val calendars = mutableListOf<DashboardCalendar>()
        val projection = arrayOf(
            CalendarContract.Calendars._ID,
            CalendarContract.Calendars.CALENDAR_DISPLAY_NAME,
            CalendarContract.Calendars.ACCOUNT_NAME
        )
        context.contentResolver.query(
            CalendarContract.Calendars.CONTENT_URI,
            projection,
            "${CalendarContract.Calendars.VISIBLE}=1",
            null,
            "${CalendarContract.Calendars.CALENDAR_DISPLAY_NAME} ASC"
        )?.use { cursor ->
            while (cursor.moveToNext()) {
                calendars.add(
                    DashboardCalendar(
                        id = cursor.getLong(0),
                        name = cursor.getString(1) ?: "Takvim",
                        accountName = cursor.getString(2).orEmpty()
                    )
                )
            }
        }
        return calendars
    }

    fun selectedIds(context: Context): Set<Long>? {
        val preferences = context.getSharedPreferences("wa_widget_prefs", Context.MODE_PRIVATE)
        if (!preferences.contains(KEY_SELECTED_CALENDARS)) return null
        return preferences.getStringSet(KEY_SELECTED_CALENDARS, emptySet())
            .orEmpty()
            .mapNotNull { it.toLongOrNull() }
            .toSet()
    }
}
