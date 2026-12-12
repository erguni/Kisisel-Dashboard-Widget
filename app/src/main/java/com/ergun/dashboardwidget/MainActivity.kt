    private fun refreshAllWidgets() {
        val manager = AppWidgetManager.getInstance(this)
        val ids = manager.getAppWidgetIds(ComponentName(this, DashboardWidgetProvider::class.java))
        for (id in ids) {
            DashboardWidgetProvider.updateWidget(this, manager, id)
        }
        manager.notifyAppWidgetViewDataChanged(ids, R.id.lv_whatsapp)
        manager.notifyAppWidgetViewDataChanged(ids, R.id.lv_events)
    }
