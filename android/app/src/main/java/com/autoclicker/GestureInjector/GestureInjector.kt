package com.autoclicker.GestureInjector

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.graphics.Path
import android.os.Build

class GestureInjector(private val service: AccessibilityService) {

    private fun createStrokeDescription(
        path: Path,
        startTime: Long,
        duration: Long,
        isStylus: Boolean = false
    ): GestureDescription.StrokeDescription {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            GestureDescription.StrokeDescription(path, startTime, duration, isStylus)
        } else {
            @Suppress("DEPRECATION")
            GestureDescription.StrokeDescription(path, startTime, duration)
        }
    }

    private fun buildGesture(path: Path, duration: Long): GestureDescription.Builder {
        val builder = GestureDescription.Builder()
        val strokeDesc = createStrokeDescription(path, 0, duration, false)
        builder.addStroke(strokeDesc)
        return builder
    }

    fun performClick(x: Float, y: Float, duration: Long = 0): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.N) return false

        val path = Path().apply {
            moveTo(x, y)
            lineTo(x, y)
        }

        val actualDuration = if (duration > 0) duration else 50
        return service.dispatchGesture(buildGesture(path, actualDuration).build(), null, null)
    }

    fun performSwipe(
        startX: Float,
        startY: Float,
        endX: Float,
        endY: Float,
        duration: Long
    ): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.N) return false

        val path = Path().apply {
            moveTo(startX, startY)
            lineTo(endX, endY)
        }

        return service.dispatchGesture(buildGesture(path, duration).build(), null, null)
    }

    fun performLongPress(x: Float, y: Float, duration: Long): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.N) return false

        val path = Path().apply {
            moveTo(x, y)
            lineTo(x, y)
        }

        return service.dispatchGesture(buildGesture(path, duration).build(), null, null)
    }

    fun onGesture(gestureId: Int): Boolean {
        return false
    }
}
