import { useState } from 'react';
import { CalendarRange, ChevronDown, ChevronUp, Flame, FolderOpen, MoreHorizontal, Play, Plus, RefreshCw, Settings2, SlidersHorizontal, Timer, TrendingDown, TrendingUp } from 'lucide-react';
import { EXERCISE_BY_ID, GROUP_LABELS } from '../data/catalog';
import { HIIT_PRESETS } from '../data/programs';
import { WARMUPS_BY_KEY } from '../data/warmups';
import { DAY_TYPES, estimateMinutes, groupsOfDay } from '../lib/generator';
import { WEEK_INFO, setsForWeek, weekFactor, weightForWeek } from '../lib/progression';
import { suggestNext } from '../lib/overload';
import { useStore } from '../state/store';
import { AddExerciseSheet, ExerciseDetailSheet, ItemEditorSheet, SwapSheet } from './ExerciseSheets';
import { ExerciseThumb, MuscleFigure } from './MuscleFigure';
import { PlanSettingsSheet } from './PlanSettingsSheet';
import { DayTypeSheet, WeekOrganizerSheet } from './WeekSheets';
import { OptionRow, RoundButton, SectionTitle, Sheet, fmtNum } from './ui';

export function TrainView({
  onOpenHiit,
  onOpenSettings,
  onStart
}: {
  onOpenHiit: (presetId?: string) => void;
  onOpenSettings: () => void;
  onStart: (dayId: string) => void;
}) {
  const store = useStore();
  const { plan, week, setWeek, selectedDay: day, setSelectedDayId, settings, session, workouts } = store;
  const [planOpen, setPlanOpen] = useState(false);
  const [weekOpen, setWeekOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editUid, setEditUid] = useState<string | null>(null);
  const [swapUid, setSwapUid] = useState<string | null>(null);
  const [techId, setTechId] = useState<string | null>(null);
  const [warmupOpen, setWarmupOpen] = useState(false);
  const [dayTypeOpen, setDayTypeOpen] = useState(false);
  const [organizerOpen, setOrganizerOpen] = useState(false);

  if (!day) {
    return (
      <div className="text-center py-20">
        <p className="text-muted mb-4">Tu plan no tiene días todavía.</p>
        <button type="button" className="font-bold text-acc" onClick={() => setPlanOpen(true)}>
          Configurar plan
        </button>
        <PlanSettingsSheet open={planOpen} onClose={() => setPlanOpen(false)} />
      </div>
    );
  }

  const groups = groupsOfDay(day);
  const showWarmup = plan.source === 'plantilla' || settings.warmup;
  const warm = WARMUPS_BY_KEY[day.warmupKey];
  const finisher = day.finisherPresetId ? HIIT_PRESETS.find((p) => p.id === day.finisherPresetId) : undefined;
  const editIndex = day.items.findIndex((i) => i.uid === editUid);
  const editItem = editIndex >= 0 ? day.items[editIndex] : null;
  const swapItem = day.items.find((i) => i.uid === swapUid) ?? null;
  const dayIndex = plan.days.findIndex((d) => d.id === day.id);

  return (
    <div>
      {/* Barra superior */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setWeekOpen(true)}
          className="flex-1 min-w-0 h-12 px-4 rounded-full bg-surface-2 border border-line flex items-center gap-2 font-semibold"
        >
          <FolderOpen className="w-5 h-5 shrink-0 text-muted" />
          <span className="flex-1 text-left truncate">
            {plan.name} · Semana {week}
          </span>
          <ChevronDown className="w-4 h-4 shrink-0" />
        </button>
        <RoundButton label="Ajustes del plan" onClick={() => setPlanOpen(true)}>
          <SlidersHorizontal className="w-5 h-5" />
        </RoundButton>
        <RoundButton label="Temporizador HIIT" onClick={() => onOpenHiit()}>
          <Timer className="w-5 h-5" />
        </RoundButton>
        <RoundButton label="Ajustes de la app" onClick={onOpenSettings}>
          <Settings2 className="w-5 h-5" />
        </RoundButton>
      </div>

      {/* Días */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 mt-4 pb-1" role="tablist" aria-label="Días del plan">
        <button
          type="button"
          aria-label="Añadir ejercicio a este día"
          onClick={() => setAddOpen(true)}
          className="shrink-0 w-11 h-11 rounded-full bg-surface-2 border border-line grid place-items-center"
        >
          <Plus className="w-5 h-5" />
        </button>
        {plan.days.map((d, i) => {
          const on = d.id === day.id;
          return (
            <button
              key={d.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setSelectedDayId(d.id)}
              className={`shrink-0 h-11 px-4 rounded-full border font-semibold ${
                on ? 'bg-accent-soft border-accent text-acc' : 'bg-surface-2 border-line'
              }`}
            >
              Día {i + 1}
            </button>
          );
        })}
      </div>

      {/* Título del día */}
      <div className="mt-5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-bold uppercase tracking-wider text-acc">Día {dayIndex + 1}</div>
          <h1 className="font-display text-[32px] leading-[1.02] font-bold mt-1">{day.title}</h1>
        </div>
        <div className="text-right text-sm text-muted shrink-0 tabular-nums">
          ~{estimateMinutes(day, week, showWarmup)} min
          <br />
          {day.items.length} ejercicios
        </div>
      </div>
      {day.subtitle && <p className="text-sm text-muted mt-2">{day.subtitle}</p>}
      <div className="flex flex-wrap gap-2 mt-3">
        <button
          type="button"
          onClick={() => setDayTypeOpen(true)}
          className="h-9 px-3.5 rounded-full bg-surface-2 border border-line text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <RefreshCw className="w-4 h-4 text-acc" />
          {day.type && day.type in DAY_TYPES ? `${DAY_TYPES[day.type as keyof typeof DAY_TYPES].label} · cambiar` : 'Cambiar tipo de día'}
        </button>
        <button
          type="button"
          onClick={() => setOrganizerOpen(true)}
          className="h-9 px-3.5 rounded-full bg-surface-2 border border-line text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <CalendarRange className="w-4 h-4 text-acc" /> Organizar semana
        </button>
        {day.previous && <span className="h-9 px-3 rounded-full bg-accent-soft text-acc text-xs font-bold inline-flex items-center">Cambiado · antes {day.previous.title}</span>}
      </div>

      {week > 1 && (
        <div className="mt-4 flex gap-3 items-start rounded-2xl bg-accent-soft px-4 py-3 text-sm">
          <TrendingUp className="w-5 h-5 text-acc shrink-0 mt-0.5" />
          <p className="text-muted">
            {week >= 4 ? (
              <>
                <b className="text-acc">Semana de descarga.</b> Una serie menos y 10 % menos de carga para recuperar.
              </>
            ) : (
              <>
                <b className="text-acc">+{fmtNum((weekFactor(week) - 1) * 100)} % de carga</b> respecto a la semana 1, ya aplicado.
              </>
            )}
          </p>
        </div>
      )}

      {/* Músculos */}
      {groups.length > 0 && (
        <>
          <SectionTitle>Músculos del día</SectionTitle>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4">
            {groups.map((g) => (
              <div key={g} className="shrink-0 flex items-center gap-2.5 pr-4 pl-1.5 py-1.5 rounded-2xl bg-surface">
                <div className="w-12 h-12 rounded-xl bg-surface-2 grid place-items-center">
                  <MuscleFigure groups={g} className="w-[86%] h-auto" />
                </div>
                <span className="font-semibold text-sm">{GROUP_LABELS[g]}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Calentamiento */}
      {showWarmup && warm && (
        <div className="mt-6 rounded-[22px] bg-surface overflow-hidden">
          <button type="button" onClick={() => setWarmupOpen((v) => !v)} className="w-full flex items-center gap-3 p-4 text-left" aria-expanded={warmupOpen}>
            <span className="w-11 h-11 rounded-[14px] bg-accent-soft text-acc grid place-items-center shrink-0">
              <Flame className="w-5 h-5" />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block font-semibold">Calentamiento · {warm.label}</span>
              <span className="block text-sm text-muted">{warm.drills.length} ejercicios · unos 6 min</span>
            </span>
            {warmupOpen ? <ChevronUp className="w-5 h-5 text-muted" /> : <ChevronDown className="w-5 h-5 text-muted" />}
          </button>
          {warmupOpen && (
            <ol className="px-4 pb-4 space-y-3">
              {warm.drills.map((d) => (
                <li key={d.id} className="text-sm">
                  <div className="font-semibold">
                    {d.name} <span className="text-acc font-bold">· {d.durationOrReps}</span>
                  </div>
                  <p className="text-muted">{d.instruction}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {/* Ejercicios */}
      <SectionTitle
        right={
          <button type="button" className="text-sm font-bold text-acc" onClick={() => setAddOpen(true)}>
            + Añadir
          </button>
        }
      >
        {day.items.length} ejercicios
      </SectionTitle>
      <ul className="divide-y divide-line">
        {day.items.map((it) => {
          const e = EXERCISE_BY_ID[it.exerciseId];
          if (!e) return null;
          const kg = weightForWeek(it, week, e.equipment);
          const sets = setsForWeek(it.sets, week);
          const sug = week < 4 ? suggestNext(e, workouts, it.reps) : null;
          const up = sug && sug.action !== 'mantener' && Math.abs(sug.weightKg - kg) >= 0.01 && !(sug.action === 'subir' && kg >= sug.weightKg) ? sug : null;
          return (
            <li key={it.uid} className="flex items-center gap-3 py-2.5">
              <button type="button" onClick={() => setTechId(e.id)} className="flex-1 min-w-0 flex items-center gap-3 text-left">
                <ExerciseThumb group={e.group} exerciseId={e.id} />
                <span className="min-w-0">
                  <span className="block font-semibold truncate">{e.name}</span>
                  <span className="block text-sm text-muted tabular-nums">
                    <b className="text-text font-semibold">{it.method === 'm37' ? `3/7 × ${sets} ${sets === 1 ? 'bloque' : 'bloques'}` : `${sets} × ${it.reps}`}</b>
                    {kg > 0 ? ` · ${fmtNum(kg)} kg` : ''} · {it.restSec} s
                  </span>
                  {up && (
                    <span className={`inline-flex items-center gap-1 mt-0.5 text-xs font-bold ${up.action === 'subir' ? 'text-acc' : 'text-danger'}`}>
                      {up.action === 'subir' ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                      {up.action === 'subir' ? 'Toca subir' : 'Conviene bajar'} a {fmtNum(up.weightKg)} kg
                    </span>
                  )}
                </span>
              </button>
              <button
                type="button"
                aria-label={`Editar ${e.name}`}
                onClick={() => setEditUid(it.uid)}
                className="w-10 h-10 shrink-0 rounded-full grid place-items-center text-muted hover:bg-surface-2"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </li>
          );
        })}
      </ul>
      {day.items.length === 0 && (
        <p className="text-center text-muted py-6">
          Este día no tiene ejercicios.{' '}
          <button type="button" className="font-bold text-acc" onClick={() => setAddOpen(true)}>
            Añadir uno
          </button>
        </p>
      )}

      {/* Finisher */}
      {finisher && (
        <div className="mt-5 rounded-[22px] bg-accent-soft p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-acc">Finisher metabólico</div>
          <div className="font-display text-2xl font-bold mt-1">{finisher.name}</div>
          <p className="text-sm text-muted mt-1">{finisher.description}</p>
          <button
            type="button"
            onClick={() => onOpenHiit(finisher.id)}
            className="mt-3 h-10 px-4 rounded-full bg-surface font-bold text-sm inline-flex items-center gap-2"
          >
            <Timer className="w-4 h-4" /> Abrir temporizador
          </button>
        </div>
      )}

      {/* Botón principal */}
      <div className="fixed left-0 right-0 bottom-[96px] z-20 pointer-events-none pb-[var(--safe-area-inset-bottom,env(safe-area-inset-bottom))]">
        <div className="max-w-[560px] mx-auto px-4">
          <button
            type="button"
            onClick={() => onStart(day.id)}
            className="pointer-events-auto w-full h-14 rounded-full bg-accent text-accent-ink font-extrabold text-[17px] flex items-center justify-center gap-2 shadow-accent active:scale-[0.99]"
            data-start-session
          >
            <Play className="w-5 h-5 fill-current" />
            {session ? 'Continuar entrenamiento' : 'Empezar entrenamiento'}
          </button>
        </div>
      </div>

      {/* Hojas */}
      <PlanSettingsSheet open={planOpen} onClose={() => setPlanOpen(false)} />
      <AddExerciseSheet dayId={day.id} open={addOpen} onClose={() => setAddOpen(false)} />
      <ItemEditorSheet
        dayId={day.id}
        item={swapUid ? null : editItem}
        index={editIndex}
        count={day.items.length}
        onClose={() => setEditUid(null)}
        onSwap={() => setSwapUid(editUid)}
        onTechnique={() => editItem && setTechId(editItem.exerciseId)}
      />
      <SwapSheet
        dayId={day.id}
        item={swapItem}
        excludeIds={day.items.map((i) => i.exerciseId)}
        onClose={() => {
          setSwapUid(null);
          setEditUid(null);
        }}
      />
      <ExerciseDetailSheet exerciseId={techId} onClose={() => setTechId(null)} />
      <Sheet open={weekOpen} onClose={() => setWeekOpen(false)} title={plan.name} subtitle="Ciclo de 4 semanas con progresión">
        <div className="space-y-2.5">
          {WEEK_INFO.map((w) => (
            <OptionRow
              key={w.week}
              selected={week === w.week}
              onClick={() => {
                setWeek(w.week);
                setWeekOpen(false);
              }}
              title={w.label}
              hint={w.hint}
            />
          ))}
        </div>
        <button
          type="button"
          className="w-full mt-4 h-12 rounded-2xl bg-surface-2 font-semibold"
          onClick={() => {
            setWeekOpen(false);
            setPlanOpen(true);
          }}
        >
          Cambiar de plan o ajustarlo
        </button>
        <button
          type="button"
          className="w-full mt-2 h-12 rounded-2xl bg-surface-2 font-semibold inline-flex items-center justify-center gap-2"
          onClick={() => {
            setWeekOpen(false);
            setOrganizerOpen(true);
          }}
        >
          <CalendarRange className="w-4 h-4" /> Organizar la semana
        </button>
      </Sheet>
      <DayTypeSheet
        dayId={dayTypeOpen ? day.id : null}
        onClose={() => setDayTypeOpen(false)}
        onOrganizeWeek={() => {
          setDayTypeOpen(false);
          setOrganizerOpen(true);
        }}
      />
      <WeekOrganizerSheet open={organizerOpen} onClose={() => setOrganizerOpen(false)} />
    </div>
  );
}
