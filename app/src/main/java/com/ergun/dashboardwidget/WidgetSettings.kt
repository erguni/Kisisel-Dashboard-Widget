package com.ergun.dashboardwidget

import android.graphics.Color

internal object WidgetSettings {
    const val KEY_TEXT_SCHEME = "widget_text_scheme"
    const val KEY_CLOCK_FORMAT = "widget_clock_format"

    const val KEY_SHOW_BATTERY = "widget_show_battery"
    const val KEY_SHOW_STORAGE = "widget_show_storage"
    const val KEY_SHOW_RAM = "widget_show_ram"
    const val KEY_SHOW_TEMPERATURE = "widget_show_temperature"
    const val KEY_SHOW_WEATHER = "widget_show_weather"
    const val KEY_SHOW_CALENDAR = "widget_show_calendar"
    const val KEY_SHOW_CLOCK = "widget_show_clock"
    const val KEY_SHOW_WHATSAPP = "widget_show_whatsapp"
    const val KEY_SHOW_EMAILS = "widget_show_emails"
    const val KEY_SHOW_EVENTS = "widget_show_events"
}

internal object WidgetTextColors {
    const val SCHEME_AUTO = "auto"
    const val SCHEME_BLUE = "blue"
    const val SCHEME_GREEN = "green"
    const val SCHEME_PURPLE = "purple"
    const val SCHEME_ORANGE = "orange"

    fun primary(isDark: Boolean, scheme: String): Int = when (scheme) {
        SCHEME_BLUE -> if (isDark) Color.rgb(187, 215, 255) else Color.rgb(18, 58, 112)
        SCHEME_GREEN -> if (isDark) Color.rgb(185, 246, 202) else Color.rgb(20, 83, 45)
        SCHEME_PURPLE -> if (isDark) Color.rgb(225, 190, 231) else Color.rgb(74, 35, 90)
        SCHEME_ORANGE -> if (isDark) Color.rgb(255, 204, 128) else Color.rgb(102, 60, 0)
        else -> if (isDark) Color.rgb(244, 244, 244) else Color.rgb(17, 17, 17)
    }

    fun secondary(isDark: Boolean, scheme: String): Int = when (scheme) {
        SCHEME_BLUE -> if (isDark) Color.rgb(202, 216, 235) else Color.rgb(53, 88, 120)
        SCHEME_GREEN -> if (isDark) Color.rgb(200, 230, 206) else Color.rgb(53, 99, 74)
        SCHEME_PURPLE -> if (isDark) Color.rgb(234, 220, 240) else Color.rgb(97, 68, 108)
        SCHEME_ORANGE -> if (isDark) Color.rgb(255, 224, 178) else Color.rgb(118, 82, 30)
        else -> if (isDark) Color.rgb(209, 209, 209) else Color.rgb(51, 51, 51)
    }
}
