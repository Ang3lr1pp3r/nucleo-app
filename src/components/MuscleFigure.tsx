import { useEffect, useState } from 'react';
import { Flame, PersonStanding } from 'lucide-react';
import { exercisePhotos } from '../data/photos';
import { EquipmentType, MuscleGroup } from '../types';

/** Silueta frontal con las zonas musculares resaltadas. */
export function MuscleFigure({ groups, className = '' }: { groups: MuscleGroup | MuscleGroup[] | 'todo'; className?: string }) {
  const set = new Set<string>(groups === 'todo' ? ['todo'] : Array.isArray(groups) ? groups : [groups]);
  const all = set.has('todo') || set.has('cuerpo');
  const on = (...keys: MuscleGroup[]) => (all || keys.some((k) => set.has(k)) ? 'r on' : 'r');
  return (
    <svg className={`fig ${className}`} viewBox="0 0 100 134" aria-hidden="true">
      <circle className="base" cx="50" cy="13" r="9" />
      <path className="base" d="M33 26Q50 21 67 26L73 34L68 62Q66 74 62 82L38 82Q34 74 32 62L27 34Z" />
      <ellipse className="base" cx="23" cy="47" rx="6.5" ry="14" transform="rotate(12 23 47)" />
      <ellipse className="base" cx="77" cy="47" rx="6.5" ry="14" transform="rotate(-12 77 47)" />
      <ellipse className="base" cx="17" cy="72" rx="5" ry="12" transform="rotate(8 17 72)" />
      <ellipse className="base" cx="83" cy="72" rx="5" ry="12" transform="rotate(-8 83 72)" />
      <ellipse className="base" cx="43" cy="100" rx="8" ry="19" />
      <ellipse className="base" cx="57" cy="100" rx="8" ry="19" />
      <ellipse className="base" cx="42" cy="123" rx="5.5" ry="10" />
      <ellipse className="base" cx="58" cy="123" rx="5.5" ry="10" />
      <path className={on('espalda')} d="M33 37L43 51L41 70L34 60Z" />
      <path className={on('espalda')} d="M67 37L57 51L59 70L66 60Z" />
      <ellipse className={on('hombros')} cx="30" cy="32" rx="7.5" ry="5.5" />
      <ellipse className={on('hombros')} cx="70" cy="32" rx="7.5" ry="5.5" />
      <path className={on('pecho')} d="M37 36Q43 33 49 36L49 46Q42 49 37 44Z" />
      <path className={on('pecho')} d="M63 36Q57 33 51 36L51 46Q58 49 63 44Z" />
      <rect className={on('abdomen')} x="42.5" y="50" width="15" height="25" rx="4" />
      <ellipse className={on('brazos')} cx="23" cy="48" rx="4" ry="10" transform="rotate(12 23 48)" />
      <ellipse className={on('brazos')} cx="77" cy="48" rx="4" ry="10" transform="rotate(-12 77 48)" />
      <ellipse className={on('brazos', 'antebrazo')} cx="17" cy="72" rx="3" ry="8" transform="rotate(8 17 72)" />
      <ellipse className={on('brazos', 'antebrazo')} cx="83" cy="72" rx="3" ry="8" transform="rotate(-8 83 72)" />
      <ellipse className={on('gluteos')} cx="44" cy="81" rx="6.5" ry="4.5" />
      <ellipse className={on('gluteos')} cx="56" cy="81" rx="6.5" ry="4.5" />
      <ellipse className={on('piernas')} cx="43" cy="101" rx="5.5" ry="14" />
      <ellipse className={on('piernas')} cx="57" cy="101" rx="5.5" ry="14" />
      <ellipse className={on('piernas')} cx="42" cy="123" rx="3.5" ry="7" />
      <ellipse className={on('piernas')} cx="58" cy="123" rx="3.5" ry="7" />
    </svg>
  );
}

/** Miniatura cuadrada de un ejercicio: foto si la hay, si no silueta o icono de cardio. */
export function ExerciseThumb({
  group,
  exerciseId,
  size = 52,
  animate = false
}: {
  group: MuscleGroup;
  exerciseId?: string;
  size?: number;
  animate?: boolean;
}) {
  const photos = exerciseId ? exercisePhotos(exerciseId) : null;
  const [failed, setFailed] = useState(false);
  if (photos && !failed) {
    return (
      <div style={{ width: size, height: size }} className="relative shrink-0 rounded-[14px] overflow-hidden bg-surface-2">
        {animate ? (
          <PhotoFrames photos={photos} alt="" className="absolute inset-0 w-full h-full object-cover" onError={() => setFailed(true)} />
        ) : (
          <img src={photos[0]} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} className="absolute inset-0 w-full h-full object-cover" />
        )}
      </div>
    );
  }
  if (group === 'cuerpo') {
    return (
      <div style={{ width: size, height: size }} className="shrink-0 rounded-[14px] bg-accent-soft text-acc grid place-items-center">
        <Flame className="w-1/2 h-1/2" />
      </div>
    );
  }
  return (
    <div style={{ width: size, height: size }} className="shrink-0 rounded-[14px] bg-surface-2 grid place-items-center overflow-hidden">
      <MuscleFigure groups={group} className="w-[86%] h-auto" />
    </div>
  );
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** Alterna la foto de inicio y la de final para mostrar el movimiento. */
function PhotoFrames({
  photos,
  alt,
  className,
  onError,
  frame: forced
}: {
  photos: [string, string];
  alt: string;
  className: string;
  onError?: () => void;
  frame?: 0 | 1 | null;
}) {
  const [tick, setTick] = useState(0);
  const auto = forced === undefined || forced === null;
  useEffect(() => {
    if (!auto || prefersReducedMotion()) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 1100);
    return () => window.clearInterval(id);
  }, [auto]);
  const frame = auto ? tick % 2 : forced;
  return (
    <>
      {photos.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={i === 0 ? alt : ''}
          aria-hidden={i === 0 ? undefined : true}
          decoding="async"
          onError={onError}
          className={`${className} transition-opacity duration-300 ${frame === i ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
    </>
  );
}

/** Imagen grande del ejercicio con su movimiento, o la silueta si no hay foto. */
export function ExerciseMedia({ exerciseId, group, name }: { exerciseId: string; group: MuscleGroup; name: string }) {
  const photos = exercisePhotos(exerciseId);
  const [frame, setFrame] = useState<0 | 1 | null>(null);
  const [failed, setFailed] = useState(false);
  if (!photos || failed) {
    return (
      <div className="w-full aspect-[3/2] rounded-[22px] bg-surface-2 grid place-items-center">
        {group === 'cuerpo' ? <Flame className="w-16 h-16 text-acc" /> : <MuscleFigure groups={group} className="h-[88%] w-auto" />}
      </div>
    );
  }
  const btn = (f: 0 | 1 | null, label: string) => (
    <button
      type="button"
      onClick={() => setFrame(f)}
      aria-pressed={frame === f}
      className={`h-8 px-3 rounded-full text-xs font-bold backdrop-blur ${frame === f ? 'bg-accent text-accent-ink' : 'bg-black/55 text-white'}`}
    >
      {label}
    </button>
  );
  return (
    <figure className="relative w-full aspect-[3/2] rounded-[22px] overflow-hidden bg-surface-2">
      <PhotoFrames photos={photos} alt={name} frame={frame} onError={() => setFailed(true)} className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute left-2 bottom-2 flex gap-1.5">
        {btn(null, 'Movimiento')}
        {btn(0, 'Inicio')}
        {btn(1, 'Final')}
      </div>
      <div className="absolute right-2 bottom-2">
        <GroupBadge group={group} />
      </div>
    </figure>
  );
}

function GroupBadge({ group }: { group: MuscleGroup }) {
  return (
    <div className="w-12 h-12 rounded-xl bg-black/55 backdrop-blur grid place-items-center" title="Zona trabajada">
      <MuscleFigure groups={group} className="h-[86%] w-auto" />
    </div>
  );
}

const EQUIP_PATHS: Record<EquipmentType, string> = {
  mancuernas: 'M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10',
  kettlebell: 'M8.5 9a3.5 3.5 0 117 0M6 15a6 6 0 1012 0 6 6 0 00-12 0z',
  barra: 'M2 12h20M5 8v8M8 7v10M16 7v10M19 8v8',
  maquinas: 'M4 3v18M20 3v18M12 4v9M9 17h6v4H9zM12 13v4M4 8h16',
  corporal: ''
};

export function EquipmentIcon({ type, className = 'w-7 h-7' }: { type: EquipmentType; className?: string }) {
  if (type === 'corporal') return <PersonStanding className={className} />;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={EQUIP_PATHS[type]} />
    </svg>
  );
}

