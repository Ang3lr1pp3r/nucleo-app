import type { ExerciseBase, ExerciseMeta } from '../types.js';

type Extra = ExerciseBase & ExerciseMeta;

/**
 * Cuarto lote: curl de bíceps en máquina y ejercicios específicos de antebrazo.
 * El generador de planes no elige antebrazo por su cuenta (no está en las
 * plantillas de días); se añaden a mano desde el plan o el entrenamiento.
 */
export const EXTRA_EXERCISES_3: Extra[] = [
  {
    id: 'maq-bicep-curl',
    name: 'Curl de Bíceps en Máquina',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Bíceps braquial, braquial',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 25,
    cues: [
      'Ajusta el asiento para que los codos queden alineados con el eje de giro y los brazos apoyados en el cojín.',
      'Sube flexionando los codos hasta contraer el bíceps, sin despegar los brazos del apoyo.',
      'Baja despacio hasta casi estirar los brazos, sin dejar que las placas choquen.'
    ],
    breathingTip: 'Exhala al subir, inhala al bajar.',
    commonMistake: 'Levantar los hombros o echar el cuerpo atrás para ayudar.',
    alternativeId: 'maq-preacher-curl',
    group: 'brazos',
    sub: 'biceps',
    compound: false,
    avoid: []
  },

  /* ------------------------------ PIERNAS ------------------------------ */
  {
    id: 'maq-seated-leg-press',
    name: 'Prensa de Piernas Sentada en Máquina',
    equipment: 'maquinas',
    focus: 'Fuerza Compuesta',
    muscles: 'Cuádriceps, glúteos, isquiotibiales',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '12',
    defaultRestSec: 75,
    defaultWeightKg: 60,
    cues: [
      'Ajusta el respaldo para que, con los pies en la plataforma, las rodillas queden a unos 90° al empezar.',
      'Pies a la anchura de hombros en el centro de la plataforma; agarra las asas y pega la espalda al respaldo.',
      'Empuja con todo el pie hasta casi estirar las piernas, sin bloquear las rodillas, y vuelve despacio sin que choquen las placas.'
    ],
    breathingTip: 'Inhala al flexionar las rodillas, exhala al empujar.',
    commonMistake: 'Despegar la cadera o la zona lumbar del asiento al flexionar, o bloquear las rodillas al final.',
    alternativeId: 'maq-leg-press',
    group: 'piernas',
    compound: true,
    avoid: []
  },

  /* ---------------------------- ANTEBRAZOS ---------------------------- */
  {
    id: 'db-wrist-curl',
    name: 'Curl de Muñeca con Mancuernas (Palmas Arriba)',
    equipment: 'mancuernas',
    focus: 'Hipertrofia',
    muscles: 'Flexores del antebrazo, agarre',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '15',
    defaultRestSec: 45,
    defaultWeightKg: 8,
    cues: [
      'Sentado, apoya los antebrazos en los muslos con las palmas hacia arriba y las muñecas fuera de las rodillas.',
      'Deja bajar la mancuerna hacia los dedos y súbela flexionando solo la muñeca.',
      'Mantén los antebrazos quietos; el movimiento es solo de la muñeca.'
    ],
    breathingTip: 'Respiración continua y tranquila.',
    commonMistake: 'Levantar los antebrazos del muslo para mover más peso.',
    alternativeId: 'bar-wrist-curl',
    group: 'antebrazo',
    compound: false,
    avoid: []
  },
  {
    id: 'db-reverse-wrist-curl',
    name: 'Curl de Muñeca Inverso con Mancuernas (Palmas Abajo)',
    equipment: 'mancuernas',
    focus: 'Hipertrofia',
    muscles: 'Extensores del antebrazo',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '15',
    defaultRestSec: 45,
    defaultWeightKg: 5,
    cues: [
      'Sentado, antebrazos sobre los muslos con las palmas hacia abajo.',
      'Sube el dorso de la mano extendiendo la muñeca.',
      'Baja despacio; usa menos peso que en el curl con palmas arriba.'
    ],
    breathingTip: 'Respiración continua.',
    commonMistake: 'Usar demasiado peso y dar tirones.',
    alternativeId: 'bar-reverse-curl',
    group: 'antebrazo',
    compound: false,
    avoid: []
  },
  {
    id: 'bar-wrist-curl',
    name: 'Curl de Muñeca con Barra sobre Banco',
    equipment: 'barra',
    focus: 'Hipertrofia',
    muscles: 'Flexores del antebrazo',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '15',
    defaultRestSec: 45,
    defaultWeightKg: 20,
    cues: [
      'Arrodillado junto a un banco, apoya los antebrazos encima con las palmas hacia arriba.',
      'Deja rodar la barra hasta la punta de los dedos.',
      'Cierra la mano y flexiona la muñeca todo lo que puedas.'
    ],
    breathingTip: 'Respiración continua.',
    commonMistake: 'Despegar los codos del banco.',
    alternativeId: 'db-wrist-curl',
    group: 'antebrazo',
    compound: false,
    avoid: []
  },
  {
    id: 'bar-behind-back-wrist-curl',
    name: 'Curl de Muñeca con Barra por Detrás de la Espalda',
    equipment: 'barra',
    focus: 'Hipertrofia',
    muscles: 'Flexores del antebrazo, agarre',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '15',
    defaultRestSec: 45,
    defaultWeightKg: 25,
    cues: [
      'De pie, sujeta la barra por detrás de los glúteos con las palmas hacia atrás.',
      'Deja que la barra baje hacia los dedos.',
      'Súbela flexionando las muñecas, sin mover los brazos.'
    ],
    breathingTip: 'Respiración continua.',
    commonMistake: 'Ayudarse doblando los codos o encogiendo los hombros.',
    alternativeId: 'bar-wrist-curl',
    group: 'antebrazo',
    compound: false,
    avoid: []
  },
  {
    id: 'bar-reverse-curl',
    name: 'Curl Invertido con Barra',
    equipment: 'barra',
    focus: 'Hipertrofia',
    muscles: 'Braquiorradial, extensores del antebrazo, braquial',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 20,
    cues: [
      'Agarra la barra con las palmas hacia abajo, a la anchura de los hombros.',
      'Sube con los codos pegados al cuerpo y las muñecas rectas.',
      'Baja en 2 segundos sin balancearte.'
    ],
    breathingTip: 'Exhala al subir.',
    commonMistake: 'Doblar las muñecas hacia abajo al subir.',
    alternativeId: 'db-reverse-curl',
    group: 'antebrazo',
    compound: false,
    avoid: []
  },
  {
    id: 'db-reverse-curl',
    name: 'Curl Invertido con Mancuernas',
    equipment: 'mancuernas',
    focus: 'Hipertrofia',
    muscles: 'Braquiorradial, extensores del antebrazo',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 8,
    cues: [
      'De pie con las mancuernas delante de los muslos y las palmas hacia atrás.',
      'Sube flexionando los codos sin girar las muñecas.',
      'Baja controlando hasta estirar los brazos.'
    ],
    breathingTip: 'Exhala al subir.',
    commonMistake: 'Adelantar los codos para acortar el recorrido.',
    alternativeId: 'bar-reverse-curl',
    group: 'antebrazo',
    compound: false,
    avoid: []
  },
  {
    id: 'maq-reverse-cable-curl',
    name: 'Curl Invertido en Polea Baja',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Braquiorradial, extensores del antebrazo',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 15,
    cues: [
      'Barra recta en la polea baja, agarre con las palmas hacia abajo.',
      'Sube con los codos pegados al cuerpo.',
      'Baja manteniendo la tensión del cable.'
    ],
    breathingTip: 'Exhala al subir.',
    commonMistake: 'Echar el cuerpo atrás en cada repetición.',
    alternativeId: 'bar-reverse-curl',
    group: 'antebrazo',
    compound: false,
    avoid: []
  },
  {
    id: 'maq-cable-wrist-curl',
    name: 'Curl de Muñeca en Polea Baja',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Flexores del antebrazo',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '15',
    defaultRestSec: 45,
    defaultWeightKg: 10,
    cues: [
      'Sentado frente a la polea baja, antebrazos sobre los muslos y palmas hacia arriba.',
      'Flexiona las muñecas llevando la barra hacia ti.',
      'Vuelve despacio aprovechando la tensión constante del cable.'
    ],
    breathingTip: 'Respiración continua.',
    commonMistake: 'Mover los codos en lugar de las muñecas.',
    alternativeId: 'db-wrist-curl',
    group: 'antebrazo',
    compound: false,
    avoid: []
  },
  {
    id: 'bar-wrist-roller',
    name: 'Rodillo de Muñeca',
    equipment: 'barra',
    focus: 'Hipertrofia',
    muscles: 'Flexores y extensores del antebrazo, agarre, hombros (isométrico)',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '2 subidas',
    defaultRestSec: 60,
    defaultWeightKg: 5,
    cues: [
      'Sujeta el rodillo con los brazos estirados al frente a la altura de los hombros.',
      'Enrolla la cuerda girando las muñecas hasta que el disco suba del todo.',
      'Desenróllala despacio. Una subida y una bajada cuentan como una repetición.'
    ],
    breathingTip: 'Respiración continua sin soltar la tensión de los brazos.',
    commonMistake: 'Bajar los brazos o dejar caer el disco de golpe.',
    alternativeId: 'db-farmer-carry',
    group: 'antebrazo',
    compound: false,
    avoid: ['hombro']
  },
  {
    id: 'bar-plate-pinch',
    name: 'Pinza con Discos',
    equipment: 'barra',
    focus: 'Core Profundo',
    muscles: 'Agarre de pinza, flexores de los dedos',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '30s',
    defaultRestSec: 45,
    defaultWeightKg: 10,
    cues: [
      'Junta dos discos con la cara lisa hacia fuera.',
      'Sujétalos solo con los dedos y el pulgar, en pinza, a un lado del cuerpo.',
      'Aguanta el tiempo indicado con el brazo estirado.'
    ],
    breathingTip: 'Respiración tranquila mientras aguantas.',
    commonMistake: 'Apoyar los discos en el muslo.',
    alternativeId: 'db-farmer-carry',
    group: 'antebrazo',
    compound: false,
    avoid: []
  },
  {
    id: 'bar-finger-curl',
    name: 'Curl de Dedos con Barra',
    equipment: 'barra',
    focus: 'Hipertrofia',
    muscles: 'Flexores de los dedos, agarre',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '15',
    defaultRestSec: 45,
    defaultWeightKg: 20,
    cues: [
      'Sentado, antebrazos sobre los muslos y la barra en las manos con las palmas hacia arriba.',
      'Abre los dedos y deja rodar la barra hasta la punta.',
      'Cierra la mano enrollando los dedos y termina flexionando la muñeca.'
    ],
    breathingTip: 'Respiración continua.',
    commonMistake: 'Dejar caer la barra al abrir los dedos: empieza con poco peso.',
    alternativeId: 'bar-wrist-curl',
    group: 'antebrazo',
    compound: false,
    avoid: []
  }
];

export const EXTRA_3_PHOTOS: Record<string, string> = {
  'maq-bicep-curl': 'Machine_Bicep_Curl',
  'db-wrist-curl': 'Seated_Dumbbell_Palms-Up_Wrist_Curl',
  'db-reverse-wrist-curl': 'Seated_Dumbbell_Palms-Down_Wrist_Curl',
  'bar-wrist-curl': 'Palms-Up_Barbell_Wrist_Curl_Over_A_Bench',
  'bar-behind-back-wrist-curl': 'Standing_Palms-Up_Barbell_Behind_The_Back_Wrist_Curl',
  'bar-reverse-curl': 'Reverse_Barbell_Curl',
  'db-reverse-curl': 'Standing_Dumbbell_Reverse_Curl',
  'maq-reverse-cable-curl': 'Reverse_Cable_Curl',
  'maq-cable-wrist-curl': 'Seated_Two-Arm_Palms-Up_Low-Pulley_Wrist_Curl',
  'bar-wrist-roller': 'Wrist_Roller',
  'bar-plate-pinch': 'Plate_Pinch',
  'bar-finger-curl': 'Finger_Curls'
};
