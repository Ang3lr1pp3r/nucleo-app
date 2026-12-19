import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ALL_EQUIPMENT, EQUIPMENT_LABELS, EXERCISES, GROUP_LABELS } from '../data/catalog';
import { useStore } from '../state/store';
import { EquipmentType, MuscleGroup } from '../types';
import { ExerciseDetailSheet } from './ExerciseSheets';
import { ExerciseThumb } from './MuscleFigure';
import { PageTitle } from './ui';

/** Minúsculas y sin tildes, para que "triceps" encuentre "Tríceps". */
function normalize(t: string) {
  return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

const GROUPS: (MuscleGroup | 'todos')[] = ['todos', 'pecho', 'espalda', 'hombros', 'brazos', 'antebrazo', 'piernas', 'gluteos', 'abdomen', 'cuerpo'];

export function LibraryView() {
  const { selectedDay, addItem, toast } = useStore();
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<MuscleGroup | 'todos'>('todos');
  const [equip, setEquip] = useState<EquipmentType | 'todos'>('todos');
  const [detail, setDetail] = useState<string | null>(null);

  const list = useMemo(() => {
    const needle = normalize(q.trim());
    return EXERCISES.filter(
      (e) =>
        (group === 'todos' || e.group === group) &&
        (equip === 'todos' || e.equipment === equip) &&
        (!needle || normalize(`${e.name} ${e.muscles}`).includes(needle))
    ).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }, [q, group, equip]);

  const inDay = new Set(selectedDay?.items.map((i) => i.exerciseId));

  return (
    <div>
      <PageTitle right={<span className="text-sm text-muted tabular-nums">{EXERCISES.length} ejercicios</span>}>Ejercicios</PageTitle>
      <label className="flex items-center gap-2 h-12 px-4 rounded-2xl bg-surface text-muted">
        <Search className="w-5 h-5" />
        <input
          id="library-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar ejercicio o músculo"
          className="flex-1 min-w-0 bg-transparent outline-none text-text placeholder:text-dim"
        />
      </label>
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 mt-3">
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            className={`shrink-0 h-9 px-3.5 rounded-full text-sm font-semibold border ${
              group === g ? 'bg-accent-soft border-accent text-acc' : 'bg-surface border-transparent text-muted'
            }`}
          >
            {g === 'todos' ? 'Todos' : GROUP_LABELS[g]}
          </button>
        ))}
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 mt-2">
        {(['todos', ...ALL_EQUIPMENT] as (EquipmentType | 'todos')[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setEquip(k)}
            className={`shrink-0 h-8 px-3 rounded-full text-xs font-semibold border ${
              equip === k ? 'bg-text text-bg border-text' : 'bg-transparent border-line text-muted'
            }`}
          >
            {k === 'todos' ? 'Todo el equipo' : EQUIPMENT_LABELS[k]}
          </button>
        ))}
      </div>

      <ul className="mt-4 divide-y divide-line">
        {list.map((e) => (
          <li key={e.id}>
            <button type="button" onClick={() => setDetail(e.id)} className="w-full flex items-center gap-3 py-2.5 text-left">
              <ExerciseThumb group={e.group} exerciseId={e.id} />
              <span className="flex-1 min-w-0">
                <span className="block font-semibold truncate">{e.name}</span>
                <span className="block text-xs text-muted truncate">
                  {GROUP_LABELS[e.group]} · {EQUIPMENT_LABELS[e.equipment]} · {e.focus}
                </span>
              </span>
              {inDay.has(e.id) && <span className="text-[11px] font-bold text-acc shrink-0">En tu día</span>}
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="text-center text-muted py-10">Ningún ejercicio coincide con los filtros.</li>}
      </ul>

      <ExerciseDetailSheet
        exerciseId={detail}
        onClose={() => setDetail(null)}
        action={
          selectedDay && detail && !inDay.has(detail)
            ? {
                label: `Añadir a ${selectedDay.title}`,
                onClick: () => {
                  addItem(selectedDay.id, detail);
                  toast(`Añadido a ${selectedDay.title}`);
                  setDetail(null);
                }
              }
            : undefined
        }
      />
    </div>
  );
}
