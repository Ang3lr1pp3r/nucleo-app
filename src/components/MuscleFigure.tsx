import { Flame, PersonStanding } from 'lucide-react';
import { EquipmentType, MuscleGroup } from '../types';

/** Silueta frontal con las zonas musculares resaltadas. */
export function MuscleFigure({ groups, className = '' }: { groups: MuscleGroup | MuscleGroup[] | 'todo'; className?: string }) {
  const set = new Set<string>(groups === 'todo' ? ['todo'] : Array.isArray(groups) ? groups : [groups]);
  const all = set.has('todo') || set.has('cuerpo');
  const on = (k: MuscleGroup) => (all || set.has(k) ? 'r on' : 'r');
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
      <ellipse className={on('brazos')} cx="17" cy="72" rx="3" ry="8" transform="rotate(8 17 72)" />
      <ellipse className={on('brazos')} cx="83" cy="72" rx="3" ry="8" transform="rotate(-8 83 72)" />
      <ellipse className={on('gluteos')} cx="44" cy="81" rx="6.5" ry="4.5" />
      <ellipse className={on('gluteos')} cx="56" cy="81" rx="6.5" ry="4.5" />
      <ellipse className={on('piernas')} cx="43" cy="101" rx="5.5" ry="14" />
      <ellipse className={on('piernas')} cx="57" cy="101" rx="5.5" ry="14" />
      <ellipse className={on('piernas')} cx="42" cy="123" rx="3.5" ry="7" />
      <ellipse className={on('piernas')} cx="58" cy="123" rx="3.5" ry="7" />
    </svg>
  );
}

/** Miniatura cuadrada de un ejercicio: silueta o icono de cardio. */
export function ExerciseThumb({ group, size = 52 }: { group: MuscleGroup; size?: number }) {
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

