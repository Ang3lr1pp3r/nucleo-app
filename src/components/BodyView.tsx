import { useMemo, useState } from 'react';
import { Footprints, Minus, Plus, Ruler, Scale, Trash2 } from 'lucide-react';
import { useStore } from '../state/store';
import { DeficitProfile } from '../types';
import { LineSpark } from './charts';
import { Card, PageTitle, PrimaryButton, SectionTitle, Sheet, Tag, fmtNum } from './ui';

function shortDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

export function BodyView() {
  const { measurements, setMeasurements, deficit, setDeficit } = useStore();
  const [logOpen, setLogOpen] = useState(false);
  const sorted = useMemo(() => [...measurements].sort((a, b) => a.date.localeCompare(b.date)), [measurements]);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  const ratio = last ? last.waistCm / deficit.heightCm : 0;
  const lvl = ratio < 0.43 ? 0 : ratio < 0.5 ? 1 : ratio < 0.58 ? 2 : 3;
  const lvlName = ['Muy baja', 'Saludable', 'Elevada', 'Alta'][lvl];
  const steps = sorted.slice(-7).filter((m) => m.steps > 0);
  const avgSteps = steps.length ? Math.round(steps.reduce((t, m) => t + m.steps, 0) / steps.length) : 0;

  return (
    <div>
      <PageTitle>Cuerpo</PageTitle>

      {!last && (
        <Card className="text-center py-8">
          <Scale className="w-10 h-10 mx-auto text-acc" />
          <h2 className="font-display text-2xl font-bold mt-3">Registra tu primera medida</h2>
          <p className="text-sm text-muted mt-1 max-w-xs mx-auto">Peso, cintura y pasos. Con dos registros verás tu tendencia.</p>
          <div className="mt-5 max-w-xs mx-auto">
            <PrimaryButton onClick={() => setLogOpen(true)}>Registrar medida</PrimaryButton>
          </div>
        </Card>
      )}

      {last && (
        <div className="space-y-3">
          <Card>
            <div className="flex items-center gap-2 text-muted font-semibold">
              <Scale className="w-5 h-5" />
              <span className="flex-1">Peso</span>
              {first !== last && <Delta value={last.weightKg - first.weightKg} unit="kg" />}
            </div>
            <div className="flex items-end justify-between gap-3 mt-2">
              <div className="font-display text-[56px] font-bold leading-none tabular-nums">
                {fmtNum(last.weightKg)}
                <span className="font-sans text-base text-muted font-medium ml-1">kg</span>
              </div>
              <button type="button" onClick={() => setLogOpen(true)} className="h-12 px-5 rounded-full bg-accent text-accent-ink font-extrabold">
                Registrar
              </button>
            </div>
            <LineSpark values={sorted.map((m) => m.weightKg)} unit="kg" startLabel={shortDate(first.date)} endLabel={shortDate(last.date)} />
          </Card>

          <Card>
            <div className="flex items-center gap-2 text-muted font-semibold">
              <Ruler className="w-5 h-5" />
              <span className="flex-1">Cintura</span>
              {first !== last && <Delta value={last.waistCm - first.waistCm} unit="cm" />}
            </div>
            <div className="font-display text-[56px] font-bold leading-none tabular-nums mt-2">
              {fmtNum(last.waistCm)}
              <span className="font-sans text-base text-muted font-medium ml-1">cm</span>
            </div>
            <LineSpark values={sorted.map((m) => m.waistCm)} unit="cm" startLabel={shortDate(first.date)} endLabel={shortDate(last.date)} />
          </Card>

          <Card>
            <div className="flex items-center gap-2">
              <span className="flex-1 text-muted font-semibold">Relación cintura / altura</span>
              <Tag accent={lvl === 1}>{lvlName}</Tag>
            </div>
            <div className="flex items-end justify-between mt-2">
              <div className="font-display text-[44px] font-bold leading-none tabular-nums">{fmtNum(ratio, 2)}</div>
              <div className="text-xs text-muted text-right tabular-nums">
                {fmtNum(last.waistCm)} cm ÷ {deficit.heightCm} cm
                <br />
                Objetivo: menos de 0,50
              </div>
            </div>
            <div className="flex gap-1 mt-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className={`flex-1 h-2 rounded ${i === lvl ? 'bg-accent' : 'bg-surface-2'}`} />
              ))}
            </div>
            <div className="flex justify-between text-[11px] text-dim mt-1.5 tabular-nums">
              <span>0,43</span>
              <span>0,50</span>
              <span>0,58</span>
            </div>
            <p className="text-xs text-muted mt-3">
              Sigue mejor la grasa abdominal que el peso. Mide a la altura del ombligo, por la mañana y en ayunas.
            </p>
          </Card>

          {avgSteps > 0 && (
            <Card>
              <div className="flex items-center gap-2 text-muted font-semibold">
                <Footprints className="w-5 h-5" />
                <span className="flex-1">Pasos (media de los últimos registros)</span>
              </div>
              <div className="font-display text-[44px] font-bold leading-none tabular-nums mt-2">{avgSteps.toLocaleString('es-ES')}</div>
              <p className="text-xs text-muted mt-2">Meta recomendada: 8.500 a 10.000 pasos al día fuera del gimnasio.</p>
            </Card>
          )}
        </div>
      )}

      <DeficitCalculator profile={deficit} onChange={setDeficit} />

      {sorted.length > 0 && (
        <>
          <SectionTitle>Historial</SectionTitle>
          <Card className="py-1">
            <ul className="divide-y divide-line">
              {[...sorted].reverse().map((m) => (
                <li key={m.id} className="flex items-center gap-3 py-3 text-sm">
                  <span className="w-16 text-muted shrink-0">{shortDate(m.date)}</span>
                  <span className="flex-1 tabular-nums">
                    <b>{fmtNum(m.weightKg)} kg</b> · {fmtNum(m.waistCm)} cm{m.steps ? ` · ${m.steps.toLocaleString('es-ES')} pasos` : ''}
                  </span>
                  <button
                    type="button"
                    aria-label={`Borrar registro del ${shortDate(m.date)}`}
                    onClick={() => setMeasurements((prev) => prev.filter((x) => x.id !== m.id))}
                    className="w-9 h-9 rounded-full grid place-items-center text-dim hover:text-danger"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}

      <MeasureSheet open={logOpen} onClose={() => setLogOpen(false)} />
    </div>
  );
}

function Delta({ value, unit }: { value: number; unit: string }) {
  const v = Math.round(value * 10) / 10;
  return (
    <span className={`text-sm font-bold tabular-nums ${v <= 0 ? 'text-acc' : 'text-danger'}`}>
      {v > 0 ? '+' : ''}
      {fmtNum(v)} {unit}
    </span>
  );
}

function MeasureSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { measurements, addMeasurement, deficit, toast } = useStore();
  const last = [...measurements].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [weight, setWeight] = useState(last?.weightKg ?? deficit.weightKg);
  const [waist, setWaist] = useState(last?.waistCm ?? 90);
  const [steps, setSteps] = useState(String(last?.steps ?? ''));
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDate(new Date().toISOString().slice(0, 10));
      setWeight(last?.weightKg ?? deficit.weightKg);
      setWaist(last?.waistCm ?? 90);
      setSteps(String(last?.steps ?? ''));
    }
  }

  const big = (label: string, value: number, set: (v: number) => void, step: number, unit: string) => (
    <div className="bg-surface-2 rounded-[20px] p-4">
      <div className="text-sm font-semibold text-muted">{label}</div>
      <div className="flex items-center justify-between mt-1">
        <button type="button" aria-label={`Bajar ${label}`} onClick={() => set(Math.round((value - step) * 10) / 10)} className="w-12 h-12 rounded-full bg-surface grid place-items-center">
          <Minus className="w-5 h-5" />
        </button>
        <div className="font-display text-[44px] font-bold tabular-nums leading-none">
          {fmtNum(value)}
          <span className="font-sans text-base text-muted ml-1">{unit}</span>
        </div>
        <button type="button" aria-label={`Subir ${label}`} onClick={() => set(Math.round((value + step) * 10) / 10)} className="w-12 h-12 rounded-full bg-surface grid place-items-center">
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Registrar medida"
      subtitle="Mejor por la mañana, en ayunas"
      footer={
        <PrimaryButton
          onClick={() => {
            addMeasurement({ date, weightKg: weight, waistCm: waist, steps: Math.max(0, parseInt(steps, 10) || 0) });
            toast('Medida guardada');
            onClose();
          }}
        >
          Guardar
        </PrimaryButton>
      }
    >
      <div className="space-y-3">
        <label className="flex items-center justify-between bg-surface-2 rounded-[20px] px-4 h-14">
          <span className="font-semibold">Fecha</span>
          <input id="measure-date" type="date" value={date} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} className="bg-transparent text-right font-semibold" />
        </label>
        {big('Peso', weight, setWeight, 0.1, 'kg')}
        {big('Cintura', waist, setWaist, 0.5, 'cm')}
        <label className="flex items-center justify-between bg-surface-2 rounded-[20px] px-4 h-14">
          <span className="font-semibold">Pasos del día</span>
          <input
            id="measure-steps"
            inputMode="numeric"
            placeholder="Opcional"
            value={steps}
            onChange={(e) => setSteps(e.target.value.replace(/\D/g, ''))}
            className="bg-transparent text-right font-semibold w-32 placeholder:text-dim"
          />
        </label>
        <p className="text-xs text-muted px-1">Si ya hay un registro en esa fecha, se reemplaza.</p>
      </div>
    </Sheet>
  );
}

function DeficitCalculator({ profile, onChange }: { profile: DeficitProfile; onChange: (p: DeficitProfile) => void }) {
  const { weightKg: w, heightCm: h, age, sex, activityFactor, deficitTarget } = profile;
  const bmr = sex === 'masculino' ? 10 * w + 6.25 * h - 5 * age + 5 : 10 * w + 6.25 * h - 5 * age - 161;
  const tdee = Math.round(bmr * activityFactor);
  const target = Math.max(1200, tdee - deficitTarget);
  const protein = Math.round(w * (deficitTarget <= 300 ? 2.0 : 1.9));
  const fat = Math.round((target * 0.25) / 9);
  const carbs = Math.max(50, Math.round((target - protein * 4 - fat * 9) / 4));
  const set = (patch: Partial<DeficitProfile>) => onChange({ ...profile, ...patch });

  const num = (id: string, label: string, value: number, min: number, onVal: (v: number) => void) => (
    <label className="block">
      <span className="text-xs font-semibold text-muted">{label}</span>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onVal(Math.max(min, Number(e.target.value) || min))}
        className="mt-1 w-full h-11 rounded-xl bg-surface-2 px-3 font-semibold tabular-nums"
      />
    </label>
  );

  return (
    <>
      <SectionTitle>Calorías y proteína</SectionTitle>
      <Card>
        <div className="rounded-2xl bg-accent-soft p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-acc">Objetivo diario</div>
          <div className="font-display text-[48px] font-bold leading-none tabular-nums mt-1">
            {target.toLocaleString('es-ES')}
            <span className="font-sans text-base text-muted ml-1">kcal</span>
          </div>
          <div className="text-xs text-muted tabular-nums mt-1">
            Mantenimiento ~{tdee.toLocaleString('es-ES')} kcal · metabolismo basal {Math.round(bmr).toLocaleString('es-ES')} kcal
          </div>
          <div className="grid grid-cols-3 gap-2 mt-4">
            {[
              ['Proteína', protein],
              ['Grasas', fat],
              ['Carbohidratos', carbs]
            ].map(([k, v]) => (
              <div key={k as string} className="bg-surface rounded-xl p-2.5 text-center">
                <div className="font-display text-2xl font-bold tabular-nums">{v} g</div>
                <div className="text-[11px] text-muted">{k}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2.5 mt-4">
          {num('def-weight', 'Peso (kg)', w, 35, (v) => set({ weightKg: v }))}
          {num('def-height', 'Altura (cm)', h, 120, (v) => set({ heightCm: v }))}
          {num('def-age', 'Edad', age, 16, (v) => set({ age: v }))}
        </div>
        <div className="grid grid-cols-2 gap-2.5 mt-2.5">
          <label className="block">
            <span className="text-xs font-semibold text-muted">Sexo</span>
            <select
              id="def-sex"
              value={sex}
              onChange={(e) => set({ sex: e.target.value as DeficitProfile['sex'] })}
              className="mt-1 w-full h-11 rounded-xl bg-surface-2 px-3 font-semibold"
            >
              <option value="masculino">Masculino</option>
              <option value="femenino">Femenino</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-muted">Actividad</span>
            <select
              id="def-activity"
              value={activityFactor}
              onChange={(e) => set({ activityFactor: Number(e.target.value) })}
              className="mt-1 w-full h-11 rounded-xl bg-surface-2 px-3 font-semibold"
            >
              <option value={1.375}>Ligera (1–2 días)</option>
              <option value={1.55}>Moderada (3–4 días)</option>
              <option value={1.725}>Alta (5–6 días)</option>
            </select>
          </label>
        </div>
        <div className="mt-3">
          <span className="text-xs font-semibold text-muted">Ritmo de déficit</span>
          <div className="grid grid-cols-4 gap-1 p-1 mt-1 rounded-xl bg-surface-2">
            {[
              [250, 'Recomp.'],
              [300, 'Suave'],
              [450, 'Óptimo'],
              [600, 'Agresivo']
            ].map(([v, l]) => (
              <button
                key={v}
                type="button"
                onClick={() => set({ deficitTarget: v as number })}
                className={`h-10 rounded-lg text-xs font-bold ${deficitTarget === v ? 'bg-surface text-acc shadow-sm' : 'text-muted'}`}
              >
                {l}
                <span className="block text-[10px] font-semibold opacity-70">−{v}</span>
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-muted mt-3">Estimación con la fórmula de Mifflin-St Jeor. Es orientativa, no sustituye a un profesional de la nutrición.</p>
      </Card>
    </>
  );
}
