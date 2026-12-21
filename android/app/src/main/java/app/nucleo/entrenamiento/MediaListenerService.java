package app.nucleo.entrenamiento;

import android.service.notification.NotificationListenerService;

/**
 * Servicio vacío: Android solo deja leer y controlar las sesiones de música de
 * otras apps (Spotify, YouTube Music…) a las apps con "acceso a notificaciones".
 * Núcleo no lee ni guarda el contenido de las notificaciones.
 */
public class MediaListenerService extends NotificationListenerService {}
