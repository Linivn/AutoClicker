package com.autoclicker.Utils

import android.util.Log
import com.autoclicker.AccessibilityService.AutoClickerAccessibilityService
import org.json.JSONObject

/**
 * 任务步骤处理器
 * 
 * 负责处理任务中的各种步骤，包括点击、滑动、长按等操作
 * 提供指针指示器显示、延迟处理等功能
 */
class TaskStepProcessor(private val service: AutoClickerAccessibilityService) {
    
    /** 坐标工具类实例 */
    private val coordinateUtils = CoordinateUtils.getInstance(service.applicationContext)
    
    companion object {
        /** 指针显示延迟时间（毫秒） */
        private const val POINTER_SHOW_DELAY = 150L
        /** 动作执行后延迟时间（毫秒） */
        private const val ACTION_DELAY = 200L
    }
    
    /**
     * 显示并移动指针到指定位置
     * @param x X坐标
     * @param y Y坐标
     */
    private fun showAndMovePointer(x: Int, y: Int) {
        service.pointerIndicatorManager.showPointerIndicator()
        service.pointerIndicatorManager.movePointerTo(x, y)
    }
    
    /**
     * 隐藏指针指示器
     */
    private fun hidePointer() {
        service.pointerIndicatorManager.hidePointerIndicator()
    }
    
    /**
     * 延迟以确保用户能看到指针
     */
    private fun delayForUserVisibility() {
        Thread.sleep(POINTER_SHOW_DELAY)
    }
    
    /**
     * 动作执行后的延迟
     */
    private fun delayAfterAction() {
        Thread.sleep(ACTION_DELAY)
    }
    
    /**
     * 执行带指针指示器的操作
     * @param x X坐标
     * @param y Y坐标
     * @param action 要执行的操作
     */
    private fun executeWithPointerIndicator(
        x: Int,
        y: Int,
        action: () -> Unit
    ) {
        showAndMovePointer(x, y)
        delayForUserVisibility()
        action()
        delayAfterAction()
        hidePointer()
    }
    
    /**
     * 处理点击步骤
     * @param step 步骤JSON对象
     * @param currentScreenWidth 当前屏幕宽度
     * @param currentScreenHeight 当前屏幕高度
     */
    fun processClickStep(step: JSONObject, currentScreenWidth: Float, currentScreenHeight: Float) {
        try {
            // 计算基础坐标
            val baseX = step.getDouble("x").toFloat() * currentScreenWidth
            val baseY = step.getDouble("y").toFloat() * currentScreenHeight
            
            // 获取用户设置的偏移量
            val userOffsetX = getOffsetX(step)
            val userOffsetY = getOffsetY(step)
            
            // 计算最终点击位置
            val (finalX, finalY) = coordinateUtils.calculateFinalPosition(baseX, baseY, userOffsetX, userOffsetY)
            
            // 获取点击持续时间
            val duration = step.optLong("duration", 0)
            
            // 执行点击操作
            executeWithPointerIndicator(finalX.toInt(), finalY.toInt()) {
                service.performClick(finalX, finalY, duration)
            }
            
            Log.i("AutoClicker", "=== [点击执行完成] ===")
        } catch (e: Exception) {
            Log.e("TaskStepProcessor", "Error processing click step", e)
        }
    }
    
    /**
     * 处理滑动步骤
     * @param step 步骤JSON对象
     * @param currentScreenWidth 当前屏幕宽度
     * @param currentScreenHeight 当前屏幕高度
     */
    fun processSwipeStep(step: JSONObject, currentScreenWidth: Float, currentScreenHeight: Float) {
        try {
            // 计算基础坐标
            val baseStartX = step.getDouble("startX").toFloat() * currentScreenWidth
            val baseStartY = step.getDouble("startY").toFloat() * currentScreenHeight
            val baseEndX = step.getDouble("endX").toFloat() * currentScreenWidth
            val baseEndY = step.getDouble("endY").toFloat() * currentScreenHeight
            
            // 获取用户设置的偏移量
            val userOffsetX = getOffsetX(step)
            val userOffsetY = getOffsetY(step)
            
            // 计算最终滑动位置
            val (startX, startY) = coordinateUtils.calculateFinalPosition(baseStartX, baseStartY, userOffsetX, userOffsetY)
            val (endX, endY) = coordinateUtils.calculateFinalPosition(baseEndX, baseEndY, userOffsetX, userOffsetY)
            
            // 获取滑动持续时间
            val duration = step.optLong("duration", 500)
            
            // 显示指针并移动到起始位置
            showAndMovePointer(startX.toInt(), startY.toInt())
            delayForUserVisibility()
            
            // 执行滑动操作
            service.performSwipe(startX, startY, endX, endY, duration)
            
            // 移动指针到结束位置
            service.pointerIndicatorManager.movePointerTo(endX.toInt(), endY.toInt())
            delayAfterAction()
            hidePointer()
            
            Log.i("AutoClicker", "=== [滑动执行完成] ===")
        } catch (e: Exception) {
            Log.e("TaskStepProcessor", "Error processing swipe step", e)
        }
    }
    
    /**
     * 处理长按步骤
     * @param step 步骤JSON对象
     * @param currentScreenWidth 当前屏幕宽度
     * @param currentScreenHeight 当前屏幕高度
     */
    fun processLongPressStep(step: JSONObject, currentScreenWidth: Float, currentScreenHeight: Float) {
        try {
            // 计算基础坐标
            val baseX = step.getDouble("x").toFloat() * currentScreenWidth
            val baseY = step.getDouble("y").toFloat() * currentScreenHeight
            
            // 获取用户设置的偏移量
            val userOffsetX = getOffsetX(step)
            val userOffsetY = getOffsetY(step)
            
            // 计算最终长按位置
            val (finalX, finalY) = coordinateUtils.calculateFinalPosition(baseX, baseY, userOffsetX, userOffsetY)
            
            // 获取长按持续时间
            val duration = step.optLong("duration", 1000)
            
            // 执行长按操作
            executeWithPointerIndicator(finalX.toInt(), finalY.toInt()) {
                service.performLongPress(finalX, finalY, duration)
            }
            
            Log.i("AutoClicker", "=== [长按执行完成] ===")
        } catch (e: Exception) {
            Log.e("TaskStepProcessor", "Error processing long press step", e)
        }
    }
    
    /**
     * 获取X轴偏移量
     * @param step 步骤JSON对象
     * @return X轴偏移量
     */
    private fun getOffsetX(step: JSONObject): Float {
        val hasUserOffset = step.has("offsetMode")
        if (!hasUserOffset) return 0f
        
        val offsetMode = step.optString("offsetMode", "fixed")
        return if (offsetMode == "fixed") {
            // 固定偏移量
            step.optInt("offsetX", 0).toFloat()
        } else {
            // 随机偏移量
            val minX = step.optInt("randomMinX", -5)
            val maxX = step.optInt("randomMaxX", 5)
            (Math.random() * (maxX - minX) + minX).toFloat()
        }
    }
    
    /**
     * 获取Y轴偏移量
     * @param step 步骤JSON对象
     * @return Y轴偏移量
     */
    private fun getOffsetY(step: JSONObject): Float {
        val hasUserOffset = step.has("offsetMode")
        if (!hasUserOffset) return 0f
        
        val offsetMode = step.optString("offsetMode", "fixed")
        return if (offsetMode == "fixed") {
            // 固定偏移量
            step.optInt("offsetY", 0).toFloat()
        } else {
            // 随机偏移量
            val minY = step.optInt("randomMinY", -5)
            val maxY = step.optInt("randomMaxY", 5)
            (Math.random() * (maxY - minY) + minY).toFloat()
        }
    }
    
    /**
     * 处理步骤延迟
     * @param delay 延迟时间（毫秒）
     */
    fun processDelay(delay: Long) {
        if (delay <= 0) return
        
        try {
            Thread.sleep(delay)
        } catch (e: InterruptedException) {
            Thread.currentThread().interrupt()
            Log.e("TaskStepProcessor", "Delay interrupted", e)
        }
    }
    
    /**
     * 处理步骤间隔
     * @param step 步骤JSON对象
     */
    fun processInterval(step: JSONObject) {
        val intervalMode = step.optString("intervalMode", "fixed")
        var interval = step.optLong("interval", 0)
        
        if (intervalMode == "random") {
            // 随机间隔
            val randomMinInterval = step.optLong("randomMinInterval", 0)
            val randomMaxInterval = step.optLong("randomMaxInterval", 0)
            if (randomMinInterval < randomMaxInterval) {
                interval = randomMinInterval + (Math.random() * (randomMaxInterval - randomMinInterval)).toLong()
            } else {
                interval = randomMinInterval
            }
        }
        
        processDelay(interval)
    }
}