package com.autoclicker.Utils

import android.content.Context
import android.graphics.PixelFormat
import android.os.Build
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.view.animation.Animation
import android.view.animation.ScaleAnimation

class WindowUtils private constructor(private val context: Context) {
    
    companion object {
        private var instance: WindowUtils? = null
        
        fun getInstance(context: Context): WindowUtils {
            if (instance == null) {
                instance = WindowUtils(context.applicationContext)
            }
            return instance!!
        }
    }
    
    private var windowManager: WindowManager? = null
    
    /**
     * 获取WindowManager
     */
    fun getWindowManager(): WindowManager {
        if (windowManager == null) {
            windowManager = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
        }
        return windowManager!!
    }
    
    /**
     * 创建窗口布局参数
     */
    fun createLayoutParams(type: Int, width: Int, height: Int, gravity: Int = Gravity.TOP or Gravity.START): WindowManager.LayoutParams {
        return WindowManager.LayoutParams().apply {
            this.type = type
            format = PixelFormat.TRANSLUCENT
            flags = WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                    WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS or
                    WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL
            this.width = width
            this.height = height
            this.gravity = gravity
        }
    }
    
    /**
     * 创建覆盖层窗口布局参数
     */
    fun createOverlayLayoutParams(width: Int, height: Int, gravity: Int = Gravity.TOP or Gravity.START): WindowManager.LayoutParams {
        val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }
        return createLayoutParams(type, width, height, gravity)
    }
    
    /**
     * 添加视图到窗口
     */
    fun addView(view: View, params: WindowManager.LayoutParams): Boolean {
        try {
            getWindowManager().addView(view, params)
            return true
        } catch (e: Exception) {
            e.printStackTrace()
            return false
        }
    }
    
    /**
     * 更新窗口中的视图
     */
    fun updateViewLayout(view: View, params: WindowManager.LayoutParams): Boolean {
        try {
            getWindowManager().updateViewLayout(view, params)
            return true
        } catch (e: Exception) {
            e.printStackTrace()
            return false
        }
    }
    
    /**
     * 从窗口中移除视图
     */
    fun removeView(view: View): Boolean {
        try {
            getWindowManager().removeView(view)
            return true
        } catch (e: Exception) {
            e.printStackTrace()
            return false
        }
    }
    
    /**
     * 创建脉冲动画
     */
    fun createPulsingAnimation(duration: Long = 500): Animation {
        return ScaleAnimation(
            1.0f, 0.85f, // 从1.0倍到0.85倍
            1.0f, 0.85f, // 从1.0倍到0.85倍
            Animation.RELATIVE_TO_SELF, 0.5f, // 以中心为缩放点
            Animation.RELATIVE_TO_SELF, 0.5f // 以中心为缩放点
        ).apply {
            this.duration = duration
            repeatCount = Animation.INFINITE
            repeatMode = Animation.REVERSE
        }
    }
    
    /**
     * 启动动画
     */
    fun startAnimation(view: View, animation: Animation) {
        view.startAnimation(animation)
    }
    
    /**
     * 停止动画
     */
    fun stopAnimation(view: View) {
        view.clearAnimation()
    }
    
    /**
     * 检查视图是否在窗口中
     */
    fun isViewAttached(view: View): Boolean {
        return view.parent != null
    }
}