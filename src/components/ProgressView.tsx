import { useMemo, useState } from 'react';
import {
  Trash2,
  Plus,
  Ruler,
  Calculator,
  Dumbbell,
  Calendar,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { BodyMeasurement, CompletedWorkout, DeficitProfile, EquipmentType } from '../types';

const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  kettlebell: 'Kettlebell',
  mancuernas: 'Mancuernas',
  maquinas: 'Máquinas y poleas',
  barra: 'Barra y discos'
};

interface ProgressViewProps {
  measurements: BodyMeasurement[];
  onAddMeasurement: (m: BodyMeasurement) => void;
  onDeleteMeasurement: (id: string) => void;
  onLoadSampleMeasurements: () => void;
  onClearMeasurements: () => void;
  workouts: CompletedWorkout[];
  onDeleteWorkout: (id: string) => void;
  onLoadSampleWorkouts: () => void;
  deficitProfile: DeficitProfile;
  onUpdateDeficitProfile: (profile: DeficitProfile) => void;
  onGoToTrain: () => void;
}

export function ProgressView({
  measurements,
  onAddMeasurement,
  onDeleteMeasurement,
  onLoadSampleMeasurements,
  onClearMeasurements,
  workouts,
  onDeleteWorkout,
  onLoadSampleWorkouts,
  deficitProfile,
  onUpdateDeficitProfile,
  onGoToTrain
}: ProgressViewProps) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [waistCm, setWaistCm] = useState('92');
  const [weightKg, setWeightKg] = useState('82');
  const [steps, setSteps] = useState('8500');
  const [expandedSessions, setExpandedSessions] = useState<Record<string, boolean>>({});

  const sortedMeasurements = useMemo(
    () => [...measurements].sort((a, b) => a.date.localeCompare(b.date)),
    [measurements]
  );

  const recentTenWorkouts = useMemo(
    () =>
      [...workouts]
        .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
        .slice(0, 10),
    [workouts]
  );

  function handleSubmitMeasurement(e: React.FormEvent) {
    e.preventDefault();
    const waistVal = parseFloat(waistCm);
    const weightVal = parseFloat(weightKg);
    const stepsVal = parseInt(steps, 10) || 0;
    if (isNaN(waistVal) || isNaN(weightVal) || waistVal <= 30 || weightVal <= 25) return;

    onAddMeasurement({
      id: `ms-${Date.now()}`,
      date,
      waistCm: Number(waistVal.toFixed(1)),
      weightKg: Number(weightVal.toFixed(1)),
      steps: Math.max(0, stepsVal)
    });
  }

  // Mifflin-St Jeor TDEE & Fat Loss Macro Calculation
  const metabolicStats = useMemo(() => {
    const { weightKg: w, heightCm: h, age, sex, activityFactor, deficitTarget } = deficitProfile;
    const bmr =
      sex === 'masculino'
        ? 10 * w + 6.25 * h - 5 * age + 5
        : 10 * w + 6.25 * h - 5 * age - 161;
    const tdee = Math.round(bmr * activityFactor);
    const targetKcal = Math.max(1200, tdee - deficitTarget);
    const proteinGrams = Math.round(w * (deficitTarget <= 300 ? 2.0 : 1.9));
    const fatGrams = Math.round((targetKcal * 0.25) / 9);
    const carbGrams = Math.max(50, Math.round((targetKcal - proteinGrams * 4 - fatGrams * 9) / 4));
    return { bmr: Math.round(bmr), tdee, targetKcal, proteinGrams, fatGrams, carbGrams };
  }, [deficitProfile]);

  const latest = sortedMeasurements[sortedMeasurements.length - 1];
  const first = sortedMeasurements[0];
  const waistDelta = latest && first ? Number((latest.waistCm - first.waistCm).toFixed(1)) : 0;
  const weightDelta = latest && first ? Number((latest.weightKg - first.weightKg).toFixed(1)) : 0;

  // SVG Chart geometry
  const chartGeom = useMemo(() => {
    if (sortedMeasurements.length < 2) return null;
    const width = 640;
    const height = 210;
    const padX = 36;
    const padY = 24;

    const waists = sortedMeasurements.map((m) => m.waistCm);
    const minW = Math.min(...waists) - 2;
    const maxW = Math.max(...waists) + 2;
    const rangeW = Math.max(1, maxW - minW);

    const points = sortedMeasurements.map((m, idx) => {
      const x =
        padX + (idx / (sortedMeasurements.length - 1)) * (width - padX * 2);
      const y =
        height - padY - ((m.waistCm - minW) / rangeW) * (height - padY * 2);
      return { x, y, item: m };
    });

    const pathD = points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    return { width, height, padX, padY, minW, maxW, points, pathD };
  }, [sortedMeasurements]);

  const weightChartData = useMemo(
    () =>
      sortedMeasurements.map((m) => ({
        date: m.date,
        shortDate: m.date.slice(5),
        weightKg: m.weightKg
      })),
    [sortedMeasurements]
  );

  return (
    <div className="space-y-8">
      <section>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Progreso Abdominal y Déficit
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
          El perímetro de cintura es el indicador más fiable de reducción de grasa visceral y abdominal.
          Registra tus medidas semanales y ajusta tu déficit calórico sin perder fuerza.
        </p>
      </section>

      {/* Waist & Weight Tracking Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmitMeasurement}
          className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Ruler className="w-5 h-5 text-rose-600" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Registrar medición
            </h2>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-600 block mb-1">Fecha</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-slate-600 block mb-1">
                Cintura (cm)
              </span>
              <input
                type="number"
                step="0.1"
                min="40"
                max="200"
                value={waistCm}
                onChange={(e) => setWaistCm(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600 block mb-1">
                Peso (kg)
              </span>
              <input
                type="number"
                step="0.1"
                min="30"
                max="250"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-600 block mb-1">
              Pasos diarios promedio (NEAT)
            </span>
            <input
              type="number"
              step="500"
              min="0"
              max="50000"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white"
            />
          </label>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-colors cursor-pointer min-h-[44px]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Guardar medición</span>
          </button>

          <p className="text-xs text-slate-500 leading-relaxed">
            Tip: Mide la cintura en ayunas, a la altura del ombligo, exhalando suavemente y sin meter tripa.
          </p>
        </form>

        {/* Trend Chart & History */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Evolución de cintura y peso corporal
              </h2>
              <p className="text-xs text-slate-500">
                {sortedMeasurements.length === 0
                  ? 'Sin registros todavía'
                  : `${sortedMeasurements.length} mediciones registradas`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {sortedMeasurements.length === 0 ? (
                <button
                  type="button"
                  onClick={onLoadSampleMeasurements}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Ver ejemplo de 6 semanas
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClearMeasurements}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-600 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Limpiar historial
                </button>
              )}
            </div>
          </div>

          {sortedMeasurements.length === 0 ? (
            <div className="py-10 px-4 border border-dashed border-slate-200 rounded-xl text-center space-y-2">
              <p className="text-sm font-medium text-slate-700">
                Registra tu primera medición a la izquierda para comenzar a graficar tu cintura.
              </p>
              <p className="text-xs text-slate-500">
                Con 2 o más registros verás la curva de progreso semanal y la diferencia total en centímetros.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 border-y border-slate-100">
                <div>
                  <div className="text-xs text-slate-500">Cintura actual</div>
                  <div className="font-mono text-xl font-bold tabular-nums text-slate-900 mt-0.5">
                    {latest.waistCm} cm
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Cambio cintura</div>
                  <div
                    className={`font-mono text-xl font-bold tabular-nums mt-0.5 ${
                      waistDelta <= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {waistDelta > 0 ? `+${waistDelta}` : waistDelta} cm
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Peso actual</div>
                  <div className="font-mono text-xl font-bold tabular-nums text-slate-900 mt-0.5">
                    {latest.weightKg} kg
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Cambio peso</div>
                  <div
                    className={`font-mono text-xl font-bold tabular-nums mt-0.5 ${
                      weightDelta <= 0 ? 'text-emerald-600' : 'text-slate-900'
                    }`}
                  >
                    {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg
                  </div>
                </div>
              </div>

              {chartGeom ? (
                <div className="space-y-2">
                  <div className="text-xs font-medium text-slate-600">
                    Perímetro de cintura (cm)
                  </div>
                  <div className="w-full overflow-x-auto">
                    <svg
                      viewBox={`0 0 ${chartGeom.width} ${chartGeom.height}`}
                      className="w-full h-52 min-w-[420px]"
                      role="img"
                      aria-label="Gráfica de evolución de perímetro de cintura en centímetros"
                    >
                      {/* Horizontal reference lines */}
                      {[0, 0.5, 1].map((t) => {
                        const y = chartGeom.padY + t * (chartGeom.height - chartGeom.padY * 2);
                        const val = (chartGeom.maxW - t * (chartGeom.maxW - chartGeom.minW)).toFixed(1);
                        return (
                          <g key={t}>
                            <line
                              x1={chartGeom.padX}
                              y1={y}
                              x2={chartGeom.width - chartGeom.padX}
                              y2={y}
                              stroke="#e2e8f0"
                              strokeDasharray="3 3"
                            />
                            <text
                              x={4}
                              y={y + 4}
                              className="fill-slate-400 text-[10px] font-mono"
                            >
                              {val}
                            </text>
                          </g>
                        );
                      })}

                      <path
                        d={chartGeom.pathD}
                        fill="none"
                        stroke="#e11d48"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {chartGeom.points.map((pt) => (
                        <g key={pt.item.id}>
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="4.5"
                            fill="#ffffff"
                            stroke="#e11d48"
                            strokeWidth="2.5"
                          />
                          <text
                            x={pt.x}
                            y={pt.y - 10}
                            textAnchor="middle"
                            className="fill-slate-800 text-[10px] font-mono font-semibold"
                          >
                            {pt.item.waistCm}
                          </text>
                          <text
                            x={pt.x}
                            y={chartGeom.height - 6}
                            textAnchor="middle"
                            className="fill-slate-400 text-[10px] font-mono"
                          >
                            {pt.item.date.slice(5)}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-2">
                  Añade una segunda medición en otra fecha para trazar las líneas de tendencia.
                </p>
              )}

              {/* Bodyweight Recharts LineChart */}
              <div className="pt-6 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-medium text-slate-600">
                    Evolución del peso corporal (kg)
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-500">
                    {latest.weightKg} kg actual
                  </div>
                </div>
                <div className="w-full h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={weightChartData}
                      margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
                    >
                      <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="shortDate"
                        tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                        axisLine={{ stroke: '#e2e8f0' }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={['dataMin - 1', 'dataMax + 1']}
                        tickFormatter={(v: number) => `${v.toFixed(1)}`}
                        width={46}
                        tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(value) => [`${value ?? ''} kg`, 'Peso corporal']}
                        labelFormatter={(_label, payload) => {
                          const row = payload?.[0]?.payload as { date?: string } | undefined;
                          return row?.date ? `Fecha: ${row.date}` : '';
                        }}
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#1e293b',
                          borderRadius: '0.5rem',
                          color: '#f8fafc',
                          fontSize: '12px',
                          fontFamily: 'JetBrains Mono, monospace'
                        }}
                        itemStyle={{ color: '#f8fafc' }}
                        labelStyle={{ color: '#94a3b8', marginBottom: '2px' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="weightKg"
                        name="Peso (kg)"
                        stroke="#0f172a"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#ffffff', stroke: '#0f172a', strokeWidth: 2 }}
                        activeDot={{ r: 6, fill: '#e11d48', stroke: '#ffffff', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-medium">Fecha</th>
                      <th className="py-2 px-3 font-medium text-right">Cintura</th>
                      <th className="py-2 px-3 font-medium text-right">Peso</th>
                      <th className="py-2 px-3 font-medium text-right">Pasos</th>
                      <th className="py-2 pl-3 text-right font-medium">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {[...sortedMeasurements].reverse().map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50">
                        <td className="py-2.5 pr-3 text-slate-700">{m.date}</td>
                        <td className="py-2.5 px-3 text-right font-semibold text-slate-900">
                          {m.waistCm} cm
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-700">{m.weightKg} kg</td>
                        <td className="py-2.5 px-3 text-right text-slate-500">
                          {m.steps.toLocaleString('es-ES')}
                        </td>
                        <td className="py-2.5 pl-3 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteMeasurement(m.id)}
                            aria-label={`Eliminar registro del ${m.date}`}
                            className="text-slate-400 hover:text-rose-600 p-1.5 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Deficit & Protein Calculator */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-2.5 mb-2">
          <Calculator className="w-5 h-5 text-rose-600" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-slate-900">
            Calculadora de Déficit Abdominal y Proteína
          </h2>
        </div>
        <p className="text-sm text-slate-600 max-w-3xl">
          Para oxidar grasa abdominal sin perder masa muscular, apunta a un déficit calórico moderado
          de 350 a 500 kcal y asegura un consumo alto de proteína diaria.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6 items-start">
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-600 block mb-1">Peso actual (kg)</span>
              <input
                type="number"
                value={deficitProfile.weightKg}
                onChange={(e) =>
                  onUpdateDeficitProfile({
                    ...deficitProfile,
                    weightKg: Math.max(35, Number(e.target.value) || 35)
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600 block mb-1">Altura (cm)</span>
              <input
                type="number"
                value={deficitProfile.heightCm}
                onChange={(e) =>
                  onUpdateDeficitProfile({
                    ...deficitProfile,
                    heightCm: Math.max(120, Number(e.target.value) || 120)
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600 block mb-1">Edad</span>
              <input
                type="number"
                value={deficitProfile.age}
                onChange={(e) =>
                  onUpdateDeficitProfile({
                    ...deficitProfile,
                    age: Math.max(16, Number(e.target.value) || 16)
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600 block mb-1">Sexo biológico</span>
              <select
                value={deficitProfile.sex}
                onChange={(e) =>
                  onUpdateDeficitProfile({
                    ...deficitProfile,
                    sex: e.target.value as 'masculino' | 'femenino'
                  })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              >
                <option value="masculino">Masculino</option>
                <option value="femenino">Femenino</option>
              </select>
            </label>

            <label className="block col-span-2">
              <span className="text-xs font-medium text-slate-600 block mb-1">Actividad semanal</span>
              <select
                value={deficitProfile.activityFactor}
                onChange={(e) =>
                  onUpdateDeficitProfile({
                    ...deficitProfile,
                    activityFactor: Number(e.target.value)
                  })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              >
                <option value={1.375}>Ligera (1–2 días gym / oficina)</option>
                <option value={1.55}>Moderada (3–4 días gym + pasos)</option>
                <option value={1.725}>Alta (5–6 días entreno intenso)</option>
              </select>
            </label>

            <div className="col-span-2 sm:col-span-3">
              <span className="text-xs font-medium text-slate-600 block mb-1.5">
                Ritmo de déficit calórico
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
                {[
                  { val: 250, label: 'Recomp. (-250)' },
                  { val: 300, label: 'Suave (-300)' },
                  { val: 450, label: 'Óptimo (-450)' },
                  { val: 600, label: 'Agresivo (-600)' }
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() =>
                      onUpdateDeficitProfile({ ...deficitProfile, deficitTarget: opt.val })
                    }
                    className={`py-2 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      deficitProfile.deficitTarget === opt.val
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {deficitProfile.deficitTarget === 250 && (
                <p className="text-[11px] text-rose-700 mt-1.5">
                  Ideal para recomposición en 60 días ("gordiflaco" / desde 0): baja grasa abdominal sin frenar la ganancia muscular.
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-900 text-white rounded-xl p-6 space-y-5">
            <div>
              <div className="text-xs text-slate-300">Objetivo diario para pérdida de grasa</div>
              <div className="font-mono text-4xl font-bold tabular-nums mt-1 text-white">
                {metabolicStats.targetKcal} <span className="text-lg font-normal text-slate-300">kcal/día</span>
              </div>
              <div className="text-xs text-slate-400 font-mono tabular-nums mt-1">
                Mantenimiento estimado: {metabolicStats.tdee} kcal · TMB: {metabolicStats.bmr} kcal
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-800">
              <div>
                <div className="text-xs text-slate-400">Proteína</div>
                <div className="font-mono text-lg font-bold tabular-nums text-rose-400">
                  {metabolicStats.proteinGrams} g
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Grasas</div>
                <div className="font-mono text-lg font-bold tabular-nums">
                  {metabolicStats.fatGrams} g
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Carbohidratos</div>
                <div className="font-mono text-lg font-bold tabular-nums">
                  {metabolicStats.carbGrams} g
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-300 pt-2 border-t border-slate-800">
              Meta NEAT recomendada: <span className="font-mono font-semibold text-white">8,500 – 10,000 pasos/día</span> fuera del gimnasio.
            </div>
          </div>
        </div>
      </section>

      {/* Chronological Last 10 Sessions with Exercises & Weights */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-rose-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Últimas 10 sesiones completadas
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Historial cronológico para revisar qué ejercicios, series y pesos realizaste en días anteriores.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
            {recentTenWorkouts.length > 0
              ? `Mostrando ${recentTenWorkouts.length} de ${workouts.length}`
              : '0 sesiones'}
          </span>
        </div>

        {recentTenWorkouts.length === 0 ? (
          <div className="py-8 px-4 border border-dashed border-slate-200 rounded-xl text-center space-y-3">
            <p className="text-sm text-slate-600">
              Aún no hay sesiones completadas para mostrar en tu historial cronológico.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={onGoToTrain}
                className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer min-h-[38px]"
              >
                Ir a entrenar hoy
              </button>
              <button
                type="button"
                onClick={onLoadSampleWorkouts}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer min-h-[38px]"
              >
                Ver ejemplo de sesiones
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 border-t border-slate-200">
            {recentTenWorkouts.map((w, idx) => {
              const isExpanded = expandedSessions[w.id] ?? idx === 0;
              return (
                <div key={w.id} className="py-4 first:pt-4 last:pb-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500 font-mono tabular-nums">
                        <span className="font-semibold text-slate-700">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{w.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{w.durationMinutes} min</span>
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {w.dayTitle}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500 font-mono tabular-nums">
                        <span>{w.exercisesCount} ejercicios</span>
                        <span aria-hidden="true">·</span>
                        <span>{w.setsCompleted} series</span>
                        <span aria-hidden="true">·</span>
                        <span>{w.totalVolumeKg.toLocaleString('es-ES')} kg volumen</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-rose-600 font-semibold">~{w.estimatedKcal} kcal</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSessions((prev) => ({
                            ...prev,
                            [w.id]: !isExpanded
                          }))
                        }
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[38px]"
                      >
                        <span>{isExpanded ? 'Ocultar ejercicios' : 'Ver ejercicios y pesos'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 bg-slate-50 border border-slate-100 rounded-xl p-4">
                      {w.exercises && w.exercises.length > 0 ? (
                        <div className="divide-y divide-slate-200/70">
                          {w.exercises.map((ex, exIdx) => {
                            const maxWeight = Math.max(...ex.sets.map((s) => s.weightKg), 0);
                            return (
                              <div
                                key={`${w.id}-${ex.exerciseId}-${exIdx}`}
                                className="py-2.5 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="text-sm font-semibold text-slate-900">
                                    {ex.exerciseName}
                                  </div>
                                  <div className="text-xs text-slate-500">
                                    {EQUIPMENT_LABELS[ex.equipment]}
                                  </div>
                                </div>

                                <div className="flex flex-col md:items-end gap-1">
                                  <div className="flex flex-wrap md:justify-end gap-x-2.5 gap-y-1 text-xs font-mono tabular-nums text-slate-700">
                                    {ex.sets.map((s, sIdx) => (
                                      <span key={sIdx}>
                                        S{sIdx + 1}: <strong className="text-slate-900">{s.weightKg} kg</strong> × {s.reps}
                                        {sIdx < ex.sets.length - 1 && (
                                          <span className="text-slate-300 ml-2.5" aria-hidden="true">
                                            |
                                          </span>
                                        )}
                                      </span>
                                    ))}
                                  </div>
                                  {maxWeight > 0 && (
                                    <div className="text-[11px] font-mono tabular-nums text-slate-500">
                                      Carga máx.: <span className="font-semibold text-rose-700">{maxWeight} kg</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          Esta sesión se registró sin detalle por ejercicio. Al guardar nuevas sesiones desde Entrenar verás aquí cada ejercicio y peso realizado.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Workout History Table */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-slate-700" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Sesiones de Entrenamiento Guardadas
            </h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {workouts.length} {workouts.length === 1 ? 'sesión' : 'sesiones'}
          </span>
        </div>

        {workouts.length === 0 ? (
          <div className="py-8 px-4 border border-dashed border-slate-200 rounded-xl text-center space-y-3">
            <p className="text-sm text-slate-600">
              Aún no has guardado ninguna sesión. Completa tus series en la pestaña Entrenar y pulsa
              "Finalizar y guardar sesión".
            </p>
            <button
              type="button"
              onClick={onGoToTrain}
              className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              Ir a entrenar hoy
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-4 font-medium">Fecha</th>
                  <th className="py-2.5 px-3 font-medium">Rutina</th>
                  <th className="py-2.5 px-3 font-medium text-right">Series</th>
                  <th className="py-2.5 px-3 font-medium text-right">Volumen</th>
                  <th className="py-2.5 px-3 font-medium text-right">Gasto est.</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {workouts.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {w.date}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-900">{w.dayTitle}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {w.setsCompleted}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {w.totalVolumeKg.toLocaleString('es-ES')} kg
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-rose-600 font-semibold">
                      ~{w.estimatedKcal} kcal
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteWorkout(w.id)}
                        aria-label={`Eliminar sesión del ${w.date}`}
                        className="text-slate-400 hover:text-rose-600 p-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
