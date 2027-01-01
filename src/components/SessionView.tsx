import { Fragment, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRightLeft, ArrowUp, Check, ChevronDown, Equal, Flame, Maximize2, Minus, MoreHorizontal, Plus, Timer, Trash2, TrendingDown, TrendingUp, Trophy } from 'lucide-react';
import { EXERCISE_BY_ID } from '../data/catalog';
import { HIIT_PRESETS } from '../data/programs';
import { WARMUPS_BY_KEY } from '../data/warmups';
import { useNow } from '../hooks/useNow';
import { useWakeLock } from '../hooks/useWakeLock';
import { parseReps, repsForOneRm, unitLabel, formatSeconds } from '../lib/reps';
import { useStore, WorkoutSummary } from '../state/store';
import { ActiveSession, Exercise, Feel, SessionItem, SessionSet } from '../types';
import { alternativesFor, makeItem } from '../lib/generator';
import { setsForWeek, weekFactor, weightForWeek } from '../lib/progression';
import { FEEL_LABELS, OverloadSuggestion, suggestNext } from '../lib/overload';
import { M37, M37_REPS_TEXT, m37Sets, methodPlanPatch } from '../lib/methods';
import { buzz, playRestEndAlert, playTimerTone, unlockAudio } from '../utils/sound';
import { ExerciseDetailSheet, ExercisePicker } from './ExerciseSheets';
import { ExerciseThumb } from './MuscleFigure';
import { GhostButton, PrimaryButton, Sheet, Toggle, fmtNum } from './ui';

function nextUp(s: ActiveSession): string {
  for (const item of s.items) {
    const i = item.sets.findIndex((x) => !x.done);
    if (i >= 0) {
      const e = EXERCISE_BY_ID[item.exerciseId];
      const set = item.sets[i];
      const kg = Number(set.weightKg) > 0 ? ` × ${fmtNum(Number(set.weightKg))} kg` : '';
      return `${e?.name ?? ''} · serie ${i + 1}: ${set.reps}${kg}`;
    }
  }
  return 'Era la última serie. Pulsa Terminar cuando quieras.';
}

export function SessionView({
  onMinimize,
  onOpenHiit,
  onFinished
}: {
  onMinimize: () => void;
  onOpenHiit: (presetId?: string) => void;
  onFinished: (summary: WorkoutSummary | null) => void;
}) {
  const store = useStore();
  const { session, patchSession, startRest, plan, settings, lastSetsFor, muted, soundStyle, workouts } = store;
  const [techId, setTechId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [menuIdx, setMenuIdx] = useState<number | null>(null);
  const [pickerFor, setPickerFor] = useState<{ mode: 'swap'; index: number } | { mode: 'add' } | null>(null);
  const [alsoPlan, setAlsoPlan] = useState(false);
  const now = useNow(Boolean(session), 1000);
  useWakeLock(Boolean(session));

  if (!session) return null;

  const total = session.items.reduce((t, i) => t + i.sets.length, 0);
  const done = session.items.reduce((t, i) => t + i.sets.filter((s) => s.done).length, 0);
  const day = plan.days.find((d) => d.id === session.dayId);
  const finisher = day?.finisherPresetId ? HIIT_PRESETS.find((p) => p.id === day.finisherPresetId) : undefined;
  const warm = day && (plan.source === 'plantilla' || settings.warmup) ? WARMUPS_BY_KEY[day.warmupKey] : undefined;

  const updateSet = (ii: number, si: number, patch: Partial<SessionSet>) =>
    patchSession((s) => ({
      ...s,
      items: s.items.map((it, i) => (i !== ii ? it : { ...it, sets: it.sets.map((st, j) => (j === si ? { ...st, ...patch } : st)) }))
    }));

  const toggleSet = (ii: number, si: number) => {
    unlockAudio();
    const item = session.items[ii];
    const willBeDone = !item.sets[si].done;
    const nextState: ActiveSession = {
      ...session,
      items: session.items.map((it, i) => (i !== ii ? it : { ...it, sets: it.sets.map((st, j) => (j === si ? { ...st, done: willBeDone } : st)) }))
    };
    updateSet(ii, si, { done: willBeDone });
    if (!willBeDone) return;
    const remaining = nextState.items.some((it) => it.sets.some((x) => !x.done));
    const restSec = item.sets[si].restAfter ?? item.restSec;
    if (remaining && restSec > 0) {
      playTimerTone('rest', muted, soundStyle);
      startRest(restSec, nextUp(nextState));
    } else if (!remaining) {
      patchSession((s) => ({ ...s, rest: null }));
      store.toast('¡Todas las series hechas! Pulsa Terminar');
    }
  };

  const addSet = (ii: number) =>
    patchSession((s) => ({
      ...s,
      items: s.items.map((it, i) => {
        if (i !== ii) return it;
        const last = it.sets[it.sets.length - 1];
        if (it.method === 'm37') {
          const prev = it.sets.map((x, j) => (j === it.sets.length - 1 ? { ...x, restAfter: it.restSec } : x));
          return { ...it, sets: [...prev, ...m37Sets(1, Number(last?.weightKg) || 0)] };
        }
        return { ...it, sets: [...it.sets, { weightKg: last?.weightKg ?? 0, reps: last?.reps ?? it.targetReps, done: false }] };
      })
    }));

  const removeSet = (ii: number) =>
    patchSession((s) => ({
      ...s,
      items: s.items.map((it, i) => {
        if (i !== ii || it.sets.length <= 1) return it;
        if (it.method === 'm37') {
          if (it.sets.length <= M37.reps.length) return it;
          const sets = it.sets.slice(0, -M37.reps.length);
          const { restAfter: _r, ...lastSet } = sets[sets.length - 1];
          return { ...it, sets: [...sets.slice(0, -1), lastSet] };
        }
        return { ...it, sets: it.sets.slice(0, -1) };
      })
    }));

  /* ------------------------- editar el entrenamiento ------------------------- */

  const planDay = plan.days.find((d) => d.id === session.dayId);
  const inPlan = (uid: string) => Boolean(planDay?.items.some((i) => i.uid === uid));

  /** Pone un peso en las series pendientes y lo guarda como base del plan para las próximas semanas. */
  const applyWeight = (ii: number, kg: number) => {
    const it = session.items[ii];
    patchSession((s) => ({
      ...s,
      items: s.items.map((x, i) => (i !== ii ? x : { ...x, sets: x.sets.map((st) => (st.done ? st : { ...st, weightKg: kg })) }))
    }));
    if (inPlan(it.uid) && session.week < 4) store.updateItem(session.dayId, it.uid, { weightKg: Math.round((kg / weekFactor(session.week)) * 100) / 100 });
    store.toast(`Peso actualizado a ${fmtNum(kg)} kg`);
  };

  /** Activa o quita el método 3/7 en las series pendientes de un ejercicio. */
  const toggleM37 = (ii: number) => {
    const it = session.items[ii];
    const e = EXERCISE_BY_ID[it.exerciseId];
    if (!e) return;
    const on = it.method !== 'm37';
    const doneSets = it.sets.filter((x) => x.done);
    const kg = Number((it.sets.find((x) => !x.done) ?? it.sets[it.sets.length - 1])?.weightKg) || 0;
    const base = makeItem(e, settings);
    patchSession((s) => ({
      ...s,
      items: s.items.map((x, i) => {
        if (i !== ii) return x;
        if (on) return { ...x, method: 'm37', targetReps: M37_REPS_TEXT, restSec: M37.longRest, sets: [...doneSets, ...m37Sets(s.week >= 4 ? 1 : 2, kg)] };
        const count = Math.max(1, setsForWeek(base.sets, s.week));
        const { method: _m, ...rest } = x;
        return { ...rest, targetReps: base.reps, restSec: base.restSec, sets: [...doneSets, ...Array.from({ length: count }, () => ({ weightKg: kg, reps: base.reps, done: false }))] };
      })
    }));
    if (alsoPlan && inPlan(it.uid)) store.updateItem(session.dayId, it.uid, methodPlanPatch(on, e, settings));
    store.toast(on ? `${M37.label}: 2 bloques de 3 a 7 reps` : 'Series normales');
  };

  const setFeel = (ii: number, feel: Feel) => patchSession((s) => ({ ...s, items: s.items.map((x, i) => (i === ii ? { ...x, feel } : x)) }));

  /** Prepara un ejercicio nuevo con la prescripción del plan y la progresión de la semana. */
  const toSessionItem = (e: Exercise, keep?: { sets: number; restSec: number }): SessionItem => {
    const it = makeItem(e, settings);
    const kg = weightForWeek(it, session.week, e.equipment);
    const count = keep?.sets ?? setsForWeek(it.sets, session.week);
    return {
      uid: it.uid,
      exerciseId: e.id,
      targetReps: it.reps,
      restSec: keep?.restSec ?? it.restSec,
      sets: Array.from({ length: Math.max(1, count) }, () => ({ weightKg: kg, reps: it.reps, done: false }))
    };
  };

  const swapExercise = (index: number, e: Exercise) => {
    const old = session.items[index];
    const doneSets = old.sets.filter((x) => x.done);
    const pending = old.sets.length - doneSets.length;
    const fresh = toSessionItem(e, { sets: Math.max(1, pending), restSec: old.restSec });
    patchSession((s) => {
      const items = [...s.items];
      if (doneSets.length) {
        // Las series ya hechas se conservan; el ejercicio nuevo va justo después.
        items[index] = { ...old, sets: doneSets };
        items.splice(index + 1, 0, fresh);
      } else {
        items[index] = { ...fresh, uid: old.uid };
      }
      return { ...s, items };
    });
    if (alsoPlan && inPlan(old.uid)) store.swapItem(session.dayId, old.uid, e.id);
    store.toast(alsoPlan ? `Cambiado hoy y en tu plan: ${e.name}` : `Cambiado solo hoy: ${e.name}`);
  };

  const addExercise = (e: Exercise) => {
    patchSession((s) => ({ ...s, items: [...s.items, toSessionItem(e)] }));
    if (alsoPlan) store.addItem(session.dayId, e.id);
    store.toast(alsoPlan ? `Añadido hoy y a tu plan: ${e.name}` : `Añadido solo hoy: ${e.name}`);
  };

  const removeExercise = (index: number) => {
    const old = session.items[index];
    const doneSets = old.sets.filter((x) => x.done);
    patchSession((s) => ({
      ...s,
      items: doneSets.length ? s.items.map((it, i) => (i === index ? { ...it, sets: doneSets } : it)) : s.items.filter((_, i) => i !== index)
    }));
    if (alsoPlan && inPlan(old.uid)) store.removeItem(session.dayId, old.uid);
    store.toast(doneSets.length ? 'Quitadas las series pendientes' : 'Ejercicio quitado');
  };

  const moveExercise = (index: number, delta: number) => {
    const j = index + delta;
    if (j < 0 || j >= session.items.length) return;
    const uid = session.items[index].uid;
    patchSession((s) => {
      const items = [...s.items];
      [items[index], items[j]] = [items[j], items[index]];
      return { ...s, items };
    });
    if (alsoPlan && inPlan(uid)) store.moveItem(session.dayId, uid, delta);
    setMenuIdx(j);
  };

  const menuItem = menuIdx !== null ? session.items[menuIdx] : undefined;
  const menuEx = menuItem ? EXERCISE_BY_ID[menuItem.exerciseId] : undefined;
  const menuDone = menuItem ? menuItem.sets.filter((x) => x.done).length : 0;
  const swapTarget = pickerFor?.mode === 'swap' ? session.items[pickerFor.index] : undefined;
  const swapEx = swapTarget ? EXERCISE_BY_ID[swapTarget.exerciseId] : undefined;
  const sessionIds = session.items.map((i) => i.exerciseId);

  const planToggle = (
    <div className="flex items-center gap-3 rounded-2xl bg-surface-2 px-4 py-3 mb-4">
      <div className="flex-1">
        <div className="font-semibold text-sm">Guardar también en mi plan</div>
        <div className="text-xs text-muted">{alsoPlan ? 'El cambio se repetirá en las próximas semanas' : 'Solo cambia el entrenamiento de hoy'}</div>
      </div>
      <Toggle label="Guardar también en mi plan" on={alsoPlan} onChange={setAlsoPlan} />
    </div>
  );

  return (
    <div className="fixed inset-0 z-40 bg-bg animate-sheet">
      <div className="max-w-[560px] mx-auto h-full flex flex-col pt-[var(--safe-area-inset-top,env(safe-area-inset-top))]">
        <header className="flex items-center gap-3 px-4 pt-4 pb-3">
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimizar entrenamiento"
            className="w-11 h-11 rounded-full bg-surface-2 border border-line grid place-items-center"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="font-semibold truncate">{session.dayTitle}</div>
            <div className="font-display text-2xl font-bold text-acc tabular-nums leading-none">
              {formatSeconds((now - session.startedAt) / 1000)}
            </div>
          </div>
          <button type="button" onClick={() => setConfirmOpen(true)} className="h-10 px-4 rounded-full bg-accent text-accent-ink font-extrabold">
            Terminar
          </button>
        </header>
        <div className="mx-4 h-1.5 rounded-full bg-surface-2 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label="Series completadas">
          <div className="h-full bg-accent transition-all" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
        </div>
        <div className="text-xs text-muted px-4 pt-1.5 tabular-nums">
          {done} de {total} series · semana {session.week}
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3 pb-56 space-y-3">
          {warm && (
            <div className="bg-surface rounded-[22px] p-4">
              <div className="flex items-center gap-2 font-semibold mb-2">
                <Flame className="w-5 h-5 text-acc" /> Calentamiento · {warm.label}
              </div>
              <ul className="space-y-1">
                {warm.drills.map((d) => {
                  const ok = Boolean(session.warmupDone[d.id]);
                  return (
                    <li key={d.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={ok}
                        onClick={() => patchSession((s) => ({ ...s, warmupDone: { ...s.warmupDone, [d.id]: !ok } }))}
                        className="w-full flex items-center gap-3 py-1.5 text-left text-sm"
                      >
                        <span className={`w-6 h-6 rounded-md grid place-items-center shrink-0 ${ok ? 'bg-accent text-accent-ink' : 'bg-surface-2'}`}>
                          {ok && <Check className="w-4 h-4" strokeWidth={3} />}
                        </span>
                        <span className={`flex-1 ${ok ? 'text-muted line-through' : ''}`}>{d.name}</span>
                        <span className="text-muted text-xs shrink-0">{d.durationOrReps}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {session.items.map((item, ii) => {
            const e = EXERCISE_BY_ID[item.exerciseId];
            if (!e) return null;
            const allDone = item.sets.every((s) => s.done);
            const last = lastSetsFor(item.exerciseId);
            const unit = unitLabel(item.targetReps);
            const showKg = item.sets.some((s) => Number(s.weightKg) > 0) || e.defaultWeightKg > 0;
            const doneSets = item.sets.filter((s) => s.done);
            const best = doneSets.reduce((m, s) => {
              const r = repsForOneRm(s.reps);
              const kg = Number(s.weightKg) || 0;
              return r && kg > 0 ? Math.max(m, r === 1 ? kg : kg * (1 + r / 30)) : m;
            }, 0);
            return (
              <article key={item.uid} className={`bg-surface rounded-[22px] p-4 ${allDone ? 'ring-2 ring-accent/50' : ''}`}>
                <div className="flex items-start gap-2">
                  <button type="button" onClick={() => setTechId(e.id)} className="flex-1 min-w-0 flex items-center gap-3 text-left">
                    <ExerciseThumb group={e.group} exerciseId={e.id} size={64} animate />
                    <span className="flex-1 min-w-0">
                      <span className="block font-semibold leading-tight">{e.name}</span>
                      <span className="block text-xs text-muted mt-0.5">
                        {item.method === 'm37'
                          ? `${M37.label} · 3-4-5-6-7 reps, ${M37.shortRest} s entre series y ${formatSeconds(item.restSec)} entre bloques`
                          : `Meta ${item.targetReps} · descanso ${item.restSec} s · toca para ver la técnica`}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Editar ${e.name}`}
                    onClick={() => {
                      setAlsoPlan(false);
                      setMenuIdx(ii);
                    }}
                    className="w-10 h-10 shrink-0 rounded-full grid place-items-center text-muted bg-surface-2"
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
                {last && (
                  <div className="text-xs text-muted mt-2">
                    Última vez: {last.map((s) => `${Number(s.weightKg) > 0 ? fmtNum(Number(s.weightKg)) + '×' : ''}${s.reps}`).join(' · ')}
                  </div>
                )}
                {!allDone && session.week < 4 && (
                  <OverloadHint
                    sug={suggestNext(e, workouts, item.targetReps)}
                    currentKg={Number((item.sets.find((x) => !x.done) ?? item.sets[item.sets.length - 1])?.weightKg) || 0}
                    onApply={(kg) => applyWeight(ii, kg)}
                  />
                )}
                <table className="w-full mt-3 text-sm">
                  <thead>
                    <tr className="text-[11px] uppercase tracking-wider text-dim">
                      <th className="font-semibold w-10 text-left pl-1">Serie</th>
                      {showKg && <th className="font-semibold">kg</th>}
                      <th className="font-semibold">{unit}</th>
                      <th className="w-12" />
                    </tr>
                  </thead>
                  <tbody>
                    {item.sets.map((s, si) => (
                      <Fragment key={si}>
                      {item.method === 'm37' && si % M37.reps.length === 0 && (
                        <tr>
                          <td colSpan={showKg ? 4 : 3} className="pt-2 pb-1 pl-1 text-[11px] font-bold uppercase tracking-wider text-acc">
                            Bloque {si / M37.reps.length + 1}
                            {si > 0 ? ` · tras ${formatSeconds(item.sets[si - 1].restAfter ?? item.restSec)} de descanso` : ` · ${M37.shortRest} s entre series`}
                          </td>
                        </tr>
                      )}
                      <tr className={s.done ? 'text-acc' : ''}>
                        <td className="font-bold pl-2 py-1 tabular-nums">{si + 1}</td>
                        {showKg && (
                          <td className="py-1 text-center">
                            <NumberField
                              label={`Peso serie ${si + 1}`}
                              value={Number(s.weightKg) || 0}
                              done={s.done}
                              onCommit={(v) => updateSet(ii, si, { weightKg: v })}
                            />
                          </td>
                        )}
                        <td className="py-1 text-center">
                          <input
                            aria-label={`${unit} serie ${si + 1}`}
                            value={s.reps}
                            inputMode={parseReps(s.reps).kind === 'reps' && !/c\//.test(s.reps) ? 'numeric' : 'text'}
                            onChange={(ev) => updateSet(ii, si, { reps: ev.target.value })}
                            className={`w-24 h-10 rounded-xl text-center font-bold tabular-nums ${s.done ? 'bg-accent-soft text-acc' : 'bg-surface-2'}`}
                          />
                        </td>
                        <td className="py-1 text-right">
                          <button
                            type="button"
                            aria-label={s.done ? `Desmarcar serie ${si + 1}` : `Marcar serie ${si + 1} como hecha`}
                            onClick={() => toggleSet(ii, si)}
                            className={`w-10 h-10 rounded-xl grid place-items-center ${s.done ? 'bg-accent text-accent-ink' : 'bg-surface-2 text-dim'}`}
                          >
                            <Check className="w-5 h-5" strokeWidth={3} />
                          </button>
                        </td>
                      </tr>
                      </Fragment>
                    ))}
                  </tbody>
                </table>
                <div className="flex items-center gap-2 mt-2">
                  <button type="button" onClick={() => addSet(ii)} className="h-9 px-3 rounded-full bg-surface-2 text-xs font-semibold inline-flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> {item.method === 'm37' ? 'Bloque' : 'Serie'}
                  </button>
                  {item.sets.length > (item.method === 'm37' ? M37.reps.length : 1) && (
                    <button type="button" onClick={() => removeSet(ii)} className="h-9 px-3 rounded-full bg-surface-2 text-xs font-semibold inline-flex items-center gap-1">
                      <Minus className="w-3.5 h-3.5" /> {item.method === 'm37' ? 'Bloque' : 'Serie'}
                    </button>
                  )}
                  {best > 0 && <span className="ml-auto text-xs text-muted tabular-nums">1RM estimado {fmtNum(best, 1)} kg</span>}
                </div>
                {allDone && showKg && parseReps(item.targetReps).kind === 'reps' && (
                  <div className="mt-3 rounded-2xl bg-surface-2 p-3">
                    <div className="text-sm font-semibold">¿Cómo te fue con este peso?</div>
                    <div className="text-xs text-muted">Fácil: te sobraban 2 o más reps. Me costó: no pudiste con todas o perdiste la técnica.</div>
                    <div className="grid grid-cols-3 gap-1.5 mt-2" role="radiogroup" aria-label={`Cómo te fue en ${e.name}`}>
                      {(Object.keys(FEEL_LABELS) as Feel[]).map((f) => (
                        <button
                          key={f}
                          type="button"
                          role="radio"
                          aria-checked={item.feel === f}
                          onClick={() => setFeel(ii, f)}
                          className={`h-11 px-2 rounded-xl text-sm font-bold ${item.feel === f ? 'bg-accent text-accent-ink' : 'bg-surface text-muted'}`}
                        >
                          {FEEL_LABELS[f]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setAlsoPlan(false);
              setPickerFor({ mode: 'add' });
            }}
            className="w-full h-14 rounded-[22px] border-2 border-dashed border-line text-muted font-semibold flex items-center justify-center gap-2 hover:text-text"
          >
            <Plus className="w-5 h-5" /> Añadir ejercicio
          </button>

          {finisher && (
            <div className="rounded-[22px] bg-accent-soft p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-acc">Para cerrar</div>
              <div className="font-display text-2xl font-bold mt-1">{finisher.name}</div>
              <p className="text-sm text-muted mt-1">{finisher.description}</p>
              <button type="button" onClick={() => onOpenHiit(finisher.id)} className="mt-3 h-10 px-4 rounded-full bg-surface font-bold text-sm inline-flex items-center gap-2">
                <Timer className="w-4 h-4" /> Abrir temporizador
              </button>
            </div>
          )}
        </div>
      </div>

      <RestTimer />

      <ExerciseDetailSheet exerciseId={techId} onClose={() => setTechId(null)} />

      <Sheet
        open={Boolean(menuItem && menuEx)}
        onClose={() => setMenuIdx(null)}
        title={menuEx?.name}
        subtitle={menuDone ? `Ya hiciste ${menuDone} ${menuDone === 1 ? 'serie' : 'series'}: se guardan aunque cambies o quites el ejercicio.` : 'Edita el entrenamiento sin terminarlo'}
      >
        {menuItem && menuIdx !== null && (
          <>
            {planToggle}
            <div className="grid grid-cols-2 gap-2">
              <GhostButton
                onClick={() => {
                  setPickerFor({ mode: 'swap', index: menuIdx });
                  setMenuIdx(null);
                }}
              >
                <ArrowRightLeft className="w-4 h-4" /> Cambiar
              </GhostButton>
              <GhostButton
                danger
                onClick={() => {
                  removeExercise(menuIdx);
                  setMenuIdx(null);
                }}
              >
                <Trash2 className="w-4 h-4" /> {menuDone ? 'Quitar pendientes' : 'Quitar'}
              </GhostButton>
              <GhostButton className={menuIdx === 0 ? 'opacity-40 pointer-events-none' : ''} onClick={() => moveExercise(menuIdx, -1)}>
                <ArrowUp className="w-4 h-4" /> Subir
              </GhostButton>
              <GhostButton className={menuIdx === session.items.length - 1 ? 'opacity-40 pointer-events-none' : ''} onClick={() => moveExercise(menuIdx, 1)}>
                <ArrowDown className="w-4 h-4" /> Bajar
              </GhostButton>
            </div>
            {(menuItem.method === 'm37' || parseReps(menuItem.targetReps).kind === 'reps') && (
              <div className="flex items-center gap-3 rounded-2xl bg-surface-2 px-4 py-3 mt-3">
                <div className="flex-1">
                  <div className="font-semibold text-sm">{M37.label}</div>
                  <div className="text-xs text-muted">
                    2 bloques de 3, 4, 5, 6 y 7 reps con el mismo peso, {M37.shortRest} s entre series y 2:30 entre bloques. Usa un peso con el que harías unas 12 a 15 reps.
                  </div>
                </div>
                <Toggle label={M37.label} on={menuItem.method === 'm37'} onChange={() => toggleM37(menuIdx)} />
              </div>
            )}
          </>
        )}
      </Sheet>

      <Sheet
        open={Boolean(pickerFor)}
        onClose={() => setPickerFor(null)}
        tall
        title={pickerFor?.mode === 'swap' ? 'Cambiar ejercicio' : 'Añadir ejercicio'}
        subtitle={pickerFor?.mode === 'swap' && swapEx ? `Ahora: ${swapEx.name}` : `A ${session.dayTitle}`}
      >
        {pickerFor && (
          <>
            {planToggle}
            <ExercisePicker
              key={pickerFor.mode === 'swap' ? `s-${pickerFor.index}` : 'add'}
              initialZone={pickerFor.mode === 'swap' && swapEx ? swapEx.group : 'todas'}
              recommendedIds={swapTarget ? alternativesFor(swapTarget.exerciseId, settings, sessionIds).slice(0, 3).map((x) => x.id) : []}
              disabledIds={new Set(sessionIds)}
              actionIcon={pickerFor.mode === 'swap' ? 'swap' : 'add'}
              onPick={(ex) => {
                if (pickerFor.mode === 'swap') swapExercise(pickerFor.index, ex);
                else addExercise(ex);
                setPickerFor(null);
              }}
            />
          </>
        )}
      </Sheet>

      <Sheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="¿Terminar el entrenamiento?"
        subtitle={done ? `Guardaremos ${done} ${done === 1 ? 'serie' : 'series'} en tu progreso.` : 'Aún no marcaste ninguna serie.'}
      >
        <div className="space-y-2.5">
          {done > 0 && (
            <PrimaryButton
              onClick={() => {
                setConfirmOpen(false);
                onFinished(store.finishSession());
              }}
            >
              <Trophy className="w-5 h-5" /> Terminar y guardar
            </PrimaryButton>
          )}
          <GhostButton className="w-full" onClick={() => setConfirmOpen(false)}>
            Seguir entrenando
          </GhostButton>
          <GhostButton
            className="w-full"
            onClick={() => {
              setConfirmOpen(false);
              setAlsoPlan(false);
              setPickerFor({ mode: 'add' });
            }}
          >
            <Plus className="w-4 h-4" /> Añadir otro ejercicio y seguir
          </GhostButton>
          <GhostButton
            danger
            className="w-full"
            onClick={() => {
              setConfirmOpen(false);
              store.discardSession();
              onFinished(null);
            }}
          >
            Descartar sin guardar
          </GhostButton>
        </div>
      </Sheet>
    </div>
  );
}

/** Campo numérico que acepta coma decimal y solo guarda valores válidos. */
function OverloadHint({ sug, currentKg, onApply }: { sug: OverloadSuggestion | null; currentKg: number; onApply: (kg: number) => void }) {
  if (!sug) return null;
  const same = Math.abs(currentKg - sug.weightKg) < 0.01;
  const Icon = sug.action === 'subir' ? TrendingUp : sug.action === 'bajar' ? TrendingDown : Equal;
  let title: string;
  if (sug.action === 'subir') title = currentKg >= sug.weightKg ? `Toca subir: hoy ${fmtNum(currentKg)} kg` : `Sube a ${fmtNum(sug.weightKg)} kg`;
  else if (sug.action === 'bajar') title = `Baja a ${fmtNum(sug.weightKg)} kg`;
  else title = `Mantén ${fmtNum(sug.weightKg)} kg`;
  const canApply = !same && !(sug.action === 'subir' && currentKg >= sug.weightKg);
  const tone = sug.action === 'subir' ? 'bg-accent-soft text-acc' : sug.action === 'bajar' ? 'bg-danger/10 text-danger' : 'bg-surface-2 text-muted';
  return (
    <div className={`mt-2 rounded-2xl px-3 py-2.5 flex items-center gap-2.5 ${tone}`}>
      <Icon className="w-5 h-5 shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-bold">{title}</div>
        <div className="text-xs opacity-90 text-text/80">{sug.reason}</div>
      </div>
      {canApply && (
        <button type="button" onClick={() => onApply(sug.weightKg)} className="h-9 px-3 shrink-0 rounded-full bg-accent text-accent-ink text-xs font-extrabold">
          Usar {fmtNum(sug.weightKg)} kg
        </button>
      )}
    </div>
  );
}

function NumberField({ value, onCommit, label, done }: { value: number; onCommit: (v: number) => void; label: string; done: boolean }) {
  const [draft, setDraft] = useState(String(value).replace('.', ','));
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    setDraft(String(value).replace('.', ','));
  }
  return (
    <input
      aria-label={label}
      inputMode="decimal"
      value={draft}
      onChange={(ev) => {
        setDraft(ev.target.value);
        const n = parseFloat(ev.target.value.replace(',', '.'));
        if (Number.isFinite(n) && n >= 0) {
          setLastValue(n);
          onCommit(n);
        }
      }}
      onBlur={() => setDraft(String(value).replace('.', ','))}
      className={`w-20 h-10 rounded-xl text-center font-bold tabular-nums ${done ? 'bg-accent-soft text-acc' : 'bg-surface-2'}`}
    />
  );
}

/* ----------------------------------------------------------------------- */
/* Temporizador de descanso                                                  */
/* ----------------------------------------------------------------------- */

function RestTimer() {
  const { session, adjustRest, skipRest, muted, soundStyle, vibrate, alertVolume, restFullscreen } = useStore();
  const rest = session?.rest ?? null;
  const now = useNow(Boolean(rest), 200);
  const lastBeep = useRef<number>(-1);
  const alerted = useRef<number>(0);
  const [compact, setCompact] = useState(!restFullscreen);
  const active = Boolean(rest);
  const [wasActive, setWasActive] = useState(active);
  // Cada descanso nuevo empieza en pantalla completa (o compacto, según Ajustes).
  if (active !== wasActive) {
    setWasActive(active);
    if (active) setCompact(!restFullscreen);
  }

  const left = rest ? (rest.endsAt - now) / 1000 : 0;
  const over = Boolean(rest) && left <= 0;

  useEffect(() => {
    if (!rest) return;
    const whole = Math.ceil(left);
    if (whole <= 3 && whole >= 1 && lastBeep.current !== whole) {
      lastBeep.current = whole;
      playTimerTone('countdown', muted, soundStyle);
    }
    if (left <= 0 && alerted.current !== rest.endsAt) {
      alerted.current = rest.endsAt;
      // Si la app estuvo en segundo plano mucho tiempo no sonamos tarde.
      if (left > -30) {
        playRestEndAlert(muted, soundStyle);
        if (vibrate) buzz(alertVolume === 'maximo' ? [400, 120, 400, 120, 400] : [250, 100, 250]);
      }
    }
  }, [rest, left, muted, soundStyle, vibrate, alertVolume]);

  const endsAt = rest?.endsAt;
  useEffect(() => {
    if (!over || endsAt === undefined) return;
    const id = window.setTimeout(() => skipRest(), 2500);
    return () => window.clearTimeout(id);
  }, [over, endsAt, skipRest]);

  if (!rest) return null;
  const frac = Math.max(0, Math.min(1, left / rest.total));
  const time = over ? '¡Ya!' : formatSeconds(Math.ceil(left));

  if (!compact) {
    const R = 88;
    const C = 2 * Math.PI * R;
    return (
      <div
        className="fixed inset-0 z-[46] bg-bg flex flex-col pt-[var(--safe-area-inset-top,env(safe-area-inset-top))] animate-fade"
        role="dialog"
        aria-modal="true"
        aria-label="Descanso"
      >
        {over && <div aria-hidden="true" className="absolute inset-0 pointer-events-none rest-flash" />}
        <div className="relative max-w-[560px] w-full mx-auto flex-1 flex flex-col px-5 pb-safe">
          <div className="flex items-center justify-between pt-4">
            <div className="text-sm font-bold uppercase tracking-wider text-acc">{over ? 'A por la siguiente' : 'Descanso'}</div>
            <button
              type="button"
              aria-label="Minimizar el descanso"
              onClick={() => setCompact(true)}
              className="h-10 px-4 rounded-full bg-surface-2 border border-line text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <ChevronDown className="w-4 h-4" /> Minimizar
            </button>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center gap-6 min-h-0">
            <div className="relative w-[min(82vw,340px)] aspect-square">
              <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
                <circle cx="100" cy="100" r={R} fill="none" stroke="var(--surface-2)" strokeWidth="12" />
                <circle
                  cx="100"
                  cy="100"
                  r={R}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  strokeDashoffset={C * (1 - frac)}
                  style={{ transition: 'stroke-dashoffset .2s linear' }}
                />
              </svg>
              <output role="timer" aria-live="off" className={`absolute inset-0 grid place-items-center font-display font-bold tabular-nums leading-none text-[clamp(72px,24vw,120px)] ${over ? 'text-acc' : ''}`}>
                {time}
              </output>
            </div>
            <div className="text-center max-w-sm">
              <div className="text-xs font-bold uppercase tracking-wider text-muted">Siguiente</div>
              <p className="text-lg font-semibold mt-1 text-balance">{rest.label}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pb-4">
            <button type="button" onClick={() => adjustRest(-15)} className="h-16 rounded-2xl bg-surface-2 font-bold text-xl">
              −15 s
            </button>
            <button type="button" onClick={() => adjustRest(15)} className="h-16 rounded-2xl bg-surface-2 font-bold text-xl">
              +15 s
            </button>
            <button type="button" onClick={skipRest} className="col-span-2 h-16 rounded-full bg-accent text-accent-ink font-extrabold text-xl">
              {over ? 'Continuar' : 'Saltar descanso'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const C = 2 * Math.PI * 46;
  return (
    <>
      {over && <div aria-hidden="true" className="fixed inset-0 z-[44] pointer-events-none rest-flash" />}
      <div className="fixed left-0 right-0 bottom-0 z-[45] pb-safe px-3 pointer-events-none">
        <div
          className="pointer-events-auto max-w-[540px] mx-auto rounded-[28px] border border-line bg-surface/95 backdrop-blur-xl shadow-2xl p-4 grid grid-cols-[104px_1fr] gap-4 items-center animate-sheet"
          role="timer"
          aria-label="Descanso"
        >
          <button type="button" onClick={() => setCompact(false)} aria-label="Ver el descanso a pantalla completa" className="relative w-[104px] h-[104px]">
            <svg width="104" height="104" viewBox="0 0 104 104" className="-rotate-90">
              <circle cx="52" cy="52" r="46" fill="none" stroke="var(--surface-2)" strokeWidth="9" />
              <circle
                cx="52"
                cy="52"
                r="46"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - frac)}
                style={{ transition: 'stroke-dashoffset .2s linear' }}
              />
            </svg>
            <output className={`absolute inset-0 grid place-items-center font-display text-[32px] font-bold tabular-nums ${over ? 'text-acc' : ''}`}>{time}</output>
          </button>
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-acc">{over ? 'A por la siguiente' : 'Descanso'}</div>
              <button type="button" onClick={() => setCompact(false)} aria-label="Pantalla completa" className="w-8 h-8 -mr-1 rounded-full grid place-items-center text-muted">
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-muted mt-1 mb-3 line-clamp-2">{rest.label}</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => adjustRest(-15)} className="flex-1 h-10 rounded-xl bg-surface-2 font-bold text-sm">
                −15 s
              </button>
              <button type="button" onClick={() => adjustRest(15)} className="flex-1 h-10 rounded-xl bg-surface-2 font-bold text-sm">
                +15 s
              </button>
              <button type="button" onClick={skipRest} className="flex-1 h-10 rounded-xl bg-accent text-accent-ink font-bold text-sm">
                Saltar
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
