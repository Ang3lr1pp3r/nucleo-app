import { useCallback, useEffect, useState } from 'react';
import { Check, ExternalLink, Music } from 'lucide-react';
import { ACCENT_PALETTES } from '../data/palettes';
import {
  BubbleStatus,
  bubbleStatus,
  openAppSettings,
  openNotificationAccessSettings,
  openOverlaySettings,
  requestNotifications,
  startBubble,
  stopBubble
} from '../lib/bubble';
import { isNativeApp } from '../lib/native';
import { useStore } from '../state/store';
import { Toggle } from './ui';

/** Sección de Ajustes para la burbuja flotante de música (solo en la app de Android). */
export function BubbleSettings() {
  const { accent, bubbleAuto, setBubbleAuto, toast } = useStore();
  const [status, setStatus] = useState<BubbleStatus | null>(null);

  const refresh = useCallback(() => {
    bubbleStatus().then(setStatus);
  }, []);

  useEffect(() => {
    refresh();
    // Al volver de los ajustes del teléfono, se vuelve a comprobar.
    const onVisible = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [refresh]);

  if (!isNativeApp()) return null;

  const title = <h3 className="font-semibold text-sm text-muted mt-6 mb-2 px-1">Burbuja de música</h3>;

  if (!status) return title;

  if (status.needsUpdate) {
    return (
      <>
        {title}
        <div className="bg-surface-2 rounded-[20px] p-4 text-sm">
          <p className="font-semibold">Actualiza la app de Android para usar la burbuja</p>
          <p className="text-muted mt-1">Instala el APK nuevo encima del actual; no se pierden tus datos.</p>
        </div>
      </>
    );
  }

  const palette = ACCENT_PALETTES.find((p) => p.id === accent) ?? ACCENT_PALETTES[0];
  const ready = status.overlay;
  const isSamsung = /samsung/i.test(status.manufacturer ?? '');
  const isZte = /zte|nubia/i.test(status.manufacturer ?? '');

  const step = (done: boolean, label: string, hint: string, action: () => void, actionLabel = 'Activar') => (
    <div className="flex items-center gap-3 px-4 py-3">
      <span className={`w-7 h-7 shrink-0 rounded-full grid place-items-center ${done ? 'bg-accent text-accent-ink' : 'border-2 border-line'}`}>
        {done && <Check className="w-4 h-4" strokeWidth={3} />}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block font-semibold text-sm">{label}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </span>
      {!done && (
        <button type="button" onClick={action} className="h-9 px-3 rounded-full bg-accent text-accent-ink text-xs font-bold shrink-0">
          {actionLabel}
        </button>
      )}
    </div>
  );

  return (
    <>
      {title}
      <p className="text-xs text-muted px-1 mb-2">
        Un círculo flotante encima de cualquier app con los controles de Spotify, YouTube Music u otro reproductor: reproducir, pausar, siguiente y anterior. Se oculta mientras estás en Núcleo.
      </p>
      <div className="bg-surface-2 rounded-[20px] divide-y divide-line">
        {step(status.overlay, 'Mostrar sobre otras apps', 'Para dibujar la burbuja', () => openOverlaySettings())}
        {status.mediaAccessSupported !== false &&
          step(status.mediaAccess, 'Acceso a notificaciones', 'Opcional: para ver la canción y la portada', () => openNotificationAccessSettings())}
        {step(status.notifications, 'Notificaciones', 'Aviso fijo que mantiene la burbuja abierta', async () => {
          const r = await requestNotifications();
          if (!r.granted) openAppSettings();
          refresh();
        }, 'Permitir')}
        <div className="flex items-center gap-3 px-4 py-3.5">
          <span className="flex-1">
            <span className="block font-semibold text-sm">Mostrar al entrenar</span>
            <span className="block text-xs text-muted">Aparece al empezar un entrenamiento y se quita al terminar</span>
          </span>
          <Toggle label="Mostrar la burbuja al entrenar" on={bubbleAuto} onChange={setBubbleAuto} />
        </div>
      </div>

      {!status.mediaAccess && status.mediaAccessSupported !== false && (
        <p className="text-xs text-muted mt-2 px-1">
          Si Android dice «Ajuste restringido»: abre{' '}
          <button type="button" className="font-semibold text-acc" onClick={() => openAppSettings()}>
            la información de Núcleo
          </button>
          , toca ⋮ (arriba a la derecha) → <b className="text-text">Permitir ajustes restringidos</b>, y vuelve a activar el acceso. Pasa con las apps instaladas desde un APK.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2 mt-3">
        <button
          type="button"
          disabled={!ready}
          onClick={async () => {
            if (status.running) {
              await stopBubble();
              toast('Burbuja ocultada');
            } else {
              const ok = await startBubble(palette.swatch, palette.ink);
              toast(ok ? 'Burbuja activa: aparece al salir de Núcleo' : 'No se pudo mostrar la burbuja');
            }
            window.setTimeout(refresh, 400);
          }}
          className="h-12 rounded-2xl bg-surface-2 font-semibold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-40"
        >
          <Music className="w-4 h-4" /> {status.running ? 'Ocultar burbuja' : 'Mostrar burbuja'}
        </button>
        <button
          type="button"
          onClick={() => openAppSettings()}
          className="h-12 rounded-2xl bg-surface-2 font-semibold text-sm inline-flex items-center justify-center gap-2"
        >
          <ExternalLink className="w-4 h-4" /> Ajustes de la app
        </button>
      </div>
      <p className="text-xs text-muted mt-2 px-1">
        {isSamsung
          ? 'En Samsung, para que no se cierre sola: Ajustes de la app → Batería → Sin restricciones.'
          : isZte
            ? 'En ZTE / nubia, para que no se cierre sola: Ajustes de la app → Batería → permite la actividad en segundo plano (sin optimizar).'
            : 'Si la burbuja se cierra sola, en Ajustes de la app → Batería, quita las restricciones de Núcleo.'}
      </p>
    </>
  );
}
