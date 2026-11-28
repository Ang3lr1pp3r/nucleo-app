import { DayProgram, HiitPreset, PlanId } from '../types';

export const DEFAULT_PROGRAMS: DayProgram[] = [
  {
    id: 'day-1',
    dayNumber: 1,
    title: 'Complejo Kettlebell & Tren Inferior',
    subtitle: 'Máximo gasto calórico con bisagra de cadera, piernas y oblicuos en polea.',
    estimatedMinutes: 48,
    estimatedKcal: 430,
    finisherPresetId: 'preset-kb-emom',
    exerciseIds: [
      'kb-goblet-squat',
      'kb-swing',
      'maq-leg-press',
      'kb-suitcase-carry',
      'maq-woodchopper'
    ]
  },
  {
    id: 'day-2',
    dayNumber: 2,
    title: 'Empuje, Tirón Mancuernas & Anti-Rotación',
    subtitle: 'Preserva masa muscular en torso mientras exiges al core estabilizar cargas.',
    estimatedMinutes: 45,
    estimatedKcal: 380,
    finisherPresetId: 'preset-tabata-core',
    exerciseIds: [
      'db-renegade-row',
      'db-unilateral-press',
      'maq-lat-pulldown',
      'maq-pallof-press',
      'db-dead-bug'
    ]
  },
  {
    id: 'day-3',
    dayNumber: 3,
    title: 'Máquinas, Poleas & Circuito Metabólico',
    subtitle: 'Sobrecarga segura en máquinas combinada con remate cardiovascular en ergómetro.',
    estimatedMinutes: 50,
    estimatedKcal: 460,
    finisherPresetId: 'preset-row-30-30',
    exerciseIds: [
      'maq-seated-row',
      'db-rdl',
      'maq-chest-press',
      'db-walking-lunges',
      'maq-cable-crunch',
      'maq-rowing-erg'
    ]
  },
  {
    id: 'day-4',
    dayNumber: 4,
    title: 'Full Body Densidad — Mancuernas & Kettlebell',
    subtitle: 'Complejos multiarticulares continuos para elevar el metabolismo post-entreno.',
    estimatedMinutes: 46,
    estimatedKcal: 450,
    finisherPresetId: 'preset-kb-swing-hiit',
    exerciseIds: [
      'db-thruster',
      'kb-clean-press',
      'db-devil-press',
      'kb-windmill',
      'maq-roman-chair'
    ]
  },
  {
    id: 'day-5',
    dayNumber: 5,
    title: 'Hipertrofia Torso — Máquinas y Mancuernas',
    subtitle: 'Ganancia de masa muscular en pecho, espalda, hombros y brazos con tensión controlada.',
    estimatedMinutes: 52,
    estimatedKcal: 360,
    finisherPresetId: 'preset-tabata-core',
    exerciseIds: [
      'maq-incline-press',
      'db-one-arm-row',
      'maq-pec-deck',
      'maq-cable-lateral-raise',
      'maq-triceps-pushdown',
      'db-bicep-curl'
    ]
  },
  {
    id: 'day-6',
    dayNumber: 6,
    title: 'Hipertrofia Pierna y Glúteo — Barra y Máquinas',
    subtitle: 'Estímulo de fuerza e hipertrofia en tren inferior para elevar tu metabolismo basal.',
    estimatedMinutes: 55,
    estimatedKcal: 440,
    finisherPresetId: 'preset-row-30-30',
    exerciseIds: [
      'bar-back-squat',
      'maq-hip-thrust',
      'maq-leg-extension',
      'maq-leg-curl',
      'db-bulgarian-split-squat',
      'maq-standing-calf'
    ]
  }
];

// RETO 60 DÍAS — FASE 1 (Días 1–30): Ganar músculo desde 0 y aprender técnica segura
export const RECOMP_60_PHASE1_PROGRAMS: DayProgram[] = [
  {
    id: 'recomp1-day-1',
    dayNumber: 1,
    title: 'Torso Base (Pecho, Espalda y Hombros en Máquinas)',
    subtitle: 'Construye estructura superior desde 0 con máquinas guiadas para abrir hombros y espalda.',
    estimatedMinutes: 45,
    estimatedKcal: 310,
    finisherPresetId: 'preset-tabata-core',
    exerciseIds: [
      'maq-chest-press',
      'maq-lat-pulldown',
      'maq-shoulder-press',
      'maq-seated-row',
      'maq-face-pull',
      'db-plank-shoulder-tap'
    ]
  },
  {
    id: 'recomp1-day-2',
    dayNumber: 2,
    title: 'Pierna Segura, Glúteo y Core Anti-Rotación',
    subtitle: 'Activa los músculos más grandes del cuerpo para acelerar el metabolismo basal sin sobrecargar la lumbar.',
    estimatedMinutes: 45,
    estimatedKcal: 350,
    finisherPresetId: 'preset-kb-emom',
    exerciseIds: [
      'kb-goblet-squat',
      'maq-leg-press',
      'db-rdl',
      'maq-leg-curl',
      'maq-pallof-press',
      'db-dead-bug'
    ]
  },
  {
    id: 'recomp1-day-3',
    dayNumber: 3,
    title: 'Full Body Mancuernas, Brazos y Postura',
    subtitle: 'Progresión limpia en press inclinado, remo unilateral, elevaciones laterales y brazos.',
    estimatedMinutes: 48,
    estimatedKcal: 330,
    finisherPresetId: 'preset-kb-swing-hiit',
    exerciseIds: [
      'db-incline-press',
      'db-one-arm-row',
      'db-pushup-progression',
      'db-lateral-raise',
      'db-bicep-curl',
      'maq-triceps-pushdown'
    ]
  },
  {
    id: 'recomp1-day-4',
    dayNumber: 4,
    title: 'Kettlebell Técnica, Abdomen y Acondicionamiento',
    subtitle: 'Domina el swing ruso y el trabajo abdominal con carga para empezar a reducir contorno de cintura.',
    estimatedMinutes: 42,
    estimatedKcal: 370,
    finisherPresetId: 'preset-row-30-30',
    exerciseIds: [
      'kb-swing',
      'db-walking-lunges',
      'maq-hip-thrust',
      'kb-suitcase-carry',
      'maq-cable-crunch',
      'maq-rowing-erg'
    ]
  }
];

// RETO 60 DÍAS — FASE 2 (Días 31–60): Definición abdominal, densidad e hipertrofia progresiva
export const RECOMP_60_PHASE2_PROGRAMS: DayProgram[] = [
  {
    id: 'recomp2-day-1',
    dayNumber: 1,
    title: 'Definición Torso Empuje & Tirón + Core Polea',
    subtitle: 'Aumenta carga e intensidad en torso superior combinando hipertrofia con abdomen bajo carga.',
    estimatedMinutes: 50,
    estimatedKcal: 390,
    finisherPresetId: 'preset-tabata-core',
    exerciseIds: [
      'maq-incline-press',
      'maq-lat-pulldown',
      'db-unilateral-press',
      'kb-gorilla-row',
      'maq-cable-lateral-raise',
      'maq-cable-crunch'
    ]
  },
  {
    id: 'recomp2-day-2',
    dayNumber: 2,
    title: 'Tren Inferior Fuerza + Quema Metabólica Kettlebell',
    subtitle: 'Combina pierna pesada con complejos de kettlebell para disparar el gasto calórico en días 31–60.',
    estimatedMinutes: 52,
    estimatedKcal: 450,
    finisherPresetId: 'preset-kb-swing-hiit',
    exerciseIds: [
      'bar-back-squat',
      'maq-hip-thrust',
      'db-bulgarian-split-squat',
      'kb-swing',
      'maq-leg-extension',
      'maq-woodchopper'
    ]
  },
  {
    id: 'recomp2-day-3',
    dayNumber: 3,
    title: 'Estética Torso (Pecho, Hombro 3D y Brazos)',
    subtitle: 'Define pectoral superior, hombros redondeados y brazos con superseries y descansos cortos.',
    estimatedMinutes: 50,
    estimatedKcal: 370,
    finisherPresetId: 'preset-kb-emom',
    exerciseIds: [
      'db-incline-press',
      'maq-pec-deck',
      'maq-seated-row',
      'maq-face-pull',
      'bar-bicep-curl',
      'maq-triceps-pushdown'
    ]
  },
  {
    id: 'recomp2-day-4',
    dayNumber: 4,
    title: 'Circuito Definición Abdominal & Full Body 60D',
    subtitle: 'Sesión metabólica intensa de cierre semanal para vaciar glucógeno y afinar la cintura.',
    estimatedMinutes: 48,
    estimatedKcal: 470,
    finisherPresetId: 'preset-row-30-30',
    exerciseIds: [
      'db-thruster',
      'db-renegade-row',
      'kb-clean-press',
      'db-rdl',
      'maq-roman-chair',
      'maq-rowing-erg'
    ]
  }
];

export interface PlanCatalogItem {
  id: PlanId;
  name: string;
  badge: string;
  summary: string;
  frequencyLabel: string;
  programs: DayProgram[];
}

export const PLAN_CATALOG: PlanCatalogItem[] = [
  {
    id: 'recomp-60-p1',
    name: 'Reto 60 Días · Fase 1 (Días 1–30)',
    badge: 'Desde 0 · Recomposición',
    summary:
      'Ideal si empiezas desde cero o tienes perfil gordiflaco: técnica segura en máquinas/mancuernas para ganar base muscular mientras reduces abdomen.',
    frequencyLabel: '4 días gym + 8,500–10,000 pasos',
    programs: RECOMP_60_PHASE1_PROGRAMS
  },
  {
    id: 'recomp-60-p2',
    name: 'Reto 60 Días · Fase 2 (Días 31–60)',
    badge: 'Definición y Densidad',
    summary:
      'Segunda mitad del reto 60 días: sube volumen, densidad metabólica y sobrecarga progresiva para marcar músculo y afinar cintura.',
    frequencyLabel: '4 días gym + remates HIIT',
    programs: RECOMP_60_PHASE2_PROGRAMS
  },
  {
    id: 'base-6',
    name: 'Plan Avanzado: Quema Abdominal + Hipertrofia (6 días)',
    badge: '6 sesiones/semana',
    summary:
      'Split completo de 4 días metabólicos de pérdida de grasa más 2 días dedicados a hipertrofia de torso y pierna.',
    frequencyLabel: '5–6 días gym',
    programs: DEFAULT_PROGRAMS
  }
];

export const HIIT_PRESETS: HiitPreset[] = [
  {
    id: 'preset-kb-swing-hiit',
    name: 'Swings Kettlebell 40/20',
    mode: 'hiit',
    workSec: 40,
    restSec: 20,
    rounds: 8,
    description: '40s de Kettlebell Swing explosivo por 20s de pausa activa de pie. 8 minutos totales.',
    equipment: 'kettlebell'
  },
  {
    id: 'preset-kb-emom',
    name: 'EMOM 10 Minutos Metabólico',
    mode: 'emom',
    workSec: 60,
    restSec: 0,
    rounds: 10,
    description: 'Al inicio de cada minuto realiza 15 Kettlebell Swings + 5 Goblet Squats. Descansa el tiempo sobrante.',
    equipment: 'kettlebell'
  },
  {
    id: 'preset-tabata-core',
    name: 'Tabata Mancuernas & Plancha',
    mode: 'hiit',
    workSec: 20,
    restSec: 10,
    rounds: 8,
    description: 'Alterna 20s de Dumbbell Thrusters y 20s de Renegade Row rápido con 10s de descanso.',
    equipment: 'mancuernas'
  },
  {
    id: 'preset-row-30-30',
    name: 'Sprint Remo / Polea 30/30',
    mode: 'hiit',
    workSec: 30,
    restSec: 30,
    rounds: 8,
    description: '30s a máxima intensidad en máquina de remo o Battle/Swing por 30s de recuperación nasal.',
    equipment: 'maquinas'
  },
  {
    id: 'preset-bw-tabata',
    name: 'Tabata Peso Corporal',
    mode: 'hiit',
    workSec: 20,
    restSec: 10,
    rounds: 8,
    description: 'Alterna burpees y mountain climbers: 20s a tope por 10s de pausa. 4 minutos.',
    equipment: 'corporal'
  }
];
