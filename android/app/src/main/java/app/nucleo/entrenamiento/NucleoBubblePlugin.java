package app.nucleo.entrenamiento;

import android.Manifest;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/**
 * Puente entre la web de Núcleo y la burbuja flotante nativa: consulta y pide
 * los permisos, y muestra u oculta la burbuja.
 */
@CapacitorPlugin(
    name = "NucleoBubble",
    permissions = { @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS }) }
)
public class NucleoBubblePlugin extends Plugin {

    static Intent notificationAccessIntent(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            Intent i = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS);
            i.putExtra(
                Settings.EXTRA_NOTIFICATION_LISTENER_COMPONENT_NAME,
                new ComponentName(context, MediaListenerService.class).flattenToString()
            );
            return i;
        }
        return new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS");
    }

    private boolean overlayAllowed() {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(getContext());
    }

    private boolean notificationsAllowed() {
        return Build.VERSION.SDK_INT < 33 || getPermissionState("notifications") == PermissionState.GRANTED;
    }

    private void openSettings(PluginCall call, Intent intent) {
        try {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getActivity().startActivity(intent);
            call.resolve();
        } catch (Exception e) {
            try {
                getActivity().startActivity(appDetailsIntent().addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                call.resolve();
            } catch (Exception e2) {
                call.reject("No se pudo abrir la configuración", e2);
            }
        }
    }

    private Intent appDetailsIntent() {
        return new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()));
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        JSObject r = new JSObject();
        r.put("available", true);
        r.put("overlay", overlayAllowed());
        r.put("mediaAccess", MediaWatcher.hasAccess(getContext()));
        boolean listener;
        try {
            getContext().getPackageManager().getServiceInfo(new ComponentName(getContext(), MediaListenerService.class), 0);
            listener = true;
        } catch (Exception e) {
            listener = false;
        }
        r.put("mediaAccessSupported", listener);
        r.put("notifications", notificationsAllowed());
        r.put("running", BubbleService.isRunning());
        r.put("sdk", Build.VERSION.SDK_INT);
        r.put("manufacturer", Build.MANUFACTURER);
        call.resolve(r);
    }

    @PluginMethod
    public void openOverlaySettings(PluginCall call) {
        Intent i = Build.VERSION.SDK_INT >= Build.VERSION_CODES.M
            ? new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getContext().getPackageName()))
            : appDetailsIntent();
        openSettings(call, i);
    }

    @PluginMethod
    public void openNotificationAccessSettings(PluginCall call) {
        openSettings(call, notificationAccessIntent(getContext()));
    }

    @PluginMethod
    public void openAppSettings(PluginCall call) {
        openSettings(call, appDetailsIntent());
    }

    @PluginMethod
    public void requestNotifications(PluginCall call) {
        if (notificationsAllowed()) {
            JSObject r = new JSObject();
            r.put("granted", true);
            call.resolve(r);
            return;
        }
        requestPermissionForAlias("notifications", call, "notificationsCallback");
    }

    @PermissionCallback
    private void notificationsCallback(PluginCall call) {
        JSObject r = new JSObject();
        r.put("granted", notificationsAllowed());
        call.resolve(r);
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (!overlayAllowed()) {
            call.reject("Falta el permiso para mostrar sobre otras apps", "NO_OVERLAY");
            return;
        }
        Intent i = new Intent(getContext(), BubbleService.class);
        i.putExtra(BubbleService.EXTRA_ACCENT, call.getString("accent", "#C6F35A"));
        i.putExtra(BubbleService.EXTRA_INK, call.getString("ink", "#172206"));
        try {
            ContextCompat.startForegroundService(getContext(), i);
            call.resolve();
        } catch (Exception e) {
            call.reject("No se pudo mostrar la burbuja", e);
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getContext().stopService(new Intent(getContext(), BubbleService.class));
        call.resolve();
    }
}
