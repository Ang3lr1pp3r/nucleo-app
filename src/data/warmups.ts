import { WarmupDrill, WarmupKey } from '../types';

export const LOWER_BODY_KETTLEBELL_WARMUP: WarmupDrill[] = [
  {
    id: 'wu-cat-camel',
    name: 'Gato-Camello (Cat-Camel) en Cuadrupedia',
    durationOrReps: '10 reps lentas',
    targetArea: 'Columna lumbar y torácica',
    instruction:
      'Alterna redondear y extender suavemente la espalda al ritmo de la respiración para lubricar la columna antes de bisagras de cadera.'
  },
  {
    id: 'wu-worlds-greatest',
    name: 'Estiramiento Dinámico del Mundo (World’s Greatest Stretch)',
    durationOrReps: '5 c/lado',
    targetArea: 'Flexores de cadera, isquios y rotación dorsal',
    instruction:
      'Da una zancada amplia, apoya la mano contraria en el suelo y abre el brazo hacia el techo siguiendo la mano con la mirada.'
  },
  {
    id: 'wu-glute-bridge',
    name: 'Puente de Glúteo con Pausa (Activación)',
    durationOrReps: '15 reps (2s arriba)',
    targetArea: 'Glúteos y estabilidad pélvica',
    instruction:
      'Empuja desde los talones apretando glúteos arriba sin arquear la espalda baja para proteger la zona lumbar en swings y sentadillas.'
  },
  {
    id: 'wu-goblet-pry',
    name: 'Sentadilla Profunda con Apertura de Rodillas (Prying Squat)',
    durationOrReps: '8 reps (3s abajo)',
    targetArea: 'Tobillos, cadera e ingle',
    instruction:
      'Baja sin peso (o con mancuerna muy ligera), empuja suavemente las rodillas hacia afuera con los codos y mantén el pecho alto.'
  }
];

export const UPPER_BODY_PUSH_PULL_WARMUP: WarmupDrill[] = [
  {
    id: 'wu-thoracic-open',
    name: 'Aperturas Torácicas Tumbado (Open Books)',
    durationOrReps: '8 c/lado',
    targetArea: 'Columna dorsal y pectoral',
    instruction:
      'Tumbado de lado con rodillas juntas y flexionadas, gira el brazo superior hacia el lado contrario abriendo el pecho sin despegar las rodillas.'
  },
  {
    id: 'wu-band-pull-apart',
    name: 'Band Pull-Apart o Rotación Externa Escapular',
    durationOrReps: '15 reps',
    targetArea: 'Manguito rotador y espalda alta',
    instruction:
      'Con banda elástica ligera o brazos sin carga, junta omóplatos atrás manteniendo hombros bajos y lejos de las orejas.'
  },
  {
    id: 'wu-scapular-pushup',
    name: 'Flexiones Escapulares en Banco o Suelo',
    durationOrReps: '12 reps',
    targetArea: 'Serrato anterior y estabilidad de hombro',
    instruction:
      'Con codos totalmente estirados, junta y separa los omóplatos lentamente para preparar el hombro antes de cualquier press o remo.'
  },
  {
    id: 'wu-dead-hang-or-halo',
    name: 'Círculos Suaves de Hombro / Halo Ligero',
    durationOrReps: '6 c/sentido',
    targetArea: 'Cápsula del hombro y muñecas',
    instruction:
      'Realiza rotaciones amplias y controladas con costillas abajo y abdomen activo, sin forzar chasquidos ni dolor.'
  }
];

export const FULL_BODY_METABOLIC_WARMUP: WarmupDrill[] = [
  {
    id: 'wu-inchworm',
    name: 'Gusano Caminando (Inchworm) con Pausa en Plancha',
    durationOrReps: '6 reps',
    targetArea: 'Isquios, core y hombros',
    instruction:
      'Inclínate a tocar el suelo, camina con las manos hasta plancha firme 2 segundos y vuelve empujando la cadera atrás.'
  },
  {
    id: 'wu-90-90-hip',
    name: 'Transiciones de Cadera 90/90 Sentado',
    durationOrReps: '8 c/lado',
    targetArea: 'Rotación interna y externa de cadera',
    instruction:
      'Sentado con piernas a 90°, gira ambas rodillas de un lado a otro manteniendo el tronco erguido.'
  },
  {
    id: 'wu-bird-dog',
    name: 'Bird-Dog (Activación Cruzada Core-Lumbar)',
    durationOrReps: '8 c/lado (2s pausa)',
    targetArea: 'Transverso abdominal y zona lumbar',
    instruction:
      'Extiende brazo y pierna contrarios en cuadrupedia apretando el abdomen para evitar que la zona lumbar se hunda o gire.'
  },
  {
    id: 'wu-ramp-set',
    name: 'Serie de Aproximación Ligera del Primer Ejercicio',
    durationOrReps: '12–15 reps al 40% peso',
    targetArea: 'Sistema nervioso y patrón técnico',
    instruction:
      'Antes de cargar tu peso de trabajo, haz 1 serie muy ligera cuidando el recorrido completo y el control de la respiración.'
  }
];

export const LOWER_HIP_BARBELL_WARMUP: WarmupDrill[] = [
  {
    id: 'wu-ankle-rock',
    name: 'Movilidad de Tobillo contra Pared o Banco (Knee-to-Wall)',
    durationOrReps: '12 c/lado',
    targetArea: 'Dorsiflexión de tobillo y rodillas',
    instruction:
      'Lleva la rodilla hacia adelante sobre la punta del pie sin levantar el talón del suelo para mejorar la profundidad en sentadilla.'
  },
  {
    id: 'wu-mcgill-curl-bird',
    name: 'Bird-Dog + Puente de Glúteo (Activación Lumbar)',
    durationOrReps: '10 c/lado + 15 puentes',
    targetArea: 'Estabilizadores lumbares y glúteo mayor',
    instruction:
      'Activa glúteos y faja abdominal antes de cargar barra o prensa para blindar la columna.'
  },
  {
    id: 'wu-cossack-shift',
    name: 'Desplazamientos Laterales Suaves (Cossack Shift)',
    durationOrReps: '6 c/lado',
    targetArea: 'Aductores y cadera',
    instruction:
      'Con pies anchos, traslada el peso suavemente hacia una pierna manteniendo la otra estirada y el torso erguido.'
  },
  {
    id: 'wu-ramp-squat',
    name: '2 Series de Aproximación Progresiva (Barra sola / 50%)',
    durationOrReps: '10 reps + 6 reps',
    targetArea: 'Rodillas, cadera y técnica bajo carga',
    instruction:
      'Realiza una serie sin peso o con barra vacía y otra al 50% de tu peso objetivo antes de empezar tus series efectivas.'
  }
];

const WARMUP_BY_PROGRAM_ID: Record<string, WarmupDrill[]> = {
  // Base 6-day split
  'day-1': LOWER_BODY_KETTLEBELL_WARMUP,
  'day-2': UPPER_BODY_PUSH_PULL_WARMUP,
  'day-3': FULL_BODY_METABOLIC_WARMUP,
  'day-4': FULL_BODY_METABOLIC_WARMUP,
  'day-5': UPPER_BODY_PUSH_PULL_WARMUP,
  'day-6': LOWER_HIP_BARBELL_WARMUP,
  // Reto 60 Días Fase 1
  'recomp1-day-1': UPPER_BODY_PUSH_PULL_WARMUP,
  'recomp1-day-2': LOWER_BODY_KETTLEBELL_WARMUP,
  'recomp1-day-3': FULL_BODY_METABOLIC_WARMUP,
  'recomp1-day-4': LOWER_BODY_KETTLEBELL_WARMUP,
  // Reto 60 Días Fase 2
  'recomp2-day-1': UPPER_BODY_PUSH_PULL_WARMUP,
  'recomp2-day-2': LOWER_HIP_BARBELL_WARMUP,
  'recomp2-day-3': UPPER_BODY_PUSH_PULL_WARMUP,
  'recomp2-day-4': FULL_BODY_METABOLIC_WARMUP
};

export function getWarmupsForProgram(programId: string): WarmupDrill[] {
  return WARMUP_BY_PROGRAM_ID[programId] || FULL_BODY_METABOLIC_WARMUP;
}

export const WARMUPS_BY_KEY: Record<WarmupKey, { label: string; drills: WarmupDrill[] }> = {
  'inferior-kb': { label: 'Tren inferior y cadera', drills: LOWER_BODY_KETTLEBELL_WARMUP },
  torso: { label: 'Hombros y torso', drills: UPPER_BODY_PUSH_PULL_WARMUP },
  metabolico: { label: 'Cuerpo completo', drills: FULL_BODY_METABOLIC_WARMUP },
  'inferior-barra': { label: 'Cadera y aproximación con barra', drills: LOWER_HIP_BARBELL_WARMUP }
};

export function getWarmupKeyForProgram(programId: string): WarmupKey {
  const drills = getWarmupsForProgram(programId);
  const found = (Object.keys(WARMUPS_BY_KEY) as WarmupKey[]).find((k) => WARMUPS_BY_KEY[k].drills === drills);
  return found ?? 'metabolico';
}
