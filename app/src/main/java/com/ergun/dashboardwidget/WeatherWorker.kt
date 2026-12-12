package com.ergun.dashboardwidget

import android.appwidget.AppWidgetManager
import android.Manifest
import android.content.ComponentName
import android.content.Context
import android.content.pm.PackageManager
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale
import kotlin.math.roundToInt

class WeatherWorker(appContext: Context, params: WorkerParameters) :
    CoroutineWorker(appContext, params) {

    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        val preferences = applicationContext.getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)
        try {
            val hasLocationPermission =
                applicationContext.checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) ==
                    PackageManager.PERMISSION_GRANTED ||
                    applicationContext.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) ==
                    PackageManager.PERMISSION_GRANTED
            if (!hasLocationPermission) {
                preferences.edit()
                    .remove("weather_latitude")
                    .remove("weather_longitude")
                    .putString("weather_val", "--")
                    .putString("weather_desc", "Konum izni gerekli")
                    .putString("weather_location", "Uygulamayı açıp konum izni verin")
                    .apply()
                updateWidgets()
                return@withContext Result.failure()
            }

            val latitude = preferences.getString("weather_latitude", null)?.toDoubleOrNull()
            val longitude = preferences.getString("weather_longitude", null)?.toDoubleOrNull()
            if (latitude == null || longitude == null) {
                preferences.edit()
                    .putString("weather_val", "--")
                    .putString("weather_desc", "Konum izni gerekli")
                    .putString("weather_location", "Uygulamayı açıp konum izni verin")
                    .apply()
                updateWidgets()
                return@withContext Result.failure()
            }

            val apiUrl = String.format(
                Locale.US,
                "https://api.open-meteo.com/v1/forecast?latitude=%.5f&longitude=%.5f&current_weather=true",
                latitude,
                longitude
            )
            val connection = URL(apiUrl).openConnection() as HttpURLConnection
            connection.connectTimeout = 10_000
            connection.readTimeout = 10_000
            val current = connection.inputStream.bufferedReader().use {
                JSONObject(it.readText()).getJSONObject("current_weather")
            }
            val temp = current.getDouble("temperature").roundToInt()
            val code = current.getInt("weathercode")
            val (emoji, desc) = mapWeatherCode(code)

            preferences.edit()
                .putString("weather_val", "${temp}°C $emoji")
                .putString("weather_desc", desc)
                .putString("weather_location", String.format(
                    Locale.getDefault(), "Konum: %.3f, %.3f", latitude, longitude
                ))
                .apply()

            updateWidgets()
            Result.success()
        } catch (_: Exception) {
            Result.retry()
        }
    }

    private fun updateWidgets() {
        val manager = AppWidgetManager.getInstance(applicationContext)
        val ids = manager.getAppWidgetIds(
            ComponentName(applicationContext, DashboardWidgetProvider::class.java)
        )
        ids.forEach { DashboardWidgetProvider.updateWidget(applicationContext, manager, it) }
    }

    private fun mapWeatherCode(code: Int): Pair<String, String> = when (code) {
        0 -> "☀️" to "Güneşli"
        1, 2 -> "⛅" to "Parçalı Bulutlu"
        3 -> "☁️" to "Bulutlu"
        45, 48 -> "🌫️" to "Sisli"
        51, 53, 55, 61, 63, 65, 80, 81, 82 -> "🌧️" to "Yağmurlu"
        71, 73, 75, 85, 86 -> "❄️" to "Karlı"
        95, 96, 99 -> "⛈️" to "Fırtınalı"
        else -> "🌤️" to "Açık"
    }

    companion object {
        private const val PREFERENCES_NAME = "wa_widget_prefs"
    }
}
