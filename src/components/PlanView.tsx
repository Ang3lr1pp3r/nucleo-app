import { ArrowRight, Check, RefreshCw, Trash2, Target, Flame } from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import { PLAN_CATALOG } from '../data/programs';
import { DayProgram, EquipmentType, PlanId } from '../types';

interface PlanViewProps {
  activePlanId: PlanId;
  onSelectPlan: (planId: PlanId) => void;
  programs: DayProgram[];
  weeklyCheckins: Record<string, 'done' | 'active' | 'pending'>;
  onCycleDayCheckin: (dayKey: string) => void;
  challengeCompletedDays: number[];
  onToggleChallengeDay: (dayNum: number) => void;
  onResetChallengeDays: () => void;
  onStartDay: (dayId: string) => void;
  onRemoveExerciseFromProgram: (dayId: string, exerciseId: string) => void;
  onResetPrograms: () => void;
}

const WEEK_DAYS_BASE = [
  { key: 'lun', label: 'Lun', suggested: 'Día 1: Kettlebell' },
  { key: 'mar', label: 'Mar', suggested: 'Día 2: Mancuernas' },
  { key: 'mie', label: 'Mié', suggested: '10k pasos / Zona 2' },
  { key: 'jue', label: 'Jue', suggested: 'Día 3: Máquinas' },
  { key: 'vie', label: 'Vie', suggested: 'Día 4: Full Body' },
  { key: 'sab', label: 'Sáb', suggested: 'Día 5/6 Hipertrofia' },
  { key: 'dom', label: 'Dom', suggested: 'Descanso' }
];

const WEEK_DAYS_RECOMP = [
  { key: 'lun', label: 'Lun', suggested: 'Día 1: Torso Base' },
  { key: 'mar', label: 'Mar', suggested: 'Día 2: Pierna + Core' },
  { key: 'mie', label: 'Mié', suggested: '9k pasos (NEAT)' },
  { key: 'jue', label: 'Jue', suggested: 'Día 3: Full Body' },
  { key: 'vie', label: 'Vie', suggested: 'Día 4: KB + Abdomen' },
  { key: 'sab', label: 'Sáb', suggested: 'Caminata / Movilidad' },
  { key: 'dom', label: 'Dom', suggested: 'Descanso total' }
];

const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  kettlebell: 'Kettlebell',
  mancuernas: 'Mancuernas',
  maquinas: 'Máquinas',
  barra: 'Barra y discos'
};

export function PlanView({
  activePlanId,
  onSelectPlan,
  programs,
  weeklyCheckins,
  onCycleDayCheckin,
  challengeCompletedDays,
  onToggleChallengeDay,
  onResetChallengeDays,
  onStartDay,
  onRemoveExerciseFromProgram,
  onResetPrograms
}: PlanViewProps) {
  const completedCount = Object.values(weeklyCheckins).filter((s) => s !== 'pending').length;
  const activePlan = PLAN_CATALOG.find((p) => p.id === activePlanId) || PLAN_CATALOG[0];
  const weekDays = activePlanId === 'base-6' ? WEEK_DAYS_BASE : WEEK_DAYS_RECOMP;

  const challengeSet = new Set(challengeCompletedDays);
  const challengeCount = challengeCompletedDays.length;
  const challengePercent = Math.round((challengeCount / 60) * 100);
  const nextChallengeDay = Array.from({ length: 60 }, (_, i) => i + 1).find(
    (d) => !challengeSet.has(d)
  );

  return (
    <div className="space-y-8">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Plan de Entrenamiento y Reto 60 Días
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-3xl">
            Elige entre el programa paso a paso de <strong>60 días para recomposición corporal</strong>{' '}
            (bajar grasa abdominal y ganar músculo desde 0) o el split avanzado de 6 días.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetPrograms}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer min-h-[40px]"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Restaurar rutinas base</span>
        </button>
      </section>

      {/* Plan Switcher */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Elige tu programa activo en Entrenar
            </h2>
            <p className="text-xs text-slate-500">
              Al seleccionar una fase o plan, la pestaña Entrenar cargará automáticamente esas rutinas.
            </p>
          </div>
          <span className="text-xs font-mono text-rose-700 font-semibold">
            Activo: {activePlan.name}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLAN_CATALOG.map((plan) => {
            const isSelected = plan.id === activePlanId;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => onSelectPlan(plan.id)}
                className={`text-left p-5 rounded-xl border transition-colors flex flex-col justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-slate-50/70 border-slate-200 text-slate-900 hover:border-slate-400'
                }`}
              >
                <div className="space-y-1.5">
                  <div
                    className={`text-[11px] font-mono font-semibold ${
                      isSelected ? 'text-rose-300' : 'text-rose-600'
                    }`}
                  >
                    {plan.badge} · {plan.programs.length} días/ciclo
                  </div>
                  <div className="font-display text-base font-bold leading-snug">{plan.name}</div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isSelected ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {plan.summary}
                  </p>
                </div>
                <div
                  className={`pt-3 border-t text-xs font-semibold flex items-center justify-between ${
                    isSelected
                      ? 'border-slate-800 text-white'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  <span>{plan.frequencyLabel}</span>
                  <span>{isSelected ? 'Seleccionado' : 'Activar'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 60-Day Recomposition Tracker & Milestones */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-rose-600" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-slate-900">
                Reto 60 Días: Adiós Gordiflaco · Músculo desde 0
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-3xl">
              En 60 días puedes lograr una recomposición visible: al empezar desde 0, tu cuerpo
              responde muy rápido a la fuerza construyendo hombros, espalda y piernas mientras un
              déficit suave (-250 kcal) + 9,000 pasos diarios reduce el volumen abdominal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {nextChallengeDay && (
              <button
                type="button"
                onClick={() => onToggleChallengeDay(nextChallengeDay)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors cursor-pointer min-h-[40px]"
              >
                <Flame className="w-4 h-4" aria-hidden="true" />
                <span>Completar Día {nextChallengeDay}</span>
              </button>
            )}
            {challengeCount > 0 && (
              <button
                type="button"
                onClick={onResetChallengeDays}
                className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-rose-600 border border-slate-200 rounded-lg cursor-pointer min-h-[40px]"
              >
                Reiniciar 60 días
              </button>
            )}
          </div>
        </div>

        {/* 60-Day Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-slate-700">Progreso acumulado del reto</span>
            <span className="font-mono tabular-nums text-slate-700 font-semibold">
              {challengeCount}/60 días ({challengePercent}%)
            </span>
          </div>
          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-rose-600 transition-all duration-200"
              style={{ width: `${challengePercent}%` }}
            />
          </div>
        </div>

        {/* Phase 1 & Phase 2 Clickable 60-Day Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Fase 1 · Días 1 al 30 (Base Muscular y Técnica)
                </h3>
                <p className="text-xs text-slate-500">
                  Aprende técnica en máquinas/mancuernas, sube fuerza cada semana y deshincha abdomen.
                </p>
              </div>
              {activePlanId !== 'recomp-60-p1' && (
                <button
                  type="button"
                  onClick={() => onSelectPlan('recomp-60-p1')}
                  className="text-xs font-semibold text-rose-700 hover:text-rose-800 whitespace-nowrap cursor-pointer"
                >
                  Usar Fase 1
                </button>
              )}
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
              {Array.from({ length: 30 }, (_, idx) => {
                const dayNum = idx + 1;
                const done = challengeSet.has(dayNum);
                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => onToggleChallengeDay(dayNum)}
                    aria-label={`Día ${dayNum} del reto: ${done ? 'completado' : 'pendiente'}`}
                    className={`h-9 rounded-lg border text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                      done
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-400'
                    }`}
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Fase 2 · Días 31 al 60 (Definición y Densidad)
                </h3>
                <p className="text-xs text-slate-500">
                  Aumenta carga e intensidad metabólica con kettlebells y poleas para definir cintura.
                </p>
              </div>
              {activePlanId !== 'recomp-60-p2' && (
                <button
                  type="button"
                  onClick={() => onSelectPlan('recomp-60-p2')}
                  className="text-xs font-semibold text-rose-700 hover:text-rose-800 whitespace-nowrap cursor-pointer"
                >
                  Usar Fase 2
                </button>
              )}
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
              {Array.from({ length: 30 }, (_, idx) => {
                const dayNum = idx + 31;
                const done = challengeSet.has(dayNum);
                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => onToggleChallengeDay(dayNum)}
                    aria-label={`Día ${dayNum} del reto: ${done ? 'completado' : 'pendiente'}`}
                    className={`h-9 rounded-lg border text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                      done
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-400'
                    }`}
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 60-Day Realistic Milestones */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
          <div className="space-y-1">
            <div className="text-xs font-mono font-semibold text-rose-600">Días 1–15</div>
            <h4 className="font-display text-sm font-bold text-slate-900">Adaptación desde 0</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Prioriza técnica limpia sin llegar al fallo extremo. Baja la inflamación abdominal al
              ordenar proteína, agua y pasos.
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-mono font-semibold text-rose-600">Días 16–30</div>
            <h4 className="font-display text-sm font-bold text-slate-900">Primer músculo visible</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Subes pesos en press, jalón y sentadilla goblet. La espalda y hombros dan mejor forma
              mientras baja 1–2 cm la cintura.
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-mono font-semibold text-rose-600">Días 31–45</div>
            <h4 className="font-display text-sm font-bold text-slate-900">Salto a Fase 2</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Cambia a la Fase 2 para añadir circuitos de kettlebell, más volumen en torso/pierna y
              remates HIIT tras las pesas.
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-mono font-semibold text-rose-600">Días 46–60</div>
            <h4 className="font-display text-sm font-bold text-slate-900">Definición y firmeza</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Con 8 semanas constantes verás menor volumen en abdomen bajo, mejor postura y mayor
              tono muscular en brazos, pecho y piernas.
            </p>
          </div>
        </div>
      </section>

      {/* Weekly Adherence Strip */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Cumplimiento de esta semana
            </h2>
            <p className="text-xs text-slate-500">
              Pulsa cada día para alternar entre Pendiente, Entreno realizado o Día activo (pasos).
            </p>
          </div>
          <div className="font-mono text-sm font-semibold tabular-nums text-slate-900">
            {completedCount}/7 días cumplidos
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {weekDays.map((d) => {
            const state = weeklyCheckins[d.key] || 'pending';
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => onCycleDayCheckin(d.key)}
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer min-h-[88px] flex flex-col justify-between ${
                  state === 'done'
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : state === 'active'
                      ? 'bg-emerald-50 border-emerald-300 text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold">{d.label}</span>
                  {state !== 'pending' && (
                    <Check
                      className={`w-4 h-4 ${state === 'done' ? 'text-rose-400' : 'text-emerald-600'}`}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div>
                  <div
                    className={`text-[11px] font-medium ${
                      state === 'done' ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {d.suggested}
                  </div>
                  <div
                    className={`text-[11px] font-semibold mt-0.5 ${
                      state === 'done'
                        ? 'text-rose-300'
                        : state === 'active'
                          ? 'text-emerald-700'
                          : 'text-slate-400'
                    }`}
                  >
                    {state === 'done'
                      ? 'Entrenado'
                      : state === 'active'
                        ? 'Pasos / Activo'
                        : 'Pendiente'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Split Day Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {programs.map((prog) => (
          <article
            key={prog.id}
            className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-rose-600">
                  Día {prog.dayNumber}
                </span>
                <span className="font-mono tabular-nums">
                  ~{prog.estimatedMinutes} min · ~{prog.estimatedKcal} kcal
                </span>
              </div>

              <h2 className="font-display text-xl font-bold text-slate-900 mt-1">
                {prog.title}
              </h2>
              <p className="text-sm text-slate-600 mt-1">{prog.subtitle}</p>

              <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
                {prog.exerciseIds.map((exId, idx) => {
                  const ex = EXERCISES.find((e) => e.id === exId);
                  if (!ex) return null;
                  return (
                    <li
                      key={`${prog.id}-${exId}-${idx}`}
                      className="py-2.5 flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 truncate">{ex.name}</div>
                        <div className="text-xs text-slate-500">
                          {EQUIPMENT_LABELS[ex.equipment]} · {ex.defaultSets}×{ex.defaultReps}
                        </div>
                      </div>
                      {prog.exerciseIds.length > 2 && (
                        <button
                          type="button"
                          onClick={() => onRemoveExerciseFromProgram(prog.id, exId)}
                          aria-label={`Quitar ${ex.name} del Día ${prog.dayNumber}`}
                          className="text-slate-400 hover:text-rose-600 p-1.5 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onStartDay(prog.id)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-colors cursor-pointer min-h-[44px]"
            >
              <span>Entrenar Día {prog.dayNumber}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </article>
        ))}
      </section>

      {/* 4 Evidence-Based Principles for Skinny-Fat Recomposition */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Cómo dejar de ser gordiflaco y ganar músculo desde 0
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            El error clásico es hacer dietas extremas o solo cardio. Para cambiar tu composición corporal en 60 días aplica estas 4 reglas:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
          <div className="space-y-1.5">
            <h3 className="font-display text-base font-bold text-slate-900">
              01. Déficit suave (-250 kcal) y proteína alta (2 g/kg)
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Si recortas demasiadas calorías no construirás músculo. Usa el modo{' '}
              <strong>Recomp. (-250 kcal)</strong> en la pestaña Progreso y asegura ~1.8–2.0 g de
              proteína por kilo de peso al día.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-base font-bold text-slate-900">
              02. Sobrecarga progresiva antes que fatiga sin sentido
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Anota tus pesos en <strong>Entrenar</strong> e intenta subir 1 repetición o 1–2.5 kg
              cada 1–2 semanas. Ese estímulo es lo que obliga al cuerpo a fabricar músculo nuevo.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-base font-bold text-slate-900">
              03. Prioriza hombros, espalda y pierna + core con carga
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Ensanchar dorsales y hombros cambia la silueta rápidamente y hace que la cintura se
              vea más estrecha mientras fortaleces el abdomen con Pallof Press y poleas.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-base font-bold text-slate-900">
              04. 8,500–10,000 pasos diarios y 7–8 h de sueño
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Caminar fuera del gimnasio quema grasa abdominal sin interferir con la recuperación
              muscular de tus pesas. Dormir bien regula el cortisol y mejora la síntesis proteica.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
