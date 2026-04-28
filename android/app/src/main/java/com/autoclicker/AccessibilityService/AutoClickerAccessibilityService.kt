package com.autoclicker.AccessibilityService

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.content.Intent
import android.graphics.Path
import android.os.Build
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import com.autoclicker.FloatWindow.FloatWindowManager
import com.autoclicker.FloatWindow.PointerIndicatorManager
import com.autoclicker.GestureInjector.GestureInjector
import com.autoclicker.NativeModules.AutoClickerModule
import com.autoclicker.Utils.SimplePromise

class AutoClickerAccessibilityService : AccessibilityService() {

    companion object {
        var instance: AutoClickerAccessibilityService? = null
            private set

        var isServiceRunning = false
            private set
    }

    private lateinit var gestureInjector: GestureInjector
    lateinit var floatWindowManager: FloatWindowManager
    lateinit var pointerIndicatorManager: PointerIndicatorManager

    private var isSwipeRecordingMode = false
    private var swipeStartPoint: Pair<Int, Int>? = null

    override fun onCreate() {
        super.onCreate()
        instance = this
        isServiceRunning = true
        gestureInjector = GestureInjector(this)
        floatWindowManager = FloatWindowManager(this)
        pointerIndicatorManager = PointerIndicatorManager(this)

        floatWindowManager.setOnRecordClickListener {
            android.util.Log.i("AutoClicker", "=== [录制按钮点击] ===")
            val module = AutoClickerModule.getInstance()
            module?.let {
                if (it.isRecordingActive()) {
                    android.util.Log.i("AutoClicker", "=== [停止录制] ===")
                    it.stopRecording(SimplePromise("AutoClickerAccessibilityService"))
                } else {
                    android.util.Log.i("AutoClicker", "=== [开始录制] ===")
                    it.startRecording(SimplePromise("AutoClickerAccessibilityService"))
                }
            }
        }

        floatWindowManager.setOnStopRecordingClickListener {
            val module = AutoClickerModule.getInstance()
            module?.let {
                it.stopRecording(SimplePromise("AutoClickerAccessibilityService"))
            }
        }

        floatWindowManager.setOnCancelRecordingClickListener {
            val module = AutoClickerModule.getInstance()
            module?.let {
                it.cancelRecording(SimplePromise("AutoClickerAccessibilityService"))
            }
        }

        floatWindowManager.setOnPlayClickListener {
            val module = AutoClickerModule.getInstance()
            module?.let {
                it.getPlaybackState(object : SimplePromise("AutoClickerAccessibilityService") {
                    override fun resolve(value: Any?) {
                        try {
                            val stateJson = value as String
                            val state = org.json.JSONObject(stateJson)
                            val isPaused = state.getBoolean("isPaused")
                            
                            if (isPaused) {
                                it.resumePlayback(SimplePromise("AutoClickerAccessibilityService"))
                            } else {
                                val selectedTaskId = floatWindowManager.getSelectedTaskId()
                                if (selectedTaskId != null) {
                                    it.getTasks(object : SimplePromise("AutoClickerAccessibilityService") {
                                        override fun resolve(value: Any?) {
                                            val tasksJson = value as String
                                            try {
                                                val tasksArray = org.json.JSONArray(tasksJson)
                                                for (i in 0 until tasksArray.length()) {
                                                    val task = tasksArray.getJSONObject(i)
                                                    if (task.getString("taskId") == selectedTaskId) {
                                                        it.startPlayback(task.toString(), SimplePromise("AutoClickerAccessibilityService"))
                                                        break
                                                    }
                                                }
                                            } catch (e: Exception) {
                                            }
                                        }
                                    })
                                } else {
                                    val sampleTask = "{\"taskId\":\"sample\",\"name\":\"示例任务\",\"description\":\"\",\"category\":\"默认\",\"createdAt\":\"2026-04-17T00:00:00Z\",\"updatedAt\":\"2026-04-17T00:00:00Z\",\"screenWidth\":1080,\"screenHeight\":2340,\"steps\":[{\"id\":\"step_1\",\"type\":\"click\",\"x\":0.5,\"y\":0.5,\"delay\":0,\"repeat\":1,\"interval\":0,\"duration\":0,\"timestamp\":0}]}"
                                    it.startPlayback(sampleTask, SimplePromise("AutoClickerAccessibilityService"))
                                }
                            }
                        } catch (e: Exception) {
                            val selectedTaskId = floatWindowManager.getSelectedTaskId()
                            if (selectedTaskId != null) {
                                it.getTasks(object : SimplePromise("AutoClickerAccessibilityService") {
                                    override fun resolve(value: Any?) {
                                        val tasksJson = value as String
                                        try {
                                            val tasksArray = org.json.JSONArray(tasksJson)
                                            for (i in 0 until tasksArray.length()) {
                                                val task = tasksArray.getJSONObject(i)
                                                if (task.getString("taskId") == selectedTaskId) {
                                                    it.startPlayback(task.toString(), SimplePromise("AutoClickerAccessibilityService"))
                                                    break
                                                }
                                            }
                                        } catch (e: Exception) {
                                        }
                                    }
                                })
                            } else {
                                val sampleTask = "{\"taskId\":\"sample\",\"name\":\"示例任务\",\"description\":\"\",\"category\":\"默认\",\"createdAt\":\"2026-04-17T00:00:00Z\",\"updatedAt\":\"2026-04-17T00:00:00Z\",\"screenWidth\":1080,\"screenHeight\":2340,\"steps\":[{\"id\":\"step_1\",\"type\":\"click\",\"x\":0.5,\"y\":0.5,\"delay\":0,\"repeat\":1,\"interval\":0,\"duration\":0,\"timestamp\":0}]}"
                                it.startPlayback(sampleTask, SimplePromise("AutoClickerAccessibilityService"))
                            }
                        }
                    }
                })
            }
        }

        floatWindowManager.setOnPauseClickListener {
            val module = AutoClickerModule.getInstance()
            module?.let {
                it.pausePlayback(SimplePromise("AutoClickerAccessibilityService"))
            }
        }

        floatWindowManager.setOnEndPlaybackClickListener {
            val module = AutoClickerModule.getInstance()
            module?.let {
                it.stopPlayback(SimplePromise("AutoClickerAccessibilityService"))
            }
        }

        floatWindowManager.setOnHideClickListener {
            floatWindowManager.hide()
            val module = AutoClickerModule.getInstance()
            module?.sendEvent("onFloatWindowVisibilityChanged", false)
        }

        floatWindowManager.setOnTaskSelectedListener {
        }

        floatWindowManager.setPointerIndicatorManager(pointerIndicatorManager)
        
        floatWindowManager.setOnSwipeRecordClickListener {
            val module = AutoClickerModule.getInstance()
            module?.let {
                if (!it.isRecordingActive()) {
                    android.os.Handler(android.os.Looper.getMainLooper()).post {
                        android.widget.Toast.makeText(applicationContext, "请先开始录制", android.widget.Toast.LENGTH_SHORT).show()
                    }
                    return@let
                }
                if (isSwipeRecordingMode) {
                    android.os.Handler(android.os.Looper.getMainLooper()).post {
                        android.widget.Toast.makeText(applicationContext, "已在滑动录制模式中", android.widget.Toast.LENGTH_SHORT).show()
                    }
                    return@let
                }
                isSwipeRecordingMode = true
                swipeStartPoint = null
                pointerIndicatorManager.hidePointerIndicator()
                floatWindowManager.isPointerActive = true
                pointerIndicatorManager.showPointerIndicator(true)
                android.os.Handler(android.os.Looper.getMainLooper()).post {
                    android.widget.Toast.makeText(applicationContext, "拖动指针到滑动起点，然后点击指针确认", android.widget.Toast.LENGTH_LONG).show()
                }
            }
        }
        
        pointerIndicatorManager.setOnClickListener {
            if (isSwipeRecordingMode) {
                val position = pointerIndicatorManager.getCurrentPosition()
                if (position != null) {
                    if (swipeStartPoint == null) {
                        swipeStartPoint = position
                        android.os.Handler(android.os.Looper.getMainLooper()).post {
                            android.widget.Toast.makeText(applicationContext, "起点已标记，拖动指针到终点，然后点击确认", android.widget.Toast.LENGTH_LONG).show()
                        }
                    } else {
                        val start = swipeStartPoint!!
                        val end = position
                        val displayMetrics = resources.displayMetrics
                        val screenWidth = displayMetrics.widthPixels.toFloat()
                        val screenHeight = displayMetrics.heightPixels.toFloat()
                        val startX = start.first.toFloat() / screenWidth
                        val startY = start.second.toFloat() / screenHeight
                        val endX = end.first.toFloat() / screenWidth
                        val endY = end.second.toFloat() / screenHeight

                        val module = AutoClickerModule.getInstance()
                        module?.addSwipeStep(startX, startY, endX, endY, 500.0, object : SimplePromise("AutoClickerAccessibilityService") {
                            override fun resolve(value: Any?) {
                                android.os.Handler(android.os.Looper.getMainLooper()).post {
                                    android.widget.Toast.makeText(applicationContext, "滑动步骤已添加", android.widget.Toast.LENGTH_SHORT).show()
                                }
                            }
                        })
                        isSwipeRecordingMode = false
                        swipeStartPoint = null
                        pointerIndicatorManager.hidePointerIndicator()
                        floatWindowManager.isPointerActive = false
                    }
                }
                return@setOnClickListener
            }

            val module = AutoClickerModule.getInstance()
            if (module != null && module.isRecordingActive()) {
                val position = pointerIndicatorManager.getCurrentPosition()
                if (position != null) {
                    module.updateLastStepCoordinates(position.first, position.second)
                    android.os.Handler(android.os.Looper.getMainLooper()).post {
                        android.widget.Toast.makeText(applicationContext, "坐标已更新到指针位置", android.widget.Toast.LENGTH_SHORT).show()
                    }
                }
            }
        }

        floatWindowManager.setOnPointerClickListener {
            if (floatWindowManager.isPointerActive) {
                if (pointerIndicatorManager.isShowing) {
                    val position = pointerIndicatorManager.getCurrentPosition()
                    if (position != null) {
                        val displayMetrics = resources.displayMetrics
                        val screenWidth = displayMetrics.widthPixels
                        val screenHeight = displayMetrics.heightPixels
                        val xPercent = position.first.toFloat() / screenWidth
                        val yPercent = position.second.toFloat() / screenHeight

                        val coordinateInfo = "${String.format("%.7f", xPercent)}, ${String.format("%.7f", yPercent)}"

                        val clipboard = getSystemService(CLIPBOARD_SERVICE) as android.content.ClipboardManager
                        val clip = android.content.ClipData.newPlainText("Pointer Position", coordinateInfo)
                        clipboard.setPrimaryClip(clip)

                        android.os.Handler(android.os.Looper.getMainLooper()).post {
                            android.widget.Toast.makeText(applicationContext, "坐标已复制: ${String.format("%.7f", xPercent)}, ${String.format("%.7f", yPercent)}", android.widget.Toast.LENGTH_LONG).show()
                        }
                    }
                    pointerIndicatorManager.hidePointerIndicator()
                    floatWindowManager.isPointerActive = false
                } else {
                    floatWindowManager.isPointerActive = true
                    pointerIndicatorManager.showPointerIndicator(true)
                }
            } else {
                floatWindowManager.isPointerActive = true
                pointerIndicatorManager.showPointerIndicator(true)
            }
        }

        loadTasks()
    }

    private fun loadTasksInternal(onTasksLoaded: (List<Pair<String, String>>) -> Unit) {
        val module = AutoClickerModule.getInstance()
        module?.let {
            it.getTasks(object : SimplePromise("AutoClickerAccessibilityService") {
                override fun resolve(value: Any?) {
                    val tasksJson = value as String
                    try {
                        val tasksArray = org.json.JSONArray(tasksJson)
                        val taskList = mutableListOf<Pair<String, String>>()
                        for (i in 0 until tasksArray.length()) {
                            val task = tasksArray.getJSONObject(i)
                            val taskId = task.getString("taskId")
                            val taskName = task.getString("name")
                            taskList.add(Pair(taskId, taskName))
                        }
                        val reversedTaskList = taskList.reversed()
                        onTasksLoaded(reversedTaskList)
                    } catch (e: Exception) {
                        android.util.Log.e("AutoClickerAccessibilityService", "Failed to load tasks", e)
                    }
                }
            })
        }
    }

    fun loadTasks() {
        loadTasksInternal { reversedTaskList ->
            if (floatWindowManager.isShowing) {
                floatWindowManager.updateTaskList(reversedTaskList)
            }
        }
    }

    fun loadTasksAndSelectNew(newTaskId: String) {
        loadTasksInternal { reversedTaskList ->
            val selectedIndex = 0
            if (floatWindowManager.isShowing) {
                floatWindowManager.updateTaskList(reversedTaskList, selectedIndex)
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        instance = null
        isServiceRunning = false
        floatWindowManager.removeFloatWindow()
        pointerIndicatorManager.hidePointerIndicator()
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        event?.let {
            val module = AutoClickerModule.getInstance()
            if (module == null) return@let

            val eventType = it.eventType
            val source = it.source

            val x: Int
            val y: Int

            if (source != null) {
                val bounds = android.graphics.Rect()
                source.getBoundsInScreen(bounds)
                val randomOffsetX = (Math.random() * (bounds.width() / 2) - bounds.width() / 4).toInt()
                val randomOffsetY = (Math.random() * (bounds.height() / 2) - bounds.height() / 4).toInt()
                x = bounds.centerX() + randomOffsetX
                y = bounds.centerY() + randomOffsetY
            } else {
                x = 0
                y = 0
            }

            if (source != null && floatWindowManager.isPointInFloatWindow(x, y)) {
                return@let
            }

            if (pointerIndicatorManager.isPointInPointer(x, y)) {
                return@let
            }

            when (eventType) {
                AccessibilityEvent.TYPE_VIEW_CLICKED,
                AccessibilityEvent.TYPE_VIEW_LONG_CLICKED -> {
                    if (source == null) return@let
                    if (module.isRecordingActive() && pointerIndicatorManager.isShowing) {
                        val pos = pointerIndicatorManager.getCurrentPosition()
                        if (pos != null) {
                            module.updateLastStepCoordinates(pos.first, pos.second)
                        }
                    }
                    module.onAccessibilityEventWithCoordinates(it, x, y)
                    if (module.isRecordingActive()) {
                        pointerIndicatorManager.hidePointerIndicator()
                        pointerIndicatorManager.showPointerIndicatorAt(x, y, true)
                    }
                }
                AccessibilityEvent.TYPE_VIEW_FOCUSED,
                AccessibilityEvent.TYPE_VIEW_ACCESSIBILITY_FOCUSED,
                AccessibilityEvent.TYPE_VIEW_SELECTED,
                AccessibilityEvent.TYPE_VIEW_TEXT_CHANGED -> {
                    if (source != null) {
                        module.onAccessibilityEventWithCoordinates(it, x, y)
                    }
                }
            }
        }
    }

    override fun onInterrupt() {
        AutoClickerModule.getInstance()?.onServiceInterrupted()
    }

    @Deprecated("Deprecated in Java")
    override fun onGesture(gestureId: Int): Boolean {
        return gestureInjector.onGesture(gestureId)
    }

    fun performClick(x: Float, y: Float, duration: Long = 0): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            gestureInjector.performClick(x, y, duration)
        } else {
            false
        }
    }

    fun performSwipe(
        startX: Float,
        startY: Float,
        endX: Float,
        endY: Float,
        duration: Long
    ): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            gestureInjector.performSwipe(startX, startY, endX, endY, duration)
        } else {
            false
        }
    }

    fun performLongPress(x: Float, y: Float, duration: Long): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            gestureInjector.performLongPress(x, y, duration)
        } else {
            false
        }
    }
}
