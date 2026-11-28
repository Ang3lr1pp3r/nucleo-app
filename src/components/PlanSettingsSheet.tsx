import { ReactNode, useState } from 'react';
import { Check, ChevronRight, Sparkles } from 'lucide-react';
import {
  ALL_EQUIPMENT,
  DAYS_OPTIONS,
  DURATIONS,
  EQUIPMENT_HINTS,
  EQUIPMENT_LABELS,
  EXPERIENCE,
  FOCUS_GROUPS,
  GOALS,
  GROUP_LABELS,
  RESTRICTION_LABELS,
  SPLITS
} from '../data/catalog';
import { PLAN_CATALOG } from '../data/programs';
import { equipmentCount, resolveSplit } from '../lib/generator';
import { useStore } from '../state/store';
import { EquipmentType, Experience, Goal, MuscleGroup, Restriction, SplitType } from '../types';
import { EquipmentIcon, MuscleFigure } from './MuscleFigure';
import { CheckDot, OptionRow, PrimaryButton, Sheet, Toggle } from './ui';

type Page = 'main' | 'goal' | 'experience' | 'restrictions' | 'place' | 'equipment' | 'days' | 'duration' | 'zones' | 'split';

const PLACES: { id: string; label: string; hint: string; equipment: Record<EquipmentType, boolean> }[] = [
  { id: 'gym', label: 'Gimnasio', hint: 'Todo el equipo disponible', equipment: { mancuernas: true, kettlebell: true, barra: true, maquinas: true, corporal: true } },
  { id: 'casa', label: 'Casa', hint: 'Mancuernas, kettlebell y peso corporal', equipment: { mancuernas: true, kettlebell: true, barra: false, maquinas: false, corporal: true } },
  { id: 'corporal', label: 'Solo peso corporal', hint: 'Parque, viaje o sin material', equipment: { mancuernas: false, kettlebell: false, barra: false, maquinas: false, corporal: true } }
];

function placeOf(eq: Record<EquipmentType, boolean>): string {
  const p = PLACES.find((pl) => ALL_EQUIPMENT.every((k) => pl.equipment[k] === eq[k]));
  return p ? p.label : 'Personalizado';
}

export function PlanSettingsSheet({ open, onClose, initialPage = 'main' }: { open: boolean; onClose: () => void; initialPage?: Page }) {
  const { settings, updateSettings, settingsDirty, regenerate, plan, applyTemplate, toast } = useStore();
  const [page, setPage] = useState<Page>(initialPage);
  const [lastOpen, setLastOpen] = useState(open);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) setPage(initialPage);
  }

  const close = () => {
    if (settingsDirty) {
      regenerate();
      toast('Plan regenerado con tus ajustes');
    }
    onClose();
  };
  const back = () => setPage('main');
  const saveFooter = <PrimaryButton onClick={back}>Guardar</PrimaryButton>;

  const zonesLabel =
    settings.focusZones.length === 0 || settings.focusZones.length >= FOCUS_GROUPS.length
      ? 'Equilibrado'
      : settings.focusZones.map((z) => GROUP_LABELS[z]).join(', ');

  if (page === 'main') {
    return (
      <Sheet
        open={open}
        onClose={close}
        tall
        title="Tu plan"
        titleAlign="left"
        footer={
          <PrimaryButton
            disabled={!settingsDirty && plan.source === 'generado'}
            onClick={() => {
              regenerate();
              toast('Plan regenerado');
              onClose();
            }}
          >
            <Sparkles className="w-5 h-5" />
            {settingsDirty || plan.source !== 'generado' ? 'Generar plan con estos ajustes' : 'El plan está al día'}
          </PrimaryButton>
        }
      >
        <Group>
          <Row label="Objetivo" value={GOALS[settings.goal].label} onClick={() => setPage('goal')} />
          <Row label="Experiencia" value={EXPERIENCE[settings.experience].label} onClick={() => setPage('experience')} />
          <Row
            label="Molestias o lesiones"
            value={settings.restrictions.length ? settings.restrictions.map((r) => RESTRICTION_LABELS[r]).join(', ') : 'Ninguna'}
            onClick={() => setPage('restrictions')}
          />
        </Group>
        <Group>
          <Row label="Lugar" value={placeOf(settings.equipment)} onClick={() => setPage('place')} />
          <Row label="Equipo" value={`${equipmentCount(settings)} de ${ALL_EQUIPMENT.length}`} onClick={() => setPage('equipment')} />
        </Group>
        <Group>
          <Row label="Entrenamientos" value={`${settings.daysPerWeek} por semana`} onClick={() => setPage('days')} />
          <Row label="Duración" value={`${settings.durationMin} min`} onClick={() => setPage('duration')} />
          <Row label="Zonas de enfoque" value={zonesLabel} onClick={() => setPage('zones')} />
          <Row
            label="División"
            value={settings.split === 'auto' ? `Auto · ${SPLITS[resolveSplit(settings)].label}` : SPLITS[settings.split].label}
            onClick={() => setPage('split')}
          />
        </Group>
        <Group>
          <ToggleRow
            label="Finisher metabólico"
            hint="Bloque HIIT corto al final de cada sesión"
            on={settings.finisher}
            onChange={(v) => updateSettings({ finisher: v })}
          />
          <ToggleRow
            label="Calentamiento"
            hint="Movilidad y activación antes de empezar"
            on={settings.warmup}
            onChange={(v) => updateSettings({ warmup: v })}
          />
        </Group>

        <h3 className="font-display text-xl font-bold mt-6 mb-2 px-1">Planes predefinidos</h3>
        <div className="space-y-2">
          {PLAN_CATALOG.map((tpl) => {
            const active = plan.source === 'plantilla' && plan.templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  applyTemplate(tpl.id);
                  toast(`Plan activo: ${tpl.name}`);
                  onClose();
                }}
                className={`w-full text-left rounded-[20px] p-4 border-2 ${active ? 'border-accent bg-accent-soft' : 'border-transparent bg-surface-2'}`}
              >
                <div className="flex items-center gap-2">
                  <span className="flex-1 font-semibold">{tpl.name}</span>
                  {active && <Check className="w-5 h-5 text-acc" />}
                </div>
                <div className="text-xs font-bold uppercase tracking-wide text-acc mt-1">{tpl.badge}</div>
                <p className="text-sm text-muted mt-1">{tpl.summary}</p>
              </button>
            );
          })}
        </div>
      </Sheet>
    );
  }

  const sub = (title: string, children: ReactNode, subtitle?: string, short?: boolean) => (
    <Sheet open={open} onClose={close} onBack={back} title={title} subtitle={subtitle} tall={!short} footer={saveFooter}>
      {children}
    </Sheet>
  );

  switch (page) {
    case 'goal':
      return sub(
        '¿Cuál es tu objetivo?',
        <div className="space-y-2.5">
          {(Object.keys(GOALS) as Goal[]).map((g) => (
            <OptionRow
              key={g}
              selected={settings.goal === g}
              onClick={() => updateSettings({ goal: g })}
              title={GOALS[g].label}
              hint={`${GOALS[g].hint} · ${GOALS[g].sets} × ${GOALS[g].reps}, ${GOALS[g].restSec} s`}
            />
          ))}
        </div>,
        'Define series, repeticiones y descansos'
      );
    case 'experience':
      return sub(
        '¿Cuánta experiencia tienes?',
        <div className="space-y-2.5">
          {(Object.keys(EXPERIENCE) as Experience[]).map((x) => (
            <OptionRow key={x} selected={settings.experience === x} onClick={() => updateSettings({ experience: x })} title={EXPERIENCE[x].label} hint={EXPERIENCE[x].hint} />
          ))}
        </div>,
        'Ajusta los pesos iniciales y el número de series'
      );
    case 'restrictions':
      return sub(
        '¿Alguna molestia o lesión?',
        <div className="space-y-2.5">
          <OptionRow kind="check" selected={settings.restrictions.length === 0} onClick={() => updateSettings({ restrictions: [] })} title="Ninguna" />
          {(Object.keys(RESTRICTION_LABELS) as Restriction[]).map((r) => {
            const on = settings.restrictions.includes(r);
            return (
              <OptionRow
                key={r}
                kind="check"
                selected={on}
                onClick={() =>
                  updateSettings({ restrictions: on ? settings.restrictions.filter((x) => x !== r) : [...settings.restrictions, r] })
                }
                title={RESTRICTION_LABELS[r]}
              />
            );
          })}
          <p className="text-xs text-muted px-1 pt-2">Quitamos los ejercicios que cargan esa zona. Ante dolor, consulta a un profesional.</p>
        </div>,
        'Evitamos los ejercicios que la cargan'
      );
    case 'place':
      return sub(
        '¿Dónde entrenas?',
        <div className="space-y-2.5">
          {PLACES.map((p) => (
            <OptionRow
              key={p.id}
              selected={placeOf(settings.equipment) === p.label}
              onClick={() => updateSettings({ equipment: { ...p.equipment } })}
              title={p.label}
              hint={p.hint}
            />
          ))}
        </div>,
        'Cambia el equipo disponible de una vez'
      );
    case 'equipment':
      return sub(
        'Mi equipo',
        <div className="space-y-2">
          {ALL_EQUIPMENT.map((k) => {
            const on = settings.equipment[k];
            const isLast = on && equipmentCount(settings) === 1;
            return (
              <button
                key={k}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => {
                  if (isLast) return toast('Deja al menos un tipo de equipo');
                  updateSettings({ equipment: { ...settings.equipment, [k]: !on } });
                }}
                className="w-full flex items-center gap-4 py-2 text-left"
              >
                <span className="w-14 h-14 rounded-2xl bg-surface-2 grid place-items-center text-text">
                  <EquipmentIcon type={k} />
                </span>
                <span className="flex-1">
                  <span className="block font-semibold">{EQUIPMENT_LABELS[k]}</span>
                  <span className="block text-sm text-muted">{EQUIPMENT_HINTS[k]}</span>
                </span>
                <CheckDot on={on} />
              </button>
            );
          })}
        </div>,
        'Solo usamos ejercicios que puedas hacer'
      );
    case 'days':
      return sub(
        '¿Cuántos días por semana?',
        <Chips options={DAYS_OPTIONS} value={settings.daysPerWeek} onChange={(v) => updateSettings({ daysPerWeek: v })} />,
        undefined,
        true
      );
    case 'duration':
      return sub(
        '¿Cuánto dura cada sesión?',
        <Chips options={DURATIONS} value={settings.durationMin} suffix=" min" onChange={(v) => updateSettings({ durationMin: v })} />,
        'Incluye calentamiento y finisher',
        true
      );
    case 'split':
      return sub(
        '¿Cómo repartimos los días?',
        <div className="space-y-2.5">
          {(Object.keys(SPLITS) as SplitType[]).map((k) => (
            <OptionRow key={k} selected={settings.split === k} onClick={() => updateSettings({ split: k })} title={SPLITS[k].label} hint={SPLITS[k].hint} />
          ))}
        </div>
      );
    case 'zones': {
      const zones = settings.focusZones;
      const balanced = zones.length === 0;
      const toggle = (g: MuscleGroup) =>
        updateSettings({ focusZones: zones.includes(g) ? zones.filter((z) => z !== g) : [...zones, g] });
      return sub(
        '¿En qué zonas quieres enfocarte?',
        <div className="grid grid-cols-3 gap-x-3 gap-y-4">
          <ZoneTile label="Equilibrado" on={balanced} onClick={() => updateSettings({ focusZones: [] })} groups="todo" />
          {FOCUS_GROUPS.map((g) => (
            <ZoneTile key={g} label={GROUP_LABELS[g]} on={zones.includes(g)} onClick={() => toggle(g)} groups={g} />
          ))}
        </div>,
        'Reciben más ejercicios en cada sesión'
      );
    }
  }
  return null;
}

function Group({ children }: { children: ReactNode }) {
  return <div className="bg-surface-2 rounded-[20px] overflow-hidden mb-3 divide-y divide-line">{children}</div>;
}

function Row({ label, value, onClick }: { label: string; value: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="w-full flex items-center gap-3 px-4 py-4 text-left">
      <span className="font-semibold shrink-0">{label}</span>
      <span className="flex-1 text-right text-muted truncate">{value}</span>
      <ChevronRight className="w-4 h-4 text-dim shrink-0" />
    </button>
  );
}

function ToggleRow({ label, hint, on, onChange }: { label: string; hint: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <div className="flex-1">
        <div className="font-semibold">{label}</div>
        <div className="text-xs text-muted">{hint}</div>
      </div>
      <Toggle on={on} onChange={onChange} label={label} />
    </div>
  );
}

function Chips({ options, value, onChange, suffix = '' }: { options: number[]; value: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <div className="flex flex-wrap justify-center gap-2.5 py-4" role="radiogroup">
      {options.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          onClick={() => onChange(n)}
          className={`min-w-16 h-14 px-4 rounded-2xl border-2 font-bold text-lg ${
            value === n ? 'border-accent bg-accent-soft text-acc' : 'border-transparent bg-surface-2'
          }`}
        >
          {n}
          {suffix}
        </button>
      ))}
    </div>
  );
}

function ZoneTile({ label, on, onClick, groups }: { label: string; on: boolean; onClick: () => void; groups: MuscleGroup | 'todo' }) {
  return (
    <button type="button" role="checkbox" aria-checked={on} onClick={onClick} className="flex flex-col items-center gap-2 text-sm font-semibold">
      <span
        className={`relative w-full aspect-square rounded-[20px] border-2 grid place-items-center ${
          on ? 'border-accent bg-accent-soft' : 'border-transparent bg-surface-2'
        }`}
      >
        <MuscleFigure groups={groups} className="w-[62%] h-auto" />
        {on && (
          <span className="absolute -top-2 -right-2">
            <CheckDot on size={26} />
          </span>
        )}
      </span>
      {label}
    </button>
  );
}

