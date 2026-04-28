package com.autoclicker.FloatWindow

import android.annotation.SuppressLint
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.LayoutInflater
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import com.autoclicker.R
import com.autoclicker.Utils.CoordinateUtils
import com.autoclicker.Utils.WindowUtils

class PointerIndicatorManager(private val context: Context) {

    private val coordinateUtils = CoordinateUtils.getInstance(context)
    private val windowUtils = WindowUtils.getInstance(context)
    private var pointerView: View? = null
    var isShowing = false
        private set
    var isManualMode = false
        private set

    private var layoutParams: WindowManager.LayoutParams? = null
    private var onPositionChangedListener: ((Int, Int) -> Unit)? = null
    private var onClickListener: (() -> Unit)? = null
    private var isDragging = false
    private var hasDragged = false
    private val handler = Handler(Looper.getMainLooper())
    private var currentPosition: Pair<Int, Int>? = null

    private var pointerRect: android.graphics.Rect = android.graphics.Rect()

    fun setOnPositionChangedListener(listener: (Int, Int) -> Unit) {
        onPositionChangedListener = listener
    }

    fun setOnClickListener(listener: () -> Unit) {
        onClickListener = listener
    }

    @SuppressLint("InflateParams", "ClickableViewAccessibility")
    fun showPointerIndicator(manualMode: Boolean = false) {
        handler.post {
            if (isShowing) return@post
            try {
                val inflater = context.getSystemService(Context.LAYOUT_INFLATER_SERVICE) as LayoutInflater
                val view = inflater.inflate(R.layout.pointer_indicator, null)

                val size = if (manualMode) 80 else 40
                val params = windowUtils.createOverlayLayoutParams(size, size)

                if (!manualMode) {
                    params.flags = params.flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
                }

                val screenWidth = coordinateUtils.getScreenWidth()
                val screenHeight = coordinateUtils.getScreenHeightWithoutStatusBar()
                params.x = (screenWidth - size) / 2
                params.y = (screenHeight - size) / 2

                layoutParams = params
                currentPosition = Pair(screenWidth / 2, screenHeight / 2)

                setupTouchListener(view, params, size)
                windowUtils.addView(view, params)

                pointerView = view
                isShowing = true
                isManualMode = manualMode

                view.post {
                    view.getGlobalVisibleRect(pointerRect)
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    @SuppressLint("InflateParams", "ClickableViewAccessibility")
    fun showPointerIndicatorAt(screenX: Int, screenY: Int, manualMode: Boolean = false) {
        handler.post {
            removePointerIndicatorInternal()
            try {
                val inflater = context.getSystemService(Context.LAYOUT_INFLATER_SERVICE) as LayoutInflater
                val view = inflater.inflate(R.layout.pointer_indicator, null)

                val size = if (manualMode) 80 else 40
                val params = windowUtils.createOverlayLayoutParams(size, size)

                if (!manualMode) {
                    params.flags = params.flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
                }

                val windowY = coordinateUtils.convertToWindowY(screenY)
                val newX = coordinateUtils.clampX(screenX - size / 2, size)
                val newY = coordinateUtils.clampY(windowY - size / 2, size)
                params.x = newX
                params.y = newY

                layoutParams = params
                currentPosition = Pair(screenX, screenY)

                setupTouchListener(view, params, size)
                windowUtils.addView(view, params)

                pointerView = view
                isShowing = true
                isManualMode = manualMode

                view.post {
                    view.getGlobalVisibleRect(pointerRect)
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun setupTouchListener(view: View, params: WindowManager.LayoutParams, size: Int) {
        var initialX = 0
        var initialY = 0
        var initialTouchX = 0f
        var initialTouchY = 0f

        view.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialX = params.x
                    initialY = params.y
                    initialTouchX = event.rawX
                    initialTouchY = event.rawY
                    isDragging = false
                    hasDragged = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = event.rawX - initialTouchX
                    val dy = event.rawY - initialTouchY
                    if (!isDragging && (kotlin.math.abs(dx) > 10 || kotlin.math.abs(dy) > 10)) {
                        isDragging = true
                        hasDragged = true
                    }
                    if (isDragging) {
                        var newX = initialX + dx.toInt()
                        var newY = initialY + dy.toInt()

                        newX = coordinateUtils.clampX(newX, view.width)
                        newY = coordinateUtils.clampY(newY, view.height)

                        params.x = newX
                        params.y = newY
                        windowUtils.updateViewLayout(view, params)

                        val actualX = newX + view.width / 2
                        val actualY = coordinateUtils.convertFromWindowY(newY + view.height / 2)
                        currentPosition = Pair(actualX, actualY)
                        onPositionChangedListener?.invoke(actualX, actualY)

                        view.getGlobalVisibleRect(pointerRect)
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!hasDragged) {
                        onClickListener?.invoke()
                    }
                    isDragging = false
                    hasDragged = false
                    true
                }
                else -> false
            }
        }
    }

    fun movePointerTo(x: Int, y: Int) {
        handler.post {
            pointerView?.let { view ->
                val params = layoutParams
                params?.let { lp ->
                    val viewWidth = lp.width.coerceAtLeast(40)
                    val viewHeight = lp.height.coerceAtLeast(40)

                    val windowY = coordinateUtils.convertToWindowY(y)
                    val newX = coordinateUtils.clampX(x - viewWidth / 2, viewWidth)
                    val newY = coordinateUtils.clampY(windowY - viewHeight / 2, viewHeight)

                    lp.x = newX
                    lp.y = newY
                    currentPosition = Pair(x, y)

                    windowUtils.updateViewLayout(view, lp)
                    onPositionChangedListener?.invoke(x, y)

                    view.getGlobalVisibleRect(pointerRect)
                }
            }
        }
    }

    fun hidePointerIndicator() {
        handler.post {
            removePointerIndicatorInternal()
        }
    }

    fun removePointerIndicator() {
        handler.post {
            removePointerIndicatorInternal()
        }
    }

    private fun removePointerIndicatorInternal() {
        try {
            pointerView?.let {
                windowUtils.removeView(it)
            }
        } catch (e: Exception) {
            e.printStackTrace()
        } finally {
            pointerView = null
            isShowing = false
            isManualMode = false
            currentPosition = null
            pointerRect = android.graphics.Rect()
        }
    }

    fun getCurrentPosition(): Pair<Int, Int>? {
        return currentPosition ?: if (pointerView != null && layoutParams != null) {
            val view = pointerView!!
            val params = layoutParams!!
            Pair(params.x + view.width / 2, coordinateUtils.convertFromWindowY(params.y + view.height / 2))
        } else {
            val screenWidth = coordinateUtils.getScreenWidth()
            val screenHeight = coordinateUtils.getScreenHeightWithoutStatusBar()
            Pair(screenWidth / 2, screenHeight / 2)
        }
    }

    fun isPointInPointer(x: Int, y: Int): Boolean {
        if (!isShowing) return false
        return pointerRect.contains(x, y)
    }

    fun updatePointerRect() {
        pointerView?.getGlobalVisibleRect(pointerRect)
    }
}
