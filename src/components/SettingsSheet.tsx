import { useRef, useState } from 'react';
import { Check, Download, Monitor, Moon, Sun, Upload } from 'lucide-react';
import { ACCENT_PALETTES } from '../data/palettes';
import { shareBackupFile } from '../lib/native';
import { localISO } from '../lib/dates';
import { NUTRITION_KEYS } from '../state/nutrition';
import { BubbleSettings } from './BubbleSettings';
import { useStore, ThemePref } from '../state/store';
import { AlertVolume, playRestEndAlert, playTimerTone, setAlertVolume as applyAlertVolume, SoundStyle, unlockAudio } from '../utils/sound';
import { PWAInstallButton } from './PWAInstallButton';
import { GhostButton, Sheet, Toggle } from './ui';

const BACKUP_KEYS = [
  'nucleo_settings_v2',
  'nucleo_plan_v2',
  'nucleo_week_v2',
  'nucleo_workouts_v1',
  'nucleo_measurements_v1',
  'nucleo_deficit_v1',
  'nucleo_challenge60_days_v1',
  'nucleo_theme_v2',
  'nucleo_accent_v2',
  'nucleo_sound_style_v1',
  'nucleo_muted_v1',
  'nucleo_vibrate_v2',
  'nucleo_alert_volume_v2',
  'nucleo_rest_fullscreen_v2',
  'nucleo_bubble_auto_v2',
  ...NUTRITION_KEYS
];

export function SettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { theme, setTheme, accent, setAccent, muted, setMuted, soundStyle, setSoundStyle, vibrate, setVibrate, alertVolume, setAlertVolume, restFullscreen, setRestFullscreen, toast } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const exportData = async () => {
    const data: Record<string, unknown> = { app: 'nucleo', version: 2, exportedAt: new Date().toISOString() };
    BACKUP_KEYS.forEach((k) => {
      try {
        const v = localStorage.getItem(k);
        if (v) data[k] = JSON.parse(v);
      } catch {
        /* clave ilegible: se omite */
      }
    });
    const json = JSON.stringify(data, null, 2);
    const fileName = `nucleo-copia-${localISO()}.json`;
    try {
      // En la app de Android se abre el menú de compartir para guardar el archivo.
      if (await shareBackupFile(fileName, json)) return;
    } catch {
      toast('No se pudo compartir la copia');
      return;
    }
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    toast('Copia descargada');
  };

  const importData = async (file: File) => {
    try {
      const data = JSON.parse(await file.text());
      if (data?.app !== 'nucleo') throw new Error('formato');
      BACKUP_KEYS.forEach((k) => {
        if (k in data) localStorage.setItem(k, JSON.stringify(data[k]));
      });
      setImportMsg('Copia restaurada. Recargando…');
      window.setTimeout(() => window.location.reload(), 800);
    } catch {
      setImportMsg('Ese archivo no es una copia de Núcleo. Elige el .json que descargaste desde aquí.');
    }
  };

  const themes: { id: ThemePref; label: string; icon: typeof Sun }[] = [
    { id: 'light', label: 'Claro', icon: Sun },
    { id: 'dark', label: 'Oscuro', icon: Moon },
    { id: 'system', label: 'Sistema', icon: Monitor }
  ];

  return (
    <Sheet open={open} onClose={onClose} title="Ajustes" tall>
      <h3 className="font-semibold text-sm text-muted mb-2 px-1">Tema</h3>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Tema">
        {themes.map((t) => {
          const Icon = t.icon;
          const on = theme === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setTheme(t.id)}
              className={`h-20 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 font-semibold text-sm ${
                on ? 'border-accent bg-accent-soft text-acc' : 'border-transparent bg-surface-2'
              }`}
            >
              <Icon className="w-5 h-5" />
              {t.label}
            </button>
          );
        })}
      </div>

      <h3 className="font-semibold text-sm text-muted mt-6 mb-2 px-1">Color de acento</h3>
      <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Color de acento">
        {ACCENT_PALETTES.map((p) => {
          const on = accent === p.id;
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setAccent(p.id)}
              className={`h-20 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 text-xs font-semibold ${
                on ? 'border-accent bg-accent-soft text-acc' : 'border-transparent bg-surface-2'
              }`}
            >
              <span className="w-8 h-8 rounded-full grid place-items-center shadow-sm" style={{ background: p.swatch, color: p.ink }}>
                {on && <Check className="w-4 h-4" strokeWidth={3} />}
              </span>
              {p.label}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted mt-2 px-1">Cambia botones, gráficos, siluetas y destacados. Funciona en tema claro y oscuro.</p>

      <h3 className="font-semibold text-sm text-muted mt-6 mb-2 px-1">Sonido y aviso de descanso</h3>
      <div className="bg-surface-2 rounded-[20px] divide-y divide-line">
        <div className="flex items-center gap-3 px-4 py-3.5">
          <span className="flex-1 font-semibold">Sonido</span>
          <Toggle
            label="Sonido"
            on={!muted}
            onChange={(v) => {
              unlockAudio();
              setMuted(!v);
            }}
          />
        </div>
        <div className="flex items-center gap-3 px-4 py-3.5">
          <span className="flex-1">
            <span className="block font-semibold">Descanso a pantalla completa</span>
            <span className="block text-xs text-muted">Al marcar una serie; se puede minimizar en cada descanso</span>
          </span>
          <Toggle label="Descanso a pantalla completa" on={restFullscreen} onChange={setRestFullscreen} />
        </div>
        <div className="flex items-center gap-3 px-4 py-3.5">
          <span className="flex-1">
            <span className="block font-semibold">Vibración</span>
            <span className="block text-xs text-muted">Al terminar cada descanso (Android)</span>
          </span>
          <Toggle label="Vibración" on={vibrate} onChange={setVibrate} />
        </div>
        <div className="px-4 py-3.5">
          <div className="font-semibold">Volumen del aviso</div>
          <div className="text-xs text-muted mb-2">Alto y Máximo suenan más fuerte y repiten el aviso al terminar el descanso</div>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Volumen del aviso">
            {(
              [
                ['normal', 'Normal'],
                ['alto', 'Alto'],
                ['maximo', 'Máximo']
              ] as [AlertVolume, string][]
            ).map(([v, label]) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={alertVolume === v}
                onClick={() => {
                  unlockAudio();
                  setAlertVolume(v);
                  applyAlertVolume(v);
                  playRestEndAlert(false, soundStyle);
                }}
                className={`h-10 rounded-xl text-sm font-bold border-2 ${alertVolume === v ? 'border-accent bg-accent-soft text-acc' : 'border-transparent bg-surface'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="px-4 py-3.5">
          <div className="font-semibold mb-2">Tono</div>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['alarma', 'Alarma', 'El que mejor se oye con música'],
                ['digital', 'Digital', 'Pitido deportivo'],
                ['campana', 'Campana', 'Más agradable'],
                ['suave', 'Suave', 'Discreto']
              ] as [SoundStyle, string, string][]
            ).map(([st, label, hint]) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  unlockAudio();
                  setSoundStyle(st);
                  playTimerTone('start', false, st);
                }}
                className={`rounded-xl px-3 py-2 text-left border-2 ${soundStyle === st ? 'border-accent bg-accent-soft' : 'border-transparent bg-surface'}`}
              >
                <span className={`block text-sm font-bold ${soundStyle === st ? 'text-acc' : ''}`}>{label}</span>
                <span className="block text-[11px] text-muted">{hint}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              playRestEndAlert(false, soundStyle);
            }}
            className="w-full mt-3 h-10 rounded-xl bg-surface text-sm font-bold"
          >
            Probar el aviso de fin de descanso
          </button>
        </div>
      </div>
      <p className="text-xs text-muted mt-2 px-1">
        El aviso usa el volumen multimedia del teléfono, el mismo que tu música. Si no lo oyes, prueba el tono Alarma con volumen Máximo. Al terminar
        el descanso la pantalla también parpadea.
      </p>

      <BubbleSettings />

      <h3 className="font-semibold text-sm text-muted mt-6 mb-2 px-1">Tus datos</h3>
      <p className="text-xs text-muted px-1 mb-2">
        Todo se guarda solo en este dispositivo. Descarga una copia de vez en cuando para no perder tu historial si borras el navegador o cambias de teléfono.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <GhostButton onClick={exportData}>
          <Download className="w-4 h-4" /> Descargar copia
        </GhostButton>
        <GhostButton onClick={() => fileRef.current?.click()}>
          <Upload className="w-4 h-4" /> Restaurar copia
        </GhostButton>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) importData(f);
          e.target.value = '';
        }}
      />
      {importMsg && <p className="text-sm mt-2 px-1">{importMsg}</p>}

      <div className="mt-6">
        <PWAInstallButton />
      </div>

      <p className="text-xs text-muted mt-6 px-1">
        Fotos de los ejercicios:{' '}
        <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener noreferrer" className="font-semibold text-acc">
          Free Exercise DB
        </a>
        , de dominio público.
      </p>
    </Sheet>
  );
}
