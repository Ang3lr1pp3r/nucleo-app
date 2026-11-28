import { useMemo, useState } from 'react';
import { Search, Plus, X, Check, PlayCircle, ExternalLink } from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import { EquipmentType, Exercise, TrainingFocus } from '../types';
import { SafeImage } from './SafeImage';
import { getYoutubeTechniqueUrl } from '../utils/youtube';
import dumbbellImg from '../assets/images/equip_dumbbell_training_1794516511402.jpg';
import machinesImg from '../assets/images/equip_gym_machines_1794516512280.jpg';

interface ExerciseLibraryViewProps {
  onAddExerciseToToday: (exercise: Exercise) => void;
}

const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  kettlebell: 'Kettlebell',
  mancuernas: 'Mancuernas',
  maquinas: 'Máquinas y poleas',
  barra: 'Barra y discos'
};

export function ExerciseLibraryView({ onAddExerciseToToday }: ExerciseLibraryViewProps) {
  const [search, setSearch] = useState('');
  const [equipFilter, setEquipFilter] = useState<'all' | EquipmentType>('all');
  const [focusFilter, setFocusFilter] = useState<'all' | TrainingFocus>('all');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const filteredExercises = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      if (equipFilter !== 'all' && ex.equipment !== equipFilter) return false;
      if (focusFilter !== 'all' && ex.focus !== focusFilter) return false;
      if (q) {
        const hay = `${ex.name} ${ex.muscles} ${ex.focus}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, equipFilter, focusFilter]);

  function handleAdd(ex: Exercise) {
    onAddExerciseToToday(ex);
    setJustAddedId(ex.id);
    window.setTimeout(() => setJustAddedId(null), 2500);
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Biblioteca de Ejercicios
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
            Ejercicios orientados a quema de grasa abdominal e hipertrofia muscular usando
            máquinas, poleas, mancuernas, kettlebells y barra con discos.
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-500">
          Mostrando {filteredExercises.length} de {EXERCISES.length} ejercicios
        </div>
      </section>

      {/* Equipment Visual Filters */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => setEquipFilter(equipFilter === 'mancuernas' ? 'all' : 'mancuernas')}
          className={`group relative rounded-2xl overflow-hidden border text-left h-48 transition-colors cursor-pointer ${
            equipFilter === 'mancuernas' ? 'border-rose-600 ring-2 ring-rose-600' : 'border-slate-200'
          }`}
        >
          <SafeImage
            src={dumbbellImg}
            alt="Mancuernas hexagonales sobre banco de entrenamiento"
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
            fallbackTitle="Mancuernas"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent p-5 flex flex-col justify-end">
            <span className="text-xs font-medium text-rose-300">
              {equipFilter === 'mancuernas' ? 'Filtro activo · Clic para ver todos' : 'Filtrar por equipo'}
            </span>
            <span className="font-display text-xl font-bold text-white mt-0.5">
              Mancuernas y Complejos
            </span>
            <span className="text-xs text-slate-200 mt-0.5">
              Thrusters, Renegade Rows, Devil Press y trabajo unilateral
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setEquipFilter(equipFilter === 'maquinas' ? 'all' : 'maquinas')}
          className={`group relative rounded-2xl overflow-hidden border text-left h-48 transition-colors cursor-pointer ${
            equipFilter === 'maquinas' ? 'border-rose-600 ring-2 ring-rose-600' : 'border-slate-200'
          }`}
        >
          <SafeImage
            src={machinesImg}
            alt="Torre de poleas y máquinas de gimnasio"
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
            fallbackTitle="Máquinas y Poleas"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent p-5 flex flex-col justify-end">
            <span className="text-xs font-medium text-rose-300">
              {equipFilter === 'maquinas' ? 'Filtro activo · Clic para ver todos' : 'Filtrar por equipo'}
            </span>
            <span className="font-display text-xl font-bold text-white mt-0.5">
              Máquinas, Poleas y Ergómetro
            </span>
            <span className="text-xs text-slate-200 mt-0.5">
              Pallof Press, Woodchopper, Prensa 45°, Jalón y Remo HIIT
            </span>
          </div>
        </button>
      </section>

      {/* Filter Controls */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar ejercicio o músculo (ej. oblicuos, swing, polea)..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'kettlebell', label: 'Kettlebell' },
                { id: 'mancuernas', label: 'Mancuernas' },
                { id: 'maquinas', label: 'Máquinas' },
                { id: 'barra', label: 'Barra' }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setEquipFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  equipFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filtrar por enfoque"
            value={focusFilter}
            onChange={(e) => setFocusFilter(e.target.value as 'all' | TrainingFocus)}
            className="px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 min-h-[38px]"
          >
            <option value="all">Enfoque: Todos</option>
            <option value="Hipertrofia">Hipertrofia (Masa muscular)</option>
            <option value="Metabólico">Metabólico (Alto gasto)</option>
            <option value="Fuerza Compuesta">Fuerza Compuesta</option>
            <option value="Core Profundo">Core Profundo / Anti-Rotación</option>
          </select>
        </div>
      </section>

      {/* Exercise Cards Grid */}
      {filteredExercises.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-600">
            No encontramos ejercicios con esa combinación de filtros.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setEquipFilter('all');
              setFocusFilter('all');
            }}
            className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg cursor-pointer"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredExercises.map((ex) => {
            const added = justAddedId === ex.id;
            return (
              <article
                key={ex.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">
                      {EQUIPMENT_LABELS[ex.equipment]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{ex.focus}</span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-slate-900 mt-1.5">
                    {ex.name}
                  </h2>

                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{ex.muscles}</p>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
                    <span>
                      Base: {ex.defaultSets}×{ex.defaultReps}
                    </span>
                    <span>Quema: {ex.calorieIntensity}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedExercise(ex)}
                    className="flex-1 py-2 px-3 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
                  >
                    Ver técnica
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdd(ex)}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[40px] ${
                      added
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {added ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Añadido</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Añadir a hoy</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Technique Detail Modal */}
      {selectedExercise && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ex-detail-title"
        >
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg overflow-hidden shadow-xl max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500">
                  {EQUIPMENT_LABELS[selectedExercise.equipment]} · {selectedExercise.focus}
                </div>
                <h2 id="ex-detail-title" className="font-display text-xl font-bold text-slate-900 mt-0.5">
                  {selectedExercise.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedExercise(null)}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
                aria-label="Cerrar detalle de ejercicio"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">Músculos implicados</div>
                <p className="text-slate-800">{selectedExercise.muscles}</p>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-500 mb-2">Pasos de ejecución</div>
                <ol className="space-y-2 list-decimal pl-4 text-slate-700">
                  {selectedExercise.cues.map((cue, idx) => (
                    <li key={idx}>{cue}</li>
                  ))}
                </ol>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="text-xs font-semibold text-slate-900">
                  Respiración y activación abdominal
                </div>
                <p className="text-xs sm:text-sm text-slate-600">{selectedExercise.breathingTip}</p>
              </div>

              <div>
                <div className="text-xs font-semibold text-rose-700 mb-1">Error común a evitar</div>
                <p className="text-slate-700">{selectedExercise.commonMistake}</p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
              <a
                href={getYoutubeTechniqueUrl(selectedExercise.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-rose-700 bg-white hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors whitespace-nowrap min-h-[40px]"
              >
                <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Ver técnica en YouTube</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
              </a>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setSelectedExercise(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 cursor-pointer min-h-[40px]"
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleAdd(selectedExercise);
                    setSelectedExercise(null);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 rounded-lg cursor-pointer min-h-[40px]"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Añadir a hoy</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
