package com.autoclicker.NativeModules

import android.content.Context
import android.content.SharedPreferences
import android.content.pm.ServiceInfo
import android.os.Build
import android.view.accessibility.AccessibilityEvent
import com.autoclicker.AccessibilityService.AutoClickerAccessibilityService
import com.autoclicker.ForegroundService.AutoClickerForegroundService
import com.autoclicker.PermissionManager.PermissionManagerModule
import com.autoclicker.Utils.TaskStepProcessor
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.facebook.react.modules.core.PermissionAwareActivity
import com.facebook.react.modules.core.PermissionListener
import org.json.JSONArray
import org.json.JSONObject
import java.util.Timer
import java.util.TimerTask

/**
 * 自动点击模块 - React Native 原生模块
 * 
 * 提供自动点击、手势录制、任务管理等核心功能
 * 支持录制用户操作、播放任务、管理任务列表等功能
 */
class AutoClickerModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), PermissionListener {

    companion object {
        /** 单例实例 */
        private var instance: AutoClickerModule? = null

        /**
         * 获取模块实例
         * @return AutoClickerModule 实例
         */
        @JvmStatic
        fun getInstance(): AutoClickerModule? = instance

        /**
         * 设置模块实例
         * @param module AutoClickerModule 实例
         */
        @JvmStatic
        fun setInstance(module: AutoClickerModule) {
            instance = module
        }

        /** 偏好设置名称 */
        private const val PREFS_NAME = "autoclicker_prefs"
        /** 任务存储键名 */
        private const val KEY_TASKS = "tasks"
        /** 任务队列存储键名 */
        private const val KEY_TASK_QUEUE = "task_queue"
        /** 录制状态存储键名 */
        private const val KEY_IS_RECORDING = "is_recording"
    }

    /** 录制状态 */
    private var isRecording = false
    /** 录制的步骤列表 */
    private var recordedSteps = mutableListOf<JSONObject>()
    /** 录制开始时间 */
    private var recordingStartTime = 0L
    /** 偏好设置实例 */
    private var prefs: SharedPreferences? = null
    /** 录制计时器 */
    private var recordingTimer: Timer? = null
    /** 当前任务ID */
    private var currentTaskId: String? = null
    /** 最大录制步骤数 */
    private val MAX_RECORDED_STEPS = 1000
    /** 上次录制步骤的时间戳 */
    private var lastRecordedStepTime = 0L
    /** 上次录制步骤的X坐标 */
    private var lastRecordedX = 0f
    /** 上次录制步骤的Y坐标 */
    private var lastRecordedY = 0f
    /** 去重时间阈值（毫秒） */
    private val DEDUP_THRESHOLD_MS = 300L
    /** 去重距离阈值（归一化坐标） */
    private val DEDUP_DISTANCE_THRESHOLD = 0.01f
    
    /** 播放状态 */
    private var isPlaying = false
    /** 暂停状态 */
    private var isPaused = false
    /** 播放线程 */
    private var playbackThread: Thread? = null
    /** 任务步骤处理器 */
    private var taskStepProcessor: TaskStepProcessor? = null

    /**
     * 初始化方法
     */
    init {
        setInstance(this)
        prefs = reactContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    }

    /**
     * 获取模块名称
     * @return 模块名称
     */
    override fun getName(): String = "AutoClickerModule"

    /**
     * 初始化模块
     */
    override fun initialize() {
        super.initialize()
    }

    /**
     * 权限请求结果回调
     * @param requestCode 请求码
     * @param permissions 权限数组
     * @param grantResults 授权结果数组
     * @return 是否处理了权限请求
     */
    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<String>, grantResults: IntArray): Boolean {
        return true
    }

    /**
     * 处理无障碍事件
     * @param event 无障碍事件
     */
    fun onAccessibilityEvent(event: AccessibilityEvent) {
        if (isRecording) {
            handleAccessibilityEvent(event, null, null)
        }
    }

    /**
     * 处理带坐标的无障碍事件
     * @param event 无障碍事件
     * @param x X坐标
     * @param y Y坐标
     */
    fun onAccessibilityEventWithCoordinates(event: AccessibilityEvent, x: Int, y: Int) {
        if (isRecording) {
            handleAccessibilityEvent(event, x, y)
        }
    }

    /**
     * 服务中断回调
     */
    fun onServiceInterrupted() {
        sendEvent("onServiceInterrupted", null)
    }

    /**
     * 处理无障碍事件的核心逻辑
     * @param event 无障碍事件
     * @param x X坐标
     * @param y Y坐标
     */
    private fun handleAccessibilityEvent(event: AccessibilityEvent, x: Int?, y: Int?) {
        val eventType = event.eventType

        when (eventType) {
            AccessibilityEvent.TYPE_VIEW_CLICKED -> {
                val text = event.text.joinToString(",")
                addRecordedStep("click", event, x, y, text)
            }
            AccessibilityEvent.TYPE_VIEW_LONG_CLICKED -> {
                addRecordedStep("longPress", event, x, y, null)
            }
            AccessibilityEvent.TYPE_VIEW_FOCUSED,
            AccessibilityEvent.TYPE_VIEW_ACCESSIBILITY_FOCUSED -> {
                if (x != null && y != null) {
                    val text = event.text.joinToString(",")
                    addRecordedStep("click", event, x, y, text)
                }
            }
            AccessibilityEvent.TYPE_VIEW_SELECTED -> {
                if (x != null && y != null) {
                    val text = event.text.joinToString(",")
                    addRecordedStep("click", event, x, y, text)
                }
            }
            AccessibilityEvent.TYPE_VIEW_TEXT_CHANGED -> {
                if (x != null && y != null) {
                    val text = event.text.joinToString(",")
                    addRecordedStep("click", event, x, y, text)
                }
            }
        }
    }

    /**
     * 添加录制步骤
     * @param type 步骤类型
     * @param event 无障碍事件
     * @param x X坐标
     * @param y Y坐标
     * @param text 文本内容
     */
    private fun addRecordedStep(type: String, event: AccessibilityEvent, x: Int?, y: Int?, text: String?) {
        if (recordedSteps.size >= MAX_RECORDED_STEPS) {
            isRecording = false
            recordingTimer?.cancel()
            recordingTimer = null
            sendEvent("onRecordingStateChanged", false)
            sendEvent("onRecordingCompleted", null)
            return
        }

        val displayMetrics = reactContext.resources.displayMetrics
        val screenWidth = displayMetrics.widthPixels.toFloat()
        val screenHeight = displayMetrics.heightPixels.toFloat()

        var clickX = 0f
        var clickY = 0f

        if (x != null && y != null) {
            if (x == 0 && y == 0) return
            clickX = x.toFloat() / screenWidth
            clickY = y.toFloat() / screenHeight
        } else {
            val source = event.source
            if (source != null) {
                val bounds = android.graphics.Rect()
                source.getBoundsInScreen(bounds)
                clickX = bounds.centerX() / screenWidth
                clickY = bounds.centerY() / screenHeight
            } else {
                return
            }
        }

        val now = System.currentTimeMillis()
        val dx = kotlin.math.abs(clickX - lastRecordedX)
        val dy = kotlin.math.abs(clickY - lastRecordedY)
        if (now - lastRecordedStepTime < DEDUP_THRESHOLD_MS && dx < DEDUP_DISTANCE_THRESHOLD && dy < DEDUP_DISTANCE_THRESHOLD) {
            return
        }
        lastRecordedStepTime = now
        lastRecordedX = clickX
        lastRecordedY = clickY

        val step = JSONObject().apply {
            put("id", "step_${System.currentTimeMillis()}")
            put("type", type)
            put("x", clickX)
            put("y", clickY)
            put("delay", 0)
            put("repeat", 1)
            put("interval", 0)
            put("duration", if (type == "longPress") 1000 else 0)
            put("offsetMode", "fixed")
            put("offsetX", 0)
            put("offsetY", 0)
            put("randomMinX", -5)
            put("randomMaxX", 5)
            put("randomMinY", -5)
            put("randomMaxY", 5)
            put("intervalMode", "fixed")
            put("randomMinInterval", 0)
            put("randomMaxInterval", 0)
            put("timestamp", System.currentTimeMillis() - recordingStartTime)
            text?.let { put("text", it) }
        }

        recordedSteps.add(step)
        sendEvent("onStepRecorded", step.toString())
    }

    /**
     * 开始录制
     * @param promise 回调Promise
     */
    @ReactMethod
    fun startRecording(promise: Promise) {
        try {
            android.util.Log.i("AutoClicker", "=== [开始录制] ===")
            isRecording = true
            recordedSteps.clear()
            recordingStartTime = System.currentTimeMillis()
            currentTaskId = "task_${recordingStartTime}"

            // 取消之前的计时器
            recordingTimer?.cancel()
            recordingTimer = null

            recordingTimer = Timer()
            recordingTimer?.scheduleAtFixedRate(object : TimerTask() {
                override fun run() {
                    if (isRecording) {
                        val elapsed = System.currentTimeMillis() - recordingStartTime
                        try {
                            sendEvent("onRecordingProgress", elapsed.toString())
                        } catch (e: Exception) {
                        }
                    }
                }
            }, 0, 1000)

            // 保存录制状态
            prefs?.edit()?.putBoolean(KEY_IS_RECORDING, true)?.apply()
            
            AutoClickerAccessibilityService.instance?.let { service ->
                sendEvent("onRecordingStateChanged", true)
                service.floatWindowManager.showRecordingState()
            }
            promise.resolve(true)
        } catch (e: Exception) {
            android.util.Log.e("AutoClicker", "=== [录制失败] === ${e.message}")
            promise.reject("RECORDING_ERROR", e.message)
        }
    }

    /**
     * 停止录制
     * @param promise 回调Promise
     */
    @ReactMethod
    fun stopRecording(promise: Promise) {
        try {
            android.util.Log.i("AutoClicker", "=== [停止录制] === 共${recordedSteps.size}个步骤 ===")
            isRecording = false
            recordingTimer?.cancel()
            recordingTimer = null

            AutoClickerAccessibilityService.instance?.let { service ->
                if (service.pointerIndicatorManager.isShowing) {
                    val pos = service.pointerIndicatorManager.getCurrentPosition()
                    if (pos != null) {
                        updateLastStepCoordinates(pos.first, pos.second)
                    }
                    service.pointerIndicatorManager.hidePointerIndicator()
                }
            }

            val task = JSONObject().apply {
                put("taskId", currentTaskId)
                put("name", "任务_${System.currentTimeMillis()}")
                put("description", "")
                put("category", "")
                put("createdAt", java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", java.util.Locale.getDefault()).format(java.util.Date()))
                put("updatedAt", java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", java.util.Locale.getDefault()).format(java.util.Date()))

                val displayMetrics = reactContext.resources.displayMetrics
                put("screenWidth", displayMetrics.widthPixels)
                put("screenHeight", displayMetrics.heightPixels)

                val stepsArray = JSONArray()
                recordedSteps.forEach { stepsArray.put(it) }
                put("steps", stepsArray)
            }

            val newTaskId = currentTaskId ?: ""
            saveTask(task)
            prefs?.edit()?.putBoolean(KEY_IS_RECORDING, false)?.apply()
            sendEvent("onRecordingStateChanged", false)
            sendEvent("onRecordingCompleted", task.toString())
            sendEvent("onTaskChanged", null)

            // 更新悬浮窗状态并加载新任务
            AutoClickerAccessibilityService.instance?.let { service ->
                service.floatWindowManager.showDefaultState()
                service.loadTasksAndSelectNew(newTaskId)
            }

            promise.resolve(task.toString())
        } catch (e: Exception) {
            promise.reject("STOP_RECORDING_ERROR", e.message)
        }
    }

    /**
     * 取消录制
     * @param promise 回调Promise
     */
    @ReactMethod
    fun cancelRecording(promise: Promise) {
        try {
            isRecording = false
            recordingTimer?.cancel()
            recordingTimer = null
            recordedSteps.clear()

            prefs?.edit()?.putBoolean(KEY_IS_RECORDING, false)?.apply()
            sendEvent("onRecordingStateChanged", false)
            sendEvent("onRecordingCompleted", null)

            AutoClickerAccessibilityService.instance?.let { service ->
                service.pointerIndicatorManager.hidePointerIndicator()
                service.floatWindowManager.showDefaultState()
            }

            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("CANCEL_RECORDING_ERROR", e.message)
        }
    }

    /**
     * 获取录制状态
     * @param promise 回调Promise
     */
    @ReactMethod
    fun isRecording(promise: Promise) {
        promise.resolve(isRecording)
    }

    fun isRecordingActive(): Boolean = isRecording

    fun isPlaybackActive(): Boolean = isPlaying

    fun updateLastStepCoordinates(screenX: Int, screenY: Int) {
        if (recordedSteps.isEmpty()) return
        val displayMetrics = reactContext.resources.displayMetrics
        val screenWidth = displayMetrics.widthPixels.toFloat()
        val screenHeight = displayMetrics.heightPixels.toFloat()
        val lastStep = recordedSteps.last()
        val newX = screenX.toFloat() / screenWidth
        val newY = screenY.toFloat() / screenHeight
        lastStep.put("x", newX)
        lastStep.put("y", newY)
        if (lastStep.getString("type") == "swipe") {
            lastStep.put("startX", newX)
            lastStep.put("startY", newY)
        }
    }

    @ReactMethod
    fun addSwipeStep(startX: Float, startY: Float, endX: Float, endY: Float, duration: Double, promise: Promise) {
        addSwipeStepInternal(startX, startY, endX, endY, duration.toLong())
        promise.resolve(true)
    }

    private fun addSwipeStepInternal(startX: Float, startY: Float, endX: Float, endY: Float, duration: Long) {
        if (!isRecording) return
        if (recordedSteps.size >= MAX_RECORDED_STEPS) return
        val step = JSONObject().apply {
            put("id", "step_${System.currentTimeMillis()}")
            put("type", "swipe")
            put("x", startX)
            put("y", startY)
            put("startX", startX)
            put("startY", startY)
            put("endX", endX)
            put("endY", endY)
            put("delay", 0)
            put("repeat", 1)
            put("interval", 0)
            put("duration", duration)
            put("offsetMode", "fixed")
            put("offsetX", 0)
            put("offsetY", 0)
            put("randomMinX", -5)
            put("randomMaxX", 5)
            put("randomMinY", -5)
            put("randomMaxY", 5)
            put("intervalMode", "fixed")
            put("randomMinInterval", 0)
            put("randomMaxInterval", 0)
            put("timestamp", System.currentTimeMillis() - recordingStartTime)
        }
        recordedSteps.add(step)
        sendEvent("onStepRecorded", step.toString())
    }

    /**
     * 开始播放任务
     * @param taskJson 任务JSON字符串
     * @param promise 回调Promise
     */
    @ReactMethod
    fun startPlayback(taskJson: String, promise: Promise) {
        try {
            val task = JSONObject(taskJson)
            val steps = task.getJSONArray("steps")
            val screenWidth = task.getInt("screenWidth").toFloat()
            val screenHeight = task.getInt("screenHeight").toFloat()
            val taskRepeat = task.optInt("repeat", 1)

            val service = AutoClickerAccessibilityService.instance
            if (service == null) {
                promise.reject("PLAYBACK_ERROR", "Accessibility service not available")
                return
            }

            // 初始化TaskStepProcessor
            taskStepProcessor = TaskStepProcessor(service)

            // 使用与AccessibilityService相同的方式获取屏幕尺寸
            val displayMetrics = service.applicationContext.resources.displayMetrics
            val currentScreenWidth = displayMetrics.widthPixels.toFloat()
            val currentScreenHeight = displayMetrics.heightPixels.toFloat()

            // 计算屏幕缩放比例
            val scaleX = currentScreenWidth / screenWidth
            val scaleY = currentScreenHeight / screenHeight

            android.util.Log.i("AutoClicker", "=== [开始播放] ===")
            android.util.Log.i("AutoClicker", "steps.length=${steps.length()}")
            android.util.Log.i("AutoClicker", "taskJsonScreen: width=$screenWidth, height=$screenHeight")
            android.util.Log.i("AutoClicker", "currentScreen: width=$currentScreenWidth, height=$currentScreenHeight")
            android.util.Log.i("AutoClicker", "scaleX=$scaleX, scaleY=$scaleY")

            isPlaying = true
            isPaused = false
            // 隐藏指针指示器
            service.pointerIndicatorManager.hidePointerIndicator()
            service.floatWindowManager.showPlaybackState()

            // 创建播放线程
            playbackThread = Thread {
                try {
                    val startTime = System.currentTimeMillis()
                    val MAX_PLAYBACK_TIME = 5 * 60 * 1000
                    
                    var currentProgress = 0
                    val totalProgress = run {
                        var total = 0
                        for (i in 0 until steps.length()) {
                            total += steps.getJSONObject(i).optInt("repeat", 1)
                        }
                        total * taskRepeat
                    }
                    
                    for (taskRound in 0 until taskRepeat) {
                    // 遍历所有步骤
                    for (i in 0 until steps.length()) {
                        // 检查是否被中断
                        if (!isPlaying) {
                            throw Exception("Playback stopped")
                        }
                        
                        // 检查是否暂停
                        while (isPaused) {
                            Thread.sleep(200)
                            if (!isPlaying) {
                                throw Exception("Playback stopped")
                            }
                        }
                        
                        // 检查是否超时
                        if (System.currentTimeMillis() - startTime > MAX_PLAYBACK_TIME) {
                            throw Exception("Playback timeout")
                        }
                        
                        val step = steps.getJSONObject(i)
                        val delay = step.optLong("delay", 0)
                        
                        // 处理延迟
                        if (delay > 0) {
                            var remainingDelay = delay
                            while (remainingDelay > 0 && isPlaying && !isPaused) {
                                val sleepTime = Math.min(200, remainingDelay)
                                Thread.sleep(sleepTime)
                                remainingDelay -= sleepTime
                                if (isPaused) {
                                    while (isPaused) {
                                        Thread.sleep(200)
                                        if (!isPlaying) {
                                            throw Exception("Playback stopped")
                                        }
                                    }
                                }
                            }
                            if (!isPlaying) {
                                throw Exception("Playback stopped")
                            }
                        }

                        val type = step.getString("type")
                        val repeat = step.optInt("repeat", 1)

                        // 处理重复执行
                        for (r in 0 until repeat) {
                            // 检查是否被中断
                            if (!isPlaying) {
                                throw Exception("Playback stopped")
                            }
                            
                            // 检查是否暂停
                            while (isPaused) {
                                Thread.sleep(200)
                                if (!isPlaying) {
                                    throw Exception("Playback stopped")
                                }
                            }
                            
                            // 检查是否超时
                            if (System.currentTimeMillis() - startTime > MAX_PLAYBACK_TIME) {
                                throw Exception("Playback timeout")
                            }
                            
                            // 使用TaskStepProcessor处理步骤
                            when (type) {
                                "click" -> taskStepProcessor?.processClickStep(step, currentScreenWidth, currentScreenHeight)
                                "swipe" -> taskStepProcessor?.processSwipeStep(step, currentScreenWidth, currentScreenHeight)
                                "longPress" -> taskStepProcessor?.processLongPressStep(step, currentScreenWidth, currentScreenHeight)
                            }

                            // 发送播放进度
                            currentProgress++
                            sendEvent("onPlaybackProgress", Arguments.createMap().apply {
                                putInt("current", currentProgress)
                                putInt("total", totalProgress)
                            })
                            // 更新悬浮窗进度条
                            AutoClickerAccessibilityService.instance?.let {
                                it.floatWindowManager.updateProgress(currentProgress, totalProgress)
                            }

                            // 处理重复执行之间的间隔
                            if (r < repeat - 1) {
                                taskStepProcessor?.processInterval(step)
                            }
                        }
                    }
                    }
                    isPlaying = false
                    isPaused = false
                    service.floatWindowManager.showDefaultState()
                    sendEvent("onPlaybackProgress", Arguments.createMap().apply {
                        putInt("current", totalProgress)
                        putInt("total", totalProgress)
                    })
                    promise.resolve(true)
                } catch (e: Exception) {
                    android.util.Log.e("AutoClickerModule", "Playback error", e)
                    isPlaying = false
                    isPaused = false
                    service.floatWindowManager.showDefaultState()
                    promise.reject("PLAYBACK_ERROR", e.message)
                }
            }
            
            playbackThread?.start()
        } catch (e: Exception) {
            promise.reject("PLAYBACK_ERROR", e.message)
        }
    }

    /**
     * 停止播放
     * @param promise 回调Promise
     */
    @ReactMethod
    fun stopPlayback(promise: Promise) {
        isPlaying = false
        isPaused = false
        playbackThread?.interrupt()
        playbackThread = null
        
        AutoClickerAccessibilityService.instance?.let { service ->
            // 隐藏指针指示器
            service.pointerIndicatorManager.hidePointerIndicator()
            service.floatWindowManager.showDefaultState()
        }
        promise.resolve(true)
    }
    
    /**
     * 暂停播放
     * @param promise 回调Promise
     */
    @ReactMethod
    fun pausePlayback(promise: Promise) {
        isPaused = true
        
        AutoClickerAccessibilityService.instance?.let { service ->
            service.floatWindowManager.showPausedState()
        }
        promise.resolve(true)
    }
    
    /**
     * 恢复播放
     * @param promise 回调Promise
     */
    @ReactMethod
    fun resumePlayback(promise: Promise) {
        isPaused = false
        
        AutoClickerAccessibilityService.instance?.let { service ->
            service.floatWindowManager.showPlaybackState()
        }
        promise.resolve(true)
    }
    
    /**
     * 获取播放状态
     * @param promise 回调Promise
     */
    @ReactMethod
    fun getPlaybackState(promise: Promise) {
        val state = JSONObject().apply {
            put("isPlaying", isPlaying)
            put("isPaused", isPaused)
        }
        promise.resolve(state.toString())
    }

    /**
     * 保存任务
     * @param taskJson 任务JSON字符串
     * @param promise 回调Promise
     */
    @ReactMethod
    fun saveTask(taskJson: String, promise: Promise) {
        try {
            val task = JSONObject(taskJson)
            saveTask(task)
            promise.resolve(task.getString("taskId"))
        } catch (e: Exception) {
            promise.reject("SAVE_TASK_ERROR", e.message)
        }
    }

    /**
     * 保存任务的内部方法
     * @param task 任务JSONObject
     */
    private fun saveTask(task: JSONObject) {
        val taskId = task.getString("taskId")
        val tasksJson = prefs?.getString(KEY_TASKS, "[]") ?: "[]"
        val tasks = JSONArray(tasksJson)

        var found = false
        // 查找并更新现有任务
        for (i in 0 until tasks.length()) {
            if (tasks.getJSONObject(i).getString("taskId") == taskId) {
                tasks.put(i, task)
                found = true
                break
            }
        }
        // 如果任务不存在，添加新任务
        if (!found) {
            tasks.put(task)
        }

        // 保存到偏好设置
        prefs?.edit()?.putString(KEY_TASKS, tasks.toString())?.apply()
        sendEvent("onTaskSaved", task.toString())
        
        // 更新悬浮窗的任务列表
        updateFloatWindowTaskList()
    }

    /**
     * 更新悬浮窗任务列表
     */
    private fun updateFloatWindowTaskList() {
        AutoClickerAccessibilityService.instance?.let {
            it.loadTasks()
        }
    }

    /**
     * 获取所有任务
     * @param promise 回调Promise
     */
    @ReactMethod
    fun getTasks(promise: Promise) {
        try {
            val tasksJson = prefs?.getString(KEY_TASKS, "[]") ?: "[]"
            promise.resolve(tasksJson)
        } catch (e: Exception) {
            promise.reject("GET_TASKS_ERROR", e.message)
        }
    }

    /**
     * 删除任务
     * @param taskId 任务ID
     * @param promise 回调Promise
     */
    @ReactMethod
    fun deleteTask(taskId: String, promise: Promise) {
        try {
            val tasksJson = prefs?.getString(KEY_TASKS, "[]") ?: "[]"
            val tasks = JSONArray(tasksJson)
            val newTasks = JSONArray()

            // 过滤掉要删除的任务
            for (i in 0 until tasks.length()) {
                val task = tasks.getJSONObject(i)
                if (task.getString("taskId") != taskId) {
                    newTasks.put(task)
                }
            }

            // 保存到偏好设置
            prefs?.edit()?.putString(KEY_TASKS, newTasks.toString())?.apply()
            promise.resolve(true)
            sendEvent("onTaskChanged", null)
            
            // 更新悬浮窗的任务列表
            updateFloatWindowTaskList()
        } catch (e: Exception) {
            promise.reject("DELETE_TASK_ERROR", e.message)
        }
    }

    /**
     * 更新悬浮窗可见性
     * @param visible 是否可见
     * @param promise 回调Promise
     */
    @ReactMethod
    fun updateFloatWindowVisibility(visible: Boolean, promise: Promise) {
        try {
            AutoClickerAccessibilityService.instance?.let {
                if (visible) {
                    it.floatWindowManager.showFloatWindow()
                } else {
                    it.floatWindowManager.removeFloatWindow()
                }
                promise.resolve(true)
            } ?: run {
                promise.reject("FLOAT_WINDOW_ERROR", "Service not available")
            }
        } catch (e: Exception) {
            promise.reject("FLOAT_WINDOW_ERROR", e.message)
        }
    }

    /**
     * 检查悬浮窗是否可见
     * @param promise 回调Promise
     */
    @ReactMethod
    fun isFloatWindowVisible(promise: Promise) {
        try {
            AutoClickerAccessibilityService.instance?.let {
                promise.resolve(it.floatWindowManager.isShowing)
            } ?: run {
                promise.resolve(false)
            }
        } catch (e: Exception) {
            promise.reject("FLOAT_WINDOW_ERROR", e.message)
        }
    }

    /**
     * 启动前台服务
     * @param promise 回调Promise
     */
    @ReactMethod
    fun startForegroundService(promise: Promise) {
        try {
            AutoClickerForegroundService.start(reactContext)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("FOREGROUND_SERVICE_ERROR", e.message)
        }
    }

    /**
     * 停止前台服务
     * @param promise 回调Promise
     */
    @ReactMethod
    fun stopForegroundService(promise: Promise) {
        try {
            AutoClickerForegroundService.stop(reactContext)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("FOREGROUND_SERVICE_ERROR", e.message)
        }
    }

    /**
     * 显示指针指示器
     * @param promise 回调Promise
     */
    @ReactMethod
    fun showPointerIndicator(promise: Promise) {
        try {
            AutoClickerAccessibilityService.instance?.let {
                it.pointerIndicatorManager.showPointerIndicator()
                promise.resolve(true)
            } ?: run {
                promise.reject("POINTER_ERROR", "Service not available")
            }
        } catch (e: Exception) {
            promise.reject("POINTER_ERROR", e.message)
        }
    }

    /**
     * 隐藏指针指示器
     * @param promise 回调Promise
     */
    @ReactMethod
    fun hidePointerIndicator(promise: Promise) {
        try {
            AutoClickerAccessibilityService.instance?.let {
                it.pointerIndicatorManager.hidePointerIndicator()
                promise.resolve(true)
            } ?: run {
                promise.reject("POINTER_ERROR", "Service not available")
            }
        } catch (e: Exception) {
            promise.reject("POINTER_ERROR", e.message)
        }
    }

    @ReactMethod
    fun setFloatWindowOpacity(opacity: Float, promise: Promise) {
        try {
            AutoClickerAccessibilityService.instance?.let {
                it.floatWindowManager.setOpacity(opacity)
                promise.resolve(true)
            } ?: run {
                promise.reject("FLOAT_WINDOW_ERROR", "Service not available")
            }
        } catch (e: Exception) {
            promise.reject("FLOAT_WINDOW_ERROR", e.message)
        }
    }

    @ReactMethod
    fun setFloatWindowSize(size: String, promise: Promise) {
        try {
            AutoClickerAccessibilityService.instance?.let {
                it.floatWindowManager.setSizeMode(size)
                promise.resolve(true)
            } ?: run {
                promise.reject("FLOAT_WINDOW_ERROR", "Service not available")
            }
        } catch (e: Exception) {
            promise.reject("FLOAT_WINDOW_ERROR", e.message)
        }
    }

    /**
     * 移动指针到指定位置
     * @param x X坐标
     * @param y Y坐标
     * @param promise 回调Promise
     */
    @ReactMethod
    fun movePointerTo(x: Int, y: Int, promise: Promise) {
        try {
            AutoClickerAccessibilityService.instance?.let {
                it.pointerIndicatorManager.movePointerTo(x, y)
                promise.resolve(true)
            } ?: run {
                promise.reject("POINTER_ERROR", "Service not available")
            }
        } catch (e: Exception) {
            promise.reject("POINTER_ERROR", e.message)
        }
    }

    /**
     * 获取指针当前位置
     * @param promise 回调Promise
     */
    @ReactMethod
    fun getPointerPosition(promise: Promise) {
        try {
            AutoClickerAccessibilityService.instance?.let {
                val position = it.pointerIndicatorManager.getCurrentPosition()
                if (position != null) {
                    val result = org.json.JSONObject().apply {
                        put("x", position.first)
                        put("y", position.second)
                    }
                    promise.resolve(result.toString())
                } else {
                    promise.reject("POINTER_ERROR", "Pointer not shown")
                }
            } ?: run {
                promise.reject("POINTER_ERROR", "Service not available")
            }
        } catch (e: Exception) {
            promise.reject("POINTER_ERROR", e.message)
        }
    }

    /**
     * 添加事件监听器
     * @param eventName 事件名称
     */
    @ReactMethod
    fun addListener(eventName: String?) {
    }

    /**
     * 移除事件监听器
     * @param count 移除数量
     */
    @ReactMethod
    fun removeListeners(count: Int) {
    }

    /**
     * 发送事件到JavaScript
     * @param eventName 事件名称
     * @param params 事件参数
     */
    public fun sendEvent(eventName: String, params: Any?) {
        try {
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit(eventName, params)
        } catch (e: Exception) {
            // 忽略事件发送失败，避免应用崩溃
            android.util.Log.e("AutoClickerModule", "Failed to send event: $eventName", e)
        }
    }
}