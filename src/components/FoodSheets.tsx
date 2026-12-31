import { useMemo, useState } from 'react';
import { Minus, Plus, Search, Trash2, Zap, PencilLine } from 'lucide-react';
import { FOOD_CATEGORIES } from '../data/foods';
import { computeTargets, defaultWaterGoal, goalOf, macrosFor, MEALS, parseNum } from '../lib/nutrition';
import { makeMatcher } from '../lib/search';
import { useStore } from '../state/store';
import { DeficitProfile, FoodCategory, FoodEntry, FoodItem, MealId } from '../types';
import { GhostButton, PrimaryButton, Sheet, fmtNum } from './ui';

const inputCls = 'mt-1 w-full h-11 rounded-xl bg-surface-2 px-3 font-semibold tabular-nums placeholder:text-dim placeholder:font-normal';

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  numeric
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  numeric?: boolean;
}) {
  return (
    <label className="block" htmlFor={id}>
      <span className="text-xs font-semibold text-muted">{label}</span>
      <input
        id={id}
        value={value}
        inputMode={numeric ? 'decimal' : undefined}
        placeholder={placeholder}
        onChange={(e) => onChange(numeric ? e.target.value.replace(/[^\d.,]/g, '') : e.target.value)}
        className={inputCls}
      />
    </label>
  );
}

function MealPicker({ value, onChange }: { value: MealId; onChange: (m: MealId) => void }) {
  return (
    <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-surface-2" role="radiogroup" aria-label="Comida">
      {MEALS.map((m) => (
        <button
          key={m.id}
          type="button"
          role="radio"
          aria-checked={value === m.id}
          onClick={() => onChange(m.id)}
          className={`h-10 rounded-lg text-xs font-bold ${value === m.id ? 'bg-surface text-acc shadow-sm' : 'text-muted'}`}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}

function MacroRow({ kcal, p, c, f }: { kcal: number; p: number; c: number; f: number }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {[
        [String(Math.round(kcal)), 'kcal'],
        [`${fmtNum(p)} g`, 'Proteína'],
        [`${fmtNum(c)} g`, 'Carbos'],
        [`${fmtNum(f)} g`, 'Grasas']
      ].map(([v, k]) => (
        <div key={k} className="bg-surface-2 rounded-2xl py-3 text-center">
          <div className="font-display text-xl font-bold tabular-nums">{v}</div>
          <div className="text-[11px] text-muted">{k}</div>
        </div>
      ))}
    </div>
  );
}

/** Texto corto de la porción por defecto de un alimento: "1 taza (158 g) · 205 kcal". */
function defaultPortionText(f: FoodItem) {
  const pt = f.portions[0];
  if (!pt) return `100 g · ${f.kcal} kcal`;
  return `${pt.label} (${fmtNum(pt.g)} g) · ${Math.round((f.kcal * pt.g) / 100)} kcal`;
}

/* ----------------------------------------------------------------------- */
/* Añadir o editar lo que se comió                                          */
/* ----------------------------------------------------------------------- */

type Step = 'list' | 'portion' | 'custom' | 'quick';

export function AddFoodSheet({
  open,
  onClose,
  date,
  meal: initialMeal,
  editing
}: {
  open: boolean;
  onClose: () => void;
  date: string;
  meal: MealId;
  editing?: FoodEntry | null;
}) {
  const { foodById, addFoodEntry, updateFoodEntry, removeFoodEntry, toast } = useStore();
  const [step, setStep] = useState<Step>('list');
  const [food, setFood] = useState<FoodItem | null>(null);
  const [meal, setMeal] = useState<MealId>(initialMeal);
  const [wasOpen, setWasOpen] = useState(false);

  // Al abrir, empieza en la lista o, si se edita, en la porción del alimento.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setMeal(editing?.meal ?? initialMeal);
      const f = editing?.foodId ? foodById[editing.foodId] : undefined;
      setFood(f ?? null);
      setStep(editing ? (f ? 'portion' : 'quick') : 'list');
    }
  }

  const mealLabel = MEALS.find((m) => m.id === meal)?.label ?? '';
  const back = editing ? undefined : () => setStep('list');

  const save = (e: Omit<FoodEntry, 'id' | 'date' | 'meal'>) => {
    if (editing) {
      updateFoodEntry(editing.id, { ...e, meal });
      toast('Cambios guardados');
    } else {
      addFoodEntry({ ...e, date, meal });
      toast(`Añadido a ${mealLabel.toLowerCase()}`);
    }
    onClose();
  };
  const remove = editing
    ? () => {
        removeFoodEntry(editing.id);
        toast('Quitado');
        onClose();
      }
    : undefined;

  if (!open) return null;
  if (step === 'portion' && food)
    return (
      <PortionStep
        key={food.id}
        food={food}
        meal={meal}
        setMeal={setMeal}
        editing={editing ?? null}
        onBack={back}
        onClose={onClose}
        onSave={save}
        onRemove={remove}
      />
    );
  if (step === 'custom')
    return (
      <CustomFoodStep
        onBack={() => setStep('list')}
        onClose={onClose}
        onCreated={(f) => {
          setFood(f);
          setStep('portion');
        }}
      />
    );
  if (step === 'quick')
    return <QuickStep meal={meal} setMeal={setMeal} editing={editing ?? null} onBack={back} onClose={onClose} onSave={save} onRemove={remove} />;
  return (
    <FoodListStep
      mealLabel={mealLabel}
      onClose={onClose}
      onPick={(f) => {
        setFood(f);
        setStep('portion');
      }}
      onCustom={() => setStep('custom')}
      onQuick={() => setStep('quick')}
    />
  );
}

function FoodListStep({
  mealLabel,
  onClose,
  onPick,
  onCustom,
  onQuick
}: {
  mealLabel: string;
  onClose: () => void;
  onPick: (f: FoodItem) => void;
  onCustom: () => void;
  onQuick: () => void;
}) {
  const { allFoods, foodById, foodLog, customFoods, removeCustomFood, toast } = useStore();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<FoodCategory | 'todos'>('todos');

  const recents = useMemo(() => {
    const seen = new Set<string>();
    const out: FoodItem[] = [];
    for (let i = foodLog.length - 1; i >= 0 && out.length < 10; i--) {
      const id = foodLog[i].foodId;
      if (id && !seen.has(id) && foodById[id]) {
        seen.add(id);
        out.push(foodById[id]);
      }
    }
    return out;
  }, [foodLog, foodById]);

  const list = useMemo(() => {
    const matches = makeMatcher(q);
    return allFoods
      .filter((f) => (cat === 'todos' || f.cat === cat) && matches(f.name))
      .sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }, [allFoods, q, cat]);

  const chips: { id: FoodCategory | 'todos'; label: string }[] = [
    { id: 'todos', label: 'Todos' },
    ...(customFoods.length ? [{ id: 'propios' as const, label: 'Mis alimentos' }] : []),
    ...FOOD_CATEGORIES
  ];
  const showRecents = !q.trim() && cat === 'todos' && recents.length > 0;

  const row = (f: FoodItem) => (
    <li key={f.id} className="flex items-center gap-2">
      <button type="button" onClick={() => onPick(f)} className="flex-1 min-w-0 text-left py-3 px-1">
        <div className="font-semibold leading-tight">{f.name}</div>
        <div className="text-xs text-muted mt-0.5 tabular-nums">{defaultPortionText(f)}</div>
      </button>
      {f.cat === 'propios' ? (
        <button
          type="button"
          aria-label={`Borrar ${f.name} de mis alimentos`}
          onClick={() => {
            removeCustomFood(f.id);
            toast('Alimento borrado');
          }}
          className="w-10 h-10 rounded-full grid place-items-center text-dim hover:text-danger"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      ) : (
        <button type="button" aria-label={`Añadir ${f.name}`} onClick={() => onPick(f)} className="w-10 h-10 rounded-full bg-surface-2 grid place-items-center text-acc">
          <Plus className="w-5 h-5" />
        </button>
      )}
    </li>
  );

  return (
    <Sheet open onClose={onClose} title={`Añadir a ${mealLabel.toLowerCase()}`} tall>
      <div className="relative">
        <Search className="w-5 h-5 text-dim absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar alimento"
          aria-label="Buscar alimento"
          className="w-full h-12 rounded-full bg-surface-2 pl-12 pr-4 font-semibold placeholder:text-dim placeholder:font-normal"
        />
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar mt-3 -mx-4 px-4">
        {chips.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={cat === c.id}
            onClick={() => setCat(c.id)}
            className={`h-9 px-3.5 shrink-0 rounded-full text-sm font-semibold border ${
              cat === c.id ? 'bg-accent-soft border-accent text-acc' : 'border-line text-muted'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 mt-3">
        <GhostButton onClick={onCustom}>
          <PencilLine className="w-4 h-4" /> Crear alimento
        </GhostButton>
        <GhostButton onClick={onQuick}>
          <Zap className="w-4 h-4" /> Calorías rápidas
        </GhostButton>
      </div>
      {showRecents && (
        <>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted mt-5 px-1">Recientes</h3>
          <ul className="divide-y divide-line">{recents.map(row)}</ul>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted mt-5 px-1">Todos</h3>
        </>
      )}
      {list.length ? (
        <ul className="divide-y divide-line">{list.map(row)}</ul>
      ) : (
        <div className="text-center text-muted py-10">
          <p>No está en la lista.</p>
          <button type="button" onClick={onCustom} className="mt-2 font-bold text-acc">
            Crear "{q.trim() || 'alimento'}"
          </button>
        </div>
      )}
      <p className="text-[11px] text-dim mt-4 px-1">Valores aproximados por porción, basados en tablas de referencia (USDA). Revisa la etiqueta si es un producto envasado.</p>
    </Sheet>
  );
}

function PortionStep({
  food,
  meal,
  setMeal,
  editing,
  onBack,
  onClose,
  onSave,
  onRemove
}: {
  food: FoodItem;
  meal: MealId;
  setMeal: (m: MealId) => void;
  editing: FoodEntry | null;
  onBack?: () => void;
  onClose: () => void;
  onSave: (e: Omit<FoodEntry, 'id' | 'date' | 'meal'>) => void;
  onRemove?: () => void;
}) {
  const startUnit = editing && (editing.unit === 'g' || food.portions.some((p) => p.label === editing.unit)) ? editing.unit : (food.portions[0]?.label ?? 'g');
  const [unit, setUnit] = useState(startUnit);
  const [qty, setQty] = useState(editing && editing.unit !== 'g' ? editing.qty : 1);
  const [gramsText, setGramsText] = useState(String(editing?.grams ?? food.portions[0]?.g ?? 100));
  const portion = food.portions.find((p) => p.label === unit);
  const grams = portion ? Math.round(qty * portion.g * 10) / 10 : parseNum(gramsText);
  const m = macrosFor(food, grams);
  const mealLabel = MEALS.find((x) => x.id === meal)?.label ?? '';

  return (
    <Sheet
      open
      onClose={onClose}
      onBack={onBack}
      title={food.name}
      subtitle={`Por 100 g: ${food.kcal} kcal · P ${fmtNum(food.p)} · C ${fmtNum(food.c)} · G ${fmtNum(food.f)}`}
      footer={
        <div className="flex gap-2">
          {onRemove && (
            <button type="button" aria-label="Quitar" onClick={onRemove} className="h-14 w-14 shrink-0 rounded-full bg-surface-2 grid place-items-center text-danger">
              <Trash2 className="w-5 h-5" />
            </button>
          )}
          <PrimaryButton
            disabled={grams <= 0}
            onClick={() => onSave({ foodId: food.id, name: food.name, unit: portion ? unit : 'g', qty: portion ? qty : grams, grams, ...m })}
          >
            {editing ? 'Guardar' : `Añadir a ${mealLabel.toLowerCase()}`}
          </PrimaryButton>
        </div>
      }
    >
      <h3 className="text-sm font-semibold text-muted px-1 mb-2">Porción</h3>
      <div className="flex flex-wrap gap-2">
        {[...food.portions.map((p) => p.label), 'g'].map((u) => (
          <button
            key={u}
            type="button"
            aria-pressed={unit === u}
            onClick={() => {
              if (u === 'g') setGramsText(String(grams || 100));
              setUnit(u);
            }}
            className={`h-10 px-4 rounded-full text-sm font-semibold border ${unit === u ? 'bg-accent-soft border-accent text-acc' : 'border-line text-muted'}`}
          >
            {u === 'g' ? 'Gramos' : u}
          </button>
        ))}
      </div>

      <div className="bg-surface-2 rounded-[20px] p-4 mt-4">
        {portion ? (
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Menos cantidad"
              onClick={() => setQty((v) => Math.max(0.25, v > 1 ? v - 0.5 : v - 0.25))}
              className="w-12 h-12 rounded-full bg-surface grid place-items-center"
            >
              <Minus className="w-5 h-5" />
            </button>
            <div className="text-center">
              <div className="font-display text-[44px] font-bold tabular-nums leading-none">{fmtNum(qty, 2)}</div>
              <div className="text-xs text-muted mt-1 tabular-nums">
                {unit} · {fmtNum(grams)} g
              </div>
            </div>
            <button
              type="button"
              aria-label="Más cantidad"
              onClick={() => setQty((v) => (v < 1 ? v + 0.25 : v + 0.5))}
              className="w-12 h-12 rounded-full bg-surface grid place-items-center"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <label className="flex items-center justify-between gap-3" htmlFor="food-grams">
            <span className="font-semibold">Cantidad en gramos</span>
            <input
              id="food-grams"
              inputMode="decimal"
              value={gramsText}
              onChange={(e) => setGramsText(e.target.value.replace(/[^\d.,]/g, ''))}
              className="w-28 h-12 rounded-xl bg-surface px-3 text-right font-display text-2xl font-bold tabular-nums"
            />
          </label>
        )}
      </div>

      <div className="mt-4">
        <MacroRow {...m} />
      </div>
      <h3 className="text-sm font-semibold text-muted px-1 mt-5 mb-2">Comida</h3>
      <MealPicker value={meal} onChange={setMeal} />
    </Sheet>
  );
}

function CustomFoodStep({ onBack, onClose, onCreated }: { onBack: () => void; onClose: () => void; onCreated: (f: FoodItem) => void }) {
  const { addCustomFood, toast } = useStore();
  const [name, setName] = useState('');
  const [label, setLabel] = useState('1 porción');
  const [grams, setGrams] = useState('100');
  const [kcal, setKcal] = useState('');
  const [p, setP] = useState('');
  const [c, setC] = useState('');
  const [f, setF] = useState('');
  const g = parseNum(grams);
  const valid = name.trim().length > 0 && g > 0 && parseNum(kcal) > 0;

  return (
    <Sheet
      open
      onClose={onClose}
      onBack={onBack}
      title="Crear alimento"
      subtitle="Copia los valores de la etiqueta. Se guarda en Mis alimentos."
      footer={
        <PrimaryButton
          disabled={!valid}
          onClick={() => {
            const k = 100 / g;
            const r = (v: string) => Math.round(parseNum(v) * k * 10) / 10;
            const food = addCustomFood({
              name: name.trim(),
              kcal: Math.round(parseNum(kcal) * k),
              p: r(p),
              c: r(c),
              f: r(f),
              portions: [{ label: label.trim() || '1 porción', g }]
            });
            toast('Alimento creado');
            onCreated(food);
          }}
        >
          Guardar y elegir cantidad
        </PrimaryButton>
      }
    >
      <div className="space-y-3">
        <TextField id="cf-name" label="Nombre" value={name} onChange={setName} placeholder="Ej.: Yogur proteico de frutilla" />
        <div className="grid grid-cols-2 gap-2.5">
          <TextField id="cf-label" label="Porción" value={label} onChange={setLabel} placeholder="1 porción" />
          <TextField id="cf-grams" label="Gramos de la porción" value={grams} onChange={setGrams} numeric />
        </div>
        <p className="text-xs text-muted px-1">Valores de esa porción:</p>
        <div className="grid grid-cols-2 gap-2.5">
          <TextField id="cf-kcal" label="Calorías (kcal)" value={kcal} onChange={setKcal} numeric />
          <TextField id="cf-p" label="Proteína (g)" value={p} onChange={setP} numeric placeholder="0" />
          <TextField id="cf-c" label="Carbohidratos (g)" value={c} onChange={setC} numeric placeholder="0" />
          <TextField id="cf-f" label="Grasas (g)" value={f} onChange={setF} numeric placeholder="0" />
        </div>
      </div>
    </Sheet>
  );
}

function QuickStep({
  meal,
  setMeal,
  editing,
  onBack,
  onClose,
  onSave,
  onRemove
}: {
  meal: MealId;
  setMeal: (m: MealId) => void;
  editing: FoodEntry | null;
  onBack?: () => void;
  onClose: () => void;
  onSave: (e: Omit<FoodEntry, 'id' | 'date' | 'meal'>) => void;
  onRemove?: () => void;
}) {
  const str = (v?: number) => (v ? String(v).replace('.', ',') : '');
  const [name, setName] = useState(editing?.name === 'Calorías rápidas' ? '' : (editing?.name ?? ''));
  const [kcal, setKcal] = useState(str(editing?.kcal));
  const [p, setP] = useState(str(editing?.p));
  const [c, setC] = useState(str(editing?.c));
  const [f, setF] = useState(str(editing?.f));
  const mealLabel = MEALS.find((x) => x.id === meal)?.label ?? '';

  return (
    <Sheet
      open
      onClose={onClose}
      onBack={onBack}
      title="Calorías rápidas"
      subtitle="Para una comida fuera de casa o cuando ya sabes las calorías."
      footer={
        <div className="flex gap-2">
          {onRemove && (
            <button type="button" aria-label="Quitar" onClick={onRemove} className="h-14 w-14 shrink-0 rounded-full bg-surface-2 grid place-items-center text-danger">
              <Trash2 className="w-5 h-5" />
            </button>
          )}
          <PrimaryButton
            disabled={parseNum(kcal) <= 0}
            onClick={() =>
              onSave({
                foodId: undefined,
                name: name.trim() || 'Calorías rápidas',
                unit: 'rápido',
                qty: 1,
                grams: 0,
                kcal: Math.round(parseNum(kcal)),
                p: parseNum(p),
                c: parseNum(c),
                f: parseNum(f)
              })
            }
          >
            {editing ? 'Guardar' : `Añadir a ${mealLabel.toLowerCase()}`}
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-3">
        <TextField id="qa-name" label="Descripción (opcional)" value={name} onChange={setName} placeholder="Ej.: Almuerzo en el trabajo" />
        <TextField id="qa-kcal" label="Calorías (kcal)" value={kcal} onChange={setKcal} numeric />
        <div className="grid grid-cols-3 gap-2.5">
          <TextField id="qa-p" label="Proteína (g)" value={p} onChange={setP} numeric placeholder="0" />
          <TextField id="qa-c" label="Carbos (g)" value={c} onChange={setC} numeric placeholder="0" />
          <TextField id="qa-f" label="Grasas (g)" value={f} onChange={setF} numeric placeholder="0" />
        </div>
        <h3 className="text-sm font-semibold text-muted px-1 pt-2">Comida</h3>
        <MealPicker value={meal} onChange={setMeal} />
      </div>
    </Sheet>
  );
}

/* ----------------------------------------------------------------------- */
/* Meta diaria                                                              */
/* ----------------------------------------------------------------------- */

export function GoalSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { deficit: profile, setDeficit, waterGoalPref, setWaterGoalPref } = useStore();
  const t = computeTargets(profile);
  const goal = goalOf(profile);
  const set = (patch: Partial<DeficitProfile>) => setDeficit({ ...profile, ...patch });
  const waterGoal = waterGoalPref ?? defaultWaterGoal(profile.weightKg);

  const num = (id: string, label: string, value: number, min: number, onVal: (v: number) => void) => (
    <label className="block" htmlFor={id}>
      <span className="text-xs font-semibold text-muted">{label}</span>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onVal(Math.max(min, Number(e.target.value) || min))}
        className={inputCls}
      />
    </label>
  );

  const seg = <T extends string | number>(opts: [T, string, string?][], value: T, onPick: (v: T) => void, label: string) => (
    <div className={`grid gap-1 p-1 mt-1 rounded-xl bg-surface-2`} style={{ gridTemplateColumns: `repeat(${opts.length}, minmax(0, 1fr))` }} role="radiogroup" aria-label={label}>
      {opts.map(([v, l, hint]) => (
        <button
          key={String(v)}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onPick(v)}
          className={`min-h-10 py-1.5 rounded-lg text-xs font-bold ${value === v ? 'bg-surface text-acc shadow-sm' : 'text-muted'}`}
        >
          {l}
          {hint && <span className="block text-[10px] font-semibold opacity-70">{hint}</span>}
        </button>
      ))}
    </div>
  );

  return (
    <Sheet open={open} onClose={onClose} title="Tu meta diaria" tall footer={<PrimaryButton onClick={onClose}>Listo</PrimaryButton>}>
      <div className="rounded-2xl bg-accent-soft p-4">
        <div className="text-xs font-bold uppercase tracking-wider text-acc">Calorías al día</div>
        <div className="font-display text-[48px] font-bold leading-none tabular-nums mt-1">
          {t.kcal.toLocaleString('es-ES')}
          <span className="font-sans text-base text-muted ml-1">kcal</span>
        </div>
        <div className="text-xs text-muted tabular-nums mt-1">
          Mantenimiento ~{t.tdee.toLocaleString('es-ES')} kcal · metabolismo basal {t.bmr.toLocaleString('es-ES')} kcal
          {profile.kcalAdjust ? ` · ajuste ${profile.kcalAdjust > 0 ? '+' : ''}${profile.kcalAdjust}` : ''}
        </div>
        <div className="grid grid-cols-3 gap-2 mt-4">
          {[
            ['Proteína', t.protein],
            ['Grasas', t.fat],
            ['Carbohidratos', t.carbs]
          ].map(([k, v]) => (
            <div key={k as string} className="bg-surface rounded-xl p-2.5 text-center">
              <div className="font-display text-2xl font-bold tabular-nums">{v} g</div>
              <div className="text-[11px] text-muted">{k}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <span className="text-xs font-semibold text-muted">Objetivo</span>
        {seg<'bajar' | 'mantener' | 'ganar'>(
          [
            ['bajar', 'Bajar grasa'],
            ['mantener', 'Mantener'],
            ['ganar', 'Ganar músculo']
          ],
          goal,
          (g) => set({ deficitTarget: g === 'bajar' ? 450 : g === 'ganar' ? -250 : 0, kcalAdjust: 0, adjustedAt: undefined }),
          'Objetivo'
        )}
      </div>
      {goal === 'bajar' && (
        <div className="mt-3">
          <span className="text-xs font-semibold text-muted">Ritmo de déficit</span>
          {seg<number>(
            [
              [250, 'Recomp.', '−250'],
              [300, 'Suave', '−300'],
              [450, 'Óptimo', '−450'],
              [600, 'Agresivo', '−600']
            ],
            profile.deficitTarget,
            (v) => set({ deficitTarget: v }),
            'Ritmo de déficit'
          )}
        </div>
      )}
      {goal === 'ganar' && <p className="text-xs text-muted mt-2 px-1">Superávit ligero de 250 kcal para ganar músculo con poca grasa.</p>}

      <div className="grid grid-cols-3 gap-2.5 mt-5">
        {num('goal-weight', 'Peso (kg)', profile.weightKg, 35, (v) => set({ weightKg: v }))}
        {num('goal-height', 'Altura (cm)', profile.heightCm, 120, (v) => set({ heightCm: v }))}
        {num('goal-age', 'Edad', profile.age, 16, (v) => set({ age: v }))}
      </div>
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2.5 mt-2.5">
        <label className="block" htmlFor="goal-sex">
          <span className="text-xs font-semibold text-muted">Sexo</span>
          <select id="goal-sex" value={profile.sex} onChange={(e) => set({ sex: e.target.value as DeficitProfile['sex'] })} className={inputCls}>
            <option value="masculino">Masculino</option>
            <option value="femenino">Femenino</option>
          </select>
        </label>
        <label className="block" htmlFor="goal-activity">
          <span className="text-xs font-semibold text-muted">Actividad</span>
          <select id="goal-activity" value={profile.activityFactor} onChange={(e) => set({ activityFactor: Number(e.target.value) })} className={inputCls}>
            <option value={1.375}>Ligera (1–2 días)</option>
            <option value={1.55}>Moderada (3–4 días)</option>
            <option value={1.725}>Alta (5–6 días)</option>
          </select>
        </label>
      </div>
      {Boolean(profile.kcalAdjust) && (
        <GhostButton className="w-full mt-3" onClick={() => set({ kcalAdjust: 0, adjustedAt: undefined })}>
          Quitar el ajuste de {profile.kcalAdjust! > 0 ? '+' : ''}
          {profile.kcalAdjust} kcal
        </GhostButton>
      )}

      <div className="flex items-center justify-between gap-3 bg-surface-2 rounded-[20px] px-4 py-3 mt-5">
        <div>
          <div className="font-semibold">Agua al día</div>
          <div className="text-xs text-muted">
            Vasos de 250 ml · {fmtNum((waterGoal * 250) / 1000)} L{waterGoalPref == null ? ' (según tu peso)' : ''}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Menos vasos" onClick={() => setWaterGoalPref(Math.max(4, waterGoal - 1))} className="w-9 h-9 rounded-full bg-surface grid place-items-center">
            <Minus className="w-4 h-4" />
          </button>
          <output className="min-w-[32px] text-center font-bold text-lg tabular-nums">{waterGoal}</output>
          <button type="button" aria-label="Más vasos" onClick={() => setWaterGoalPref(Math.min(20, waterGoal + 1))} className="w-9 h-9 rounded-full bg-surface grid place-items-center">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
      <p className="text-xs text-muted mt-4 px-1">
        Estimación con la fórmula de Mifflin-St Jeor. El peso se actualiza solo cuando registras una medida en Cuerpo. Es orientativa, no sustituye a un profesional de la nutrición.
      </p>
    </Sheet>
  );
}
