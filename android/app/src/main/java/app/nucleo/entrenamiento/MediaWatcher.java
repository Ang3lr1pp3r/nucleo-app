package app.nucleo.entrenamiento;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.KeyEvent;

import androidx.core.app.NotificationManagerCompat;

import java.util.List;

/**
 * Sigue la música que suena en el teléfono (Spotify, YouTube Music u otra app)
 * y permite controlarla. Necesita que el usuario active el acceso a
 * notificaciones de Núcleo.
 */
public class MediaWatcher implements MediaSessionManager.OnActiveSessionsChangedListener {

    public interface Listener {
        void onMediaChanged();
    }

    private final Context context;
    private final MediaSessionManager manager;
    private final ComponentName listenerComponent;
    private final Handler main = new Handler(Looper.getMainLooper());
    private MediaController current;
    private Listener listener;
    private boolean started = false;

    private final MediaController.Callback callback = new MediaController.Callback() {
        @Override
        public void onPlaybackStateChanged(PlaybackState state) {
            notifyChanged();
        }

        @Override
        public void onMetadataChanged(MediaMetadata metadata) {
            notifyChanged();
        }

        @Override
        public void onSessionDestroyed() {
            refresh();
        }
    };

    public MediaWatcher(Context context) {
        this.context = context.getApplicationContext();
        this.manager = (MediaSessionManager) this.context.getSystemService(Context.MEDIA_SESSION_SERVICE);
        this.listenerComponent = new ComponentName(this.context, MediaListenerService.class);
    }

    public static boolean hasAccess(Context context) {
        return NotificationManagerCompat.getEnabledListenerPackages(context).contains(context.getPackageName());
    }

    public void setListener(Listener listener) {
        this.listener = listener;
    }

    /** Empieza a seguir la música. Devuelve false si falta el acceso a notificaciones. */
    public boolean start() {
        if (started) return true;
        if (manager == null || !hasAccess(context)) return false;
        try {
            manager.addOnActiveSessionsChangedListener(this, listenerComponent, main);
            started = true;
            refresh();
            return true;
        } catch (SecurityException e) {
            return false;
        }
    }

    public void stop() {
        if (manager != null && started) {
            try {
                manager.removeOnActiveSessionsChangedListener(this);
            } catch (Exception ignored) {
            }
        }
        started = false;
        setCurrent(null);
    }

    @Override
    public void onActiveSessionsChanged(List<MediaController> controllers) {
        choose(controllers);
    }

    public void refresh() {
        if (manager == null || !started) {
            notifyChanged();
            return;
        }
        try {
            choose(manager.getActiveSessions(listenerComponent));
        } catch (SecurityException e) {
            setCurrent(null);
        }
    }

    /** Prefiere la sesión que está sonando; si ninguna suena, la más reciente. */
    private void choose(List<MediaController> controllers) {
        MediaController best = null;
        if (controllers != null) {
            for (MediaController c : controllers) {
                if (context.getPackageName().equals(c.getPackageName())) continue;
                PlaybackState s = c.getPlaybackState();
                if (s != null && s.getState() == PlaybackState.STATE_PLAYING) {
                    best = c;
                    break;
                }
                if (best == null) best = c;
            }
        }
        setCurrent(best);
    }

    private void setCurrent(MediaController next) {
        boolean same = current != null && next != null && current.getSessionToken().equals(next.getSessionToken());
        if (!same) {
            if (current != null) current.unregisterCallback(callback);
            if (next != null) next.registerCallback(callback, main);
            current = next;
        }
        notifyChanged();
    }

    private void notifyChanged() {
        if (listener != null) listener.onMediaChanged();
    }

    /* ------------------------------- Estado ------------------------------- */

    public boolean hasSession() {
        return current != null;
    }

    public boolean isPlaying() {
        PlaybackState s = current != null ? current.getPlaybackState() : null;
        return s != null && (s.getState() == PlaybackState.STATE_PLAYING || s.getState() == PlaybackState.STATE_BUFFERING);
    }

    public String getTitle() {
        MediaMetadata m = current != null ? current.getMetadata() : null;
        if (m == null) return null;
        String t = m.getString(MediaMetadata.METADATA_KEY_TITLE);
        return t != null ? t : m.getString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE);
    }

    public String getArtist() {
        MediaMetadata m = current != null ? current.getMetadata() : null;
        if (m == null) return null;
        String a = m.getString(MediaMetadata.METADATA_KEY_ARTIST);
        if (a == null) a = m.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST);
        return a != null ? a : m.getString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE);
    }

    public Bitmap getArt() {
        MediaMetadata m = current != null ? current.getMetadata() : null;
        if (m == null) return null;
        Bitmap b = m.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART);
        if (b == null) b = m.getBitmap(MediaMetadata.METADATA_KEY_ART);
        if (b == null) b = m.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON);
        return b;
    }

    public String getAppLabel() {
        if (current == null) return null;
        try {
            PackageManager pm = context.getPackageManager();
            ApplicationInfo info = pm.getApplicationInfo(current.getPackageName(), 0);
            return pm.getApplicationLabel(info).toString();
        } catch (Exception e) {
            return current.getPackageName();
        }
    }

    public String getPackageName() {
        return current != null ? current.getPackageName() : null;
    }

    /* ------------------------------ Controles ------------------------------ */

    /*
     * Sin acceso a notificaciones no se puede leer la sesión, pero sí enviar las
     * teclas multimedia (como los botones de unos auriculares): Android las
     * entrega a la última app que reprodujo música. No necesita permisos.
     */
    private void sendMediaKey(int keyCode) {
        AudioManager am = (AudioManager) context.getSystemService(Context.AUDIO_SERVICE);
        if (am == null) return;
        long now = SystemClock.uptimeMillis();
        am.dispatchMediaKeyEvent(new KeyEvent(now, now, KeyEvent.ACTION_DOWN, keyCode, 0));
        am.dispatchMediaKeyEvent(new KeyEvent(now, now, KeyEvent.ACTION_UP, keyCode, 0));
    }

    public void playPause() {
        if (current == null) {
            sendMediaKey(KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE);
            return;
        }
        if (isPlaying()) current.getTransportControls().pause();
        else current.getTransportControls().play();
    }

    public void next() {
        if (current != null) current.getTransportControls().skipToNext();
        else sendMediaKey(KeyEvent.KEYCODE_MEDIA_NEXT);
    }

    public void previous() {
        if (current != null) current.getTransportControls().skipToPrevious();
        else sendMediaKey(KeyEvent.KEYCODE_MEDIA_PREVIOUS);
    }
}
