import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { HIIT_PRESETS } from '../data/programs';
import { useNow } from '../hooks/useNow';
import { useWakeLock } from '../hooks/useWakeLock';
import { formatSeconds } from '../lib/reps';
import { useStore } from '../state/store';
import { buzz, playTimerTone, SoundStyle, unlockAudio } from '../utils/sound';
import { Sheet, Stepper } from './ui';

type Mode = 'hiit' | 'emom' | 'cronometro';

interface Phase {
  kind: 'work' | 'rest' | 'done';
  round: number;
  left: number;
  index: number;
}

function phaseAt(elapsed: number, mode: Mode, work: number, rest: number, rounds: number): Phase {
  if (mode === 'cronometro') return { kind: 'work', round: 1, left: elapsed, index: 0 };
  const r = mode === 'emom' ? 0 : rest;
  const cycle = work + r;
  const total = rounds * cycle - r;
  if (elapsed >= total) return { kind: 'done', round: rounds, left: 0, index: rounds * 2 };
  const round = Math.floor(elapsed / cycle);
  const inCycle = elapsed - round * cycle;
  if (inCycle < work) return { kind: 'work', round: round + 1, left: work - inCycle, index: round * 2 };
  return { kind: 'rest', round: round + 1, left: cycle - inCycle, index: round * 2 + 1 };
}

export function HiitTimer({ open, onClose, presetId }: { open: boolean; onClose: () => void; presetId?: string }) {
  const { muted, setMuted, soundStyle, setSoundStyle, vibrate } = useStore();
  const [mode, setMode] = useState<Mode>('hiit');
  const [work, setWork] = useState(40);
  const [rest, setRest] = useState(20);
  const [rounds, setRounds] = useState(8);
  const [selected, setSelected] = useState<string | undefined>();
  const [runStart, setRunStart] = useState<number | null>(null);
  const [accum, setAccum] = useState(0);
  const now = useNow(runStart !== null, 200);
  useWakeLock(runStart !== null);
  const lastIndex = useRef(-1);
  const lastCount = useRef(-1);

  const applyPreset = (id: string) => {
    const p = HIIT_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setSelected(p.id);
    setMode(p.mode);
    setWork(p.workSec);
    setRest(p.restSec);
    setRounds(p.rounds);
    setRunStart(null);
    setAccum(0);
  };

  const [lastPreset, setLastPreset] = useState<string | undefined>();
  if (open && presetId !== lastPreset) {
    setLastPreset(presetId);
    if (presetId) applyPreset(presetId);
  }

  const elapsed = (accum + (runStart !== null ? now - runStart : 0)) / 1000;
  const ph = phaseAt(elapsed, mode, work, rest, rounds);
  const running = runStart !== null;

  useEffect(() => {
    if (!running) return;
    if (ph.kind === 'done') {
      playTimerTone('complete', muted, soundStyle);
      if (vibrate) buzz([300, 120, 300, 120, 300]);
      setAccum(elapsed * 1000);
      setRunStart(null);
      return;
    }
    if (mode === 'cronometro') return;
    if (ph.index !== lastIndex.current) {
      if (lastIndex.current !== -1) {
        playTimerTone(ph.kind === 'work' ? 'start' : 'rest', muted, soundStyle);
        if (vibrate) buzz(ph.kind === 'work' ? [200, 80, 200] : 250);
      }
      lastIndex.current = ph.index;
      lastCount.current = -1;
    }
    const whole = Math.ceil(ph.left);
    if (whole <= 3 && whole >= 1 && whole !== lastCount.current) {
      lastCount.current = whole;
      playTimerTone('countdown', muted, soundStyle);
    }
  }, [running, ph.kind, ph.index, ph.left, mode, muted, soundStyle, vibrate, elapsed]);

  const start = () => {
    unlockAudio();
    if (ph.kind === 'done') {
      setAccum(0);
      lastIndex.current = -1;
    }
    if (lastIndex.current === -1) playTimerTone('start', muted, soundStyle);
    setRunStart(Date.now());
  };
  const pause = () => {
    setAccum(elapsed * 1000);
    setRunStart(null);
  };
  const reset = () => {
    setRunStart(null);
    setAccum(0);
    lastIndex.current = -1;
  };

  const label =
    mode === 'cronometro' ? 'Cronómetro' : ph.kind === 'done' ? 'Bloque completado' : ph.kind === 'work' ? (mode === 'emom' ? 'Minuto activo' : 'Trabajo') : 'Recupera';
  const shown = mode === 'cronometro' ? elapsed : ph.left;
  const phaseTotal = ph.kind === 'rest' ? rest : work;
  const frac = mode === 'cronometro' ? (elapsed % 60) / 60 : ph.kind === 'done' ? 1 : 1 - ph.left / phaseTotal;
  const C = 2 * Math.PI * 92;
  const editing = !running && accum === 0;

  return (
    <Sheet open={open} onClose={onClose} tall title="Temporizador HIIT">
      <div className="flex justify-center gap-1 p-1 rounded-full bg-surface-2 w-fit mx-auto" role="tablist">
        {(['hiit', 'emom', 'cronometro'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setSelected(undefined);
              reset();
            }}
            className={`h-9 px-4 rounded-full text-sm font-bold ${mode === m ? 'bg-accent text-accent-ink' : 'text-muted'}`}
          >
            {m === 'hiit' ? 'Intervalos' : m === 'emom' ? 'EMOM' : 'Cronómetro'}
          </button>
        ))}
      </div>

      <div className="relative w-[220px] h-[220px] mx-auto mt-6">
        <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
          <circle cx="100" cy="100" r="92" fill="none" stroke="var(--surface-2)" strokeWidth="12" />
          <circle
            cx="100"
            cy="100"
            r="92"
            fill="none"
            stroke={ph.kind === 'rest' ? 'var(--dim)' : 'var(--accent)'}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - Math.max(0, Math.min(1, frac)))}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className={`text-xs font-bold uppercase tracking-wider ${ph.kind === 'rest' ? 'text-muted' : 'text-acc'}`}>{label}</div>
          <div className="font-display text-[64px] font-bold leading-none tabular-nums">{formatSeconds(Math.ceil(shown - (mode === 'cronometro' ? 0.999 : 0)))}</div>
          {mode !== 'cronometro' && (
            <div className="text-sm text-muted tabular-nums">
              Ronda {ph.round} de {rounds}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 mt-6">
        <button type="button" aria-label="Reiniciar" onClick={reset} className="w-14 h-14 rounded-full bg-surface-2 grid place-items-center">
          <RotateCcw className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={running ? pause : start}
          className="h-16 px-10 rounded-full bg-accent text-accent-ink font-extrabold text-lg inline-flex items-center gap-2"
        >
          {running ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current" />}
          {running ? 'Pausa' : accum > 0 && ph.kind !== 'done' ? 'Seguir' : 'Empezar'}
        </button>
        <button
          type="button"
          aria-label={muted ? 'Activar sonido' : 'Silenciar'}
          onClick={() => {
            unlockAudio();
            setMuted(!muted);
          }}
          className="w-14 h-14 rounded-full bg-surface-2 grid place-items-center"
        >
          {muted ? <VolumeX className="w-5 h-5 text-muted" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      {mode !== 'cronometro' && (
        <>
          <h3 className="font-display text-xl font-bold mt-8 mb-2">Bloques sugeridos</h3>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
            {HIIT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`shrink-0 w-56 text-left rounded-2xl p-3 border-2 ${selected === p.id ? 'border-accent bg-accent-soft' : 'border-transparent bg-surface-2'}`}
              >
                <div className="font-semibold text-sm">{p.name}</div>
                <div className="text-xs text-muted mt-1 line-clamp-3">{p.description}</div>
              </button>
            ))}
          </div>
          <div className={`bg-surface-2 rounded-[20px] mt-4 ${editing ? '' : 'opacity-50 pointer-events-none'}`}>
            <Stepper label={mode === 'emom' ? 'Duración del minuto' : 'Trabajo'} hint="segundos" value={work} min={5} max={300} step={5} onChange={(v) => { setWork(v); setSelected(undefined); }} />
            {mode === 'hiit' && <Stepper label="Pausa" hint="segundos" value={rest} min={0} max={180} step={5} onChange={(v) => { setRest(v); setSelected(undefined); }} />}
            <Stepper label="Rondas" value={rounds} min={1} max={40} step={1} onChange={(v) => { setRounds(v); setSelected(undefined); }} />
          </div>
          {!editing && <p className="text-xs text-muted mt-2 px-1">Reinicia para cambiar los tiempos.</p>}
        </>
      )}

      <h3 className="font-display text-xl font-bold mt-8 mb-2">Sonido</h3>
      <div className="flex gap-2">
        {(['alarma', 'digital', 'campana', 'suave'] as SoundStyle[]).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => {
              unlockAudio();
              setSoundStyle(st);
              playTimerTone('start', false, st);
            }}
            className={`flex-1 h-11 rounded-xl text-sm font-bold capitalize border-2 ${soundStyle === st ? 'border-accent bg-accent-soft text-acc' : 'border-transparent bg-surface-2'}`}
          >
            {st}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted mt-3 px-1">La pantalla se mantiene encendida mientras el temporizador corre.</p>
    </Sheet>
  );
}
