package com.ergun.dashboardwidget

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.URL
import kotlin.math.roundToInt

class WeatherWorker(appContext: Context, params: WorkerParameters) :
    CoroutineWorker(appContext, params) {

    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        try {
            val apiUrl = "https://api.open-meteo.com/v1/forecast?latitude=38.4237&longitude=27.1428&current_weather=true"
            val response = URL(apiUrl).readText()
            val current = JSONObject(response).getJSONObject("current_weather")

            val temp = current.getDouble("temperature").roundToInt()
            val code = current.getInt("weathercode")
            val (emoji, desc) = mapWeatherCode(code)

            applicationContext.getSharedPreferences("wa_widget_prefs", Context.MODE_PRIVATE)
                .edit()
                .putString("weather_val", "${temp}°C $emoji")
                .putString("weather_desc", desc)
                .apply()

            val manager = AppWidgetManager.getInstance(applicationContext)
            val ids = manager.getAppWidgetIds(
                ComponentName(applicationContext, DashboardWidgetProvider::class.java)
            )
            for (id in ids) {
                DashboardWidgetProvider.updateWidget(applicationContext, manager, id)
            }
            Result.success()
        } catch (e: Exception) {
            Result.retry()
        }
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
}
