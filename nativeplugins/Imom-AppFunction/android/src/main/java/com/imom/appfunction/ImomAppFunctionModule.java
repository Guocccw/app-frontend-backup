package com.imom.appfunction;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.widget.Toast;

import java.io.Serializable;
import java.lang.reflect.Method;
import java.util.HashMap;
import java.util.Map;

import io.dcloud.feature.uniapp.annotation.UniJSMethod;
import io.dcloud.feature.uniapp.bridge.UniJSCallback;
import io.dcloud.feature.uniapp.common.UniModule;

/**
 * 对齐 getAppFunction / app-operation WebBrowserPresenter 的测温测振桥接。
 * <p>
 * 运行前提：自定义基座已打入 app-operation 的
 * BluetoothMeasureActivity、BleManager、GLPreviewActivity 等类。
 * 通过反射调用，避免本插件编译期强依赖旧工程源码。
 * <p>
 * JS：uni.requireNativePlugin('Imom-AppFunction').getAppFunction({ type }, callback)
 */
public class ImomAppFunctionModule extends UniModule {

    private static final int REQ_MEASURE = 0x4D01;
    private static final int REQ_THERMAL = 0x4D02;

    private UniJSCallback pendingCallback;

    @UniJSMethod(uiThread = true)
    public void getAppFunction(Map<String, Object> options, UniJSCallback callback) {
        if (options == null) {
            invoke(callback, null);
            return;
        }
        Object typeObj = options.get("type");
        String type = typeObj == null ? "" : String.valueOf(typeObj).trim();
        if (type.isEmpty()) {
            invoke(callback, null);
            return;
        }

        Activity activity = mUniSDKInstance != null ? mUniSDKInstance.getContext() instanceof Activity
                ? (Activity) mUniSDKInstance.getContext()
                : null : null;
        if (activity == null) {
            invoke(callback, null);
            return;
        }

        try {
            if ("is_s60".equalsIgnoreCase(type)) {
                invoke(callback, String.valueOf(isS60()));
                return;
            }
            if ("get_tmp_quick".equalsIgnoreCase(type)) {
                String quick = quickMeasure("TEMP");
                invoke(callback, quick == null ? "" : quick);
                return;
            }
            if ("get_acc_quick".equalsIgnoreCase(type)) {
                String quick = quickMeasure("ACC_TEMP");
                invoke(callback, quick == null ? "" : quick);
                return;
            }
            if ("get_speed_quick".equalsIgnoreCase(type)) {
                String quick = quickMeasure("SPEED_TEMP");
                invoke(callback, quick == null ? "" : quick);
                return;
            }
            if ("get_tmp".equalsIgnoreCase(type)) {
                jumpMeasure(activity, "TEMP", callback);
                return;
            }
            if ("get_acc".equalsIgnoreCase(type)) {
                jumpMeasure(activity, "ACC_TEMP", callback);
                return;
            }
            if ("get_speed".equalsIgnoreCase(type)) {
                jumpMeasure(activity, "SPEED_TEMP", callback);
                return;
            }
            if ("thermal".equalsIgnoreCase(type)) {
                if (!isS60()) {
                    invoke(callback, null);
                    return;
                }
                jumpThermal(activity, callback);
                return;
            }
            invoke(callback, null);
        } catch (Throwable error) {
            error.printStackTrace();
            invoke(callback, null);
        }
    }

    private static boolean isS60() {
        return "S60".equals(Build.MODEL);
    }

    /**
     * 已连接蓝牙时快速取值；未连接返回 null（由 JS 再走 full Activity）。
     */
    private String quickMeasure(String measureTypeName) {
        try {
            Class<?> bleCls = Class.forName("com.kisen.ppm.v4.util.bluetooth.BleManager");
            Method getInstance = bleCls.getMethod("getInstance");
            Object ble = getInstance.invoke(null);
            Method connected = bleCls.getMethod("isCurDeviceConnected");
            Boolean ok = (Boolean) connected.invoke(ble);
            if (ok == null || !ok) {
                return null;
            }
            // 完整 QuickMeasure 依赖 JS100 协议，自定义基座若暴露同名静态帮助类可在此扩展。
            // 未接入时返回空串，促使前端走 get_tmp / get_acc 全量测温测振页。
            return "";
        } catch (Throwable ignore) {
            return null;
        }
    }

    private void jumpMeasure(Activity activity, String measureTypeName, UniJSCallback callback)
            throws Exception {
        Class<?> activityClass = Class.forName("com.kisen.ppm.v4.activity.BluetoothMeasureActivity");
        Class<?> enumClass = Class.forName(
                "com.kisen.ppm.v4.activity.BluetoothMeasureActivity$MeasureType"
        );
        @SuppressWarnings({"unchecked", "rawtypes"})
        Object measureType = Enum.valueOf((Class<Enum>) enumClass, measureTypeName);
        Intent intent = new Intent(activity, activityClass);
        intent.putExtra("BluetoothMeasureActivity.MEASURE_TYPE", (Serializable) measureType);
        pendingCallback = callback;
        activity.startActivityForResult(intent, REQ_MEASURE);
    }

    private void jumpThermal(Activity activity, UniJSCallback callback) throws Exception {
        Class<?> previewClass = Class.forName(
                "com.flir.flironeexampleapplication.GLPreviewActivity"
        );
        Intent intent = new Intent(activity, previewClass);
        pendingCallback = callback;
        Toast.makeText(activity, "正在初始化，请稍后...", Toast.LENGTH_SHORT).show();
        activity.startActivityForResult(intent, REQ_THERMAL);
    }

    @Override
    public void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (pendingCallback == null) {
            return;
        }
        UniJSCallback cb = pendingCallback;
        pendingCallback = null;
        if (data == null) {
            invoke(cb, null);
            return;
        }
        try {
            if (requestCode == REQ_MEASURE) {
                if (data.hasExtra("BluetoothMeasureActivity.MEASURE_VALUE")) {
                    String[] values = data.getStringArrayExtra(
                            "BluetoothMeasureActivity.MEASURE_VALUE"
                    );
                    String json = data.getStringExtra("WaveformsActivity.json_str");
                    if (json != null && json.trim().length() > 0) {
                        invoke(cb, json);
                        return;
                    }
                    if (values != null && values.length > 0) {
                        invoke(cb, values[0]);
                        return;
                    }
                }
                invoke(cb, "");
                return;
            }
            if (requestCode == REQ_THERMAL) {
                String tempKey = "GLPreviewActivity.temp";
                if (data.hasExtra(tempKey)) {
                    invoke(cb, data.getStringExtra(tempKey));
                    return;
                }
                invoke(cb, null);
                return;
            }
        } catch (Throwable error) {
            error.printStackTrace();
            invoke(cb, null);
        }
    }

    private void invoke(UniJSCallback callback, String data) {
        if (callback == null) {
            return;
        }
        // 直接回传字符串，与 WebViewJavascriptBridge 一致
        callback.invoke(data);
    }
}
