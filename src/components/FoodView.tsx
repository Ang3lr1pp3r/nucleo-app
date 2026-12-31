import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, GlassWater, Minus, Plus, Scale, Settings2, TrendingDown, TrendingUp } from 'lucide-react';
import { addDays, dayLabel, localISO, parseISO } from '../lib/dates';
import { computeTargets, defaultWaterGoal, mealForNow, MEALS, portionText, sumEntries, weightAdvice } from '../lib/nutrition';
import { useStore } from '../state/store';
import { FoodEntry, MealId } from '../types';
import { MeasureSheet } from './BodyView';
import { Bars } from './charts';
import { AddFoodSheet, GoalSheet } from './FoodSheets';
import { Card, PageTitle, RoundButton, SectionTitle, fmtNum } from './ui';

export function FoodView() {
  const { foodLog, addFoodEntries, deficit, setDeficit, water, setWaterFor, waterGoalPref, measurements, toast } = useStore();
  const today = localISO();
  const [date, setDate] = useState(today);
  const [adding, setAdding] = useState<{ meal: MealId; editing?: FoodEntry } | null>(null);
  const [goalOpen, setGoalOpen] = useState(false);
  const [measureOpen, setMeasureOpen] = useState(false);

  const targets = computeTargets(deficit);
  const dayEntries = useMemo(() => foodLog.filter((e) => e.date === date), [foodLog, date]);
  const total = sumEntries(dayEntries);
  const left = targets.kcal - total.kcal;
  const pct = Math.min(1, total.kcal / targets.kcal);
  const over = left < 0;

  const yesterday = addDays(date, -1);
  const yesterdayEntries = useMemo(() => foodLog.filter((e) => e.date === yesterday), [foodLog, yesterday]);

  const glasses = water[date] ?? 0;
  const waterGoal = waterGoalPref ?? defaultWaterGoal(deficit.weightKg);

  const week = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
    const byDay = new Map<string, number>();
    foodLog.forEach((e) => byDay.set(e.date, (byDay.get(e.date) ?? 0) + e.kcal));
    const values = days.map((d) => Math.round(byDay.get(d) ?? 0));
    const logged = values.filter((v) => v > 0);
    return {
      values,
      labels: days.map((d) => parseISO(d).toLocaleDateString('es-ES', { weekday: 'narrow' }).toUpperCase()),
      avg: logged.length ? Math.round(logged.reduce((t, v) => t + v, 0) / logged.length) : 0,
      count: logged.length
    };
  }, [foodLog, today]);

  const sortedMeasures = useMemo(() => [...measurements].sort((a, b) => a.date.localeCompare(b.date)), [measurements]);
  const lastWeight = sortedMeasures.at(-1);
  const advice = weightAdvice(measurements, deficit, today);

  const macro = (label: string, value: number, target: number) => {
    const p = Math.min(1, value / Math.max(1, target));
    return (
      <div className="flex-1 min-w-0">
        <div className="text-xs font-semibold text-muted">{label}</div>
        <div className="text-sm tabular-nums whitespace-nowrap mt-0.5">
          <b>{value}</b>
          <span className="text-dim text-xs"> / {target} g</span>
        </div>
        <div className="h-2 rounded-full bg-surface-2 mt-1.5 overflow-hidden">
          <div className={`h-full rounded-full ${value > target * 1.1 ? 'bg-danger' : 'bg-accent'}`} style={{ width: `${p * 100}%` }} />
        </div>
      </div>
    );
  };

  return (
    <div>
      <PageTitle
        right={
          <RoundButton label="Editar meta" onClick={() => setGoalOpen(true)}>
            <Settings2 className="w-5 h-5" />
          </RoundButton>
        }
      >
        Comida
      </PageTitle>

      {/* Día */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <RoundButton label="Día anterior" onClick={() => setDate(addDays(date, -1))}>
          <ChevronLeft className="w-5 h-5" />
        </RoundButton>
        <button type="button" onClick={() => setDate(today)} className="font-display text-xl font-bold capitalize" aria-label="Volver a hoy">
          {dayLabel(date)}
        </button>
        <RoundButton label="Día siguiente" onClick={() => date < today && setDate(addDays(date, 1))} className={date >= today ? 'opacity-30 pointer-events-none' : ''}>
          <ChevronRight className="w-5 h-5" />
        </RoundButton>
      </div>

      {/* Resumen */}
      <Card>
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted">Consumidas</div>
            <div className="font-display text-[52px] font-bold leading-none tabular-nums mt-1">
              {total.kcal.toLocaleString('es-ES')}
              <span className="font-sans text-base text-muted font-medium ml-1">/ {targets.kcal.toLocaleString('es-ES')} kcal</span>
            </div>
          </div>
        </div>
        <div className="h-3 rounded-full bg-surface-2 mt-3 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={targets.kcal} aria-valuenow={total.kcal} aria-label="Calorías del día">
          <div className={`h-full rounded-full transition-[width] ${over ? 'bg-danger' : 'bg-accent'}`} style={{ width: `${pct * 100}%` }} />
        </div>
        <p className={`text-sm font-semibold mt-2 ${over ? 'text-danger' : 'text-acc'}`}>
          {over ? `Te pasaste por ${Math.abs(left).toLocaleString('es-ES')} kcal` : `Quedan ${left.toLocaleString('es-ES')} kcal`}
        </p>
        <div className="flex gap-4 mt-4">
          {macro('Proteína', total.p, targets.protein)}
          {macro('Carbos', total.c, targets.carbs)}
          {macro('Grasas', total.f, targets.fat)}
        </div>
      </Card>

      {/* Comidas */}
      <div className="space-y-3 mt-3">
        {MEALS.map((m) => {
          const items = dayEntries.filter((e) => e.meal === m.id);
          const sum = sumEntries(items);
          const fromYesterday = yesterdayEntries.filter((e) => e.meal === m.id);
          return (
            <Card key={m.id} className="py-3">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-[22px] font-bold flex-1">{m.label}</h2>
                {sum.kcal > 0 && <span className="text-sm font-bold tabular-nums text-muted">{sum.kcal} kcal</span>}
                <RoundButton label={`Añadir a ${m.label.toLowerCase()}`} variant="accent" onClick={() => setAdding({ meal: m.id })}>
                  <Plus className="w-5 h-5" />
                </RoundButton>
              </div>
              {items.length > 0 && (
                <ul className="divide-y divide-line mt-1">
                  {items.map((e) => (
                    <li key={e.id}>
                      <button type="button" onClick={() => setAdding({ meal: m.id, editing: e })} className="w-full flex items-center gap-3 py-2.5 text-left">
                        <span className="flex-1 min-w-0">
                          <span className="block font-semibold leading-tight truncate">{e.name}</span>
                          <span className="block text-xs text-muted tabular-nums mt-0.5">
                            {portionText(e)} · P {fmtNum(e.p, 0)} · C {fmtNum(e.c, 0)} · G {fmtNum(e.f, 0)}
                          </span>
                        </span>
                        <span className="font-bold tabular-nums">{e.kcal}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {items.length === 0 && fromYesterday.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    addFoodEntries(fromYesterday.map(({ id: _id, ...rest }) => ({ ...rest, date })));
                    toast(`${m.label}: copiado del día anterior`);
                  }}
                  className="mt-2 h-9 px-3 rounded-full bg-surface-2 text-sm font-semibold text-muted inline-flex items-center gap-1.5"
                >
                  <Copy className="w-4 h-4" /> Repetir lo del día anterior ({sumEntries(fromYesterday).kcal} kcal)
                </button>
              )}
            </Card>
          );
        })}
      </div>

      {/* Agua */}
      <Card className="mt-3">
        <div className="flex items-center gap-2">
          <GlassWater className="w-5 h-5 text-acc" />
          <span className="flex-1 font-semibold">Agua</span>
          <span className="text-sm tabular-nums text-muted">
            <b className="text-text">{glasses}</b>/{waterGoal} vasos · {fmtNum((glasses * 250) / 1000, 2)} L
          </span>
        </div>
        <div className="flex items-center gap-2 mt-3">
          <button type="button" aria-label="Quitar un vaso" onClick={() => setWaterFor(date, glasses - 1)} className="w-10 h-10 shrink-0 rounded-full bg-surface-2 grid place-items-center">
            <Minus className="w-4 h-4" />
          </button>
          <div className="flex-1 flex gap-1">
            {Array.from({ length: Math.max(waterGoal, glasses) }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${i + 1} vasos`}
                onClick={() => setWaterFor(date, glasses === i + 1 ? i : i + 1)}
                className={`flex-1 min-w-0 h-10 rounded-b-lg rounded-t-[3px] border-2 ${i < glasses ? 'bg-accent border-accent' : 'border-line'}`}
              />
            ))}
          </div>
          <button type="button" aria-label="Añadir un vaso" onClick={() => setWaterFor(date, glasses + 1)} className="w-10 h-10 shrink-0 rounded-full bg-accent text-accent-ink grid place-items-center">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </Card>

      {/* Semana */}
      <SectionTitle>Últimos 7 días</SectionTitle>
      <Card>
        {week.count > 0 ? (
          <>
            <div className="flex items-baseline justify-between text-sm mb-2">
              <span className="text-muted">Promedio de los días registrados</span>
              <b className="tabular-nums">{week.avg.toLocaleString('es-ES')} kcal</b>
            </div>
            <Bars values={week.values} labels={week.labels} target={targets.kcal} format={(v) => (v >= 1000 ? `${fmtNum(v / 1000)}k` : String(Math.round(v)))} />
            <p className="text-[11px] text-dim mt-1">La línea punteada es tu meta.</p>
          </>
        ) : (
          <p className="text-sm text-muted">Cuando registres comidas verás aquí las calorías de cada día.</p>
        )}
      </Card>

      {/* Peso y ajuste de la meta */}
      <SectionTitle>Peso y meta</SectionTitle>
      <Card>
        <div className="flex items-center gap-3">
          <Scale className="w-5 h-5 text-muted" />
          <div className="flex-1">
            <div className="font-display text-3xl font-bold tabular-nums leading-none">
              {fmtNum(lastWeight?.weightKg ?? deficit.weightKg)}
              <span className="font-sans text-sm text-muted ml-1">kg</span>
            </div>
            {advice && (
              <div className={`text-xs font-semibold mt-1 inline-flex items-center gap-1 ${advice.ratePerWeek <= 0 ? 'text-acc' : 'text-muted'}`}>
                {advice.ratePerWeek <= 0 ? <TrendingDown className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
                {advice.ratePerWeek > 0 ? '+' : ''}
                {fmtNum(advice.ratePerWeek, 2)} kg por semana ({advice.days} días)
              </div>
            )}
          </div>
          <button type="button" onClick={() => setMeasureOpen(true)} className="h-11 px-4 rounded-full bg-surface-2 font-bold text-sm">
            Registrar peso
          </button>
        </div>
        <p className="text-sm text-muted mt-3">
          {advice ? advice.message : 'Pésate 2 o 3 veces por semana. Con unos 10 días de registros, la app te dirá si conviene ajustar la meta.'}
        </p>
        {advice && advice.delta !== 0 && (
          <button
            type="button"
            onClick={() => {
              const adj = Math.max(-600, Math.min(600, (deficit.kcalAdjust ?? 0) + advice.delta));
              setDeficit({ ...deficit, kcalAdjust: adj, adjustedAt: today });
              toast(`Meta ajustada a ${(targets.kcal + advice.delta).toLocaleString('es-ES')} kcal`);
            }}
            className="mt-3 h-11 px-4 rounded-full bg-accent text-accent-ink font-extrabold text-sm"
          >
            Aplicar {advice.delta > 0 ? '+' : '−'}
            {Math.abs(advice.delta)} kcal
          </button>
        )}
      </Card>

      <AddFoodSheet
        open={Boolean(adding)}
        onClose={() => setAdding(null)}
        date={date}
        meal={adding?.meal ?? mealForNow()}
        editing={adding?.editing ?? null}
      />
      <GoalSheet open={goalOpen} onClose={() => setGoalOpen(false)} />
      <MeasureSheet open={measureOpen} onClose={() => setMeasureOpen(false)} />
    </div>
  );
}
