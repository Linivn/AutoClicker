package com.autoclicker.Utils

import com.facebook.react.bridge.Promise
import android.util.Log

open class SimplePromise(private val tag: String) : Promise {
    override fun resolve(value: Any?) {}
    override fun reject(code: String?, message: String?) {
        Log.e(tag, "Promise rejected: $message")
    }
    override fun reject(code: String?, throwable: Throwable?) {
        Log.e(tag, "Promise rejected", throwable)
    }
    override fun reject(code: String?, message: String?, throwable: Throwable?) {
        Log.e(tag, "Promise rejected: $message", throwable)
    }
    override fun reject(throwable: Throwable) {
        Log.e(tag, "Promise rejected", throwable)
    }
    override fun reject(throwable: Throwable, userInfo: com.facebook.react.bridge.WritableMap) {
        Log.e(tag, "Promise rejected", throwable)
    }
    override fun reject(code: String?, userInfo: com.facebook.react.bridge.WritableMap) {
        Log.e(tag, "Promise rejected: $code")
    }
    override fun reject(code: String?, throwable: Throwable?, userInfo: com.facebook.react.bridge.WritableMap) {
        Log.e(tag, "Promise rejected: $code", throwable)
    }
    override fun reject(code: String?, message: String?, userInfo: com.facebook.react.bridge.WritableMap) {
        Log.e(tag, "Promise rejected: $message")
    }
    override fun reject(code: String?, message: String?, throwable: Throwable?, userInfo: com.facebook.react.bridge.WritableMap?) {
        Log.e(tag, "Promise rejected: $message", throwable)
    }
    @Deprecated("Deprecated in Java")
    override fun reject(message: String) {
        Log.e(tag, "Promise rejected: $message")
    }
}
