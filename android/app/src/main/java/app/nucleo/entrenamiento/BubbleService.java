package app.nucleo.entrenamiento;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.content.res.ColorStateList;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.IBinder;
import android.provider.Settings;
import android.util.DisplayMetrics;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.WindowManager;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.core.app.NotificationCompat;

/**
 * Burbuja flotante encima de otras apps con los controles de la música que
 * suena (Spotify, YouTube Music…). Se oculta mientras Núcleo está en pantalla.
 * Es un servicio en primer plano para que Android no la cierre.
 */
public class BubbleService extends Service implements MediaWatcher.Listener {

    public static final String ACTION_STOP = "app.nucleo.entrenamiento.BUBBLE_STOP";
    public static final String EXTRA_ACCENT = "accent";
    public static final String EXTRA_INK = "ink";

    private static final String CHANNEL_ID = "nucleo_bubble";
    private static final int NOTIFICATION_ID = 4107;
    private static final String PREFS = "nucleo_bubble";

    private static BubbleService instance;
    // Si Android reinicia el servicio sin la app abierta, la burbuja debe verse;
    // MainActivity lo pone en true al volver a Núcleo.
    private static boolean appInForeground = false;

    private WindowManager windowManager;
    private WindowManager.LayoutParams params;
    private View root;
    private View bubble;
    private LinearLayout panel;
    private ImageView bubbleIcon;
    private ImageView bubbleState;
    private ImageView panelArt;
    private TextView panelTitle;
    private TextView panelSubtitle;
    private TextView panelStatus;
    private View panelControls;
    private ImageButton btnPlay;
    private MediaWatcher watcher;
    private int accent = Color.parseColor("#C6F35A");
    private int ink = Color.parseColor("#172206");
    private boolean expanded = false;

    public static boolean isRunning() {
        return instance != null;
    }

    /** MainActivity avisa cuando Núcleo pasa a primer o segundo plano. */
    public static void setAppInForeground(boolean foreground) {
        appInForeground = foreground;
        if (instance != null) instance.applyVisibility();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        instance = this;
        startInForeground();
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        createOverlay();
        watcher = new MediaWatcher(this);
        watcher.setListener(this);
        watcher.start();
        render();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (intent != null) {
            accent = parseColor(intent.getStringExtra(EXTRA_ACCENT), accent);
            ink = parseColor(intent.getStringExtra(EXTRA_INK), ink);
        }
        // Si se concedió el acceso después de abrir la burbuja, empezar a seguir la música.
        if (watcher != null) watcher.start();
        render();
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        if (watcher != null) watcher.stop();
        if (root != null && windowManager != null) {
            try {
                windowManager.removeView(root);
            } catch (Exception ignored) {
            }
        }
        instance = null;
        super.onDestroy();
    }

    /* ---------------------------- Notificación fija ---------------------------- */

    private void startInForeground() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "Burbuja de música", NotificationManager.IMPORTANCE_MIN);
            ch.setDescription("Mantiene activa la burbuja flotante de Núcleo");
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        }
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), piFlags);
        PendingIntent stop = PendingIntent.getService(this, 1, new Intent(this, BubbleService.class).setAction(ACTION_STOP), piFlags);
        Notification n = new NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_bubble)
            .setContentTitle("Burbuja de música activa")
            .setContentText("Toca para abrir Núcleo")
            .setContentIntent(open)
            .addAction(0, "Ocultar burbuja", stop)
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_MIN)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .build();
        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(NOTIFICATION_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        } else {
            startForeground(NOTIFICATION_ID, n);
        }
    }

    /* --------------------------------- Burbuja --------------------------------- */

    private void createOverlay() {
        root = LayoutInflater.from(this).inflate(R.layout.bubble_overlay, null);
        bubble = root.findViewById(R.id.bubble);
        panel = root.findViewById(R.id.panel);
        bubbleIcon = root.findViewById(R.id.bubble_icon);
        bubbleState = root.findViewById(R.id.bubble_state);
        panelArt = root.findViewById(R.id.panel_art);
        panelTitle = root.findViewById(R.id.panel_title);
        panelSubtitle = root.findViewById(R.id.panel_subtitle);
        panelStatus = root.findViewById(R.id.panel_status);
        panelControls = root.findViewById(R.id.panel_controls);
        btnPlay = root.findViewById(R.id.btn_play);

        bubble.setClipToOutline(true);
        panelArt.setClipToOutline(true);

        int type = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
            : WindowManager.LayoutParams.TYPE_PHONE;
        params = new WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_WATCH_OUTSIDE_TOUCH,
            PixelFormat.TRANSLUCENT
        );
        params.gravity = Gravity.TOP | Gravity.START;
        SharedPreferences prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        DisplayMetrics dm = getResources().getDisplayMetrics();
        params.x = prefs.getInt("x", dm.widthPixels - dp(78));
        params.y = prefs.getInt("y", dm.heightPixels / 3);

        setupDrag();
        root.setOnTouchListener((v, e) -> {
            if (e.getAction() == MotionEvent.ACTION_OUTSIDE && expanded) setExpanded(false);
            return false;
        });

        root.findViewById(R.id.btn_prev).setOnClickListener(v -> watcher.previous());
        root.findViewById(R.id.btn_next).setOnClickListener(v -> watcher.next());
        btnPlay.setOnClickListener(v -> watcher.playPause());
        root.findViewById(R.id.panel_close).setOnClickListener(v -> stopSelf());
        root.findViewById(R.id.chip_spotify).setOnClickListener(v -> launch("com.spotify.music"));
        root.findViewById(R.id.chip_ytmusic).setOnClickListener(v -> launch("com.google.android.apps.youtube.music"));
        root.findViewById(R.id.chip_nucleo).setOnClickListener(v -> {
            setExpanded(false);
            Intent i = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
            startActivity(i);
        });
        panelStatus.setOnClickListener(v -> {
            if (!MediaWatcher.hasAccess(this) && hasListenerService()) openNotificationAccess();
        });

        windowManager.addView(root, params);
        applyVisibility();
    }

    private void setupDrag() {
        final int slop = ViewConfiguration.get(this).getScaledTouchSlop();
        bubble.setOnTouchListener(new View.OnTouchListener() {
            int startX, startY;
            float downX, downY;
            boolean moved;

            @Override
            public boolean onTouch(View v, MotionEvent e) {
                switch (e.getActionMasked()) {
                    case MotionEvent.ACTION_DOWN:
                        startX = params.x;
                        startY = params.y;
                        downX = e.getRawX();
                        downY = e.getRawY();
                        moved = false;
                        return true;
                    case MotionEvent.ACTION_MOVE:
                        float dx = e.getRawX() - downX;
                        float dy = e.getRawY() - downY;
                        if (!moved && Math.hypot(dx, dy) > slop) {
                            moved = true;
                            if (expanded) setExpanded(false);
                        }
                        if (moved) {
                            params.x = (int) (startX + dx);
                            params.y = (int) (startY + dy);
                            clampAndUpdate();
                        }
                        return true;
                    case MotionEvent.ACTION_UP:
                        if (!moved) {
                            v.performClick();
                            setExpanded(!expanded);
                        } else {
                            snapToEdge();
                        }
                        return true;
                    default:
                        return false;
                }
            }
        });
    }

    private void clampAndUpdate() {
        DisplayMetrics dm = getResources().getDisplayMetrics();
        int w = root.getWidth() > 0 ? root.getWidth() : dp(72);
        int h = root.getHeight() > 0 ? root.getHeight() : dp(72);
        params.x = Math.max(0, Math.min(params.x, dm.widthPixels - w));
        params.y = Math.max(dp(24), Math.min(params.y, dm.heightPixels - h - dp(24)));
        try {
            windowManager.updateViewLayout(root, params);
        } catch (Exception ignored) {
        }
    }

    /** Pega la burbuja al borde más cercano y recuerda la posición. */
    private void snapToEdge() {
        DisplayMetrics dm = getResources().getDisplayMetrics();
        int w = dp(72);
        params.x = (params.x + w / 2 < dm.widthPixels / 2) ? 0 : dm.widthPixels - w;
        clampAndUpdate();
        getSharedPreferences(PREFS, MODE_PRIVATE).edit().putInt("x", params.x).putInt("y", params.y).apply();
    }

    private void setExpanded(boolean value) {
        expanded = value;
        DisplayMetrics dm = getResources().getDisplayMetrics();
        boolean onRight = params.x > dm.widthPixels / 2;
        ((LinearLayout) root).setGravity(onRight ? Gravity.END : Gravity.START);
        if (value) {
            // El panel mide 290dp: si la burbuja está a la derecha, se abre hacia la izquierda.
            if (onRight) params.x = Math.max(0, dm.widthPixels - dp(302));
            watcher.refresh();
        } else if (onRight) {
            params.x = dm.widthPixels - dp(72);
        }
        panel.setVisibility(value ? View.VISIBLE : View.GONE);
        clampAndUpdate();
        render();
    }

    private void applyVisibility() {
        if (root == null) return;
        root.setVisibility(appInForeground ? View.GONE : View.VISIBLE);
        if (appInForeground && expanded) setExpanded(false);
    }

    /* --------------------------------- Pintado --------------------------------- */

    @Override
    public void onMediaChanged() {
        render();
    }

    private void render() {
        if (root == null) return;
        boolean access = MediaWatcher.hasAccess(this);
        boolean session = access && watcher != null && watcher.hasSession();
        boolean playing = session && watcher.isPlaying();
        Bitmap art = session ? watcher.getArt() : null;

        // Burbuja: portada si la hay; si no, una nota musical del color de acento.
        GradientDrawable bubbleBg = new GradientDrawable();
        bubbleBg.setShape(GradientDrawable.OVAL);
        bubbleBg.setColor(Color.parseColor("#FF1B1F1C"));
        bubbleBg.setStroke(dp(2), playing ? accent : Color.parseColor("#FF323832"));
        bubble.setBackground(bubbleBg);
        if (art != null) {
            bubbleIcon.setImageBitmap(art);
            bubbleIcon.setPadding(0, 0, 0, 0);
            bubbleIcon.setImageTintList(null);
        } else {
            bubbleIcon.setImageResource(R.drawable.ic_bubble_music);
            int p = dp(15);
            bubbleIcon.setPadding(p, p, p, p);
            bubbleIcon.setImageTintList(ColorStateList.valueOf(accent));
        }
        bubbleState.setVisibility(session ? View.VISIBLE : View.GONE);
        bubbleState.setImageResource(playing ? R.drawable.ic_bubble_pause : R.drawable.ic_bubble_play);
        bubbleState.setImageTintList(ColorStateList.valueOf(accent));

        // Panel
        if (art != null) {
            panelArt.setImageBitmap(art);
            panelArt.setPadding(0, 0, 0, 0);
            panelArt.setImageTintList(null);
        } else {
            panelArt.setImageResource(R.drawable.ic_bubble_music);
            int p = dp(12);
            panelArt.setPadding(p, p, p, p);
            panelArt.setImageTintList(ColorStateList.valueOf(accent));
        }
        if (!access) {
            // Controles básicos con teclas multimedia; sin título ni portada.
            panelTitle.setText("Tu música");
            panelSubtitle.setText("Controla la app que esté sonando");
            if (hasListenerService()) {
                panelStatus.setText("Activa el acceso a notificaciones para ver la canción y la portada (toca aquí).");
                panelStatus.setTextColor(accent);
                panelStatus.setVisibility(View.VISIBLE);
            } else {
                panelStatus.setVisibility(View.GONE);
            }
        } else if (!session) {
            panelTitle.setText("No hay música sonando");
            panelSubtitle.setText("Abre Spotify o YouTube Music");
            panelStatus.setVisibility(View.GONE);
        } else {
            String title = watcher.getTitle();
            String artist = watcher.getArtist();
            String app = watcher.getAppLabel();
            panelTitle.setText(title != null ? title : app);
            panelSubtitle.setText(artist != null ? artist + " · " + app : app);
            panelStatus.setVisibility(View.GONE);
        }
        boolean controllable = session || !access;
        panelControls.setAlpha(controllable ? 1f : 0.35f);

        GradientDrawable playBg = new GradientDrawable();
        playBg.setShape(GradientDrawable.OVAL);
        playBg.setColor(accent);
        btnPlay.setBackground(playBg);
        btnPlay.setImageResource(playing ? R.drawable.ic_bubble_pause : R.drawable.ic_bubble_play);
        btnPlay.setImageTintList(ColorStateList.valueOf(ink));
        int text = Color.parseColor("#FFEEF2EA");
        ((ImageButton) root.findViewById(R.id.btn_prev)).setImageTintList(ColorStateList.valueOf(text));
        ((ImageButton) root.findViewById(R.id.btn_next)).setImageTintList(ColorStateList.valueOf(text));
        ((ImageButton) root.findViewById(R.id.panel_close)).setImageTintList(ColorStateList.valueOf(Color.parseColor("#FF9BA398")));
        ((TextView) root.findViewById(R.id.chip_nucleo)).setTextColor(accent);
    }

    /* --------------------------------- Ayudas --------------------------------- */

    private void launch(String pkg) {
        Intent i = getPackageManager().getLaunchIntentForPackage(pkg);
        if (i == null) {
            panelStatus.setText("Esa app no está instalada en este teléfono.");
            panelStatus.setTextColor(Color.parseColor("#FF9BA398"));
            panelStatus.setVisibility(View.VISIBLE);
            return;
        }
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(i);
        setExpanded(false);
    }

    private void openNotificationAccess() {
        Intent i = NucleoBubblePlugin.notificationAccessIntent(this);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            startActivity(i);
        } catch (Exception e) {
            startActivity(new Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        }
        setExpanded(false);
    }

    /** La versión instalada incluye el servicio de acceso a notificaciones. */
    private boolean hasListenerService() {
        try {
            getPackageManager().getServiceInfo(new android.content.ComponentName(this, MediaListenerService.class), 0);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    private static int parseColor(String hex, int fallback) {
        if (hex == null) return fallback;
        try {
            return Color.parseColor(hex);
        } catch (IllegalArgumentException e) {
            return fallback;
        }
    }
}
