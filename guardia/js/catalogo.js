/**
 * Todo lo que se puede hacer, igual para todos los pacientes.
 *
 * Si el menú cambiara según el caso, la propia lista daría la pista. Aquí se
 * ofrece siempre lo mismo, y elegir bien es cosa de quien juega. Para que no
 * salga todo de golpe, va por ramas: las preguntas, según la conversación
 * (charla.js); lo demás, por `grupo`.
 *
 * `normal` es lo que sale cuando el caso no dice nada especial.
 * `min` son minutos del reloj del juego, no de la animación.
 * `equipo` es la máquina que hace falta; sin ella, la acción no se puede hacer.
 * Lo que no lleva `equipo` se tiene desde el primer día.
 */

const ZONAS_RX = [
    { id: 'craneo', nombre: 'Cráneo', normal: 'Sin líneas de fractura.' },
    { id: 'torax', nombre: 'Tórax', normal: 'Campos pulmonares limpios. Silueta cardíaca normal.' },
    { id: 'abdomen', nombre: 'Abdomen', normal: 'Patrón de gas normal. Sin calcificaciones.' },
    { id: 'pelvis', nombre: 'Pelvis y cadera', normal: 'Caderas simétricas, sin fracturas.' },
    { id: 'brazo', nombre: 'Brazo y codo', normal: 'Sin fracturas ni luxaciones.' },
    { id: 'mano', nombre: 'Mano y muñeca', normal: 'Sin fracturas.' },
    { id: 'rodilla', nombre: 'Rodilla', normal: 'Sin fracturas ni derrame.' },
    { id: 'pie', nombre: 'Pie y tobillo', normal: 'Sin fracturas.' }
];

const ZONAS_ECO = [
    { id: 'pulmon', nombre: 'Pulmón y pleura', normal: 'Deslizamiento pleural presente en ambos lados.' },
    { id: 'corazon', nombre: 'Corazón', normal: 'Contractilidad conservada, sin derrame pericárdico.' },
    { id: 'abdomen', nombre: 'Abdomen', normal: 'Sin líquido libre.' },
    { id: 'rinon', nombre: 'Riñones y vejiga', normal: 'Sin dilatación de la vía urinaria.' },
    { id: 'utero', nombre: 'Útero y ovarios', normal: 'Sin hallazgos.' },
    { id: 'piernas', nombre: 'Pierna: venas y músculos', normal: 'Venas compresibles, sin trombos. Músculos íntegros.' }
];

const ZONAS_TC = [
    { id: 'craneo', nombre: 'Cráneo', normal: 'Sin sangrado ni lesiones.' },
    { id: 'torax', nombre: 'Tórax con contraste', normal: 'Arterias pulmonares sin defectos. Parénquima normal.' },
    { id: 'abdomen', nombre: 'Abdomen con contraste', normal: 'Sin hallazgos patológicos.' }
];

/** Dónde pinchar. La derecha es la del paciente, no la tuya. */
const PUNTOS_TORAX = [
    { id: 'd2', nombre: '2º espacio, línea medioclavicular, derecha', x: 126, y: 226 },
    { id: 'd5', nombre: '5º espacio, línea axilar anterior, derecha', x: 107, y: 276 },
    { id: 'i2', nombre: '2º espacio, línea medioclavicular, izquierda', x: 194, y: 226 },
    { id: 'i5', nombre: '5º espacio, línea axilar anterior, izquierda', x: 213, y: 276 }
];

export const CATALOGO = {
    preguntas: [
        { id: 'motivo', nombre: '¿Qué te pasa?', min: 1, normal: 'No me encuentro bien.' },
        { id: 'inicio', nombre: '¿Cuándo ha empezado y cómo?', min: 1, normal: 'No sabría decirte.' },
        { id: 'dolor', nombre: '¿Dónde te duele y cómo es el dolor?', min: 1, normal: 'No me duele nada.' },
        { id: 'otros', nombre: '¿Has tenido fiebre, tos u otros síntomas?', min: 1, normal: 'No, nada más.' },
        { id: 'antecedentes', nombre: '¿Tienes alguna enfermedad o te han operado?', min: 1, normal: 'No, nada.' },
        { id: 'medicacion', nombre: '¿Tomas alguna medicación?', min: 1, normal: 'No tomo nada.' },
        { id: 'alergias', nombre: '¿Eres alérgico a algo?', min: 1, normal: 'Que yo sepa, no.' },
        { id: 'habitos', nombre: '¿Fumas, bebes o tomas algo más?', min: 1, normal: 'No.' },
        { id: 'viajes', nombre: '¿Has viajado o estado inmovilizado?', min: 1, normal: 'No.' },
        { id: 'familia', nombre: '¿Hay enfermedades en tu familia?', min: 1, normal: 'No que yo sepa.' },
        { id: 'embarazo', nombre: '¿Cuándo fue tu última regla? ¿Puedes estar embarazada?', min: 1, solo: 'm', normal: 'Hace dos semanas. No, no puede ser.' }
    ],

    exploracion: [
        { id: 'inspeccion', grupo: 'Todo el cuerpo', nombre: 'Aspecto general', min: 1, escena: 'lupa', normal: 'Buen aspecto general, bien hidratado.' },
        { id: 'tension', grupo: 'Todo el cuerpo', nombre: 'Tensión, tumbado y de pie', min: 2, escena: 'lupa', normal: 'La tensión apenas cambia al ponerse de pie.' },
        { id: 'pulmon', grupo: 'Pecho', nombre: 'Auscultar los pulmones', min: 1, escena: 'fonendo', normal: 'Murmullo vesicular conservado, sin ruidos añadidos.' },
        { id: 'percusion', grupo: 'Pecho', nombre: 'Dar golpecitos en el pecho', min: 1, escena: 'percutir', normal: 'Claridad pulmonar normal en ambos lados.' },
        { id: 'corazon', grupo: 'Pecho', nombre: 'Auscultar el corazón', min: 1, escena: 'fonendo', normal: 'Tonos rítmicos, sin soplos.' },
        { id: 'cuello', grupo: 'Cabeza y cuello', nombre: 'Explorar el cuello', min: 1, escena: 'lupa-cuello', normal: 'Sin ingurgitación yugular ni bultos. Tráquea centrada.' },
        { id: 'abdomen', grupo: 'Abdomen y espalda', nombre: 'Palpar el abdomen', min: 1, escena: 'palpar', normal: 'Blando, sin dolor a la palpación.' },
        { id: 'renal', grupo: 'Abdomen y espalda', nombre: 'Dar golpecitos en los riñones', min: 1, escena: 'percutir', normal: 'No duele en ningún lado.' },
        { id: 'garganta', grupo: 'Cabeza y cuello', nombre: 'Boca, nariz, garganta y oídos', min: 1, escena: 'linterna', normal: 'Sin hallazgos.' },
        { id: 'neuro', grupo: 'Cabeza y cuello', nombre: 'Pupilas y exploración neurológica', min: 2, escena: 'linterna', normal: 'Consciente, orientación normal. Sin déficits.' },
        { id: 'posicional', grupo: 'Cabeza y cuello', nombre: 'Tumbarle de golpe con la cabeza girada', min: 2, escena: null, normal: 'Ni mareo ni movimientos raros de los ojos.' },
        { id: 'ginecologica', grupo: 'Abdomen y espalda', nombre: 'Exploración ginecológica', min: 4, escena: null, solo: 'm', desde: 18, normal: 'Sin dolor, sangrado ni flujo raro.' },
        { id: 'testiculos', grupo: 'Abdomen y espalda', nombre: 'Explorar los testículos', min: 2, escena: null, solo: 'h', desde: 18, normal: 'Normales y sin dolor.' },
        { id: 'manos', grupo: 'Brazos y piernas', nombre: 'Explorar brazos, muñecas y manos', min: 1, escena: 'manos', normal: 'Movilidad y fuerza normales. No duele al tocar.' },
        { id: 'piernas', grupo: 'Brazos y piernas', nombre: 'Explorar piernas, tobillos y pies', min: 1, escena: 'piernas', normal: 'Sin edema ni signos de trombosis. Pulsos presentes.' },
        { id: 'piel', grupo: 'Todo el cuerpo', nombre: 'Revisar la piel', min: 1, escena: 'lupa', normal: 'Sin lesiones.' }
    ],

    pruebas: [
        { id: 'estrepto', grupo: 'En el momento', nombre: 'Test rápido de estreptococo', min: 5, escena: 'hisopo', normal: 'Negativo.', imagen: { tipo: 'test', nombre: 'Estreptococo A' } },
        { id: 'glucemia', grupo: 'En el momento', nombre: 'Glucemia en el dedo', min: 1, escena: 'glucemia', normal: '92 mg/dl.', imagen: { tipo: 'glucometro', valor: 92 } },
        { id: 'cetonas', grupo: 'En el momento', nombre: 'Cetonas en el dedo', min: 1, escena: 'glucemia', normal: '0,2 mmol/l: normales.' },
        { id: 'gripe', grupo: 'En el momento', nombre: 'Test de gripe y covid', min: 5, escena: 'hisopo', normal: 'Negativo para las dos.', imagen: { tipo: 'test', nombre: 'Gripe y covid' } },
        { id: 'ecg', equipo: 'ecg', grupo: 'En el momento', nombre: 'Electrocardiograma', min: 3, escena: 'ecg', normal: 'Ritmo sinusal, sin alteraciones de la repolarización.', imagen: { tipo: 'ecg' } },
        { id: 'rx', equipo: 'rx', grupo: 'Imagen', nombre: 'Radiografía', min: 10, escena: 'rayos', opciones: ZONAS_RX, pide: '¿De qué zona?' },
        { id: 'eco', equipo: 'eco', grupo: 'Imagen', nombre: 'Ecografía a pie de cama', min: 2, escena: 'eco', opciones: ZONAS_ECO, pide: '¿Dónde pones la sonda?' },
        { id: 'tc', equipo: 'tc', grupo: 'Imagen', nombre: 'TC (escáner)', min: 25, escena: 'tc', opciones: ZONAS_TC, pide: '¿De qué zona?' },
        { id: 'analitica', equipo: 'laboratorio', grupo: 'Sangre', nombre: 'Analítica general', min: 8, escena: 'sangre', normal: 'Hemograma, iones y función renal normales.' },
        { id: 'troponina', equipo: 'laboratorio', grupo: 'Sangre', nombre: 'Troponina', min: 8, escena: 'sangre', normal: 'Negativa.' },
        { id: 'dimero', equipo: 'laboratorio', grupo: 'Sangre', nombre: 'Dímero D', min: 8, escena: 'sangre', normal: 'Negativo.' },
        { id: 'gasometria', equipo: 'laboratorio', grupo: 'Sangre', nombre: 'Gasometría arterial', min: 4, escena: 'sangre', normal: 'pH 7,40, pCO₂ 40 mmHg, pO₂ 95 mmHg.' },
        { id: 'mono', equipo: 'laboratorio', grupo: 'Sangre, más a fondo', nombre: 'Test de mononucleosis', min: 10, escena: 'sangre', normal: 'Anticuerpos heterófilos negativos.', imagen: { tipo: 'test', nombre: 'Mononucleosis' } },
        { id: 'vitaminas', equipo: 'laboratorio', grupo: 'Sangre, más a fondo', nombre: 'Hierro, ferritina y vitamina B12', min: 8, escena: 'sangre', normal: 'Las tres, normales.' },
        { id: 'frotis', equipo: 'laboratorio', grupo: 'Sangre, más a fondo', nombre: 'Frotis: la sangre al microscopio', min: 8, escena: 'sangre', normal: 'Células de aspecto normal.' },
        { id: 'malaria', equipo: 'laboratorio', grupo: 'Sangre, más a fondo', nombre: 'Gota gruesa y test de malaria', min: 10, escena: 'sangre', normal: 'No se ven parásitos.' },
        { id: 'hemocultivos', equipo: 'laboratorio', grupo: 'Sangre, más a fondo', nombre: 'Hemocultivos', min: 5, escena: 'sangre', normal: 'Enviados. El resultado tardará.' },
        { id: 'orina', equipo: 'orina', grupo: 'Orina y líquidos', nombre: 'Análisis de orina', min: 6, escena: 'orina', normal: 'Sin hallazgos.' },
        { id: 'urocultivo', equipo: 'orina', grupo: 'Orina y líquidos', nombre: 'Urocultivo', min: 3, escena: 'orina', normal: 'Enviado. El resultado tardará.' },
        { id: 'gestacion', equipo: 'orina', grupo: 'Orina y líquidos', nombre: 'Test de embarazo', min: 4, escena: 'orina', solo: 'm', normal: 'Negativo.' },
        { id: 'lumbar', equipo: 'laboratorio', grupo: 'Orina y líquidos', nombre: 'Punción lumbar', min: 8, escena: 'lumbar', normal: 'Líquido claro, sin células y con glucosa normal.', imagen: { tipo: 'lcr' } },
        { id: 'esputo', grupo: 'En el momento', nombre: 'Muestra de esputo', min: 5, escena: 'orina', normal: 'Solo saliva. No se ven bacilos.' }
    ],

    tratamientos: [
        { id: 'paracetamolO', grupo: 'Por boca', nombre: 'Paracetamol por boca', min: 1, escena: 'pastilla', normal: 'Se lo toma. Le alivia un poco.' },
        { id: 'ibuprofeno', grupo: 'Por boca', nombre: 'Ibuprofeno', min: 1, escena: 'pastilla', normal: 'Se lo toma. Le alivia un poco.' },
        { id: 'amoxicilina', grupo: 'Antibióticos', nombre: 'Amoxicilina por boca', min: 1, escena: 'pastilla', normal: 'Empieza el antibiótico. Sin cambios.' },
        { id: 'fosfomicina', grupo: 'Antibióticos', nombre: 'Fosfomicina, un sobre', min: 1, escena: 'vaso', normal: 'Se bebe el sobre. Sin cambios.' },
        { id: 'azucar', grupo: 'Por boca', nombre: 'Zumo o glucosa por boca', min: 2, escena: 'vaso', normal: 'Se lo bebe. Sin cambios.' },
        { id: 'azitromicina', grupo: 'Antibióticos', nombre: 'Azitromicina', min: 1, escena: 'pastilla', normal: 'Empieza el antibiótico. Sin cambios.' },
        { id: 'cefalexina', grupo: 'Antibióticos', nombre: 'Cefalexina', min: 1, escena: 'pastilla', normal: 'Empieza el antibiótico. Sin cambios.' },
        { id: 'suerooral', grupo: 'Por boca', nombre: 'Suero oral, a sorbitos', min: 5, escena: 'vaso', normal: 'Se lo bebe. Sin cambios.' },
        { id: 'colchicina', grupo: 'Por boca', nombre: 'Colchicina', min: 1, escena: 'pastilla', normal: 'Se la toma. Sin cambios.' },
        { id: 'antihistaminico', grupo: 'Azúcar, alergia y nervios', nombre: 'Antihistamínico', min: 1, escena: 'pastilla', normal: 'Se lo toma. Le da sueño.' },
        { id: 'antituberculosos', grupo: 'Antibióticos', nombre: 'Cuatro pastillas para la tuberculosis', min: 2, escena: 'pastilla', normal: 'Se los toma. Sin cambios.' },

        { id: 'hierro', grupo: 'Por boca', nombre: 'Hierro por boca', min: 1, escena: 'pastilla', normal: 'Se lo toma. Le sienta regular al estómago.' },
        { id: 'b12', grupo: 'Virus, hongos y vitaminas', nombre: 'Vitamina B12 en inyección', min: 1, escena: 'inyeccion', normal: 'Le pones la inyección. Sin cambios.' },
        { id: 'antiviral', grupo: 'Virus, hongos y vitaminas', nombre: 'Antiviral para el herpes', min: 1, escena: 'pastilla', normal: 'Se lo toma. Sin cambios.' },
        { id: 'antipaludico', grupo: 'Virus, hongos y vitaminas', nombre: 'Antipalúdicos', min: 2, escena: 'pastilla', normal: 'Se los toma. Sin cambios.' },
        { id: 'gotasoido', grupo: 'Virus, hongos y vitaminas', nombre: 'Gotas antibióticas para el oído', min: 1, escena: 'crema', normal: 'Se las pones. Sin cambios.' },
        { id: 'antifungico', grupo: 'Virus, hongos y vitaminas', nombre: 'Antifúngico local', min: 1, escena: 'crema', normal: 'Empieza el tratamiento. Sin cambios.' },

        // Explicar las cosas no le sobra a nadie
        { id: 'consejos', grupo: 'Cuidados', nombre: 'Explicar qué vigilar y cuándo volver', min: 2, escena: null, nuncaSobra: true, normal: 'Lo escucha con atención y toma nota.' },
        { id: 'calma', grupo: 'Cuidados', nombre: 'Quedarte a su lado y respirar despacio', min: 4, escena: null, nuncaSobra: true, normal: 'Agradece la compañía.' },
        { id: 'retirar', grupo: 'Cuidados', nombre: 'Quitarle un medicamento de los que toma', min: 1, escena: null, nuncaSobra: true, normal: 'No toma nada que haya que quitar.' },
        { id: 'enfriar', grupo: 'Cuidados', nombre: 'Enfriar todo el cuerpo con agua y hielo', min: 8, escena: 'frio', normal: 'Se queda helado. No hacía falta.' },
        { id: 'tumbar', grupo: 'Cuidados', nombre: 'Tumbar y levantar las piernas', min: 1, escena: null, normal: 'Se tumba con las piernas en alto. Sin cambios.' },
        { id: 'aislar', grupo: 'Cuidados', nombre: 'Mascarilla y habitación de aislamiento', min: 3, escena: 'oxigeno', normal: 'Queda en una habitación aparte. No hacía falta.' },
        { id: 'frio', grupo: 'Vendas y ejercicio', nombre: 'Frío, compresión y elevación', min: 2, escena: 'frio', normal: 'Le pones frío. Nada que bajar.' },
        { id: 'vendaje', grupo: 'Vendas y ejercicio', nombre: 'Vendaje o férula', min: 4, escena: 'vendaje', normal: 'Queda inmovilizado. No hacía falta.' },
        { id: 'muletas', grupo: 'Vendas y ejercicio', nombre: 'Muletas, sin apoyar', min: 2, escena: 'muletas', normal: 'Se lleva unas muletas que no necesita.' },
        { id: 'rehab', grupo: 'Vendas y ejercicio', nombre: 'Reposo relativo y ejercicios progresivos', min: 3, escena: 'ejercicio', normal: 'Le enseñas unos ejercicios.' },
        { id: 'sindeporte', grupo: 'Vendas y ejercicio', nombre: 'Un mes sin deporte de contacto', min: 1, escena: null, normal: 'Toma nota.' },

        { id: 'oxigeno', equipo: 'criticos', grupo: 'Respirar', nombre: 'Oxígeno con mascarilla reservorio', min: 1, escena: 'oxigeno', normal: 'Le pones oxígeno. No cambia gran cosa.' },
        { id: 'venturi', equipo: 'criticos', grupo: 'Respirar', nombre: 'Oxígeno controlado, al 28 %', min: 1, escena: 'oxigeno', normal: 'Le pones poco oxígeno y medido. No cambia gran cosa.' },
        { id: 'salbutamol', equipo: 'criticos', grupo: 'Respirar', nombre: 'Salbutamol nebulizado', min: 5, escena: 'nebulizador', normal: 'Termina la nebulización. Sigue igual.' },
        { id: 'vni', equipo: 'criticos', grupo: 'Respirar', nombre: 'Ventilación no invasiva', min: 4, escena: 'vni', normal: 'Tolera la mascarilla. No mejora.' },
        { id: 'ipratropio', equipo: 'criticos', grupo: 'Respirar', nombre: 'Ipratropio nebulizado', min: 2, escena: 'nebulizador', normal: 'Termina la nebulización. Sigue igual.' },

        { id: 'suero', equipo: 'via', grupo: 'Vía y sueros', nombre: 'Suero fisiológico en carga', min: 3, escena: 'gotero', normal: 'Pasa el suero. Sin cambios.' },
        { id: 'sangre', equipo: 'via', grupo: 'Vía y sueros', nombre: 'Transfusión de hematíes', min: 10, escena: 'gotero-rojo', normal: 'Termina la transfusión. Sin cambios.' },
        { id: 'magnesio', equipo: 'via', grupo: 'Vía y sueros', nombre: 'Sulfato de magnesio', min: 20, escena: 'gotero', normal: 'Pasa despacio. Sin cambios.' },
        { id: 'calcio', equipo: 'via', grupo: 'Vía y sueros', nombre: 'Gluconato de calcio', min: 3, escena: 'gotero', normal: 'Pasa el calcio. Sin cambios.' },
        { id: 'insulinaglucosa', equipo: 'via', grupo: 'Vía y sueros', nombre: 'Insulina con glucosa', min: 5, escena: 'gotero', normal: 'Pasa la mezcla. Sin cambios.' },

        { id: 'paracetamol', equipo: 'via', grupo: 'Dolor e inflamación', nombre: 'Paracetamol en vena', min: 2, escena: 'gotero', normal: 'Le alivia un poco.' },
        { id: 'aine', equipo: 'via', grupo: 'Dolor e inflamación', nombre: 'Antiinflamatorio en vena', min: 2, escena: 'gotero', normal: 'Le alivia un poco.' },
        { id: 'antiemetico', equipo: 'via', grupo: 'Vía y sueros', nombre: 'Antiemético en vena', min: 2, escena: 'inyeccion', normal: 'Sin cambios.' },
        { id: 'naloxona', equipo: 'criticos', grupo: 'Azúcar, alergia y nervios', nombre: 'Naloxona', min: 1, escena: 'inyeccion', normal: 'No pasa nada: no había opioides que frenar.' },
        { id: 'morfina', equipo: 'via', grupo: 'Dolor e inflamación', nombre: 'Morfina en vena', min: 2, escena: 'inyeccion', normal: 'Le entra sueño.' },
        { id: 'aas', grupo: 'Corazón y circulación', nombre: 'Aspirina', min: 1, escena: 'pastilla', normal: 'Se toma la pastilla. Sin cambios.' },
        { id: 'nitro', equipo: 'criticos', grupo: 'Corazón y circulación', nombre: 'Nitroglicerina', min: 1, escena: 'pastilla', normal: 'Le baja algo la tensión.' },
        { id: 'heparina', equipo: 'via', grupo: 'Corazón y circulación', nombre: 'Heparina', min: 2, escena: 'inyeccion', normal: 'Queda con anticoagulación. Sin cambios.' },
        { id: 'adrenalina', equipo: 'criticos', grupo: 'Azúcar, alergia y nervios', nombre: 'Adrenalina en el muslo', min: 1, escena: 'inyeccion', normal: 'Se le acelera el pulso. Nada más.' },
        { id: 'insulina', equipo: 'via', grupo: 'Azúcar, alergia y nervios', nombre: 'Insulina rápida', min: 1, escena: 'inyeccion', normal: 'Le baja el azúcar sin necesidad.' },
        { id: 'glucagon', equipo: 'criticos', grupo: 'Azúcar, alergia y nervios', nombre: 'Glucagón en inyección', min: 1, escena: 'inyeccion', normal: 'Le sube el azúcar sin necesidad.' },
        { id: 'betabloqueante', equipo: 'via', grupo: 'Corazón y circulación', nombre: 'Betabloqueante en vena', min: 3, escena: 'inyeccion', normal: 'Le baja el pulso y la tensión.' },
        { id: 'furosemida', equipo: 'via', grupo: 'Corazón y circulación', nombre: 'Furosemida', min: 2, escena: 'inyeccion', normal: 'Orina más. Sin otros cambios.' },
        { id: 'antibiotico', equipo: 'via', grupo: 'Antibióticos', nombre: 'Antibiótico en vena', min: 3, escena: 'gotero', normal: 'Pasa la primera dosis. Sin cambios.' },
        { id: 'corticoide', equipo: 'via', grupo: 'Dolor e inflamación', nombre: 'Corticoide en vena', min: 2, escena: 'inyeccion', normal: 'Sin cambios inmediatos.' },
        { id: 'ansiolitico', grupo: 'Azúcar, alergia y nervios', nombre: 'Diazepam', min: 1, escena: 'pastilla', normal: 'Se calma un poco.' },
        { id: 'crema', grupo: 'Dolor e inflamación', nombre: 'Crema de corticoide', min: 1, escena: 'crema', normal: 'Le extiendes la crema. Sin cambios.' },

        { id: 'aguja', equipo: 'criticos', grupo: 'Procedimientos', nombre: 'Descompresión torácica con aguja', min: 1, escena: 'aguja', opciones: PUNTOS_TORAX, pide: '¿Dónde pinchas?', mapa: true, normal: 'Pinchas y no sale aire.' },
        { id: 'drenaje', equipo: 'criticos', grupo: 'Procedimientos', nombre: 'Tubo de drenaje torácico', min: 8, escena: 'drenaje', opciones: PUNTOS_TORAX, pide: '¿Dónde lo colocas?', mapa: true, normal: 'Colocas el tubo. No drena nada.' },
        { id: 'comprimir', grupo: 'Procedimientos', nombre: 'Apretar la nariz diez minutos', min: 10, escena: null, normal: 'Aprietas diez minutos una nariz que no sangraba.' },
        { id: 'epley', grupo: 'Procedimientos', nombre: 'Maniobra de Epley', min: 5, escena: null, normal: 'Le giras la cabeza por pasos. Sigue igual.' },
        { id: 'puncion', equipo: 'via', grupo: 'Procedimientos', nombre: 'Drenar un absceso con aguja', min: 5, escena: 'hisopo', normal: 'No hay ningún absceso que drenar.' },
        { id: 'sonda', equipo: 'via', grupo: 'Procedimientos', nombre: 'Sonda vesical', min: 4, escena: 'gotero', normal: 'Sale orina clara.' },
        { id: 'rcp', equipo: 'criticos', grupo: 'Corazón y circulación', nombre: 'Desfibrilar (una descarga)', min: 1, escena: 'descarga', normal: 'Le das una descarga estando consciente. Grita.' }
    ],

    destinos: [
        { id: 'alta', nombre: 'Alta a casa', escena: 'alta' },
        { id: 'observacion', nombre: 'Observación en urgencias', escena: 'ingreso' },
        { id: 'planta', nombre: 'Ingreso en planta', escena: 'ingreso' },
        { id: 'uci', nombre: 'Ingreso en UCI', escena: 'ingreso' },
        { id: 'hemodinamica', nombre: 'Hemodinámica (cateterismo)', escena: 'ingreso' },
        { id: 'quirofano', nombre: 'Quirófano urgente', escena: 'ingreso' }
    ]
};

/**
 * Qué es cada cosa, para quien no se sabe el nombre. Dice lo que hace, no
 * cuándo toca: eso está en el manual.
 */
export const QUE_ES = {
    exploracion: {
        inspeccion: 'Su color, cómo respira y cómo está', tension: 'Por si le baja al levantarse', pulmon: 'Con el fonendo', corazon: 'Con el fonendo', percusion: 'Percutir: si suena a hueco o a lleno',
        cuello: 'Venas, ganglios y si está rígido', renal: 'Puñopercusión renal: si duele, es el riñón', neuro: 'Si está despierto, se orienta y mueve todo', posicional: 'Por si el mareo sale al moverse'
    },
    pruebas: {
        cetonas: 'Suben si falta insulina o no come', ecg: 'El electro: cómo late el corazón', rx: 'Huesos y pulmones', eco: 'Líquido, órganos y venas', tc: 'Lo ve casi todo, pero irradia',
        analitica: 'Defensas, hemoglobina, riñón y sales', troponina: 'Avisa si el corazón sufre', dimero: 'Rastro de coágulos', gasometria: 'Oxígeno, CO₂ y acidez de la sangre', mono: 'La enfermedad del beso',
        frotis: 'Cómo son las células, una a una', hemocultivos: 'Si hay bacterias en la sangre', urocultivo: 'Qué bacteria hay en la orina', lumbar: 'El líquido que rodea el cerebro', esputo: 'Lo que echa al toser'
    },
    tratamientos: {
        ibuprofeno: 'Antiinflamatorio: dolor e hinchazón', colchicina: 'Baja la inflamación de gota y corazón', antihistaminico: 'Quita el picor y las ronchas', fosfomicina: 'Antibiótico de la orina', azitromicina: 'Antibiótico sin penicilina', cefalexina: 'Antibiótico de la piel',
        amoxicilina: 'Es de la familia de la penicilina', antibiotico: 'Por la vena: llega a todo el cuerpo', antituberculosos: 'Los antibióticos de la tuberculosis', antipaludico: 'Matan el parásito de la malaria', antifungico: 'Crema contra los hongos', antiviral: 'Aciclovir', suerooral: 'Agua con sales',
        oxigeno: 'A tope', venturi: 'Poco y medido', salbutamol: 'Abre los bronquios', ipratropio: 'Abre los bronquios de otra forma', vni: 'Mascarilla que empuja el aire', suero: 'Líquido rápido por la vena', sangre: 'Bolsas de sangre', magnesio: 'Relaja bronquios y evita convulsiones',
        calcio: 'Protege el corazón del potasio', insulinaglucosa: 'Baja el potasio', antiemetico: 'Para no vomitar', naloxona: 'Antídoto de la morfina y otros opioides', morfina: 'Opioide: el calmante más fuerte', aine: 'Dexketoprofeno: calmante sin opioides', aas: 'Ácido acetilsalicílico: evita coágulos',
        nitro: 'Abre las arterias y baja la tensión', heparina: 'Anticoagulante: evita trombos', adrenalina: 'Sube la tensión y abre los bronquios', insulina: 'Baja el azúcar', glucagon: 'Sube el azúcar', betabloqueante: 'Labetalol: frena el pulso y la tensión', furosemida: 'Diurético: saca líquido orinando',
        corticoide: 'Baja la inflamación, en horas', ansiolitico: 'Benzodiacepina: calma y da sueño', crema: 'Para el picor de la piel', aguja: 'Saca el aire atrapado entre pulmón y costillas', drenaje: 'Un tubo entre las costillas', epley: 'Recoloca los cristales del oído', puncion: 'Vaciar el pus', sonda: 'Un tubo para vaciar la vejiga',
        b12: 'Repone la vitamina', hierro: 'Repone el hierro', rehab: 'Mover poco a poco lo que duele', retirar: 'Dejar algo que le está sentando mal'
    }
};
export const queEs = (tipo, id) => QUE_ES[tipo]?.[id] || '';

/** Qué hay dentro de cada grupo, para no tener que abrirlos todos. */
const DENTRO = {
    'Todo el cuerpo': 'inspeccion:aspecto tension:tensión piel:piel', Pecho: 'pulmon:pulmones corazon:corazón', 'Cabeza y cuello': 'garganta:garganta cuello:cuello neuro:nervios',
    'Abdomen y espalda': 'abdomen:tripa renal:riñones', 'Brazos y piernas': 'manos:manos piernas:pies',
    'En el momento': 'ecg:electro glucemia:azúcar estrepto:test', Imagen: 'rx:radiografía eco:ecografía tc:TC', Sangre: 'analitica:analítica troponina:troponina', 'Sangre, más a fondo': 'hemocultivos:cultivos vitaminas:hierro malaria:malaria', 'Orina y líquidos': 'orina:orina gestacion:embarazo lumbar:punción',
    'Por boca': 'paracetamolO:paracetamol ibuprofeno:ibuprofeno hierro:hierro', Antibióticos: 'amoxicilina:amoxicilina antibiotico:en~vena', 'Azúcar, alergia y nervios': 'insulina:insulina adrenalina:adrenalina antihistaminico:picor', 'Virus, hongos y vitaminas': 'antiviral:herpes antipaludico:malaria b12:B12',
    Cuidados: 'consejos:explicar calma:calmar tumbar:tumbar', 'Vendas y ejercicio': 'frio:frío vendaje:férula muletas:muletas', Respirar: 'oxigeno:oxígeno salbutamol:inhalados', 'Vía y sueros': 'suero:suero sangre:sangre antiemetico:vómitos',
    'Dolor e inflamación': 'morfina:morfina paracetamol:paracetamol corticoide:corticoide crema:crema', 'Corazón y circulación': 'aas:aspirina heparina:heparina rcp:descarga', Procedimientos: 'aguja:aguja drenaje:tubos comprimir:nariz'
};
/** `ids`: lo que se puede hacer ahora mismo, según el material que haya. */
export const dentroDe = (grupo, ids) => {
    const t = (DENTRO[grupo] || '').split(' ').map((x) => x.split(':')).filter(([id]) => ids.includes(id)).slice(0, 3).map(([, n]) => n.replace('~', ' ')).join(', ');
    return t && t[0].toUpperCase() + t.slice(1);
};

export const buscarAccion = (tipo, id) => {
    const a = CATALOGO[tipo]?.find((x) => x.id === id);
    if (!a) throw new Error(`No existe la acción ${tipo}/${id}`);
    return a;
};

/** El material del hospital, en el orden en que suele llegar. */
export const EQUIPO = {
    orina: { nombre: 'Análisis de orina', para: 'Una tira que cambia de color en un minuto. También sirve para el test de embarazo.' },
    rx: { nombre: 'Aparato de rayos X', para: 'Eliges la zona y ves huesos y pulmones. Tarda 10 minutos: pídela si el resultado va a cambiar algo.' },
    criticos: { nombre: 'Sala de críticos', para: 'Oxígeno, ventilación, agujas, drenajes y desfibrilador. Para cuando no hay tiempo.' },
    via: { nombre: 'Vías y medicación intravenosa', para: 'Sueros, sangre y fármacos directos a la vena. Actúan antes, y también hacen daño antes.' },
    laboratorio: { nombre: 'Laboratorio', para: 'Analíticas, gasometría y serologías. El resultado tarda unos minutos.' },
    eco: { nombre: 'Ecógrafo', para: 'Se lleva a la cama, no irradia y en dos minutos enseña líquido, venas y músculos.' },
    tc: { nombre: 'TC', para: 'La imagen más completa, pero irradia y tarda 25 minutos. Solo con el paciente estable.' },
    ecg: { nombre: 'Electrocardiógrafo', para: 'La actividad eléctrica del corazón, en tres minutos.' }
};

/** Cinco niveles, como en el triaje de urgencias. */
export const TRIAJE = {
    1: { nombre: 'Rojo', texto: 'Atención inmediata', color: '#e5383b' },
    2: { nombre: 'Naranja', texto: 'Muy urgente', color: '#f77f00' },
    3: { nombre: 'Amarillo', texto: 'Urgente', color: '#f2b705' },
    4: { nombre: 'Verde', texto: 'Poco urgente', color: '#2a9d5c' },
    5: { nombre: 'Azul', texto: 'No urgente', color: '#2f80c9' }
};

/** ¿Viene a cuento esta acción con esta persona? Por su edad y por su sexo. */
export const viene = (a, { sexo, edad }) => (!a.solo || (a.solo === sexo && edad > 11))
    && (!['embarazo', 'gestacion'].includes(a.id) || edad < 56) && edad >= (a.desde || 0);
