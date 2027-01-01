import { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { EXERCISE_BY_ID, FOCUS_GROUPS, GROUP_LABELS } from '../data/catalog';
import { setsForWeek } from '../lib/progression';
import { repsForOneRm } from '../lib/reps';
import { useStore } from '../state/store';
import { localISO } from '../lib/dates';
import { CompletedWorkout, MuscleGroup } from '../types';
import { Bars } from './charts';
import { ExerciseThumb } from './MuscleFigure';
import { Card, PageTitle, PrimaryButton, SectionTitle, Tag, fmtNum } from './ui';

function parseDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}
function startOfWeek(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}
function e1rm(kg: number, reps: string) {
  const r = repsForOneRm(reps);
  if (!r || kg <= 0) return 0;
  return r === 1 ? kg : kg * (1 + r / 30);
}

export function ProgressView({ onGoTrain }: { onGoTrain: () => void }) {
  const { workouts, setWorkouts, measurements, deficit, plan, week, challengeDays, setChallengeDays } = useStore();
  const [openId, setOpenId] = useState<string | null>(null);
  const today = new Date();
  const weekStart = startOfWeek(today);

  const stats = useMemo(() => {
    const bw = [...measurements].sort((a, b) => a.date.localeCompare(b.date)).at(-1)?.weightKg ?? deficit.weightKg;
    // Mejor 1RM estimado por grupo (solo multiarticulares)
    const bestBy: Partial<Record<MuscleGroup, number>> = {};
    const bestEx: Record<string, { kg: number; reps: string; date: string; before: number }> = {};
    const monthAgo = localISO(new Date(today.getTime() - 30 * 864e5));
    [...workouts].sort((a, b) => a.date.localeCompare(b.date)).forEach((w) =>
      (w.exercises ?? []).forEach((ex) => {
        const e = EXERCISE_BY_ID[ex.exerciseId];
        ex.sets.forEach((s) => {
          const kg = Number(s.weightKg) || 0;
          if (e?.compound) bestBy[e.group] = Math.max(bestBy[e.group] ?? 0, e1rm(kg, s.reps));
          if (kg <= 0) return;
          const cur = bestEx[ex.exerciseId] ?? { kg: 0, reps: s.reps, date: w.date, before: 0 };
          if (w.date < monthAgo) cur.before = Math.max(cur.before, kg);
          if (kg > cur.kg) Object.assign(cur, { kg, reps: s.reps, date: w.date });
          bestEx[ex.exerciseId] = cur;
        });
      })
    );
    const parts = (['pecho', 'espalda', 'piernas'] as MuscleGroup[]).map((g) => bestBy[g] ?? 0);
    const index = parts.every((p) => p > 0) ? Math.round((parts.reduce((t, p) => t + p, 0) / bw) * 100) : 0;

    const weeks: number[] = [];
    const labels: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const ws = new Date(weekStart);
      ws.setDate(ws.getDate() - i * 7);
      const we = new Date(ws);
      we.setDate(we.getDate() + 7);
      weeks.push(workouts.filter((w) => parseDate(w.date) >= ws && parseDate(w.date) < we).reduce((t, w) => t + w.totalVolumeKg, 0));
      labels.push(i === 0 ? 'Esta' : `S-${i}`);
    }

    const thisWeek = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return workouts.some((w) => w.date === iso);
    });

    let streak = 0;
    for (let i = 0; i < 52; i++) {
      const ws = new Date(weekStart);
      ws.setDate(ws.getDate() - i * 7);
      const we = new Date(ws);
      we.setDate(we.getDate() + 7);
      const has = workouts.some((w) => parseDate(w.date) >= ws && parseDate(w.date) < we);
      if (has) streak += 1;
      else if (i > 0) break;
    }

    const records = Object.entries(bestEx)
      .sort((a, b) => b[1].date.localeCompare(a[1].date))
      .slice(0, 8);

    return { index, weeks, labels, thisWeek, streak, records, bw };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workouts, measurements, deficit.weightKg]);

  const weeklySets = useMemo(() => {
    const out: Partial<Record<MuscleGroup, number>> = {};
    plan.days.forEach((d) =>
      d.items.forEach((it) => {
        const g = EXERCISE_BY_ID[it.exerciseId]?.group;
        // Un bloque del 3/7 cuenta como unas 2 series efectivas.
        if (g && g !== 'cuerpo') out[g] = (out[g] ?? 0) + setsForWeek(it.sets, week) * (it.method === 'm37' ? 2 : 1);
      })
    );
    return out;
  }, [plan, week]);

  const lvl = stats.index < 200 ? 'Inicial' : stats.index < 300 ? 'Intermedio' : 'Avanzado';
  const C = 2 * Math.PI * 40;
  const done = stats.thisWeek.filter(Boolean).length;
  const isChallenge = plan.source === 'plantilla' && plan.templateId?.startsWith('recomp-60');
  const recent = [...workouts].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 10);

  return (
    <div>
      <PageTitle>Progreso</PageTitle>

      {workouts.length === 0 && (
        <Card className="text-center py-8 mb-3">
          <h2 className="font-display text-2xl font-bold">Aún no hay entrenamientos</h2>
          <p className="text-sm text-muted mt-1 max-w-xs mx-auto">Completa tu primera sesión para ver tu fuerza, volumen y mejores marcas.</p>
          <div className="max-w-xs mx-auto mt-5">
            <PrimaryButton onClick={onGoTrain}>Ir a entrenar</PrimaryButton>
          </div>
        </Card>
      )}

      {workouts.length > 0 && (
        <div className="space-y-3">
          <Card>
            <div className="flex items-center gap-4">
              <svg width="96" height="96" viewBox="0 0 104 104" role="img" aria-label={`Índice de fuerza ${stats.index || 'sin datos'}`} className="shrink-0">
                <circle cx="52" cy="52" r="40" fill="none" stroke="var(--surface-2)" strokeWidth="10" />
                <circle
                  cx="52"
                  cy="52"
                  r="40"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${(C * Math.min(1, stats.index / 400)).toFixed(1)} ${C.toFixed(1)}`}
                  transform="rotate(-90 52 52)"
                />
                <text x="52" y="60" textAnchor="middle" fill="var(--text)" style={{ font: '700 28px var(--font-display)' }}>
                  {stats.index || '—'}
                </text>
              </svg>
              <div className="min-w-0">
                {stats.index > 0 && <Tag accent>{lvl}</Tag>}
                <h2 className="font-display text-2xl font-bold mt-1">Índice de fuerza</h2>
                <p className="text-xs text-muted mt-0.5">
                  {stats.index > 0
                    ? 'Suma del mejor 1RM estimado en pecho, espalda y piernas ÷ peso corporal × 100.'
                    : 'Registra ejercicios multiarticulares de pecho, espalda y piernas para calcularlo.'}
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-muted">Esta semana</span>
              <span className="tabular-nums">
                {done} de {plan.days.length} · racha de {stats.streak} {stats.streak === 1 ? 'semana' : 'semanas'}
              </span>
            </div>
            <div className="flex justify-between mt-3">
              {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => {
                const isToday = i === (today.getDay() + 6) % 7;
                return (
                  <div key={d} className="flex flex-col items-center gap-1.5 text-xs font-semibold text-muted">
                    <span
                      className={`w-9 h-9 rounded-full grid place-items-center ${
                        stats.thisWeek[i] ? 'bg-accent text-accent-ink' : isToday ? 'border-2 border-acc' : 'border-2 border-dashed border-line'
                      }`}
                    >
                      {stats.thisWeek[i] && <Check className="w-4 h-4" strokeWidth={3} />}
                    </span>
                    {d}
                  </div>
                );
              })}
            </div>
          </Card>

          <SectionTitle right={<span className="text-xs text-muted">kg levantados por semana</span>}>Volumen</SectionTitle>
          <Card>
            <Bars values={stats.weeks} labels={stats.labels} format={(v) => (v >= 1000 ? `${fmtNum(v / 1000)}k` : String(Math.round(v)))} />
          </Card>

          {stats.records.length > 0 && (
            <>
              <SectionTitle right={<span className="text-xs text-muted">peso máximo</span>}>Mejores marcas</SectionTitle>
              <Card className="py-1">
                <ul className="divide-y divide-line">
                  {stats.records.map(([id, r]) => {
                    const e = EXERCISE_BY_ID[id];
                    const gain = r.before > 0 ? r.kg - r.before : 0;
                    return (
                      <li key={id} className="flex items-center gap-3 py-2.5">
                        <ExerciseThumb group={e?.group ?? 'cuerpo'} exerciseId={id} size={44} />
                        <span className="flex-1 min-w-0">
                          <span className="block font-semibold truncate">{e?.name ?? id}</span>
                          <span className="block text-xs text-muted">{r.reps} reps</span>
                        </span>
                        <span className="text-right font-bold tabular-nums">
                          {fmtNum(r.kg)} kg
                          {gain > 0 && <span className="block text-xs text-acc">+{fmtNum(gain)} kg en 30 días</span>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </>
          )}
        </div>
      )}

      <SectionTitle right={<span className="text-xs text-muted">según tu plan</span>}>Series por grupo</SectionTitle>
      <Card>
        {FOCUS_GROUPS.map((g) => {
          const v = weeklySets[g] ?? 0;
          const S = 24;
          return (
            <div key={g} className="grid grid-cols-[76px_1fr_28px] gap-3 items-center py-1.5 text-sm">
              <span>{GROUP_LABELS[g]}</span>
              <div className="relative h-2.5 rounded-full bg-surface-2">
                <div className="absolute -top-1 -bottom-1 border-x border-dashed border-dim" style={{ left: `${(10 / S) * 100}%`, width: `${(10 / S) * 100}%` }} />
                <div className={`absolute inset-y-0 left-0 rounded-full ${v >= 10 ? 'bg-accent' : 'bg-dim'}`} style={{ width: `${(Math.min(v, S) / S) * 100}%` }} />
              </div>
              <span className="text-right font-bold tabular-nums">{v}</span>
            </div>
          );
        })}
        <p className="text-xs text-muted mt-2">La franja punteada marca 10–20 series semanales, el rango que suele funcionar para ganar músculo.</p>
      </Card>

      {isChallenge && (
        <>
          <SectionTitle right={<span className="text-sm text-muted tabular-nums">{challengeDays.length} / 60</span>}>Reto 60 días</SectionTitle>
          <Card>
            <div className="grid grid-cols-10 gap-1.5">
              {Array.from({ length: 60 }, (_, i) => i + 1).map((n) => {
                const on = challengeDays.includes(n);
                return (
                  <button
                    key={n}
                    type="button"
                    aria-label={`Día ${n}${on ? ', completado' : ''}`}
                    aria-pressed={on}
                    onClick={() => setChallengeDays((prev) => (on ? prev.filter((d) => d !== n) : [...prev, n].sort((a, b) => a - b)))}
                    className={`aspect-square rounded-md text-[10px] font-bold tabular-nums ${
                      on ? 'bg-accent text-accent-ink' : n <= 30 ? 'bg-surface-2 text-muted' : 'bg-surface-2 text-dim'
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted mt-3">Días 1–30: fase 1 (técnica y base). Días 31–60: fase 2 (definición y densidad). Toca un día para marcarlo.</p>
          </Card>
        </>
      )}

      {recent.length > 0 && (
        <>
          <SectionTitle>Últimas sesiones</SectionTitle>
          <div className="space-y-2">
            {recent.map((w: CompletedWorkout) => {
              const open = openId === w.id;
              return (
                <Card key={w.id} className="p-0 overflow-hidden">
                  <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : w.id)} className="w-full flex items-center gap-3 p-4 text-left">
                    <span className="flex-1 min-w-0">
                      <span className="block font-semibold truncate">{w.dayTitle}</span>
                      <span className="block text-xs text-muted tabular-nums">
                        {parseDate(w.date).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })} · {w.durationMinutes} min · {w.setsCompleted} series ·{' '}
                        {fmtNum(w.totalVolumeKg / 1000)} t
                      </span>
                    </span>
                    {open ? <ChevronUp className="w-5 h-5 text-muted" /> : <ChevronDown className="w-5 h-5 text-muted" />}
                  </button>
                  {open && (
                    <div className="px-4 pb-4 text-sm">
                      <ul className="space-y-1.5">
                        {(w.exercises ?? []).map((ex) => (
                          <li key={ex.exerciseId}>
                            <span className="font-semibold">{ex.exerciseName}</span>
                            <span className="text-muted tabular-nums">
                              {' '}
                              · {ex.sets.map((s) => `${Number(s.weightKg) > 0 ? fmtNum(Number(s.weightKg)) + '×' : ''}${s.reps}`).join(', ')}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={() => setWorkouts((prev) => prev.filter((x) => x.id !== w.id))}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-danger"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Borrar sesión
                      </button>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
