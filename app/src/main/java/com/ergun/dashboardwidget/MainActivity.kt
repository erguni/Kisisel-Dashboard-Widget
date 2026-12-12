package com.ergun.dashboardwidget

import android.Manifest
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.os.Bundle
import android.provider.Settings
import android.widget.Button
import android.widget.LinearLayout
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import java.util.concurrent.TimeUnit

class MainActivity : ComponentActivity() {

    private val requestCalendarPermission =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) {
            refreshAllWidgets()
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(48, 96, 48, 48)
        }

        val btnCalendar = Button(this).apply {
            text = "1. Takvim Erişim İzni Ver"
            setOnClickListener {
                requestCalendarPermission.launch(Manifest.permission.READ_CALENDAR)
            }
        }

        val btnNotification = Button(this).apply {
            text = "2. WhatsApp Bildirim Erişimini Aç"
            setOnClickListener {
                startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
            }
        }

        val btnRefresh = Button(this).apply {
            text = "3. Widget Verilerini Şimdi Yenile"
            setOnClickListener { refreshAllWidgets() }
        }

        layout.addView(btnCalendar)
        layout.addView(btnNotification)
        layout.addView(btnRefresh)
        setContentView(layout)

        val weatherWork = PeriodicWorkRequestBuilder<WeatherWorker>(30, TimeUnit.MINUTES).build()
        WorkManager.getInstance(this).enqueueUniquePeriodicWork(
            "IzmirWeatherSync",
            ExistingPeriodicWorkPolicy.KEEP,
            weatherWork
        )
        WorkManager.getInstance(this).enqueue(OneTimeWorkRequestBuilder<WeatherWorker>().build())
    }

    private fun refreshAllWidgets() {
        val manager = AppWidgetManager.getInstance(this)
        val ids = manager.getAppWidgetIds(ComponentName(this, DashboardWidgetProvider::class.java))
        for (id in ids) {
            DashboardWidgetProvider.updateWidget(this, manager, id)
        }
    }
}
