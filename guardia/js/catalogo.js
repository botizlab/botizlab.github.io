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
        { id: 'percusion', grupo: 'Pecho', nombre: 'Percutir el tórax', min: 1, escena: 'percutir', normal: 'Claridad pulmonar normal en ambos lados.' },
        { id: 'corazon', grupo: 'Pecho', nombre: 'Auscultar el corazón', min: 1, escena: 'fonendo', normal: 'Tonos rítmicos, sin soplos.' },
        { id: 'cuello', grupo: 'Cabeza y cuello', nombre: 'Explorar el cuello', min: 1, escena: 'lupa-cuello', normal: 'Sin ingurgitación yugular ni bultos. Tráquea centrada.' },
        { id: 'abdomen', grupo: 'Abdomen y espalda', nombre: 'Palpar el abdomen', min: 1, escena: 'palpar', normal: 'Blando, sin dolor a la palpación.' },
        { id: 'renal', grupo: 'Abdomen y espalda', nombre: 'Puñopercusión renal', min: 1, escena: 'percutir', normal: 'No duele en ningún lado.' },
        { id: 'garganta', grupo: 'Cabeza y cuello', nombre: 'Boca, garganta y oídos', min: 1, escena: 'linterna', normal: 'Sin hallazgos.' },
        { id: 'neuro', grupo: 'Cabeza y cuello', nombre: 'Pupilas y exploración neurológica', min: 2, escena: 'linterna', normal: 'Consciente, orientación normal. Sin déficits.' },
        { id: 'manos', grupo: 'Brazos y piernas', nombre: 'Explorar brazos, muñecas y manos', min: 1, escena: 'manos', normal: 'Movilidad y fuerza normales. No duele al tocar.' },
        { id: 'piernas', grupo: 'Brazos y piernas', nombre: 'Explorar piernas, tobillos y pies', min: 1, escena: 'piernas', normal: 'Sin edema ni signos de trombosis. Pulsos presentes.' },
        { id: 'piel', grupo: 'Todo el cuerpo', nombre: 'Revisar la piel', min: 1, escena: 'lupa', normal: 'Sin lesiones.' }
    ],

    pruebas: [
        { id: 'estrepto', grupo: 'En el momento', nombre: 'Test rápido de estreptococo', min: 5, escena: 'hisopo', normal: 'Negativo.', imagen: { tipo: 'test', nombre: 'Estreptococo A' } },
        { id: 'glucemia', grupo: 'En el momento', nombre: 'Glucemia en el dedo', min: 1, escena: 'glucemia', normal: '92 mg/dl.', imagen: { tipo: 'glucometro', valor: 92 } },
        { id: 'ecg', equipo: 'ecg', grupo: 'En el momento', nombre: 'Electrocardiograma', min: 3, escena: 'ecg', normal: 'Ritmo sinusal, sin alteraciones de la repolarización.', imagen: { tipo: 'ecg' } },
        { id: 'rx', equipo: 'rx', grupo: 'Imagen', nombre: 'Radiografía', min: 10, escena: 'rayos', opciones: ZONAS_RX, pide: '¿De qué zona?' },
        { id: 'eco', equipo: 'eco', grupo: 'Imagen', nombre: 'Ecografía a pie de cama', min: 2, escena: 'eco', opciones: ZONAS_ECO, pide: '¿Dónde pones la sonda?' },
        { id: 'tc', equipo: 'tc', grupo: 'Imagen', nombre: 'TC', min: 25, escena: 'tc', opciones: ZONAS_TC, pide: '¿De qué zona?' },
        { id: 'analitica', equipo: 'laboratorio', grupo: 'Sangre', nombre: 'Analítica general', min: 8, escena: 'sangre', normal: 'Hemograma, iones y función renal normales.' },
        { id: 'troponina', equipo: 'laboratorio', grupo: 'Sangre', nombre: 'Troponina', min: 8, escena: 'sangre', normal: 'Negativa.' },
        { id: 'dimero', equipo: 'laboratorio', grupo: 'Sangre', nombre: 'Dímero D', min: 8, escena: 'sangre', normal: 'Negativo.' },
        { id: 'gasometria', equipo: 'laboratorio', grupo: 'Sangre', nombre: 'Gasometría arterial', min: 4, escena: 'sangre', normal: 'pH 7,40, pCO₂ 40 mmHg, pO₂ 95 mmHg.' },
        { id: 'mono', equipo: 'laboratorio', grupo: 'Sangre', nombre: 'Test de mononucleosis', min: 10, escena: 'sangre', normal: 'Anticuerpos heterófilos negativos.', imagen: { tipo: 'test', nombre: 'Mononucleosis' } },
        { id: 'hemocultivos', equipo: 'laboratorio', grupo: 'Sangre', nombre: 'Hemocultivos', min: 5, escena: 'sangre', normal: 'Enviados. El resultado tardará.' },
        { id: 'orina', equipo: 'orina', grupo: 'Orina y líquidos', nombre: 'Análisis de orina', min: 6, escena: 'orina', normal: 'Sin hallazgos.' },
        { id: 'urocultivo', equipo: 'orina', grupo: 'Orina y líquidos', nombre: 'Urocultivo', min: 3, escena: 'orina', normal: 'Enviado. El resultado tardará.' },
        { id: 'gestacion', equipo: 'orina', grupo: 'Orina y líquidos', nombre: 'Test de embarazo', min: 4, escena: 'orina', solo: 'm', normal: 'Negativo.' },
        { id: 'lumbar', equipo: 'laboratorio', grupo: 'Orina y líquidos', nombre: 'Punción lumbar', min: 8, escena: 'lumbar', normal: 'Líquido claro, sin células y con glucosa normal.', imagen: { tipo: 'lcr' } },
        { id: 'esputo', grupo: 'En el momento', nombre: 'Muestra de esputo', min: 5, escena: 'orina', normal: 'Solo saliva. No se ven bacilos.' }
    ],

    tratamientos: [
        { id: 'paracetamolO', grupo: 'Por boca', nombre: 'Paracetamol por boca', min: 1, escena: 'pastilla', normal: 'Se lo toma. Le alivia un poco.' },
        { id: 'ibuprofeno', grupo: 'Por boca', nombre: 'Ibuprofeno', min: 1, escena: 'pastilla', normal: 'Se lo toma. Le alivia un poco.' },
        { id: 'amoxicilina', grupo: 'Por boca', nombre: 'Amoxicilina por boca', min: 1, escena: 'pastilla', normal: 'Empieza el antibiótico. Sin cambios.' },
        { id: 'fosfomicina', grupo: 'Por boca', nombre: 'Fosfomicina, un sobre', min: 1, escena: 'vaso', normal: 'Se bebe el sobre. Sin cambios.' },
        { id: 'azucar', grupo: 'Por boca', nombre: 'Zumo o glucosa por boca', min: 2, escena: 'vaso', normal: 'Se lo bebe. Sin cambios.' },
        { id: 'colchicina', grupo: 'Por boca', nombre: 'Colchicina', min: 1, escena: 'pastilla', normal: 'Se la toma. Sin cambios.' },
        { id: 'antihistaminico', grupo: 'Azúcar, alergia y nervios', nombre: 'Antihistamínico', min: 1, escena: 'pastilla', normal: 'Se lo toma. Le da sueño.' },
        { id: 'antituberculosos', grupo: 'Dolor e infección', nombre: 'Cuatro fármacos para la tuberculosis', min: 2, escena: 'pastilla', normal: 'Se los toma. Sin cambios.' },

        // Explicar las cosas no le sobra a nadie
        { id: 'consejos', grupo: 'Cuidados', nombre: 'Explicar qué vigilar y cuándo volver', min: 2, escena: null, nuncaSobra: true, normal: 'Lo escucha con atención y toma nota.' },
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

        { id: 'paracetamol', equipo: 'via', grupo: 'Dolor e infección', nombre: 'Paracetamol intravenoso', min: 2, escena: 'gotero', normal: 'Le alivia un poco.' },
        { id: 'morfina', equipo: 'via', grupo: 'Dolor e infección', nombre: 'Cloruro mórfico intravenoso', min: 2, escena: 'inyeccion', normal: 'Le entra sueño.' },
        { id: 'aas', grupo: 'Corazón y circulación', nombre: 'Ácido acetilsalicílico', min: 1, escena: 'pastilla', normal: 'Se toma la pastilla. Sin cambios.' },
        { id: 'nitro', equipo: 'criticos', grupo: 'Corazón y circulación', nombre: 'Nitroglicerina', min: 1, escena: 'pastilla', normal: 'Le baja algo la tensión.' },
        { id: 'heparina', equipo: 'via', grupo: 'Corazón y circulación', nombre: 'Heparina', min: 2, escena: 'inyeccion', normal: 'Queda con anticoagulación. Sin cambios.' },
        { id: 'adrenalina', equipo: 'criticos', grupo: 'Azúcar, alergia y nervios', nombre: 'Adrenalina intramuscular', min: 1, escena: 'inyeccion', normal: 'Se le acelera el pulso. Nada más.' },
        { id: 'insulina', equipo: 'via', grupo: 'Azúcar, alergia y nervios', nombre: 'Insulina rápida', min: 1, escena: 'inyeccion', normal: 'Le baja el azúcar sin necesidad.' },
        { id: 'glucagon', equipo: 'criticos', grupo: 'Azúcar, alergia y nervios', nombre: 'Glucagón intramuscular', min: 1, escena: 'inyeccion', normal: 'Le sube el azúcar sin necesidad.' },
        { id: 'betabloqueante', equipo: 'via', grupo: 'Corazón y circulación', nombre: 'Labetalol intravenoso', min: 3, escena: 'inyeccion', normal: 'Le baja el pulso y la tensión.' },
        { id: 'furosemida', equipo: 'via', grupo: 'Corazón y circulación', nombre: 'Furosemida', min: 2, escena: 'inyeccion', normal: 'Orina más. Sin otros cambios.' },
        { id: 'antibiotico', equipo: 'via', grupo: 'Dolor e infección', nombre: 'Antibiótico intravenoso', min: 3, escena: 'gotero', normal: 'Pasa la primera dosis. Sin cambios.' },
        { id: 'corticoide', equipo: 'via', grupo: 'Dolor e infección', nombre: 'Corticoide intravenoso', min: 2, escena: 'inyeccion', normal: 'Sin cambios inmediatos.' },
        { id: 'ansiolitico', grupo: 'Azúcar, alergia y nervios', nombre: 'Benzodiacepina', min: 1, escena: 'pastilla', normal: 'Se calma un poco.' },
        { id: 'crema', grupo: 'Dolor e infección', nombre: 'Crema de corticoide', min: 1, escena: 'crema', normal: 'Le extiendes la crema. Sin cambios.' },

        { id: 'aguja', equipo: 'criticos', grupo: 'Procedimientos', nombre: 'Descompresión torácica con aguja', min: 1, escena: 'aguja', opciones: PUNTOS_TORAX, pide: '¿Dónde pinchas?', mapa: true, normal: 'Pinchas y no sale aire.' },
        { id: 'drenaje', equipo: 'criticos', grupo: 'Procedimientos', nombre: 'Tubo de drenaje torácico', min: 8, escena: 'drenaje', opciones: PUNTOS_TORAX, pide: '¿Dónde lo colocas?', mapa: true, normal: 'Colocas el tubo. No drena nada.' },
        { id: 'puncion', equipo: 'via', grupo: 'Procedimientos', nombre: 'Drenar un absceso con aguja', min: 5, escena: 'hisopo', normal: 'No hay ningún absceso que drenar.' },
        { id: 'sonda', equipo: 'via', grupo: 'Procedimientos', nombre: 'Sonda vesical', min: 4, escena: 'gotero', normal: 'Sale orina clara.' },
        { id: 'rcp', equipo: 'criticos', grupo: 'Procedimientos', nombre: 'Desfibrilar', min: 1, escena: 'descarga', normal: 'Le das una descarga estando consciente. Grita.' }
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
