package com.autoclicker.PermissionManager

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import com.autoclicker.AccessibilityService.AutoClickerAccessibilityService
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.Arguments

class PermissionManagerModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "PermissionManagerModule"
    
    // 权限状态缓存，减少系统调用
    private var accessibilityCache: Boolean? = null
    private var overlayCache: Boolean? = null
    private var batteryOptimizationCache: Boolean? = null
    private var lastCacheUpdate: Long = 0
    private val CACHE_DURATION = 5000 // 缓存有效期 5 秒

    @ReactMethod
    fun checkAccessibilityService(promise: Promise) {
        try {
            val isEnabled = getAccessibilityStatus()
            promise.resolve(isEnabled)
        } catch (e: Exception) {
            android.util.Log.e("PermissionManagerModule", "Error checking accessibility service", e)
            promise.reject("PERMISSION_ERROR", "Failed to check accessibility service")
        }
    }

    @ReactMethod
    fun checkOverlayPermission(promise: Promise) {
        try {
            val hasPermission = getOverlayStatus()
            promise.resolve(hasPermission)
        } catch (e: Exception) {
            android.util.Log.e("PermissionManagerModule", "Error checking overlay permission", e)
            promise.reject("PERMISSION_ERROR", "Failed to check overlay permission")
        }
    }

    @ReactMethod
    fun checkBatteryOptimization(promise: Promise) {
        try {
            val isIgnoring = getBatteryOptimizationStatus()
            promise.resolve(isIgnoring)
        } catch (e: Exception) {
            android.util.Log.e("PermissionManagerModule", "Error checking battery optimization", e)
            promise.reject("PERMISSION_ERROR", "Failed to check battery optimization")
        }
    }

    @ReactMethod
    fun getPermissionStatus(promise: Promise) {
        try {
            val result: WritableMap = Arguments.createMap()
            result.putBoolean("accessibility", getAccessibilityStatus())
            result.putBoolean("overlay", getOverlayStatus())
            result.putBoolean("batteryOptimization", getBatteryOptimizationStatus())
            promise.resolve(result)
        } catch (e: Exception) {
            android.util.Log.e("PermissionManagerModule", "Error getting permission status", e)
            promise.reject("PERMISSION_ERROR", "Failed to get permission status")
        }
    }
    
    private fun shouldUpdateCache(): Boolean {
        return System.currentTimeMillis() - lastCacheUpdate > CACHE_DURATION
    }
    
    private fun getAccessibilityStatus(): Boolean {
        if (accessibilityCache == null || shouldUpdateCache()) {
            try {
                val serviceName = "${reactApplicationContext.packageName}/${AutoClickerAccessibilityService::class.java.name}"
                val enabledServices = Settings.Secure.getString(
                    reactApplicationContext.contentResolver,
                    Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
                )
                accessibilityCache = enabledServices?.contains(serviceName) == true
                updateCacheTimestamp()
            } catch (e: Exception) {
                android.util.Log.e("PermissionManagerModule", "Error getting accessibility status", e)
                accessibilityCache = false
            }
        }
        return accessibilityCache!!
    }
    
    private fun getOverlayStatus(): Boolean {
        if (overlayCache == null || shouldUpdateCache()) {
            try {
                overlayCache = Settings.canDrawOverlays(reactApplicationContext)
                updateCacheTimestamp()
            } catch (e: Exception) {
                android.util.Log.e("PermissionManagerModule", "Error getting overlay status", e)
                overlayCache = false
            }
        }
        return overlayCache!!
    }
    
    private fun getBatteryOptimizationStatus(): Boolean {
        if (batteryOptimizationCache == null || shouldUpdateCache()) {
            try {
                val powerManager = reactApplicationContext.getSystemService(Context.POWER_SERVICE) as PowerManager
                batteryOptimizationCache = powerManager.isIgnoringBatteryOptimizations(reactApplicationContext.packageName)
                updateCacheTimestamp()
            } catch (e: Exception) {
                android.util.Log.e("PermissionManagerModule", "Error getting battery optimization status", e)
                batteryOptimizationCache = false
            }
        }
        return batteryOptimizationCache!!
    }
    
    private fun updateCacheTimestamp() {
        lastCacheUpdate = System.currentTimeMillis()
    }
    
    // 清除缓存，强制更新权限状态
    fun clearCache() {
        accessibilityCache = null
        overlayCache = null
        batteryOptimizationCache = null
        lastCacheUpdate = 0
    }

    @ReactMethod
    fun requestAccessibilityService(promise: Promise) {
        try {
            val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            reactApplicationContext.startActivity(intent)
            clearCache() // 清除缓存，因为权限状态可能会改变
            promise.resolve(true)
        } catch (e: Exception) {
            android.util.Log.e("PermissionManagerModule", "Error requesting accessibility service", e)
            promise.reject("PERMISSION_ERROR", "Failed to request accessibility service")
        }
    }

    @ReactMethod
    fun requestOverlayPermission(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                val intent = Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:${reactApplicationContext.packageName}")
                )
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                reactApplicationContext.startActivity(intent)
                clearCache() // 清除缓存，因为权限状态可能会改变
            }
            promise.resolve(true)
        } catch (e: Exception) {
            android.util.Log.e("PermissionManagerModule", "Error requesting overlay permission", e)
            promise.reject("PERMISSION_ERROR", "Failed to request overlay permission")
        }
    }

    @ReactMethod
    fun requestBatteryOptimization(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS)
                intent.data = Uri.parse("package:${reactApplicationContext.packageName}")
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                reactApplicationContext.startActivity(intent)
                clearCache() // 清除缓存，因为权限状态可能会改变
            }
            promise.resolve(true)
        } catch (e: Exception) {
            android.util.Log.e("PermissionManagerModule", "Error requesting battery optimization", e)
            promise.reject("PERMISSION_ERROR", "Failed to request battery optimization")
        }
    }

    @ReactMethod
    fun openAppSettings(promise: Promise) {
        try {
            val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS)
            intent.data = Uri.parse("package:${reactApplicationContext.packageName}")
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            reactApplicationContext.startActivity(intent)
            clearCache() // 清除缓存，因为权限状态可能会改变
            promise.resolve(true)
        } catch (e: Exception) {
            android.util.Log.e("PermissionManagerModule", "Error opening app settings", e)
            promise.reject("PERMISSION_ERROR", "Failed to open app settings")
        }
    }
}
