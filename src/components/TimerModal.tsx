import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, X, Volume2, VolumeX, Flame } from 'lucide-react';
import { HIIT_PRESETS } from '../data/programs';
import { HiitPreset } from '../types';
import { playTimerTone, SoundStyle, unlockAudio } from '../utils/sound';

interface TimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPresetId?: string;
  muted: boolean;
  onToggleMute: () => void;
  soundStyle: SoundStyle;
  onChangeSoundStyle: (style: SoundStyle) => void;
  onTimerStatusChange: (running: boolean) => void;
}

type TimerMode = 'hiit' | 'emom' | 'stopwatch';
type Phase = 'work' | 'rest' | 'done';

export function TimerModal({
  isOpen,
  onClose,
  initialPresetId,
  muted,
  onToggleMute,
  soundStyle,
  onChangeSoundStyle,
  onTimerStatusChange
}: TimerModalProps) {
  const [mode, setMode] = useState<TimerMode>('hiit');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(initialPresetId || HIIT_PRESETS[0].id);
  const [workSec, setWorkSec] = useState(40);
  const [restSec, setRestSec] = useState(20);
  const [totalRounds, setTotalRounds] = useState(8);

  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState<Phase>('work');
  const [currentRound, setCurrentRound] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(40);
  const [stopwatchSec, setStopwatchSec] = useState(0);

  useEffect(() => {
    if (initialPresetId) {
      const found = HIIT_PRESETS.find((p) => p.id === initialPresetId);
      if (found) applyPreset(found);
    }
  }, [initialPresetId]);

  useEffect(() => {
    onTimerStatusChange(isRunning);
  }, [isRunning, onTimerStatusChange]);

  function applyPreset(preset: HiitPreset) {
    setIsRunning(false);
    setSelectedPresetId(preset.id);
    setMode(preset.mode);
    setWorkSec(preset.workSec);
    setRestSec(preset.restSec);
    setTotalRounds(preset.rounds);
    setPhase('work');
    setCurrentRound(1);
    setSecondsLeft(preset.workSec);
  }

  function handleReset() {
    setIsRunning(false);
    setPhase('work');
    setCurrentRound(1);
    setSecondsLeft(workSec);
    setStopwatchSec(0);
  }

  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      if (mode === 'stopwatch') {
        setStopwatchSec((s) => s + 1);
        return;
      }

      setSecondsLeft((prev) => {
        if (prev > 1) {
          const next = prev - 1;
          if (next <= 3) {
            playTimerTone('countdown', muted, soundStyle);
          }
          return next;
        }

        if (phase === 'work') {
          if (mode === 'emom' || restSec === 0) {
            if (currentRound >= totalRounds) {
              setIsRunning(false);
              setPhase('done');
              playTimerTone('complete', muted, soundStyle);
              return 0;
            }
            setCurrentRound((r) => r + 1);
            playTimerTone('start', muted, soundStyle);
            return workSec;
          } else {
            setPhase('rest');
            playTimerTone('rest', muted, soundStyle);
            return restSec;
          }
        } else {
          if (currentRound >= totalRounds) {
            setIsRunning(false);
            setPhase('done');
            playTimerTone('complete', muted, soundStyle);
            return 0;
          }
          setPhase('work');
          setCurrentRound((r) => r + 1);
          playTimerTone('start', muted, soundStyle);
          return workSec;
        }
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning, mode, phase, currentRound, totalRounds, workSec, restSec, muted, soundStyle]);

  if (!isOpen) return null;

  const displayTime = mode === 'stopwatch' ? stopwatchSec : secondsLeft;
  const mins = Math.floor(displayTime / 60);
  const secs = displayTime % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const phaseLabel =
    mode === 'stopwatch'
      ? 'Cronómetro libre'
      : phase === 'done'
        ? 'Bloque completado'
        : phase === 'work'
          ? mode === 'emom'
            ? 'Minuto activo'
            : 'Trabajo intenso'
          : 'Recuperación activa';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="timer-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl overflow-hidden shadow-xl max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-rose-600" aria-hidden="true" />
            <h2 id="timer-modal-title" className="font-display text-lg font-bold text-slate-900">
              Temporizador Metabólico
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                if (muted) {
                  playTimerTone('countdown', false, soundStyle);
                }
                onToggleMute();
              }}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
              aria-label={muted ? 'Activar sonido del temporizador' : 'Silenciar temporizador'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
              aria-label="Cerrar temporizador"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setMode('hiit');
                setPhase('work');
                setCurrentRound(1);
                setSecondsLeft(workSec);
              }}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'hiit' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Intervalos HIIT
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setMode('emom');
                setWorkSec(60);
                setRestSec(0);
                setTotalRounds(10);
                setPhase('work');
                setCurrentRound(1);
                setSecondsLeft(60);
              }}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'emom' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EMOM
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setMode('stopwatch');
              }}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'stopwatch' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cronómetro
            </button>
          </div>

          <div
            className={`rounded-xl border p-6 text-center transition-colors ${
              phase === 'work' && isRunning
                ? 'bg-slate-900 border-slate-900 text-white'
                : phase === 'rest' && isRunning
                  ? 'bg-emerald-50 border-emerald-200 text-slate-900'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-center gap-3 text-xs font-medium tracking-wide">
              <span
                className={
                  phase === 'work' && isRunning
                    ? 'text-rose-400'
                    : phase === 'rest' && isRunning
                      ? 'text-emerald-700'
                      : 'text-slate-500'
                }
              >
                {phaseLabel}
              </span>
              {mode !== 'stopwatch' && (
                <>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span className="font-mono tabular-nums">
                    Ronda {currentRound} de {totalRounds}
                  </span>
                </>
              )}
            </div>

            <div className="font-mono text-6xl sm:text-7xl font-bold tracking-tight tabular-nums my-4">
              {formattedTime}
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  if (phase === 'done') handleReset();
                  const next = !isRunning;
                  if (next && secondsLeft === workSec && currentRound === 1) {
                    playTimerTone('start', muted, soundStyle);
                  }
                  setIsRunning(next);
                }}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer min-h-[44px] ${
                  isRunning
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : phase === 'work' && isRunning
                      ? 'bg-white text-slate-900'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4" aria-hidden="true" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>{phase === 'done' ? 'Repetir bloque' : 'Iniciar'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className={`inline-flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap cursor-pointer min-h-[44px] ${
                  phase === 'work' && isRunning
                    ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Reiniciar</span>
              </button>
            </div>
          </div>

          {mode !== 'stopwatch' && (
            <div className="grid grid-cols-3 gap-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-600 block mb-1">
                  {mode === 'emom' ? 'Segundos/min' : 'Trabajo (seg)'}
                </span>
                <input
                  type="number"
                  min={10}
                  max={180}
                  value={workSec}
                  disabled={isRunning}
                  onChange={(e) => {
                    const v = Math.max(10, Number(e.target.value) || 10);
                    setWorkSec(v);
                    setSecondsLeft(v);
                  }}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg disabled:bg-slate-100"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600 block mb-1">Descanso (seg)</span>
                <input
                  type="number"
                  min={0}
                  max={180}
                  value={restSec}
                  disabled={isRunning || mode === 'emom'}
                  onChange={(e) => setRestSec(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg disabled:bg-slate-100"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600 block mb-1">Rondas</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={totalRounds}
                  disabled={isRunning}
                  onChange={(e) => setTotalRounds(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg disabled:bg-slate-100"
                />
              </label>
            </div>
          )}

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <span>Sonido de avisos (3-2-1 y cambio):</span>
              <span className="font-mono text-slate-500">
                {muted ? 'Silenciado' : 'Activo'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'digital', label: 'Pitido deportivo' },
                  { id: 'campana', label: 'Campana gym' },
                  { id: 'suave', label: 'Suave' }
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    unlockAudio();
                    onChangeSoundStyle(opt.id);
                    playTimerTone('start', false, opt.id);
                  }}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    soundStyle === opt.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  playTimerTone('start', false, soundStyle);
                }}
                className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg cursor-pointer"
              >
                Probar
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              Protocolos rápidos para quema abdominal
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HIIT_PRESETS.map((preset) => {
                const selected = selectedPresetId === preset.id && mode !== 'stopwatch';
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      selected
                        ? 'border-rose-600 bg-rose-50/40'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900">{preset.name}</div>
                    <div className="text-xs text-slate-500 mt-1 leading-relaxed">{preset.description}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
