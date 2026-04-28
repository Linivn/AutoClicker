package com.autoclicker.NativeModules

import com.autoclicker.PermissionManager.PermissionManagerModule
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class AutoClickerPackage : ReactPackage {

    @Deprecated("Deprecated in Java")
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(
            AutoClickerModule(reactContext),
            PermissionManagerModule(reactContext)
        )
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
