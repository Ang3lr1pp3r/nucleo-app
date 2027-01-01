import { useEffect, useRef, useState } from 'react';
import { isNativeApp, setupBackButton } from './lib/native';
import { bubbleStatus, startBubble, stopBubble } from './lib/bubble';
import { ACCENT_PALETTES } from './data/palettes';
import { setAlertVolume } from './utils/sound';
import { Dumbbell, LineChart, PersonStanding, Play, Library, Trophy, Utensils } from 'lucide-react';
import { StoreProvider, useStore, WorkoutSummary } from './state/store';
import { useApplyTheme } from './hooks/useTheme';
import { TrainView } from './components/TrainView';
import { SessionView } from './components/SessionView';
import { HiitTimer } from './components/HiitTimer';
import { LibraryView } from './components/LibraryView';
import { BodyView } from './components/BodyView';
import { FoodView } from './components/FoodView';
import { ProgressView } from './components/ProgressView';
import { SettingsSheet } from './components/SettingsSheet';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PrimaryButton, Sheet, fmtNum } from './components/ui';
import { formatSeconds } from './lib/reps';
import { useNow } from './hooks/useNow';

type Tab = 'entrenar' | 'ejercicios' | 'comida' | 'cuerpo' | 'progreso';

const TABS: { id: Tab; label: string; icon: typeof Dumbbell }[] = [
  { id: 'entrenar', label: 'Entrenar', icon: Dumbbell },
  { id: 'ejercicios', label: 'Ejercicios', icon: Library },
  { id: 'comida', label: 'Comida', icon: Utensils },
  { id: 'cuerpo', label: 'Cuerpo', icon: PersonStanding },
  { id: 'progreso', label: 'Progreso', icon: LineChart }
];

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}

function Shell() {
  const store = useStore();
  useApplyTheme(store.theme, store.accent);
  useEffect(() => setAlertVolume(store.alertVolume), [store.alertVolume]);
  const [tab, setTab] = useState<Tab>('entrenar');
  const [sessionMin, setSessionMin] = useState(false);
  const [hiit, setHiit] = useState<{ open: boolean; presetId?: string }>({ open: false });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [summary, setSummary] = useState<WorkoutSummary | null>(null);
  const now = useNow(Boolean(store.session) && sessionMin, 1000);
  // Botón atrás de Android: cierra hojas y, si el entrenamiento está a pantalla
  // completa, lo minimiza en lugar de salir de la app.
  const sessionOpenRef = useRef(false);
  sessionOpenRef.current = Boolean(store.session) && !sessionMin;
  useEffect(() => {
    setupBackButton(() => {
      if (sessionOpenRef.current) {
        setSessionMin(true);
        return true;
      }
      return false;
    });
  }, []);

  // Burbuja de música (app de Android): aparece al empezar un entrenamiento y
  // se quita al terminarlo, si el usuario lo tiene activado.
  const hasSession = Boolean(store.session);
  const bubbleStartedByUs = useRef(false);
  useEffect(() => {
    if (!isNativeApp() || !store.bubbleAuto) return;
    if (hasSession && !bubbleStartedByUs.current) {
      bubbleStatus().then((st) => {
        if (!st.available || !st.overlay || st.running) return;
        const p = ACCENT_PALETTES.find((x) => x.id === store.accent) ?? ACCENT_PALETTES[0];
        startBubble(p.swatch, p.ink).then((ok) => (bubbleStartedByUs.current = ok));
      });
    } else if (!hasSession && bubbleStartedByUs.current) {
      bubbleStartedByUs.current = false;
      stopBubble();
    }
  }, [hasSession, store.bubbleAuto, store.accent]);

  const openHiit = (presetId?: string) => setHiit({ open: true, presetId });
  const startOrResume = (dayId: string) => {
    if (!store.session) store.startSession(dayId);
    setSessionMin(false);
  };

  return (
    <div className="min-h-dvh bg-bg text-text">
      <main className="max-w-[560px] mx-auto px-4 pt-[max(20px,var(--safe-area-inset-top,env(safe-area-inset-top)))] pb-48">
        {tab === 'entrenar' && <TrainView onOpenHiit={openHiit} onOpenSettings={() => setSettingsOpen(true)} onStart={startOrResume} />}
        {tab === 'ejercicios' && <LibraryView />}
        {tab === 'comida' && <FoodView />}
        {tab === 'cuerpo' && <BodyView onGoFood={() => { setTab('comida'); window.scrollTo({ top: 0 }); }} />}
        {tab === 'progreso' && <ProgressView onGoTrain={() => setTab('entrenar')} />}
      </main>

      {/* Degradado para que el contenido no choque con la barra inferior */}
      <div aria-hidden="true" className="fixed inset-x-0 bottom-0 h-44 z-10 pointer-events-none bg-gradient-to-t from-bg via-bg/90 to-transparent" />

      {/* Sesión minimizada */}
      {store.session && sessionMin && tab !== 'entrenar' && (
        <div className="fixed left-0 right-0 bottom-[96px] z-20 pb-[var(--safe-area-inset-bottom,env(safe-area-inset-bottom))]">
          <div className="max-w-[560px] mx-auto px-4">
            <button
              type="button"
              onClick={() => setSessionMin(false)}
              className="w-full h-14 rounded-full bg-accent text-accent-ink font-extrabold flex items-center justify-center gap-2 shadow-lg"
            >
              <Play className="w-5 h-5 fill-current" /> Volver al entrenamiento · {formatSeconds((now - store.session.startedAt) / 1000)}
            </button>
          </div>
        </div>
      )}

      {/* Barra de pestañas */}
      <nav className="fixed left-0 right-0 bottom-0 z-30 pb-[max(14px,var(--safe-area-inset-bottom,env(safe-area-inset-bottom)))] pointer-events-none" aria-label="Navegación principal">
        <div className="max-w-[560px] mx-auto px-3 pointer-events-auto">
          <div className="flex-1 flex p-1.5 rounded-full bg-surface/90 backdrop-blur-xl border border-line shadow-lg">
            {TABS.map((t) => {
              const Icon = t.icon;
              const on = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-current={on ? 'page' : undefined}
                  onClick={() => {
                    setTab(t.id);
                    window.scrollTo({ top: 0 });
                  }}
                  className={`flex-1 h-14 rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                    on ? 'bg-surface-2 text-acc shadow-[inset_0_0_0_1px_var(--line)]' : 'text-muted'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={on ? 2.4 : 2} />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {store.session && !sessionMin && (
        <SessionView
          onMinimize={() => setSessionMin(true)}
          onOpenHiit={openHiit}
          onFinished={(s) => {
            setSessionMin(false);
            setSummary(s);
          }}
        />
      )}

      <HiitTimer open={hiit.open} presetId={hiit.presetId} onClose={() => setHiit({ open: false })} />
      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      <Sheet open={Boolean(summary)} onClose={() => setSummary(null)} footer={<PrimaryButton onClick={() => setSummary(null)}>Cerrar</PrimaryButton>}>
        {summary && (
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-accent-soft text-acc grid place-items-center mx-auto">
              <Trophy className="w-8 h-8" />
            </div>
            <h2 className="font-display text-[32px] font-bold leading-tight mt-3">¡Entrenamiento guardado!</h2>
            <p className="text-muted">{summary.workout.dayTitle}</p>
            <div className="grid grid-cols-3 gap-2 mt-5">
              {[
                [`${summary.workout.durationMinutes} min`, 'duración'],
                [String(summary.workout.setsCompleted), 'series'],
                [`${fmtNum(summary.workout.totalVolumeKg / 1000, 1)} t`, 'volumen']
              ].map(([v, k]) => (
                <div key={k} className="bg-surface-2 rounded-2xl py-3">
                  <div className="font-display text-2xl font-bold">{v}</div>
                  <div className="text-xs text-muted">{k}</div>
                </div>
              ))}
            </div>
            {summary.nextUps.length > 0 && (
              <div className="mt-4 rounded-2xl bg-accent-soft p-3 text-left">
                <div className="text-sm font-bold text-acc">La próxima vez sube de peso en:</div>
                <ul className="mt-1.5 space-y-1 text-sm">
                  {summary.nextUps.map((n) => (
                    <li key={n.name} className="flex justify-between gap-3">
                      <span className="min-w-0 truncate">{n.name}</span>
                      <b className="tabular-nums shrink-0">
                        {fmtNum(n.fromKg)} → {fmtNum(n.toKg)} kg
                      </b>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {summary.records.length > 0 && (
              <p className="text-sm mt-4">
                Nuevas marcas de peso: <b className="text-acc">{summary.records.join(', ')}</b>
              </p>
            )}
            <p className="text-xs text-muted mt-3">~{summary.workout.estimatedKcal} kcal estimadas</p>
          </div>
        )}
      </Sheet>

      {store.toastMsg && (
        <div
          key={store.toastMsg.id}
          role="status"
          className="fixed top-[max(16px,var(--safe-area-inset-top,env(safe-area-inset-top)))] left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-full bg-text text-bg font-bold text-sm shadow-xl animate-fade max-w-[90vw] text-center"
        >
          {store.toastMsg.text}
        </div>
      )}
      <OfflineIndicator />
    </div>
  );
}
