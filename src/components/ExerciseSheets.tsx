import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowRightLeft, ExternalLink, Plus, Search, Trash2, Check } from 'lucide-react';
import { EXERCISES, EXERCISE_BY_ID, EQUIPMENT_LABELS, GROUP_LABELS } from '../data/catalog';
import { alternativesFor, isAvailable } from '../lib/generator';
import { parseReps, withRepsNumber } from '../lib/reps';
import { weightStep, weightForWeek, setsForWeek } from '../lib/progression';
import { useStore } from '../state/store';
import { Exercise, MuscleGroup, PlanItem } from '../types';
import { getYoutubeTechniqueUrl } from '../utils/youtube';
import { ExerciseThumb } from './MuscleFigure';
import { GhostButton, PrimaryButton, Sheet, Stepper, Tag, fmtNum } from './ui';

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
          <div className="flex gap-4 items-center">
            <ExerciseThumb group={e.group} size={76} />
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
  const { updateItem, removeItem, moveItem, week, toast } = useStore();
  const e = item ? EXERCISE_BY_ID[item.exerciseId] : undefined;
  if (!item || !e) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;
  const p = parseReps(item.reps);
  const isTime = p.kind === 'time';
  const step = weightStep(item.weightKg, e.equipment);
  const shownKg = weightForWeek(item, week, e.equipment);

  return (
    <Sheet open onClose={onClose} footer={<PrimaryButton onClick={onClose}>Listo</PrimaryButton>}>
      <div className="flex gap-3 items-center mb-4">
        <ExerciseThumb group={e.group} />
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-bold leading-tight">{e.name}</h2>
          <button type="button" onClick={onTechnique} className="text-sm font-bold text-acc">
            Ver técnica
          </button>
        </div>
      </div>
      <div className="bg-surface-2 rounded-[20px]">
        <Stepper label="Series" value={item.sets} min={1} max={10} step={1} onChange={(v) => updateItem(dayId, item.uid, { sets: v })} />
        {p.value !== null && p.kind !== 'distance' && (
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
          hint="segundos entre series"
          value={item.restSec}
          min={0}
          max={300}
          step={15}
          onChange={(v) => updateItem(dayId, item.uid, { restSec: v })}
        />
      </div>
      {week > 1 && (
        <p className="text-xs text-muted mt-2 px-1">
          Esta semana: {setsForWeek(item.sets, week)} series con {fmtNum(shownKg)} kg (progresión automática).
        </p>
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
/* Cambiar por alternativa                                                   */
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
  const alts = item ? alternativesFor(item.exerciseId, settings, excludeIds) : [];
  const current = item ? EXERCISE_BY_ID[item.exerciseId] : undefined;
  return (
    <Sheet
      open={Boolean(item)}
      onClose={onClose}
      tall
      title="Cambiar ejercicio"
      subtitle={current ? `Alternativas para ${current.name}, con tu equipo` : undefined}
    >
      {alts.length === 0 && <p className="text-muted text-center py-8">No hay alternativas con tu equipo y restricciones.</p>}
      <ul className="divide-y divide-line">
        {alts.map((a, i) => (
          <li key={a.id}>
            <button
              type="button"
              className="w-full flex items-center gap-3 py-2.5 text-left"
              onClick={() => {
                if (!item) return;
                swapItem(dayId, item.uid, a.id);
                toast(`Cambiado por ${a.name}`);
                onClose();
              }}
            >
              <ExerciseThumb group={a.group} size={44} />
              <span className="flex-1 min-w-0">
                <span className="block font-semibold truncate">{a.name}</span>
                <span className="block text-xs text-muted">
                  {EQUIPMENT_LABELS[a.equipment]}
                  {i === 0 && current?.alternativeId === a.id ? ' · alternativa recomendada' : ''}
                </span>
              </span>
              <ArrowRightLeft className="w-4 h-4 text-muted" />
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

/* ----------------------------------------------------------------------- */
/* Añadir ejercicio                                                          */
/* ----------------------------------------------------------------------- */

export function AddExerciseSheet({ dayId, open, onClose }: { dayId: string; open: boolean; onClose: () => void }) {
  const { settings, addItem, plan, toast } = useStore();
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<MuscleGroup | 'todos'>('todos');
  const [showAll, setShowAll] = useState(false);
  const day = plan.days.find((d) => d.id === dayId);
  const have = new Set(day?.items.map((i) => i.exerciseId));

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return EXERCISES.filter(
      (e) =>
        (showAll || isAvailable(e, settings)) &&
        (group === 'todos' || e.group === group) &&
        (!needle || e.name.toLowerCase().includes(needle) || e.muscles.toLowerCase().includes(needle))
    );
  }, [q, group, showAll, settings]);

  const groups: (MuscleGroup | 'todos')[] = ['todos', 'pecho', 'espalda', 'hombros', 'brazos', 'piernas', 'gluteos', 'abdomen', 'cuerpo'];

  return (
    <Sheet open={open} onClose={onClose} tall title="Añadir ejercicio" subtitle={day ? `A ${day.title}` : undefined}>
      <label className="flex items-center gap-2 h-12 px-4 rounded-2xl bg-surface-2 text-muted">
        <Search className="w-5 h-5" />
        <input
          id="add-search"
          value={q}
          onChange={(ev) => setQ(ev.target.value)}
          placeholder="Buscar por nombre o músculo"
          className="flex-1 min-w-0 bg-transparent outline-none text-text placeholder:text-dim"
        />
      </label>
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 mt-3">
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            className={`shrink-0 h-9 px-3.5 rounded-full text-sm font-semibold border ${
              group === g ? 'bg-accent-soft border-accent text-acc' : 'bg-surface-2 border-transparent text-muted'
            }`}
          >
            {g === 'todos' ? 'Todos' : GROUP_LABELS[g]}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => setShowAll((v) => !v)} className="text-xs font-semibold text-muted mt-3">
        {showAll ? 'Mostrar solo los que encajan con tu equipo' : 'Mostrar también los que no encajan con tu equipo'}
      </button>
      <ul className="divide-y divide-line mt-2">
        {list.map((e: Exercise) => {
          const added = have.has(e.id);
          return (
            <li key={e.id}>
              <button
                type="button"
                disabled={added}
                className="w-full flex items-center gap-3 py-2.5 text-left disabled:opacity-50"
                onClick={() => {
                  addItem(dayId, e.id);
                  toast(`Añadido: ${e.name}`);
                }}
              >
                <ExerciseThumb group={e.group} size={44} />
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold truncate">{e.name}</span>
                  <span className="block text-xs text-muted truncate">
                    {GROUP_LABELS[e.group]} · {EQUIPMENT_LABELS[e.equipment]}
                  </span>
                </span>
                {added ? <Check className="w-5 h-5 text-acc" /> : <Plus className="w-5 h-5 text-muted" />}
              </button>
            </li>
          );
        })}
        {list.length === 0 && <li className="py-8 text-center text-muted">Ningún ejercicio coincide con la búsqueda.</li>}
      </ul>
    </Sheet>
  );
}
