// Textos tomados de las historias de Instagram de The Beauty Concept (TBC) que envió Benja.
// Cuando un texto estaba tapado o cortado, se usa solo la parte que se lee.
export const MACHINES = [
  {
    id: 'emsella', name: 'Emsella', brand: 'BTL', cat: 'Suelo pélvico',
    tagline: 'Silla electromagnética para fortalecer el suelo pélvico',
    paras: [
      'EMSELLA utiliza la energía HIFEM para provocar contracciones profundas e intensas de los músculos del suelo pélvico, lo que ayuda a los pacientes con incontinencias y disfunciones sexuales a recuperar la confianza. HIFEM estimula toda el área del piso pélvico y ayuda a restaurar el control neuromuscular.',
      'EMSELLA estimula con pulso electromagnético de alta intensidad los músculos del piso pélvico haciendo que mejoren el tono y levanten la vejiga y su descenso.',
      'Emsella es una tecnología de BTL que fortalece el suelo pélvico de forma no invasiva, cómoda e indolora.'
    ],
    quote: 'Una sola sesión de Emsella provoca miles de contracciones musculares supra máximas del suelo pélvico, las cuales son extremadamente importantes en la reeducación muscular y la mejora del bienestar íntimo. Es un tratamiento no invasivo, se realiza con la ropa puesta.',
    facts: [['Tecnología', 'HIFEM · pulso electromagnético de alta intensidad'], ['Zona', 'Músculos del suelo pélvico'], ['Cómo es', 'No invasivo, sentada y con la ropa puesta'], ['Formato', 'Silla + consola con pantalla']],
    list: ['Previene futuras disfunciones íntimas.', 'Aumenta la resistencia física.', 'Mejora la autoconfianza.', 'Mejora la circulación sanguínea.', 'Mejora la postura.'],
    chips: ['Incontinencia de esfuerzo', 'Incontinencia de urgencia', 'Incontinencia mixta']
  },
  {
    id: 'xwave', name: 'X-Wave', brand: 'Ondas acústicas', cat: 'Celulitis y firmeza',
    tagline: 'Ondas acústicas de alta energía',
    paras: [
      'X-Wave son ondas acústicas de alta energía que consiguen penetrar en el tejido conectivo de la epidermis. Actúan sobre las células grasas, responsables de la aparición de la celulitis, disminuyendo su tamaño y volumen.',
      'Mejora la circulación sanguínea, permitiendo el drenaje de la grasa de una forma natural y más acelerada. Logran aumentar la producción de nuevo colágeno, responsable de la firmeza y tersura de la piel.'
    ],
    quote: 'Utilizando vibraciones dirigidas…',
    facts: [['Tecnología', 'Ondas acústicas de alta energía'], ['Zona', 'Tejido conectivo de la piel'], ['Para qué', 'Celulitis, circulación y firmeza'], ['Formato', 'Equipo vertical con aplicador de mano']],
    chips: ['Celulitis', 'Circulación', 'Colágeno']
  },
  {
    id: 'former', name: 'Former', brand: 'Estimulación magnética FMS', cat: 'Tonificación muscular',
    tagline: 'Estimulador magnético para fortalecer, modelar y reafirmar',
    paras: [
      'Esta tecnología produce más de 20.000 pulsos magnéticos en una sesión de 25 minutos, con una profunda penetración en el tejido biológico heterogéneo. Estos pulsos se dirigen a los nervios motores del tejido muscular; los músculos se contraen y el resultado es el fortalecimiento y el aumento de la masa muscular.',
      'Former es un estimulador magnético Tesla de alta intensidad, no invasivo que utiliza la tecnología FMS (Estimulación Magnética Funcional) para el fortalecimiento de los músculos. Es un tratamiento innovador para fortalecer, modelar y reafirmar de manera efectiva.'
    ],
    facts: [['Tecnología', 'FMS · estimulación magnética funcional'], ['Sesión', 'Más de 20.000 pulsos en 25 minutos'], ['Para qué', 'Fortalecer, modelar y reafirmar'], ['Formato', 'Consola + aplicadores con correa']],
    chips: ['Abdomen', 'Glúteos', 'Músculo']
  },
  {
    id: 'emtone', name: 'Emtone', brand: 'BTL', cat: 'Celulitis',
    tagline: 'Radiofrecuencia + energía de presión dirigida',
    paras: [
      'EMTONE emite simultáneamente radiofrecuencia y energía de presión dirigida. Cuando estas tecnologías actúan en conjunto en un solo tratamiento, producen un efecto sinérgico que da como resultado la disminución de los depósitos de grasa, la remodelación de las fibras de colágeno, la restauración de la elasticidad de la piel, el aumento del flujo sanguíneo y la eliminación de los desechos metabólicos.',
      'EMTONE es el primer y único dispositivo que proporciona… energía térmica… celulitis.'
    ],
    facts: [['Tecnología', 'Radiofrecuencia + energía de presión dirigida'], ['Para qué', 'Celulitis, colágeno y elasticidad'], ['Formato', 'Torre con aplicador de mano']],
    chips: ['Celulitis', 'Elasticidad', 'Colágeno']
  },
  {
    id: 'vanquish', name: 'Vanquish ME', brand: 'BTL', cat: 'Reducción de grasa',
    tagline: 'Radiofrecuencia selectiva sin contacto',
    paras: [
      'Vanquish Me es el tratamiento reductor más efectivo, su campo de RF selectivo se enfoca con precisión en el tejido adiposo aumentando la temperatura. Esto conduce a la disrupción de las células grasas y a la reducción volumétrica de la capa de grasa de forma definitiva.'
    ],
    quote: 'VANQUISH ME es tecnología… contacto para la… invasiva de… grasas.',
    facts: [['Tecnología', 'Radiofrecuencia selectiva'], ['Zona', 'Tejido adiposo'], ['Para qué', 'Reducción de grasa'], ['Formato', 'Consola con aplicador superior']],
    chips: ['Abdomen y flancos', 'Grasa localizada']
  },
  {
    id: 'exilis', name: 'Exilis Ultra 360', brand: 'BTL', cat: 'Rostro y cuerpo',
    tagline: 'Radiofrecuencia monopolar + ultrasonido',
    paras: [
      'EXILIS ULTRA 360 es un dispositivo de radiofrecuencia monopolar combinada con ultrasonido, que ofrece un tratamiento no invasivo de diferentes afecciones de la piel, como arrugas, flacidez de la piel y exceso de grasa. Esta es la solución para todos, de pies a cabeza, sin restricciones de IMC y para todo tipo de piel.',
      'El calentamiento volumétrico 360 interrumpe la degradación de las fibras de colágeno viejas e inicia el proceso de formación de colágeno nuevo.'
    ],
    quote: '…reducción de arrugas… laxitud de la piel… reducción de grasa y… miento de la piel.',
    facts: [['Tecnología', 'Radiofrecuencia monopolar + ultrasonido'], ['Zonas', 'Rostro y cuerpo'], ['Para qué', 'Arrugas, flacidez y grasa'], ['Formato', 'Torre con aplicador corporal y facial']],
    chips: ['Arrugas', 'Flacidez', 'Zona periocular']
  },
  {
    id: 'fraxface', name: 'Fraxface', brand: 'Ecleris', cat: 'Rejuvenecimiento facial',
    tagline: 'Radiofrecuencia bipolar fraccionada',
    paras: [
      'Un equipo de nueva generación de Radiofrecuencia Bipolar Fraccionada. Produce un calor dirigido estimulando la capa más interna de la piel. Actúa sobre líneas finas y arrugas, cicatrices de acné y poros, irregularidades de la piel, fotoenvejecimiento, falta de tono y brillo, cicatrices hipertróficas, estrías, queratosis.',
      'Tecnología innovadora de radiofrecuencia fraccionada que permite un rejuvenecimiento facial efectivo y con un tiempo de recuperación mínimo.'
    ],
    quote: 'Aplicador liviano, confortable con 64 microelectrodos de contacto con la piel para producir daño fraccionado, dejando espacios de… para una mejor y… ación de la piel.',
    facts: [['Tecnología', 'Radiofrecuencia bipolar fraccionada'], ['Aplicador', '64 microelectrodos'], ['Fabricante', 'Ecleris'], ['Formato', 'Equipo de mesa + aplicador de mano']],
    list: ['Arrugas y líneas de expresión', 'Cicatrices de acné', 'Poros dilatados', 'Hiperpigmentación', 'Envejecimiento cutáneo', 'Estrías y queratosis']
  },
  {
    id: 'harmony', name: 'Harmony', brand: 'Luz pulsada intensa (IPL)', cat: 'Tono y textura',
    tagline: 'Luz pulsada para el tono y la textura de la piel',
    paras: [
      'La Luz Pulsada mejora el tono y la textura de la piel a través de la estimulación de colágeno y elastina y reduce el tamaño de los poros, arrugas y manchas.'
    ],
    quote: 'IPL Tecnología basada en luz, diseñada para tratamientos de la piel: Rejuvenecimiento, …es Pigmentarias …culares.',
    facts: [['Tecnología', 'IPL · luz pulsada intensa'], ['Para qué', 'Tono, textura, poros, arrugas y manchas'], ['Formato', 'Gabinete con aplicador de mano']],
    chips: ['Manchas', 'Poros', 'Rejuvenecimiento']
  }
];
