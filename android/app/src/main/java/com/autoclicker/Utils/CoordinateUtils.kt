package com.autoclicker.Utils

import android.content.Context
import android.content.res.Resources

class CoordinateUtils private constructor(private val context: Context) {
    
    companion object {
        private var instance: CoordinateUtils? = null
        
        fun getInstance(context: Context): CoordinateUtils {
            if (instance == null) {
                instance = CoordinateUtils(context.applicationContext)
            }
            return instance!!
        }
    }
    
    private var statusBarHeight: Int? = null
    private var screenWidth: Int? = null
    private var screenHeight: Int? = null
    private var screenHeightWithoutStatusBar: Int? = null
    
    /**
     * 获取状态栏高度
     */
    fun getStatusBarHeight(): Int {
        if (statusBarHeight == null) {
            val resourceId = context.resources.getIdentifier("status_bar_height", "dimen", "android")
            statusBarHeight = if (resourceId > 0) {
                context.resources.getDimensionPixelSize(resourceId)
            } else {
                0
            }
        }
        return statusBarHeight!!
    }
    
    /**
     * 获取屏幕宽度
     */
    fun getScreenWidth(): Int {
        if (screenWidth == null) {
            screenWidth = context.resources.displayMetrics.widthPixels
        }
        return screenWidth!!
    }
    
    /**
     * 获取屏幕高度（包含状态栏）
     */
    fun getScreenHeight(): Int {
        if (screenHeight == null) {
            screenHeight = context.resources.displayMetrics.heightPixels
        }
        return screenHeight!!
    }
    
    /**
     * 获取屏幕高度（不包含状态栏）
     */
    fun getScreenHeightWithoutStatusBar(): Int {
        if (screenHeightWithoutStatusBar == null) {
            screenHeightWithoutStatusBar = getScreenHeight() - getStatusBarHeight()
        }
        return screenHeightWithoutStatusBar!!
    }
    
    /**
     * 将屏幕坐标转换为窗口坐标（去除状态栏高度）
     */
    fun convertToWindowY(y: Int): Int {
        return y - getStatusBarHeight()
    }
    
    /**
     * 将窗口坐标转换为屏幕坐标（添加状态栏高度）
     */
    fun convertFromWindowY(windowY: Int): Int {
        return windowY + getStatusBarHeight()
    }
    
    /**
     * 检查x坐标是否在屏幕范围内
     */
    fun clampX(x: Int, viewWidth: Int): Int {
        val screenWidth = getScreenWidth()
        return x.coerceIn(0, screenWidth - viewWidth)
    }
    
    /**
     * 检查y坐标是否在屏幕范围内（不包含状态栏）
     */
    fun clampY(y: Int, viewHeight: Int): Int {
        val screenHeight = getScreenHeightWithoutStatusBar()
        return y.coerceIn(0, screenHeight - viewHeight)
    }
    
    /**
     * 计算视图中心点坐标
     */
    fun calculateCenterCoordinates(x: Int, y: Int, viewWidth: Int, viewHeight: Int): Pair<Int, Int> {
        val centerX = x - viewWidth / 2
        val centerY = y - viewHeight / 2
        return Pair(centerX, centerY)
    }
    
    /**
     * 计算最终点击位置（考虑偏移量）
     */
    fun calculateFinalPosition(baseX: Float, baseY: Float, offsetX: Float, offsetY: Float): Pair<Float, Float> {
        val finalX = baseX + offsetX
        val finalY = baseY + offsetY
        return Pair(finalX, finalY)
    }
}