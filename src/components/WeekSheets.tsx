import { useState } from 'react';
import { CalendarRange, Plus, RotateCcw, Shuffle, Trash2 } from 'lucide-react';
import { DAY_TYPES, DAY_TYPE_ORDER, DayTypeId } from '../lib/generator';
import { useStore } from '../state/store';
import { GhostButton, OptionRow, PrimaryButton, Sheet } from './ui';

function isDayType(v: string | undefined): v is DayTypeId {
  return Boolean(v && v in DAY_TYPES);
}

/* ----------------------------------------------------------------------- */
/* Cambiar el tipo de un día                                                */
/* ----------------------------------------------------------------------- */

export function DayTypeSheet({ dayId, onClose, onOrganizeWeek }: { dayId: string | null; onClose: () => void; onOrganizeWeek: () => void }) {
  const { plan, changeDayType, restoreDay, toast } = useStore();
  const index = plan.days.findIndex((d) => d.id === dayId);
  const day = index >= 0 ? plan.days[index] : undefined;
  const current = isDayType(day?.type) ? day.type : undefined;

  return (
    <Sheet
      open={Boolean(day)}
      onClose={onClose}
      tall
      title={day ? `¿Qué entrenas el día ${index + 1}?` : undefined}
      subtitle="Rehacemos ese día con tu equipo y tus molestias"
    >
      {day && (
        <>
          {day.previous && (
            <button
              type="button"
              onClick={() => {
                restoreDay(day.id);
                toast(`Día ${index + 1} restaurado: ${day.previous?.title}`);
                onClose();
              }}
              className="w-full flex items-center gap-3 rounded-[20px] bg-accent-soft px-4 py-3.5 mb-3 text-left"
            >
              <RotateCcw className="w-5 h-5 text-acc shrink-0" />
              <span className="flex-1 min-w-0">
                <span className="block font-semibold">Restaurar el día original</span>
                <span className="block text-sm text-muted truncate">{day.previous.title}</span>
              </span>
            </button>
          )}
          {current && (
            <GhostButton
              className="w-full mb-3"
              onClick={() => {
                changeDayType(day.id, current);
                toast('Nuevos ejercicios para este día');
              }}
            >
              <Shuffle className="w-4 h-4" /> Otros ejercicios del mismo tipo
            </GhostButton>
          )}
          <div className="space-y-2" role="radiogroup">
            {DAY_TYPE_ORDER.map((t) => (
              <OptionRow
                key={t}
                selected={current === t}
                onClick={() => {
                  changeDayType(day.id, t);
                  toast(`Día ${index + 1} ahora es ${DAY_TYPES[t].label}`);
                  onClose();
                }}
                title={DAY_TYPES[t].label}
                hint={DAY_TYPES[t].hint}
              />
            ))}
          </div>
          <button type="button" onClick={onOrganizeWeek} className="w-full mt-4 h-12 rounded-2xl bg-surface-2 font-semibold inline-flex items-center justify-center gap-2">
            <CalendarRange className="w-4 h-4" /> Organizar toda la semana
          </button>
          <p className="text-xs text-muted mt-3 px-1">
            El cambio queda en tu plan. Si era solo para esta semana, vuelve aquí y pulsa «Restaurar el día original».
          </p>
        </>
      )}
    </Sheet>
  );
}

/* ----------------------------------------------------------------------- */
/* Organizar la semana                                                      */
/* ----------------------------------------------------------------------- */

type Row = { key: string; dayId?: string; title?: string; current?: string; type: DayTypeId | 'keep' };

const UPPER_CYCLE: DayTypeId[] = ['torso', 'brazos'];
const LOWER_CYCLE: DayTypeId[] = ['pierna', 'gluteos'];

const PRESETS: { id: string; label: string; build: (n: number) => DayTypeId[] }[] = [
  { id: 'tp', label: 'Torso / Pierna', build: (n) => Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 'torso' : 'pierna')) },
  {
    id: 'sup',
    label: 'Más tren superior',
    build: (n) => Array.from({ length: n }, (_, i) => (i === n - 1 ? 'pierna' : UPPER_CYCLE[i % UPPER_CYCLE.length]))
  },
  {
    id: 'inf',
    label: 'Más pierna y glúteo',
    build: (n) => Array.from({ length: n }, (_, i) => (i === n - 1 ? 'torso' : LOWER_CYCLE[i % LOWER_CYCLE.length]))
  },
  { id: 'etp', label: 'Empuje / Tirón / Pierna', build: (n) => Array.from({ length: n }, (_, i) => (['empuje', 'tiron', 'pierna'] as DayTypeId[])[i % 3]) },
  { id: 'full', label: 'Cuerpo completo', build: (n) => Array.from({ length: n }, () => 'full' as DayTypeId) }
];

export function WeekOrganizerSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { plan, applyWeekLayout, restoreWeek, toast } = useStore();
  const fromPlan = (): Row[] => plan.days.map((d) => ({ key: d.id, dayId: d.id, title: d.title, current: d.type, type: 'keep' }));
  const [rows, setRows] = useState<Row[]>(fromPlan);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setRows(fromPlan());
  }

  const changed = rows.some((r) => r.type !== 'keep' || !r.dayId) || rows.length !== plan.days.length;
  const anyPrevious = plan.days.some((d) => d.previous);
  const setRow = (i: number, type: Row['type']) => setRows((prev) => prev.map((r, j) => (j === i ? { ...r, type } : r)));

  return (
    <Sheet
      open={open}
      onClose={onClose}
      tall
      title="Organizar la semana"
      subtitle="Elige qué entrenas cada día"
      footer={
        <PrimaryButton
          disabled={!changed}
          onClick={() => {
            applyWeekLayout(rows.map((r) => ({ dayId: r.dayId, type: r.type })));
            toast('Semana reorganizada');
            onClose();
          }}
        >
          {changed ? 'Aplicar a la semana' : 'Sin cambios'}
        </PrimaryButton>
      }
    >
      <div className="text-xs font-bold uppercase tracking-wider text-muted mb-2 px-1">Atajos</div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              const types = p.build(rows.length);
              // Los días que ya son de ese tipo se dejan como están.
              setRows((prev) => prev.map((r, i) => ({ ...r, type: r.dayId && r.current === types[i] ? 'keep' : types[i] })));
            }}
            className="shrink-0 h-9 px-3.5 rounded-full text-sm font-semibold border border-line bg-surface-2"
          >
            {p.label}
          </button>
        ))}
      </div>

      <ul className="mt-4 space-y-2">
        {rows.map((r, i) => (
          <li key={r.key} className="flex items-center gap-2 rounded-[20px] bg-surface-2 p-2 pl-4">
            <span className="w-12 shrink-0 font-display text-xl font-bold">Día {i + 1}</span>
            <label className="flex-1 min-w-0">
              <span className="sr-only">Tipo del día {i + 1}</span>
              <select
                id={`week-row-${r.key}`}
                value={r.type}
                onChange={(e) => setRow(i, e.target.value as Row['type'])}
                className={`w-full h-11 rounded-xl px-3 font-semibold bg-surface border ${r.type === 'keep' ? 'border-transparent' : 'border-accent text-acc'}`}
              >
                {r.dayId && <option value="keep">Igual: {r.title}</option>}
                {DAY_TYPE_ORDER.map((t) => (
                  <option key={t} value={t}>
                    {DAY_TYPES[t].label}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              aria-label={`Quitar el día ${i + 1}`}
              disabled={rows.length <= 1}
              onClick={() => setRows((prev) => prev.filter((_, j) => j !== i))}
              className="w-10 h-10 shrink-0 rounded-full grid place-items-center text-muted hover:text-danger disabled:opacity-30"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </li>
        ))}
      </ul>
      {rows.length < 7 && (
        <button
          type="button"
          onClick={() => setRows((prev) => [...prev, { key: `new-${Date.now()}`, type: 'torso' }])}
          className="w-full mt-2 h-12 rounded-[20px] border-2 border-dashed border-line text-muted font-semibold inline-flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> Añadir día
        </button>
      )}

      <p className="text-xs text-muted mt-4 px-1">
        Los días que cambies se rehacen con tu equipo, tus molestias y tus zonas de enfoque. Los marcados como «Igual» no se tocan. Los días
        cambiados se pueden restaurar; los que quites, no.
      </p>
      {anyPrevious && (
        <GhostButton
          className="w-full mt-3"
          onClick={() => {
            restoreWeek();
            toast('Semana restaurada');
            onClose();
          }}
        >
          <RotateCcw className="w-4 h-4" /> Restaurar los días cambiados
        </GhostButton>
      )}
    </Sheet>
  );
}
