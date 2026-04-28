package com.autoclicker.FloatWindow

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Rect
import android.os.Build
import android.view.Gravity
import android.view.LayoutInflater
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.AdapterView
import android.widget.ImageButton
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.Spinner
import android.widget.TextView
import com.autoclicker.R
import com.autoclicker.Utils.WindowUtils
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.Timer
import java.util.TimerTask
import kotlin.math.min
import kotlin.math.max

class FloatWindowManager(private val context: Context) {

    private val windowUtils = WindowUtils.getInstance(context)
    private var floatView: View? = null
    var isShowing = false
    private var isCollapsed = false
    private var currentAlpha = 1.0f

    private var timeTextView: TextView? = null
    private var decTextView: View? = null
    private var taskSpinner: Spinner? = null

    private var progressBar: ProgressBar? = null
    private var spinnerPopupAdapter: SpinnerPopupAdapter? = null

    private var recordButton: ImageButton? = null
    private var stopRecordingButton: ImageButton? = null
    private var cancelRecordingButton: ImageButton? = null
    private var swipeRecordButton: ImageButton? = null

    private var playButton: ImageButton? = null
    private var pauseButton: ImageButton? = null
    private var endPlaybackButton: ImageButton? = null

    private var playDefaultButton: ImageButton? = null
    private var recordDefaultButton: ImageButton? = null
    private var hideButton: ImageButton? = null
    private var opacityButton: ImageButton? = null
    private var pointerButton: ImageButton? = null

    private var recordingControls: LinearLayout? = null
    private var playbackControls: LinearLayout? = null
    private var defaultControls: LinearLayout? = null

    private var timer: Timer? = null
    private var layoutParams: WindowManager.LayoutParams? = null

    private var taskList: List<Pair<String, String>> = emptyList()
    private var selectedTaskId: String? = null

    private var onRecordClickListener: (() -> Unit)? = null
    private var onStopRecordingClickListener: (() -> Unit)? = null
    private var onCancelRecordingClickListener: (() -> Unit)? = null
    private var onPlayClickListener: (() -> Unit)? = null
    private var onPauseClickListener: (() -> Unit)? = null
    private var onEndPlaybackClickListener: (() -> Unit)? = null
    private var onHideClickListener: (() -> Unit)? = null
    private var onTaskSelectedListener: ((String) -> Unit)? = null
    private var onPointerClickListener: (() -> Unit)? = null
    private var onSwipeRecordClickListener: (() -> Unit)? = null

    var isRecording = false
    var isPlaying = false
    var isPaused = false
    var isPointerActive = false

    private var floatWindowRect: Rect = Rect()

    fun setOnRecordClickListener(listener: () -> Unit) {
        onRecordClickListener = listener
    }

    fun setOnStopRecordingClickListener(listener: () -> Unit) {
        onStopRecordingClickListener = listener
    }

    fun setOnCancelRecordingClickListener(listener: () -> Unit) {
        onCancelRecordingClickListener = listener
    }

    fun setOnPlayClickListener(listener: () -> Unit) {
        onPlayClickListener = listener
    }

    fun setOnPauseClickListener(listener: () -> Unit) {
        onPauseClickListener = listener
    }

    fun setOnEndPlaybackClickListener(listener: () -> Unit) {
        onEndPlaybackClickListener = listener
    }

    fun setOnHideClickListener(listener: () -> Unit) {
        onHideClickListener = listener
    }

    fun setOnTaskSelectedListener(listener: (String) -> Unit) {
        onTaskSelectedListener = listener
    }

    fun setOnPointerClickListener(listener: () -> Unit) {
        onPointerClickListener = listener
    }

    fun setOnSwipeRecordClickListener(listener: () -> Unit) {
        onSwipeRecordClickListener = listener
    }

    @SuppressLint("InflateParams", "ClickableViewAccessibility")
    fun showFloatWindow() {
        if (isShowing) return

        removeFloatWindow()

        val inflater = context.getSystemService(Context.LAYOUT_INFLATER_SERVICE) as LayoutInflater
        floatView = inflater.inflate(R.layout.float_console, null)

        val params = windowUtils.createOverlayLayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT
        )
        
        params.flags = params.flags or
                WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
        
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            @Suppress("DEPRECATION")
            params.flags = params.flags or WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
        }
        
        val screenWidth = context.resources.displayMetrics.widthPixels
        val screenHeight = context.resources.displayMetrics.heightPixels

        val settings = loadSettings()
        params.x = when (settings.position) {
            "left" -> 0
            "center" -> (screenWidth - 200) / 2
            else -> screenWidth - 200
        }
        params.y = minOf(300, screenHeight - 200)

        layoutParams = params

        floatView?.let { view ->
            timeTextView = view.findViewById(R.id.time_text)
            decTextView = view.findViewById(R.id.dec_text)
            taskSpinner = view.findViewById(R.id.task_spinner)

            progressBar = view.findViewById(R.id.progress_bar)

            recordingControls = view.findViewById(R.id.recording_controls)
            playbackControls = view.findViewById(R.id.playback_controls)
            defaultControls = view.findViewById(R.id.default_controls)

            recordButton = view.findViewById(R.id.btn_record)
            stopRecordingButton = view.findViewById(R.id.btn_stop)
            cancelRecordingButton = view.findViewById(R.id.btn_cancel)
            swipeRecordButton = view.findViewById(R.id.btn_swipe_record)

            playButton = view.findViewById(R.id.btn_play)
            pauseButton = view.findViewById(R.id.btn_pause)
            endPlaybackButton = view.findViewById(R.id.btn_end)

            playDefaultButton = view.findViewById(R.id.btn_play_default)
            recordDefaultButton = view.findViewById(R.id.btn_record_default)
            hideButton = view.findViewById(R.id.btn_hide)
            opacityButton = view.findViewById(R.id.btn_opacity)
            pointerButton = view.findViewById(R.id.btn_pointer)

            taskSpinner?.setOnTouchListener { _, _ ->
                if (spinnerPopupAdapter != null) {
                    spinnerPopupAdapter?.showPopup(taskSpinner!!)
                }
                true
            }

            spinnerPopupAdapter = SpinnerPopupAdapter(context, ArrayList())
            spinnerPopupAdapter?.setSpinner(taskSpinner!!)

            val simpleAdapter = android.widget.ArrayAdapter(context, android.R.layout.simple_spinner_item, mutableListOf<String>())
            simpleAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
            taskSpinner?.adapter = simpleAdapter

            spinnerPopupAdapter?.setOnSelectionChangedListener { taskId, taskName ->
                @Suppress("UNCHECKED_CAST")
                (taskSpinner?.adapter as? android.widget.ArrayAdapter<String>)?.clear()
                @Suppress("UNCHECKED_CAST")
                (taskSpinner?.adapter as? android.widget.ArrayAdapter<String>)?.add(taskName)
            }

            spinnerPopupAdapter?.setOnItemSelectedListener(object : AdapterView.OnItemClickListener {
                override fun onItemClick(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                    val taskId = SpinnerPopupAdapter.selectedTaskId
                    if (taskId != null) {
                        selectedTaskId = taskId
                        onTaskSelectedListener?.invoke(taskId)
                    }
                }
            })

            recordButton?.setOnClickListener { onRecordClickListener?.invoke() }
            stopRecordingButton?.setOnClickListener { onStopRecordingClickListener?.invoke() }
            cancelRecordingButton?.setOnClickListener { onCancelRecordingClickListener?.invoke() }
            swipeRecordButton?.setOnClickListener { onSwipeRecordClickListener?.invoke() }

            playButton?.setOnClickListener { onPlayClickListener?.invoke() }
            pauseButton?.setOnClickListener { onPauseClickListener?.invoke() }
            endPlaybackButton?.setOnClickListener { onEndPlaybackClickListener?.invoke() }

            playDefaultButton?.setOnClickListener { onPlayClickListener?.invoke() }
            recordDefaultButton?.setOnClickListener { onRecordClickListener?.invoke() }
            hideButton?.setOnClickListener { onHideClickListener?.invoke() }
            pointerButton?.setOnClickListener { onPointerClickListener?.invoke() }

            timeTextView?.setOnClickListener {
                toggleCollapse()
            }

            opacityButton?.setOnClickListener {
                adjustOpacity()
            }

            val createDragTouchListener = { isTimeTextView: Boolean ->
                var initialX = 0
                var initialY = 0
                var initialTouchX = 0f
                var initialTouchY = 0f

                { _: View, event: MotionEvent ->
                    when (event.action) {
                        MotionEvent.ACTION_DOWN -> {
                            initialX = params.x
                            initialY = params.y
                            initialTouchX = event.rawX
                            initialTouchY = event.rawY
                            true
                        }
                        MotionEvent.ACTION_MOVE -> {
                            var newX = initialX + (event.rawX - initialTouchX).toInt()
                            var newY = initialY + (event.rawY - initialTouchY).toInt()

                            newX = maxOf(0, minOf(newX, screenWidth - view.width))
                            newY = maxOf(0, minOf(newY, screenHeight - view.height))

                            params.x = newX
                            params.y = newY
                            windowUtils.updateViewLayout(view, params)
                            view.post {
                                view.getGlobalVisibleRect(floatWindowRect)
                            }
                            true
                        }
                        MotionEvent.ACTION_UP -> {
                            if (isTimeTextView) {
                                val deltaX = kotlin.math.abs(event.rawX - initialTouchX)
                                val deltaY = kotlin.math.abs(event.rawY - initialTouchY)
                                if (deltaX < 10 && deltaY < 10) {
                                    toggleCollapse()
                                }
                            }
                            true
                        }
                        else -> false
                    }
                }
            }

            view.setOnTouchListener(createDragTouchListener(false))
            timeTextView?.setOnTouchListener(createDragTouchListener(true))

            windowUtils.addView(view, params)
            isShowing = true
            isRecording = false
            isPlaying = false
            isPaused = false

            view.post {
                view.getGlobalVisibleRect(floatWindowRect)
            }
            startTimeUpdate()
            loadTasks()
            showDefaultState()
            applySettings(settings)
            adjustWindowSize()
        }
    }

    fun updateTaskList(tasks: List<Pair<String, String>>, selectedIndex: Int = -1) {
        taskList = tasks
        floatView?.post {
            if (tasks.isEmpty()) {
                taskSpinner?.visibility = View.GONE
            } else {
                taskSpinner?.visibility = View.VISIBLE
                spinnerPopupAdapter?.updateTaskList(tasks)
                // 更新 Spinner 的显示文本
                if (selectedIndex >= 0 && selectedIndex < tasks.size) {
                    selectedTaskId = tasks[selectedIndex].first
                    @Suppress("UNCHECKED_CAST")
                    (taskSpinner?.adapter as? android.widget.ArrayAdapter<String>)?.clear()
                    @Suppress("UNCHECKED_CAST")
                    (taskSpinner?.adapter as? android.widget.ArrayAdapter<String>)?.add(tasks[selectedIndex].second)
                } else if (selectedTaskId != null) {
                    val selectedTask = tasks.find { it.first == selectedTaskId }
                    if (selectedTask != null) {
                        @Suppress("UNCHECKED_CAST")
                        (taskSpinner?.adapter as? android.widget.ArrayAdapter<String>)?.clear()
                        @Suppress("UNCHECKED_CAST")
                        (taskSpinner?.adapter as? android.widget.ArrayAdapter<String>)?.add(selectedTask.second)
                    }
                }
            }
            adjustWindowSize()
        }
    }

    private fun loadTasks() {
        val module = com.autoclicker.NativeModules.AutoClickerModule.getInstance()
        module?.let {
            it.getTasks(object : com.autoclicker.Utils.SimplePromise("FloatWindowManager") {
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
                        // 倒序排列，最新的在最上面
                        val reversedTaskList = taskList.reversed()
                        // 自动选中第一个任务（最新的）
                        updateTaskList(reversedTaskList, 0)
                    } catch (e: Exception) {
                        android.util.Log.e("FloatWindowManager", "Failed to load tasks", e)
                    }
                }
            })
        }
    }

    private fun adjustWindowSize() {
        floatView?.post {
            floatView?.measure(
                View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED),
                View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED)
            )
            val width = floatView?.measuredWidth ?: 0
            val height = floatView?.measuredHeight ?: 0

            if (width > 0 && height > 0) {
                val params = floatView?.layoutParams as? WindowManager.LayoutParams
                params?.width = width
                params?.height = height
                floatView?.let {
                    windowUtils.updateViewLayout(it, params!!)
                }
            }
        }
    }

    fun getSelectedTaskId(): String? = selectedTaskId

    fun removeFloatWindow() {
        timer?.cancel()
        timer = null
        // 隐藏指针指示器并重置状态
        pointerIndicatorManager?.hidePointerIndicator()
        isPointerActive = false
        floatView?.let {
            windowUtils.removeView(it)
        }
        floatView = null
        isShowing = false
        isRecording = false
        isPlaying = false
        isPaused = false
    }

    private fun startTimeUpdate() {
        timer = Timer()
        timer?.scheduleAtFixedRate(object : TimerTask() {
            override fun run() {
                floatView?.post {
                    if (isShowing) {
                        val sdf = SimpleDateFormat("HH:mm:ss.SSS", Locale.getDefault())
                        timeTextView?.text = sdf.format(Date())
                    }
                }
            }
        }, 0, 100)
    }

    fun showRecordingState() {
        isRecording = true
        isPlaying = false
        isPaused = false

        floatView?.post {
            recordingControls?.visibility = View.VISIBLE
            playbackControls?.visibility = View.GONE
            defaultControls?.visibility = View.GONE
            progressBar?.visibility = View.GONE

            // 显示停止和取消按钮
            recordButton?.visibility = View.GONE
            stopRecordingButton?.visibility = View.VISIBLE
            cancelRecordingButton?.visibility = View.VISIBLE
            swipeRecordButton?.visibility = View.VISIBLE
            
            // 开始停止按钮的脉冲动画
            stopRecordingButton?.let {
                startPulsingAnimation(it)
            }

            taskSpinner?.visibility = View.GONE
            taskSpinner?.isEnabled = true
            adjustWindowSize()
        }
    }

    fun showPlaybackState() {
        isRecording = false
        isPlaying = true
        isPaused = false

        floatView?.post {
            recordingControls?.visibility = View.GONE
            playbackControls?.visibility = View.VISIBLE
            defaultControls?.visibility = View.GONE
            progressBar?.visibility = View.VISIBLE

            // 显示暂停和结束按钮
            playButton?.visibility = View.GONE
            pauseButton?.visibility = View.VISIBLE
            endPlaybackButton?.visibility = View.VISIBLE
            
            // 停止停止按钮的脉冲动画
            stopRecordingButton?.let {
                stopPulsingAnimation(it)
            }

            swipeRecordButton?.visibility = View.GONE

            if (taskList.isNotEmpty()) {
                taskSpinner?.visibility = View.VISIBLE
                taskSpinner?.isEnabled = false
            }
            adjustWindowSize()
        }
    }

    fun showPausedState() {
        isPaused = true

        floatView?.post {
            recordingControls?.visibility = View.GONE
            playbackControls?.visibility = View.VISIBLE
            defaultControls?.visibility = View.GONE
            progressBar?.visibility = View.VISIBLE

            // 显示继续和结束按钮
            playButton?.visibility = View.VISIBLE
            pauseButton?.visibility = View.GONE
            endPlaybackButton?.visibility = View.VISIBLE
            
            // 停止停止按钮的脉冲动画
            stopRecordingButton?.let {
                stopPulsingAnimation(it)
            }

            if (taskList.isNotEmpty()) {
                taskSpinner?.visibility = View.VISIBLE
                taskSpinner?.isEnabled = false
            }
            adjustWindowSize()
        }
    }

    fun showDefaultState() {
        isRecording = false
        isPlaying = false
        isPaused = false

        floatView?.post {
            recordingControls?.visibility = View.GONE
            playbackControls?.visibility = View.GONE
            defaultControls?.visibility = View.VISIBLE
            progressBar?.visibility = View.GONE

            if (taskList.isNotEmpty()) {
                taskSpinner?.visibility = View.VISIBLE
                taskSpinner?.isEnabled = true
            } else {
                taskSpinner?.visibility = View.GONE
            }
            
            // 停止停止按钮的脉冲动画
            stopRecordingButton?.let {
                stopPulsingAnimation(it)
            }

            swipeRecordButton?.visibility = View.GONE
            
            adjustWindowSize()
        }
    }

    fun updateProgress(current: Int, total: Int) {
        floatView?.post {
            progressBar?.max = total
            progressBar?.progress = current
        }
    }

    fun hide() {
        // 隐藏指针指示器
        pointerIndicatorManager?.hidePointerIndicator()
        // 重置指针指示器激活状态
        isPointerActive = false
        removeFloatWindow()
    }
    
    fun setPointerIndicatorManager(manager: PointerIndicatorManager) {
        pointerIndicatorManager = manager
    }
    
    private var pointerIndicatorManager: PointerIndicatorManager? = null

    fun show() {
        if (!isShowing) {
            showFloatWindow()
        }
    }

    private fun toggleCollapse() {
        isCollapsed = !isCollapsed
        floatView?.post {
            if (isCollapsed) {
                recordingControls?.visibility = View.GONE
                playbackControls?.visibility = View.GONE
                defaultControls?.visibility = View.GONE
                taskSpinner?.visibility = View.GONE
                decTextView?.visibility = View.GONE
            } else {
                if (isRecording) {
                    recordingControls?.visibility = View.VISIBLE
                } else if (isPlaying) {
                    playbackControls?.visibility = View.VISIBLE
                } else {
                    defaultControls?.visibility = View.VISIBLE
                }
                if (taskList.isNotEmpty()) {
                    taskSpinner?.visibility = View.VISIBLE
                }
                decTextView?.visibility = View.VISIBLE
            }
            adjustWindowSize()
        }
    }

    private fun adjustOpacity() {
        currentAlpha = when (currentAlpha) {
            1.0f -> 0.8f
            0.8f -> 0.6f
            0.6f -> 0.4f
            else -> 1.0f
        }

        floatView?.post {
            floatView?.alpha = currentAlpha
        }
    }

    fun setOpacity(opacity: Float) {
        currentAlpha = opacity.coerceIn(0.2f, 1.0f)
        floatView?.post {
            floatView?.alpha = currentAlpha
        }
    }

    fun setSizeMode(size: String) {
        floatView?.post {
            val scale = if (size == "compact") 0.8f else 1.0f
            floatView?.scaleX = scale
            floatView?.scaleY = scale
        }
    }

    private fun startPulsingAnimation(button: ImageButton) {
        floatView?.post {
            val animation = windowUtils.createPulsingAnimation()
            windowUtils.startAnimation(button, animation)
        }
    }

    private fun stopPulsingAnimation(button: ImageButton) {
        floatView?.post {
            windowUtils.stopAnimation(button)
        }
    }

    fun getFloatWindowRect(): Rect {
        return floatWindowRect
    }

    fun updateFloatWindowPosition() {
        floatView?.let { view ->
            view.getGlobalVisibleRect(floatWindowRect)
        }
    }

    fun isPointInFloatWindow(x: Int, y: Int): Boolean {
        return floatWindowRect.contains(x, y)
    }

    private data class FloatWindowSettings(
        val opacity: Float = 0.8f,
        val size: String = "standard",
        val position: String = "right"
    )

    private fun loadSettings(): FloatWindowSettings {
        return try {
            val prefs = context.getSharedPreferences("settings-storage", Context.MODE_PRIVATE)
            val jsonStr = prefs.getString("persist:settings-storage", null) ?: prefs.getString("settings-storage", null)
            if (jsonStr != null) {
                val json = org.json.JSONObject(jsonStr)
                val stateStr = json.optString("state", jsonStr)
                val state = if (stateStr.startsWith("{")) org.json.JSONObject(stateStr) else json
                FloatWindowSettings(
                    opacity = state.optDouble("floatWindowOpacity", 0.8).toFloat(),
                    size = state.optString("floatWindowSize", "standard"),
                    position = state.optString("floatWindowPosition", "right")
                )
            } else {
                FloatWindowSettings()
            }
        } catch (e: Exception) {
            FloatWindowSettings()
        }
    }

    private fun applySettings(settings: FloatWindowSettings) {
        setOpacity(settings.opacity)
        setSizeMode(settings.size)
    }
}