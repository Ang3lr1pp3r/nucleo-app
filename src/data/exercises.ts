import type { ExerciseBase } from '../types.js';

export const BASE_EXERCISES: ExerciseBase[] = [
  // KETTLEBELL
  {
    id: 'kb-swing',
    name: 'Kettlebell Swing Ruso',
    equipment: 'kettlebell',
    focus: 'Metabólico',
    muscles: 'Cadena posterior, glúteos, abdomen profundo',
    calorieIntensity: 'Muy Alta',
    defaultSets: 4,
    defaultReps: '20',
    defaultRestSec: 45,
    defaultWeightKg: 16,
    cues: [
      'Bisagra de cadera explosiva hacia atrás antes de proyectar al frente.',
      'Mantén los brazos relajados como cuerdas; la fuerza nace de la cadera.',
      'Bloquea glúteos y abdomen arriba cuando la pesa llegue a la altura del pecho.'
    ],
    breathingTip: 'Inhala corto por la nariz al bajar, exhala con fuerza ("tss") en el golpe de cadera.',
    commonMistake: 'Hacer sentadilla con las rodillas en lugar de bisagra de cadera o subir con los hombros.',
    alternativeId: 'db-rdl'
  },
  {
    id: 'kb-goblet-squat',
    name: 'Goblet Squat con Kettlebell',
    equipment: 'kettlebell',
    focus: 'Fuerza Compuesta',
    muscles: 'Cuádriceps, glúteos, estabilizadores del core',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 16,
    cues: [
      'Sujeta el kettlebell pegado al pecho por los cuernos con codos apuntando abajo.',
      'Desciende entre las rodillas manteniendo el torso erguido y talones firmes.',
      'Empuja el suelo con toda la planta del pie manteniendo el abdomen compacto.'
    ],
    breathingTip: 'Toma aire al abdomen antes de bajar y exhala al superar el punto más difícil.',
    commonMistake: 'Dejar caer el pecho hacia adelante o levantar los talones al fondo de la sentadilla.',
    alternativeId: 'maq-leg-press'
  },
  {
    id: 'kb-clean-press',
    name: 'Clean & Press Unilateral con Kettlebell',
    equipment: 'kettlebell',
    focus: 'Metabólico',
    muscles: 'Hombros, piernas, oblicuos, transverso abdominal',
    calorieIntensity: 'Muy Alta',
    defaultSets: 4,
    defaultReps: '8 c/lado',
    defaultRestSec: 60,
    defaultWeightKg: 12,
    cues: [
      'Lleva el kettlebell a posición rack pegando el codo a las costillas sin golpear el antebrazo.',
      'Aprieta glúteo y abdomen del mismo lado antes de empujar verticalmente.',
      'Evita inclinar el tronco hacia el lado contrario durante el press.'
    ],
    breathingTip: 'Exhala corto en el clean y exhala fuerte al bloquear el brazo arriba.',
    commonMistake: 'Arquear la zona lumbar al empujar por falta de tensión abdominal.',
    alternativeId: 'db-unilateral-press'
  },
  {
    id: 'kb-windmill',
    name: 'Kettlebell Windmill (Molino)',
    equipment: 'kettlebell',
    focus: 'Core Profundo',
    muscles: 'Oblicuos, cuadrado lumbar, estabilidad escapular',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '8 c/lado',
    defaultRestSec: 45,
    defaultWeightKg: 10,
    cues: [
      'Sostén el kettlebell arriba con brazo bloqueado y pies girados 45° hacia el lado opuesto.',
      'Desplaza la cadera hacia el lado de la carga mientras deslizas la mano libre por la pierna.',
      'Mantén la vista fija en el kettlebell durante todo el recorrido.'
    ],
    breathingTip: 'Inhala al descender lento y exhala contrayendo oblicuos para volver arriba.',
    commonMistake: 'Flexionar el codo superior o girar el torso sin empujar la cadera atrás.',
    alternativeId: 'maq-woodchopper'
  },
  {
    id: 'kb-suitcase-carry',
    name: 'Acarreo Maleta Unilateral (Suitcase Carry)',
    equipment: 'kettlebell',
    focus: 'Core Profundo',
    muscles: 'Oblicuos, cuadrado lumbar, agarre, trapecio',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '30m c/lado',
    defaultRestSec: 45,
    defaultWeightKg: 20,
    cues: [
      'Carga un kettlebell pesado en una sola mano como si llevaras una maleta.',
      'Camina a paso firme y controlado manteniendo ambos hombros completamente nivelados.',
      'Evita inclinarte hacia el peso o balancearte hacia el lado libre.'
    ],
    breathingTip: 'Respiración nasal corta manteniendo la pared abdominal rígida (360° bracing).',
    commonMistake: 'Usar demasiado poco peso o caminar encorvado hacia el lado de la carga.',
    alternativeId: 'maq-pallof-press'
  },
  {
    id: 'kb-thruster',
    name: 'Thruster con Kettlebell',
    equipment: 'kettlebell',
    focus: 'Metabólico',
    muscles: 'Piernas, glúteos, hombros, abdomen completo',
    calorieIntensity: 'Muy Alta',
    defaultSets: 4,
    defaultReps: '10 c/lado',
    defaultRestSec: 60,
    defaultWeightKg: 12,
    cues: [
      'Parte desde posición rack con el codo pegado al torso y muñeca neutra.',
      'Realiza una sentadilla profunda y usa el impulso de subida para lanzar el press.',
      'Desciende la pesa al pecho de manera controlada antes de enlazar la siguiente repetición.'
    ],
    breathingTip: 'Inhala en la bajada y exhala explosivamente al extender brazos arriba.',
    commonMistake: 'Hacer una pausa larga arriba y perder la transferencia elástica de las piernas.',
    alternativeId: 'db-thruster'
  },
  {
    id: 'kb-halo',
    name: 'Halo con Kettlebell de Rodillas',
    equipment: 'kettlebell',
    focus: 'Core Profundo',
    muscles: 'Transverso abdominal, oblicuos, cintura escapular',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '12 totales',
    defaultRestSec: 40,
    defaultWeightKg: 10,
    cues: [
      'Arrodíllate con glúteos contraídos y costillas descendidas.',
      'Rodea tu cabeza lentamente con el kettlebell invertido sin mover la pelvis ni el cuello.',
      'Alterna el sentido de giro en cada repetición.'
    ],
    breathingTip: 'Exhala despacio al pasar el peso por detrás de la nuca evitando arquear la espalda.',
    commonMistake: 'Mover la cabeza hacia el kettlebell o sacar las costillas hacia adelante.',
    alternativeId: 'db-dead-bug'
  },
  {
    id: 'kb-snatch',
    name: 'Kettlebell Snatch Alterno',
    equipment: 'kettlebell',
    focus: 'Metabólico',
    muscles: 'Cuerpo completo, potencia metabólica, core',
    calorieIntensity: 'Muy Alta',
    defaultSets: 4,
    defaultReps: '16 totales',
    defaultRestSec: 60,
    defaultWeightKg: 12,
    cues: [
      'Inicia con un swing potente de un brazo y tira del codo hacia arriba cerca del cuerpo.',
      'Inserta la mano por el asa en el punto alto para evitar que la pesa golpee la muñeca.',
      'Amortigua la bajada guiando el peso hacia atrás entre las piernas.'
    ],
    breathingTip: 'Exhalación explosiva en el tirón y control nasal en la transición abajo.',
    commonMistake: 'Dejar que el kettlebell haga un arco amplio alejado del cuerpo.',
    alternativeId: 'db-devil-press'
  },

  // MANCUERNAS
  {
    id: 'db-renegade-row',
    name: 'Renegade Row (Remo en Plancha)',
    equipment: 'mancuernas',
    focus: 'Core Profundo',
    muscles: 'Abdomen anti-rotación, dorsales, hombros, tríceps',
    calorieIntensity: 'Muy Alta',
    defaultSets: 4,
    defaultReps: '12 totales',
    defaultRestSec: 60,
    defaultWeightKg: 10,
    cues: [
      'Adopta posición de plancha alta sobre mancuernas hexagonales con pies algo más anchos que hombros.',
      'Presiona una mancuerna contra el suelo mientras remas la otra hacia la cadera.',
      'Congela la pelvis: imagina que llevas un vaso de agua en la espalda baja.'
    ],
    breathingTip: 'Exhala firme al tirar de la mancuerna; inhala al apoyarla suavemente.',
    commonMistake: 'Rotar o hundir la cadera cada vez que despega un brazo del suelo.',
    alternativeId: 'maq-seated-row'
  },
  {
    id: 'db-thruster',
    name: 'Dumbbell Thruster (Complejo Metabólico)',
    equipment: 'mancuernas',
    focus: 'Metabólico',
    muscles: 'Cuádriceps, glúteos, deltoides, abdomen',
    calorieIntensity: 'Muy Alta',
    defaultSets: 4,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 10,
    cues: [
      'Apoya un extremo de las mancuernas sobre los hombros con codos ligeramente adelantados.',
      'Ejecuta una sentadilla profunda y sube con potencia transfiriendo fuerza al press.',
      'Mantén el abdomen firme para que no se hiperextienda la zona lumbar arriba.'
    ],
    breathingTip: 'Inhala al bajar, exhala fuerte durante el empuje por encima de la cabeza.',
    commonMistake: 'Empujar antes de extender por completo la cadera y las rodillas.',
    alternativeId: 'kb-thruster'
  },
  {
    id: 'db-walking-lunges',
    name: 'Zancadas Caminando con Mancuernas',
    equipment: 'mancuernas',
    focus: 'Metabólico',
    muscles: 'Glúteos, cuádriceps, estabilizadores de cadera',
    calorieIntensity: 'Muy Alta',
    defaultSets: 3,
    defaultReps: '20 pasos',
    defaultRestSec: 60,
    defaultWeightKg: 12,
    cues: [
      'Da pasos largos manteniendo el torso erguido y la mirada al frente.',
      'Baja hasta que la rodilla trasera roce casi el suelo formando ángulos de 90°.',
      'Impúlsate con el talón de la pierna delantera sin juntar los pies en medio si buscas ritmo.'
    ],
    breathingTip: 'Inhala en el descenso de cada zancada y exhala al impulsar hacia arriba.',
    commonMistake: 'Caminar en línea estrecha (cuerda floja) perdiendo equilibrio lateral.',
    alternativeId: 'maq-leg-press'
  },
  {
    id: 'db-rdl',
    name: 'Peso Muerto Rumano con Mancuernas',
    equipment: 'mancuernas',
    focus: 'Fuerza Compuesta',
    muscles: 'Isquiosurales, glúteos, erectores espinales, core',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 16,
    cues: [
      'Desbloquea suavemente las rodillas y lleva la cadera hacia atrás como cerrando una puerta.',
      'Desliza las mancuernas pegadas a los muslos hasta sentir tensión debajo de las rodillas.',
      'Regresa apretando glúteos sin dar tirones con la zona lumbar.'
    ],
    breathingTip: 'Inhala y bloquea el abdomen antes de descender; exhala al finalizar la subida.',
    commonMistake: 'Redondear la espalda dorsal o bajar las mancuernas lejos de las piernas.',
    alternativeId: 'kb-swing'
  },
  {
    id: 'db-devil-press',
    name: 'Devil Press con Mancuernas',
    equipment: 'mancuernas',
    focus: 'Metabólico',
    muscles: 'Cuerpo completo, máximo gasto calórico y EPOC',
    calorieIntensity: 'Muy Alta',
    defaultSets: 3,
    defaultReps: '10',
    defaultRestSec: 75,
    defaultWeightKg: 10,
    cues: [
      'Haz un burpee sujetando las mancuernas apoyadas en el suelo con pecho firme.',
      'Salta acercando los pies por fuera de las mancuernas con espalda neutra.',
      'Balancea ambas mancuernas entre las piernas y llévalas directo por encima de la cabeza.'
    ],
    breathingTip: 'Exhala al saltar y al completar el envión arriba; mantén ritmo constante.',
    commonMistake: 'Tirar de las mancuernas con la espalda redondeada al levantarse del suelo.',
    alternativeId: 'kb-snatch'
  },
  {
    id: 'db-dead-bug',
    name: 'Dead Bug con Mancuerna (Core Profundo)',
    equipment: 'mancuernas',
    focus: 'Core Profundo',
    muscles: 'Transverso abdominal, recto anterior, psoas controlado',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '16 alternas',
    defaultRestSec: 40,
    defaultWeightKg: 6,
    cues: [
      'Tumbado boca arriba, sostén una mancuerna vertical sobre el pecho y rodillas a 90°.',
      'Pega completamente la zona lumbar contra la colchoneta antes de moverte.',
      'Extiende una pierna hacia adelante mientras los brazos llevan la mancuerna atrás sin despegar la lumbar.'
    ],
    breathingTip: 'Exhala lento por la boca durante toda la extensión para activar el transverso.',
    commonMistake: 'Arquear la espalda baja cuando el talón se acerca al suelo.',
    alternativeId: 'maq-cable-crunch'
  },
  {
    id: 'db-unilateral-press',
    name: 'Press de Hombros Unilateral de Pie',
    equipment: 'mancuernas',
    focus: 'Fuerza Compuesta',
    muscles: 'Deltoides, oblicuos anti-inclinación, glúteos',
    calorieIntensity: 'Alta',
    defaultSets: 3,
    defaultReps: '10 c/lado',
    defaultRestSec: 50,
    defaultWeightKg: 12,
    cues: [
      'De pie con glúteos y abdomen firmes, sujeta una sola mancuerna al hombro.',
      'Empuja verticalmente manteniendo la caja torácica alineada sobre la pelvis.',
      'Resiste la tendencia natural de inclinar el torso hacia el lado libre.'
    ],
    breathingTip: 'Toma aire en el pecho y exhala comprimiendo costillas mientras subes la pesa.',
    commonMistake: 'Echar la cadera hacia un lado para compensar fatiga en el hombro.',
    alternativeId: 'kb-clean-press'
  },
  {
    id: 'db-chest-press-hollow',
    name: 'Press en Banco con Piernas Elevadas',
    equipment: 'mancuernas',
    focus: 'Fuerza Compuesta',
    muscles: 'Pectoral, tríceps, recto abdominal inferior',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 14,
    cues: [
      'Recuéstate en banco plano y eleva rodillas a 90° manteniendo lumbar apoyada.',
      'Baja las mancuernas a 45° respecto al torso sin perder la tensión en el abdomen.',
      'Empuja con control evitando que el banco balancee.'
    ],
    breathingTip: 'Inhala al bajar las mancuernas, exhala al empujar manteniendo ombligo adentro.',
    commonMistake: 'Bajar los pies o despegar la zona lumbar cuando aumenta el cansancio.',
    alternativeId: 'maq-chest-press'
  },

  // MÁQUINAS Y POLEAS
  {
    id: 'maq-pallof-press',
    name: 'Pallof Press en Polea Media',
    equipment: 'maquinas',
    focus: 'Core Profundo',
    muscles: 'Oblicuos, transverso abdominal, estabilizadores profundos',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '12 c/lado',
    defaultRestSec: 40,
    defaultWeightKg: 12.5,
    cues: [
      'Colócate de perfil a la polea a la altura del esternón con rodillas semiflexionadas.',
      'Sujeta el agarre con ambas manos en el centro del pecho creando tensión en el cable.',
      'Extiende los brazos al frente resistiendo que el cable gire tu torso hacia la torre.'
    ],
    breathingTip: 'Exhala completamente al estirar los brazos y sostén 2 segundos en máxima extensión.',
    commonMistake: 'Dejar que los hombros giren hacia la polea o cargar demasiado peso perdiendo control.',
    alternativeId: 'kb-suitcase-carry'
  },
  {
    id: 'maq-woodchopper',
    name: 'Woodchopper (Leñador) en Polea Alta',
    equipment: 'maquinas',
    focus: 'Core Profundo',
    muscles: 'Oblicuos internos/externos, serrato, rotación controlada',
    calorieIntensity: 'Alta',
    defaultSets: 3,
    defaultReps: '12 c/lado',
    defaultRestSec: 45,
    defaultWeightKg: 15,
    cues: [
      'Ajusta la polea en lo alto y colócate de lado sujetando el agarre con brazos semiestirados.',
      'Tira en diagonal hacia la cadera opuesta girando desde la caja torácica y el pie trasero.',
      'Controla el retorno lento para trabajar la fase excéntrica de los oblicuos.'
    ],
    breathingTip: 'Exhala con potencia durante la diagonal descendente; inhala al regresar arriba.',
    commonMistake: 'Tirar únicamente flexionando los codos como si fuera un ejercicio de bíceps.',
    alternativeId: 'kb-windmill'
  },
  {
    id: 'maq-cable-crunch',
    name: 'Crunch Abdominal en Polea Alta',
    equipment: 'maquinas',
    focus: 'Core Profundo',
    muscles: 'Recto abdominal (sobrecarga progresiva real)',
    calorieIntensity: 'Media',
    defaultSets: 4,
    defaultReps: '15',
    defaultRestSec: 45,
    defaultWeightKg: 25,
    cues: [
      'Arrodíllate frente a la polea sujetando la cuerda junto a las sienes sin mover los codos.',
      'Flexiona la columna vertebral llevando las costillas hacia la pelvis (enróllate).',
      'Mantén las caderas fijas atrás: el movimiento es flexión espinal, no bisagra de cadera.'
    ],
    breathingTip: 'Vacía todo el aire al comprimir el abdomen abajo y aprieta 1 segundo.',
    commonMistake: 'Sentarse sobre los talones bajando la cadera sin flexionar realmente el abdomen.',
    alternativeId: 'db-dead-bug'
  },
  {
    id: 'maq-leg-press',
    name: 'Prensa de Piernas 45° (Alto Volumen)',
    equipment: 'maquinas',
    focus: 'Fuerza Compuesta',
    muscles: 'Cuádriceps, glúteos, gran respuesta metabólica',
    calorieIntensity: 'Muy Alta',
    defaultSets: 4,
    defaultReps: '15',
    defaultRestSec: 60,
    defaultWeightKg: 80,
    cues: [
      'Apoya los pies a la anchura de hombros manteniendo glúteos y lumbar pegados al respaldo.',
      'Desciende controladamente hasta lograr 90° o más sin levantar el sacro.',
      'Empuja fuerte sin bloquear bruscamente las rodillas al final.'
    ],
    breathingTip: 'Inhala profundo al bajar y exhala potente en el último tercio del empuje.',
    commonMistake: 'Despegar el glúteo del asiento al bajar demasiado profundo.',
    alternativeId: 'kb-goblet-squat'
  },
  {
    id: 'maq-lat-pulldown',
    name: 'Jalón al Pecho en Polea Alta',
    equipment: 'maquinas',
    focus: 'Fuerza Compuesta',
    muscles: 'Dorsal ancho, romboides, bíceps, control escapular',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 45,
    cues: [
      'Asegura los muslos bajo los rodillos y mantén el abdomen firme para no columpiarte.',
      'Inicia bajando los hombros (depresión escapular) y lleva la barra hacia la clavícula.',
      'Controla el ascenso estirando por completo la espalda arriba.'
    ],
    breathingTip: 'Exhala al llevar la barra al pecho e inhala lento al subir.',
    commonMistake: 'Tirar del torso hacia atrás usando impulso lumbar en cada repetición.',
    alternativeId: 'db-renegade-row'
  },
  {
    id: 'maq-seated-row',
    name: 'Remo Sentado en Máquina o Polea Baja',
    equipment: 'maquinas',
    focus: 'Fuerza Compuesta',
    muscles: 'Espalda media, dorsales, core postural',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 40,
    cues: [
      'Mantén el pecho erguido y el abdomen activo evitando redondear la espalda baja.',
      'Lleva los codos hacia atrás pegados a las costillas juntando las escápulas.',
      'Haz una pausa breve de 1 segundo en contracción máxima.'
    ],
    breathingTip: 'Exhala al traccionar el agarre hacia el ombligo.',
    commonMistake: 'Encoger los hombros hacia las orejas o balancearse adelante y atrás.',
    alternativeId: 'db-renegade-row'
  },
  {
    id: 'maq-rowing-erg',
    name: 'Intervalos en Máquina de Remo (Ergómetro)',
    equipment: 'maquinas',
    focus: 'Metabólico',
    muscles: '85% masa muscular, alto consumo calórico post-entreno',
    calorieIntensity: 'Muy Alta',
    defaultSets: 6,
    defaultReps: '45s fuerte',
    defaultRestSec: 45,
    defaultWeightKg: 0,
    cues: [
      'Orden correcto de empuje: 60% piernas, 20% inclinación ligera de cadera, 20% brazos.',
      'Vuelve en orden inverso: brazos, torso y finalmente flexiona las rodillas.',
      'Mantén la cadena tensa y el ritmo de paladas entre 26 y 30 por minuto en sprints.'
    ],
    breathingTip: 'Exhala potente al finalizar el tirón con piernas y brazos.',
    commonMistake: 'Doblar las rodillas antes de pasar las manos por encima de ellas en el retorno.',
    alternativeId: 'kb-swing'
  },
  {
    id: 'maq-roman-chair',
    name: 'Elevaciones de Piernas en Silla Romana',
    equipment: 'maquinas',
    focus: 'Core Profundo',
    muscles: 'Recto abdominal inferior, flexores de cadera',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSec: 45,
    defaultWeightKg: 0,
    cues: [
      'Apoya antebrazos con hombros lejos de las orejas y espalda pegada al respaldo.',
      'Eleva las rodillas o piernas rectas haciendo un leve enrollamiento de pelvis hacia arriba.',
      'Desciende lento en 2–3 segundos evitando balancear el cuerpo.'
    ],
    breathingTip: 'Exhala al subir la pelvis hacia las costillas; inhala en la bajada controlada.',
    commonMistake: 'Subir solo hasta 90° balanceando las piernas sin retroversión pélvica.',
    alternativeId: 'db-dead-bug'
  },
  {
    id: 'maq-chest-press',
    name: 'Press de Pecho en Máquina Convergente',
    equipment: 'maquinas',
    focus: 'Fuerza Compuesta',
    muscles: 'Pectoral, deltoides anterior, tríceps',
    calorieIntensity: 'Alta',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 40,
    cues: [
      'Ajusta el asiento para que los agarres queden a la altura media del pecho.',
      'Mantén los omóplatos apoyados en el respaldo y pies firmes en el suelo.',
      'Empuja explosivo y controla el regreso en 2 segundos.'
    ],
    breathingTip: 'Exhala al extender los brazos e inhala en el retorno controlado.',
    commonMistake: 'Adelantar los hombros al final del empuje perdiendo estabilidad.',
    alternativeId: 'db-chest-press-hollow'
  },

  // HIPERTROFIA — MÁQUINAS Y POLEAS
  {
    id: 'maq-incline-press',
    name: 'Press Inclinado en Máquina o Multipower',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Pectoral superior, deltoides anterior, tríceps',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '10',
    defaultRestSec: 75,
    defaultWeightKg: 45,
    cues: [
      'Ajusta el banco entre 30° y 45° alineando la barra o agarres con la parte alta del pecho.',
      'Retrae las escápulas y mantén los pies firmes contra el suelo.',
      'Controla la bajada en 2–3 segundos hasta estirar bien el pectoral y empuja sin rebotar.'
    ],
    breathingTip: 'Inhala al descender la carga y exhala de forma potente al empujar.',
    commonMistake: 'Despegar los glúteos o los hombros del respaldo para levantar más peso.',
    alternativeId: 'db-incline-press'
  },
  {
    id: 'maq-leg-extension',
    name: 'Extensión de Cuádriceps en Máquina',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Cuádriceps (vasto medial, lateral y recto femoral)',
    calorieIntensity: 'Media',
    defaultSets: 4,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 45,
    cues: [
      'Alinea el eje de rotación de la máquina con tus rodillas y coloca el rodillo sobre el empeine.',
      'Agárrate con fuerza de las manijas laterales para fijar la cadera al asiento.',
      'Extiende por completo manteniendo 1 segundo arriba y baja en 2–3 segundos.'
    ],
    breathingTip: 'Exhala al extender las piernas e inhala durante el descenso controlado.',
    commonMistake: 'Dar un tirón con la cadera al inicio o soltar el peso de golpe al bajar.',
    alternativeId: 'db-bulgarian-split-squat'
  },
  {
    id: 'maq-leg-curl',
    name: 'Curl Femoral Sentado o Tumbado en Máquina',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Isquiosurales, gemelos (estabilización)',
    calorieIntensity: 'Media',
    defaultSets: 4,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 40,
    cues: [
      'Ajusta el rodillo justo por encima de los talones (tendón de Aquiles).',
      'Mantén la pelvis pegada al asiento o banco sin arquear la espalda baja.',
      'Flexiona llevando talones hacia glúteos con pausa breve y vuelve controlando el estiramiento.'
    ],
    breathingTip: 'Exhala al flexionar las rodillas e inhala extendiendo lentamente.',
    commonMistake: 'Levantar la cadera del banco cuando la carga se vuelve pesada.',
    alternativeId: 'db-rdl'
  },
  {
    id: 'maq-cable-lateral-raise',
    name: 'Elevaciones Laterales en Polea Baja',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Deltoides lateral (amplitud de hombros)',
    calorieIntensity: 'Media',
    defaultSets: 4,
    defaultReps: '15 c/lado',
    defaultRestSec: 45,
    defaultWeightKg: 7.5,
    cues: [
      'Coloca la polea a la altura de la mano o muslo y sujétate a la columna con la mano libre.',
      'Eleva el brazo en el plano escapular (ligeramente hacia adelante) liderando con el codo.',
      'Sube hasta la altura del hombro y controla la bajada manteniendo tensión continua.'
    ],
    breathingTip: 'Exhala al elevar el brazo; inhala suave al bajar hacia la polea.',
    commonMistake: 'Subir encogiendo el trapecio o balancear el tronco para impulsar el cable.',
    alternativeId: 'db-lateral-raise'
  },
  {
    id: 'maq-pec-deck',
    name: 'Aperturas en Máquina (Pec Deck)',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Pectoral mayor (porción esternal)',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 40,
    cues: [
      'Regula el asiento para que los brazos queden paralelos al suelo con codos ligeramente doblados.',
      'Junta los brazos al frente pensando en acercar los bíceps entre sí, no solo las manos.',
      'Aprieta el pecho 1 segundo al centro y abre controlando el estiramiento.'
    ],
    breathingTip: 'Exhala al cerrar al frente e inhala abriendo la caja torácica.',
    commonMistake: 'Adelantar los hombros o usar brazos demasiado rectos cargando el bíceps.',
    alternativeId: 'maq-cable-fly'
  },
  {
    id: 'maq-cable-fly',
    name: 'Cruce de Poleas para Pectoral',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Pectoral mayor, deltoides anterior, core estabilizador',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '15',
    defaultRestSec: 60,
    defaultWeightKg: 12.5,
    cues: [
      'Da un paso adelante para estabilizarte con el abdomen firme y torso ligeramente inclinado.',
      'Lleva ambos agarres al frente y abajo trazando un abrazo amplio.',
      'Mantén el ángulo del codo fijo durante todo el recorrido.'
    ],
    breathingTip: 'Exhala al juntar las manos al frente; inhala abriendo hasta sentir estiramiento.',
    commonMistake: 'Convertir las aperturas en un press doblando y estirando los codos.',
    alternativeId: 'maq-pec-deck'
  },
  {
    id: 'maq-triceps-pushdown',
    name: 'Extensión de Tríceps en Polea Alta con Cuerda',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Tríceps braquial (cabeza lateral y larga)',
    calorieIntensity: 'Media',
    defaultSets: 4,
    defaultReps: '12',
    defaultRestSec: 50,
    defaultWeightKg: 22.5,
    cues: [
      'Pega los codos a los costados del torso y mantenlos inmóviles como bisagras.',
      'Extiende hacia abajo separando ligeramente los extremos de la cuerda al final.',
      'Sube con control sin levantar los codos hacia adelante.'
    ],
    breathingTip: 'Exhala al bloquear abajo e inhala al flexionar arriba.',
    commonMistake: 'Mover los hombros y codos adelante y atrás para ayudar con el peso del cuerpo.',
    alternativeId: 'kb-floor-press'
  },
  {
    id: 'maq-hip-thrust',
    name: 'Hip Thrust en Máquina o Multipower',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Glúteo mayor, isquiosurales, estabilidad pélvica',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '12',
    defaultRestSec: 75,
    defaultWeightKg: 70,
    cues: [
      'Apoya la parte inferior de los omóplatos en el banco con espinillas verticales arriba.',
      'Mira hacia el frente (mentón recogido) para evitar hiperextender la zona lumbar.',
      'Empuja desde los talones y mantén 1 segundo de contracción máxima arriba.'
    ],
    breathingTip: 'Toma aire abajo, bloquea el abdomen y exhala al completar el empuje arriba.',
    commonMistake: 'Arquear la espalda baja en lugar de hacer retroversión pélvica con los glúteos.',
    alternativeId: 'bar-back-squat'
  },
  {
    id: 'maq-standing-calf',
    name: 'Elevación de Talones en Máquina (Gemelos)',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Gastrocnemio, sóleo',
    calorieIntensity: 'Media',
    defaultSets: 4,
    defaultReps: '15',
    defaultRestSec: 45,
    defaultWeightKg: 50,
    cues: [
      'Apoya la base de los dedos en el escalón dejando los talones libres.',
      'Desciende lento hasta sentir un estiramiento completo abajo durante 1 segundo.',
      'Empuja fuerte arriba sosteniendo la contracción en la punta del pie.'
    ],
    breathingTip: 'Exhala al subir los talones; inhala en la bajada controlada.',
    commonMistake: 'Rebotar rápido en el fondo aprovechando el tendón de Aquiles sin trabajar el músculo.',
    alternativeId: 'maq-leg-press'
  },

  // HIPERTROFIA — MANCUERNAS
  {
    id: 'db-incline-press',
    name: 'Press Inclinado con Mancuernas (30°)',
    equipment: 'mancuernas',
    focus: 'Hipertrofia',
    muscles: 'Pectoral clavicular (superior), deltoides anterior, tríceps',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '10',
    defaultRestSec: 75,
    defaultWeightKg: 18,
    cues: [
      'Ajusta el banco a 30° y apoya escápulas con pecho ligeramente proyectado arriba.',
      'Baja las mancuernas con codos a 45° respecto al torso hasta rozar la línea externa del pecho.',
      'Empuja en arco suave sin chocar las mancuernas arriba.'
    ],
    breathingTip: 'Inhala al bajar en 2 segundos y exhala al subir.',
    commonMistake: 'Poner el banco a 45°–60° cargando demasiado los hombros en lugar del pectoral.',
    alternativeId: 'maq-incline-press'
  },
  {
    id: 'db-one-arm-row',
    name: 'Remo a Una Mano con Mancuerna en Banco',
    equipment: 'mancuernas',
    focus: 'Hipertrofia',
    muscles: 'Dorsal ancho, romboides, trapecio medio, bíceps',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '10 c/lado',
    defaultRestSec: 60,
    defaultWeightKg: 20,
    cues: [
      'Apoya mano y rodilla en el banco manteniendo la espalda plana paralela al suelo.',
      'Deja estirar el dorsal abajo y tira de la mancuerna en arco hacia la cadera (no hacia el pecho).',
      'Evita girar el torso para impulsar la pesa.'
    ],
    breathingTip: 'Exhala al llevar el codo atrás y arriba; inhala al bajar controlando.',
    commonMistake: 'Tirar verticalmente hacia el hombro usando demasiado el bíceps y el trapecio.',
    alternativeId: 'maq-seated-row'
  },
  {
    id: 'db-lateral-raise',
    name: 'Elevaciones Laterales con Mancuernas',
    equipment: 'mancuernas',
    focus: 'Hipertrofia',
    muscles: 'Deltoides lateral',
    calorieIntensity: 'Media',
    defaultSets: 4,
    defaultReps: '15',
    defaultRestSec: 45,
    defaultWeightKg: 8,
    cues: [
      'Inclina el torso 10° hacia adelante con abdomen firme y codos ligeramente flexionados.',
      'Sube las mancuernas hacia los lados alejándolas del cuerpo hasta la altura de los hombros.',
      'Controla la bajada en 2 segundos sin golpear los muslos.'
    ],
    breathingTip: 'Exhala al subir los brazos e inhala en el descenso.',
    commonMistake: 'Impulsarse con la espalda baja o levantar más arriba de los hombros rotando los pulgares abajo.',
    alternativeId: 'maq-cable-lateral-raise'
  },
  {
    id: 'db-bicep-curl',
    name: 'Curl de Bíceps Alterno / Martillo con Mancuernas',
    equipment: 'mancuernas',
    focus: 'Hipertrofia',
    muscles: 'Bíceps braquial, braquial anterior, braquiorradial',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSec: 50,
    defaultWeightKg: 12,
    cues: [
      'De pie con glúteos y abdomen firmes, mantén los codos pegados a los costados.',
      'Sube girando la palma hacia arriba (supinación) o en agarre neutro (martillo).',
      'Desciende por completo sin balancear los hombros.'
    ],
    breathingTip: 'Exhala al flexionar el codo; inhala extendiendo por completo.',
    commonMistake: 'Echar los codos hacia adelante o balancear la espalda para completar repeticiones.',
    alternativeId: 'bar-bicep-curl'
  },
  {
    id: 'db-bulgarian-split-squat',
    name: 'Sentadilla Búlgara con Mancuernas',
    equipment: 'mancuernas',
    focus: 'Hipertrofia',
    muscles: 'Cuádriceps, glúteo mayor, estabilizadores de cadera',
    calorieIntensity: 'Muy Alta',
    defaultSets: 3,
    defaultReps: '10 c/pierna',
    defaultRestSec: 75,
    defaultWeightKg: 14,
    cues: [
      'Apoya el empeine trasero en un banco y da un paso cómodo hacia adelante.',
      'Desciende llevando la rodilla trasera hacia el suelo con ligera inclinación de torso.',
      'Empuja fuerte con toda la planta del pie delantero sin perder alineación de rodilla.'
    ],
    breathingTip: 'Inhala al bajar y exhala potente al empujar hacia arriba.',
    commonMistake: 'Colocar el pie trasero justo detrás del delantero perdiendo el equilibrio lateral.',
    alternativeId: 'maq-leg-extension'
  },

  // HIPERTROFIA — BARRA Y DISCOS
  {
    id: 'bar-bench-press',
    name: 'Press de Banca Plano con Barra',
    equipment: 'barra',
    focus: 'Hipertrofia',
    muscles: 'Pectoral mayor, tríceps, deltoides anterior',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '8',
    defaultRestSec: 90,
    defaultWeightKg: 50,
    cues: [
      'Retrae y desciende los omóplatos clavando los pies al suelo (leg drive).',
      'Baja la barra con control hasta tocar suavemente la línea media/baja del esternón.',
      'Empuja ligeramente hacia atrás sobre la línea de los hombros.'
    ],
    breathingTip: 'Toma aire arriba creando presión en el torso y exhala al superar el punto medio de subida.',
    commonMistake: 'Abrir los codos a 90° en T poniendo estrés innecesario en los hombros.',
    alternativeId: 'maq-chest-press'
  },
  {
    id: 'bar-back-squat',
    name: 'Sentadilla Trasera con Barra',
    equipment: 'barra',
    focus: 'Hipertrofia',
    muscles: 'Cuádriceps, glúteos, aductores, core espinal',
    calorieIntensity: 'Muy Alta',
    defaultSets: 4,
    defaultReps: '8',
    defaultRestSec: 90,
    defaultWeightKg: 60,
    cues: [
      'Apoya la barra sobre los trapecios, activa el abdomen 360° y abre el pecho.',
      'Desciende doblando cadera y rodillas a la vez hasta romper o alcanzar el paralelo.',
      'Sube empujando el suelo y manteniendo rodillas alineadas con las puntas de los pies.'
    ],
    breathingTip: 'Inhala profundo al abdomen antes de bajar (maniobra de bracing) y exhala al finalizar la subida.',
    commonMistake: 'Dejar que las rodillas colapsen hacia adentro (valgo) al iniciar la subida.',
    alternativeId: 'maq-leg-press'
  },
  {
    id: 'bar-bent-row',
    name: 'Remo Inclinado con Barra',
    equipment: 'barra',
    focus: 'Hipertrofia',
    muscles: 'Dorsales, trapecio medio/inferior, romboides, erectores',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '10',
    defaultRestSec: 75,
    defaultWeightKg: 45,
    cues: [
      'Inclina el torso entre 30° y 45° mediante bisagra de cadera con espalda neutra.',
      'Tira de la barra hacia el ombligo llevando los codos hacia atrás.',
      'Mantén el ángulo del torso estable sin levantarte en cada repetición.'
    ],
    breathingTip: 'Exhala al llevar la barra al abdomen e inhala al bajar con control.',
    commonMistake: 'Ponerse demasiado erguido y usar impulso lumbar para subir la barra.',
    alternativeId: 'db-one-arm-row'
  },
  {
    id: 'bar-bicep-curl',
    name: 'Curl de Bíceps con Barra Z o Recta',
    equipment: 'barra',
    focus: 'Hipertrofia',
    muscles: 'Bíceps braquial, antebrazos',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '10',
    defaultRestSec: 60,
    defaultWeightKg: 25,
    cues: [
      'Agarra la barra a la anchura de hombros con codos fijos junto a las costillas.',
      'Flexiona hasta contraer fuerte arriba sin adelantar los codos en exceso.',
      'Baja en 2–3 segundos hasta extender casi por completo.'
    ],
    breathingTip: 'Exhala en la subida e inhala al controlar el descenso.',
    commonMistake: 'Balancear la cadera hacia adelante para arrancar la barra desde abajo.',
    alternativeId: 'db-bicep-curl'
  },

  // HIPERTROFIA — KETTLEBELL
  {
    id: 'kb-floor-press',
    name: 'Floor Press con Doble Kettlebell',
    equipment: 'kettlebell',
    focus: 'Hipertrofia',
    muscles: 'Pectoral, tríceps, estabilidad escapular',
    calorieIntensity: 'Media',
    defaultSets: 4,
    defaultReps: '10',
    defaultRestSec: 60,
    defaultWeightKg: 16,
    cues: [
      'Tumbado boca arriba con rodillas flexionadas y pies firmes en el suelo.',
      'Baja hasta que los tríceps toquen el suelo haciendo una pausa de 1 segundo sin rebotar.',
      'Empuja verticalmente manteniendo las muñecas rectas.'
    ],
    breathingTip: 'Inhala en la pausa abajo y exhala al empujar ambas pesas arriba.',
    commonMistake: 'Dejar caer los codos bruscamente al suelo o abrirlos demasiado.',
    alternativeId: 'maq-chest-press'
  },
  {
    id: 'kb-gorilla-row',
    name: 'Gorilla Row con Doble Kettlebell',
    equipment: 'kettlebell',
    focus: 'Hipertrofia',
    muscles: 'Dorsales, espalda media, isométrico de cadera y core',
    calorieIntensity: 'Alta',
    defaultSets: 4,
    defaultReps: '16 alternas',
    defaultRestSec: 60,
    defaultWeightKg: 16,
    cues: [
      'Coloca dos kettlebells en el suelo entre tus pies en postura amplia de bisagra de cadera.',
      'Empuja una pesa contra el suelo mientras remas la otra hacia la cadera.',
      'Alterna brazos manteniendo espalda neutra y abdomen bloqueado.'
    ],
    breathingTip: 'Exhala corto en cada tirón manteniendo la presión intraabdominal constante.',
    commonMistake: 'Redondear la espalda baja o girar los hombros en cada repetición.',
    alternativeId: 'db-one-arm-row'
  },

  // BASE RECOMPOSICIÓN DESDE 0 ("ADIÓS GORDIFLACO")
  {
    id: 'maq-face-pull',
    name: 'Face Pull en Polea Alta con Cuerda',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Deltoides posterior, trapecio medio, manguito rotador y postura',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '15',
    defaultRestSec: 45,
    defaultWeightKg: 15,
    cues: [
      'Coloca la polea a la altura de tu frente y sujeta la cuerda con agarre neutro.',
      'Tira hacia tu rostro separando las manos y rotando externamente los hombros.',
      'Aprieta los omóplatos atrás durante 1 segundo manteniendo las costillas abajo.'
    ],
    breathingTip: 'Inhala al estirar los brazos y exhala al llevar la cuerda hacia la frente.',
    commonMistake: 'Arquear la espalda baja para compensar o usar demasiado peso con los bíceps.',
    alternativeId: 'db-lateral-raise'
  },
  {
    id: 'maq-shoulder-press',
    name: 'Press de Hombros en Máquina Guiada',
    equipment: 'maquinas',
    focus: 'Hipertrofia',
    muscles: 'Deltoides anterior y medio, tríceps, estabilidad escapular',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSec: 60,
    defaultWeightKg: 20,
    cues: [
      'Ajusta el asiento para que los agarres queden a la altura de tus hombros al inicio.',
      'Mantén la espalda pegada al respaldo y los pies firmes en el suelo.',
      'Empuja verticalmente sin bloquear del todo los codos y baja controlado en 2 segundos.'
    ],
    breathingTip: 'Inhala abajo y exhala con fuerza al elevar la carga sobre la cabeza.',
    commonMistake: 'Despegar la zona lumbar del respaldo o encoger los hombros hacia las orejas.',
    alternativeId: 'db-unilateral-press'
  },
  {
    id: 'db-pushup-progression',
    name: 'Flexiones Progresivas (Inclinadas en Banco o Suelo)',
    equipment: 'mancuernas',
    focus: 'Fuerza Compuesta',
    muscles: 'Pectoral, hombros, tríceps y estabilización de core',
    calorieIntensity: 'Alta',
    defaultSets: 3,
    defaultReps: '10',
    defaultRestSec: 60,
    defaultWeightKg: 0,
    cues: [
      'Si empiezas desde 0, apoya las manos sobre un banco firme o barra alta en multipower.',
      'Forma una línea recta de cabeza a talones apretando glúteos y abdomen todo el tiempo.',
      'Baja el pecho hacia el apoyo con codos a 45° respecto al torso y empuja fuerte.'
    ],
    breathingTip: 'Inhala al bajar en 2 segundos y exhala al empujar hacia arriba.',
    commonMistake: 'Dejar caer la cadera hacia el suelo o abrir los codos a 90° en forma de T.',
    alternativeId: 'maq-chest-press'
  },
  {
    id: 'db-plank-shoulder-tap',
    name: 'Plancha Alta con Toque Alterno de Hombros',
    equipment: 'mancuernas',
    focus: 'Core Profundo',
    muscles: 'Transverso abdominal, oblicuos, serrato y estabilidad lumbar',
    calorieIntensity: 'Media',
    defaultSets: 3,
    defaultReps: '16 totales',
    defaultRestSec: 45,
    defaultWeightKg: 0,
    cues: [
      'Adopta posición de plancha alta con manos debajo de los hombros y pies algo separados.',
      'Toca el hombro contrario con una mano durante 1 segundo sin girar ni mover la cadera.',
      'Alterna ambos lados manteniendo la pelvis totalmente nivelada como si llevaras un vaso encima.'
    ],
    breathingTip: 'Exhala suavemente en cada toque manteniendo el abdomen compacto.',
    commonMistake: 'Balancear la cadera de lado a lado o subir los glúteos demasiado.',
    alternativeId: 'db-dead-bug'
  }
];
