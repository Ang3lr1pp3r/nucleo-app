import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowRightLeft, ExternalLink, Plus, Search, Trash2, Check } from 'lucide-react';
import { ALL_EQUIPMENT, EXERCISES, EXERCISE_BY_ID, EQUIPMENT_LABELS, GROUP_LABELS, RESTRICTION_LABELS } from '../data/catalog';
import { alternativesFor } from '../lib/generator';
import { parseReps, withRepsNumber } from '../lib/reps';
import { makeMatcher } from '../lib/search';
import { weightStep, weightForWeek, setsForWeek } from '../lib/progression';
import { useStore } from '../state/store';
import { EquipmentType, Exercise, MuscleGroup, PlanItem } from '../types';
import { getYoutubeTechniqueUrl } from '../utils/youtube';
import { EXERCISE_PHOTOS } from '../data/photos';
import { ExerciseMedia, ExerciseThumb } from './MuscleFigure';
import { GhostButton, PrimaryButton, Sheet, Stepper, Tag, Toggle, fmtNum } from './ui';
import { M37, methodPlanPatch } from '../lib/methods';

/* ----------------------------------------------------------------------- */
/* Detalle técnico                                                          */
/* ----------------------------------------------------------------------- */

export function ExerciseDetailSheet({
  exerciseId,
  onClose,
  action
}: {
  exerciseId: string | null;
  onClose: () => void;
  action?: { label: string; onClick: () => void };
}) {
  const e = exerciseId ? EXERCISE_BY_ID[exerciseId] : undefined;
  return (
    <Sheet
      open={Boolean(e)}
      onClose={onClose}
      tall
      footer={action ? <PrimaryButton onClick={action.onClick}>{action.label}</PrimaryButton> : undefined}
    >
      {e && (
        <div className="space-y-5">
          <ExerciseMedia exerciseId={e.id} group={e.group} name={e.name} />
          <div>
            <div className="min-w-0">
              <h2 className="font-display text-[28px] leading-[1.05] font-bold">{e.name}</h2>
              <div className="flex flex-wrap gap-1.5 mt-2">
                <Tag accent>{GROUP_LABELS[e.group]}</Tag>
                <Tag>{EQUIPMENT_LABELS[e.equipment]}</Tag>
                <Tag>{e.focus}</Tag>
              </div>
            </div>
          </div>
          <p className="text-muted text-sm">{e.muscles}</p>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              ['Series', String(e.defaultSets)],
              ['Reps', e.defaultReps],
              ['Descanso', `${e.defaultRestSec} s`]
            ].map(([k, v]) => (
              <div key={k} className="bg-surface-2 rounded-2xl py-3 px-1">
                <div className="font-display text-xl font-bold leading-tight">{v}</div>
                <div className="text-xs text-muted">{k}</div>
              </div>
            ))}
          </div>
          <div>
            <h3 className="font-display text-xl font-bold mb-2">Técnica</h3>
            <ol className="space-y-2">
              {e.cues.map((c, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="w-6 h-6 shrink-0 rounded-full bg-accent-soft text-acc grid place-items-center text-xs font-bold">{i + 1}</span>
                  <span className="pt-0.5">{c}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="bg-surface-2 rounded-2xl p-4 text-sm">
            <div className="font-semibold mb-1">Respiración</div>
            <p className="text-muted">{e.breathingTip}</p>
          </div>
          <div className="bg-surface-2 rounded-2xl p-4 text-sm">
            <div className="font-semibold mb-1 text-danger">Error común</div>
            <p className="text-muted">{e.commonMistake}</p>
          </div>
          {e.avoid.length > 0 && (
            <p className="text-xs text-muted">
              Precaución si tienes molestias en: {e.avoid.map((a) => (a === 'lumbar' ? 'zona lumbar' : a)).join(', ')}.
            </p>
          )}
          {EXERCISE_PHOTOS[e.id] && <p className="text-[11px] text-dim">Fotos: Free Exercise DB (dominio público).</p>}
          <a
            href={getYoutubeTechniqueUrl(e.name)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-bold text-acc"
          >
            <ExternalLink className="w-4 h-4" /> Ver técnica en YouTube
          </a>
        </div>
      )}
    </Sheet>
  );
}

/* ----------------------------------------------------------------------- */
/* Editor de un ejercicio dentro del plan                                    */
/* ----------------------------------------------------------------------- */

export function ItemEditorSheet({
  dayId,
  item,
  index,
  count,
  onClose,
  onSwap,
  onTechnique
}: {
  dayId: string;
  item: PlanItem | null;
  index: number;
  count: number;
  onClose: () => void;
  onSwap: () => void;
  onTechnique: () => void;
}) {
  const { updateItem, removeItem, moveItem, week, toast, settings } = useStore();
  const e = item ? EXERCISE_BY_ID[item.exerciseId] : undefined;
  if (!item || !e) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;
  const p = parseReps(item.reps);
  const m37 = item.method === 'm37';
  const isTime = p.kind === 'time';
  const step = weightStep(item.weightKg, e.equipment);
  const shownKg = weightForWeek(item, week, e.equipment);

  return (
    <Sheet open onClose={onClose} footer={<PrimaryButton onClick={onClose}>Listo</PrimaryButton>}>
      <div className="flex gap-3 items-center mb-4">
        <ExerciseThumb group={e.group} exerciseId={e.id} />
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-bold leading-tight">{e.name}</h2>
          <button type="button" onClick={onTechnique} className="text-sm font-bold text-acc">
            Ver técnica
          </button>
        </div>
      </div>
      <div className="bg-surface-2 rounded-[20px]">
        <Stepper
          label={m37 ? 'Bloques' : 'Series'}
          hint={m37 ? '5 series por bloque' : undefined}
          value={item.sets}
          min={1}
          max={m37 ? 3 : 10}
          step={1}
          onChange={(v) => updateItem(dayId, item.uid, { sets: v })}
        />
        {!m37 && p.value !== null && p.kind !== 'distance' && (
          <Stepper
            label={isTime ? 'Tiempo' : 'Repeticiones'}
            hint={isTime ? 'segundos' : p.perSide ? 'por lado' : undefined}
            value={p.value}
            min={1}
            max={isTime ? 900 : 50}
            step={isTime ? 5 : 1}
            onChange={(v) => updateItem(dayId, item.uid, { reps: withRepsNumber(item.reps, v) })}
          />
        )}
        <Stepper
          label="Peso"
          hint={week > 1 ? `semana 1 · esta semana ${fmtNum(shownKg)} kg` : 'kg, 0 = peso corporal'}
          value={item.weightKg}
          display={fmtNum(item.weightKg)}
          min={0}
          max={400}
          step={step}
          onChange={(v) => updateItem(dayId, item.uid, { weightKg: v })}
        />
        <Stepper
          label="Descanso"
          hint={m37 ? `segundos entre bloques (entre series, ${M37.shortRest} s)` : 'segundos entre series'}
          value={item.restSec}
          min={0}
          max={300}
          step={15}
          onChange={(v) => updateItem(dayId, item.uid, { restSec: v })}
        />
      </div>
      {week > 1 && (
        <p className="text-xs text-muted mt-2 px-1">
          Esta semana: {setsForWeek(item.sets, week)} {m37 ? 'bloques' : 'series'} con {fmtNum(shownKg)} kg (progresión automática).
        </p>
      )}
      {(m37 || p.kind === 'reps') && (
        <div className="flex items-center gap-3 rounded-[20px] bg-surface-2 px-4 py-3 mt-3">
          <div className="flex-1">
            <div className="font-semibold">{M37.label}</div>
            <div className="text-xs text-muted">
              Bloques de 3, 4, 5, 6 y 7 reps seguidas con el mismo peso y {M37.shortRest} s de pausa. Usa un peso con el que harías unas 12 a 15 reps.
            </div>
          </div>
          <Toggle
            label={M37.label}
            on={m37}
            onChange={(on) => {
              updateItem(dayId, item.uid, methodPlanPatch(on, e, settings));
              toast(on ? `${M37.label} activado` : 'Series normales');
            }}
          />
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 mt-4">
        <GhostButton onClick={onSwap}>
          <ArrowRightLeft className="w-4 h-4" /> Cambiar
        </GhostButton>
        <GhostButton
          danger
          onClick={() => {
            removeItem(dayId, item.uid);
            toast(`Quitado: ${e.name}`);
            onClose();
          }}
        >
          <Trash2 className="w-4 h-4" /> Quitar
        </GhostButton>
        <GhostButton className={index === 0 ? 'opacity-40 pointer-events-none' : ''} onClick={() => moveItem(dayId, item.uid, -1)}>
          <ArrowUp className="w-4 h-4" /> Subir
        </GhostButton>
        <GhostButton className={index === count - 1 ? 'opacity-40 pointer-events-none' : ''} onClick={() => moveItem(dayId, item.uid, 1)}>
          <ArrowDown className="w-4 h-4" /> Bajar
        </GhostButton>
      </div>
    </Sheet>
  );
}

/* ----------------------------------------------------------------------- */
/* Buscador de ejercicios por zona y equipo                                  */
/* ----------------------------------------------------------------------- */

const ZONES: (MuscleGroup | 'todas')[] = ['todas', 'pecho', 'espalda', 'hombros', 'brazos', 'antebrazo', 'piernas', 'gluteos', 'abdomen', 'cuerpo'];
type EquipFilter = 'mi-equipo' | 'todo' | EquipmentType;

export function ExercisePicker({
  initialZone,
  recommendedIds = [],
  disabledIds,
  actionIcon,
  onPick
}: {
  initialZone: MuscleGroup | 'todas';
  recommendedIds?: string[];
  disabledIds: Set<string>;
  actionIcon: 'swap' | 'add';
  onPick: (e: Exercise) => void;
}) {
  const { settings } = useStore();
  const [q, setQ] = useState('');
  const [zone, setZone] = useState<MuscleGroup | 'todas'>(initialZone);
  const [equip, setEquip] = useState<EquipFilter>('mi-equipo');

  const list = useMemo(() => {
    const matches = makeMatcher(q);
    const filtered = EXERCISES.filter((e) => {
      if (zone !== 'todas' && e.group !== zone) return false;
      if (equip === 'mi-equipo' && !settings.equipment[e.equipment]) return false;
      if (equip !== 'mi-equipo' && equip !== 'todo' && e.equipment !== equip) return false;
      if (!matches(`${e.name} ${e.muscles}`)) return false;
      return true;
    });
    const rank = (e: Exercise) => {
      const r = recommendedIds.indexOf(e.id);
      return r >= 0 ? r : 100 + (e.avoid.some((a) => settings.restrictions.includes(a)) ? 50 : 0);
    };
    return filtered.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, 'es'));
  }, [q, zone, equip, settings, recommendedIds]);

  const equipOptions: { id: EquipFilter; label: string }[] = [
    { id: 'mi-equipo', label: 'Mi equipo' },
    ...ALL_EQUIPMENT.map((k) => ({ id: k as EquipFilter, label: EQUIPMENT_LABELS[k] })),
    { id: 'todo', label: 'Todo' }
  ];

  const chip = (on: boolean) =>
    `shrink-0 h-9 px-3.5 rounded-full text-sm font-semibold border ${on ? 'bg-accent-soft border-accent text-acc' : 'bg-surface-2 border-transparent text-muted'}`;

  return (
    <div>
      <label className="flex items-center gap-2 h-12 px-4 rounded-2xl bg-surface-2 text-muted">
        <Search className="w-5 h-5" />
        <input
          id="picker-search"
          value={q}
          onChange={(ev) => setQ(ev.target.value)}
          placeholder="Buscar por nombre o músculo"
          className="flex-1 min-w-0 bg-transparent outline-none text-text placeholder:text-dim"
        />
      </label>

      <div className="text-xs font-bold uppercase tracking-wider text-muted mt-4 mb-2">Zona</div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4" role="radiogroup" aria-label="Zona">
        {ZONES.map((z) => (
          <button key={z} type="button" role="radio" aria-checked={zone === z} onClick={() => setZone(z)} className={chip(zone === z)}>
            {z === 'todas' ? 'Todas' : GROUP_LABELS[z]}
          </button>
        ))}
      </div>

      <div className="text-xs font-bold uppercase tracking-wider text-muted mt-3 mb-2">Equipo</div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4" role="radiogroup" aria-label="Equipo">
        {equipOptions.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={equip === o.id} onClick={() => setEquip(o.id)} className={chip(equip === o.id)}>
            {o.label}
          </button>
        ))}
      </div>

      <div className="text-xs text-muted mt-3 tabular-nums">
        {list.length} {list.length === 1 ? 'ejercicio' : 'ejercicios'}
      </div>
      <ul className="divide-y divide-line mt-1">
        {list.map((e) => {
          const disabled = disabledIds.has(e.id);
          const risky = e.avoid.filter((a) => settings.restrictions.includes(a));
          const recommended = recommendedIds[0] === e.id;
          return (
            <li key={e.id}>
              <button
                type="button"
                disabled={disabled}
                className="w-full flex items-center gap-3 py-2.5 text-left disabled:opacity-45"
                onClick={() => onPick(e)}
              >
                <ExerciseThumb group={e.group} exerciseId={e.id} size={44} />
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold truncate">{e.name}</span>
                  <span className="block text-xs text-muted truncate">
                    {GROUP_LABELS[e.group]} · {EQUIPMENT_LABELS[e.equipment]}
                    {recommended && <b className="text-acc"> · recomendado</b>}
                    {risky.length > 0 && <b className="text-danger"> · cuidado: {risky.map((r) => RESTRICTION_LABELS[r].toLowerCase()).join(', ')}</b>}
                  </span>
                </span>
                {disabled ? (
                  <Check className="w-5 h-5 text-acc" />
                ) : actionIcon === 'swap' ? (
                  <ArrowRightLeft className="w-4 h-4 text-muted" />
                ) : (
                  <Plus className="w-5 h-5 text-muted" />
                )}
              </button>
            </li>
          );
        })}
        {list.length === 0 && (
          <li className="py-8 text-center text-muted text-sm">
            Ningún ejercicio con esos filtros.
            {equip === 'mi-equipo' && (
              <>
                {' '}
                <button type="button" className="font-bold text-acc" onClick={() => setEquip('todo')}>
                  Ver con todo el equipo
                </button>
              </>
            )}
          </li>
        )}
      </ul>
    </div>
  );
}

/* ----------------------------------------------------------------------- */
/* Cambiar ejercicio                                                         */
/* ----------------------------------------------------------------------- */

export function SwapSheet({
  dayId,
  item,
  excludeIds,
  onClose
}: {
  dayId: string;
  item: PlanItem | null;
  excludeIds: string[];
  onClose: () => void;
}) {
  const { settings, swapItem, toast } = useStore();
  const current = item ? EXERCISE_BY_ID[item.exerciseId] : undefined;
  const recommended = useMemo(
    () => (item ? alternativesFor(item.exerciseId, settings, excludeIds).slice(0, 3).map((e) => e.id) : []),
    [item, settings, excludeIds]
  );
  return (
    <Sheet open={Boolean(item)} onClose={onClose} tall title="Cambiar ejercicio" subtitle={current ? `Ahora: ${current.name}` : undefined}>
      {item && current && (
        <ExercisePicker
          key={item.uid}
          initialZone={current.group}
          recommendedIds={recommended}
          disabledIds={new Set(excludeIds)}
          actionIcon="swap"
          onPick={(e) => {
            swapItem(dayId, item.uid, e.id);
            toast(`Cambiado por ${e.name}`);
            onClose();
          }}
        />
      )}
    </Sheet>
  );
}

/* ----------------------------------------------------------------------- */
/* Añadir ejercicio                                                          */
/* ----------------------------------------------------------------------- */

export function AddExerciseSheet({ dayId, open, onClose }: { dayId: string; open: boolean; onClose: () => void }) {
  const { addItem, plan, toast } = useStore();
  const day = plan.days.find((d) => d.id === dayId);
  const have = new Set(day?.items.map((i) => i.exerciseId));
  return (
    <Sheet open={open} onClose={onClose} tall title="Añadir ejercicio" subtitle={day ? `A ${day.title}` : undefined}>
      {open && (
        <ExercisePicker
          initialZone="todas"
          disabledIds={have}
          actionIcon="add"
          onPick={(e) => {
            addItem(dayId, e.id);
            toast(`Añadido: ${e.name}`);
          }}
        />
      )}
    </Sheet>
  );
}
