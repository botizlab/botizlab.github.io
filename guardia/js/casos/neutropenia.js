/**
 * Neutropenia febril tras quimioterapia. Oncología y hematología, 4º curso.
 *
 * Parece un catarro. Sin defensas, la infección no da la cara: la fiebre es
 * lo único que se ve, y el antibiótico no espera a la analítica.
 */
export default {
    id: 'neutropenia-febril',
    asignatura: 'Oncología y hematología',
    nombre: 'Amparo', edad: 51, sexo: 'm', triaje: 2, dificultad: 6,
    llegada: 'Fiebre de 38,6 desde esta mañana. No quería venir por un catarro.',
    saludo: 'Si es una tontería. Me ha hecho venir mi hija.',
    avatar: { complexion: 'delgado', piel: 2, pelo: { estilo: 'panuelo', color: '#2f6f73' }, cejas: 'finas' },
    familiar: { nombre: 'Su hija', avatar: { sexo: 'm', edad: 24, complexion: 'medio', piel: 2, pelo: { estilo: 'liso', color: '#3a241a' }, ropa: { color: '#e08a3c' } } },

    vida: 80, tiempoIdeal: 22, diagnostico: 'neutropenia',
    fases: [
        { deterioro: 0.5, mejor: { fc: 104, tas: 114, tad: 68, sat: 97, fr: 18, temp: 38.6 }, peor: { fc: 144, tas: 70, tad: 38, sat: 88, fr: 34, temp: 39.9 } },
        { si: (e) => e.minuto > 60, deterioro: 1.4, mejor: { fc: 110, tas: 104, tad: 60, sat: 96, fr: 21, temp: 39 }, peor: { fc: 148, tas: 64, tad: 34, sat: 87, fr: 36, temp: 40 } },
        { si: 'antibiotico', deterioro: -0.3, mejor: { fc: 90, tas: 116, tad: 70, sat: 98, fr: 16, temp: 37.9 }, peor: { fc: 134, tas: 78, tad: 44, sat: 90, fr: 30, temp: 39.5 } }
    ],
    apariencia: [
        { expresion: 'neutro', rubor: 0.35 },
        { si: 'antibiotico', expresion: 'alivio', rubor: 0.15 },
        { si: 'vida<55', expresion: 'miedo', sudor: true },
        { si: 'vida<35', expresion: 'grave', rubor: 0, palidez: 0.6 },
        { si: 'oxigeno', mascarilla: true },
        { si: 'via', via: true }
    ],

    preguntas: {
        motivo: { texto: 'Un poco de fiebre. Ni me encuentro tan mal.' },
        inicio: { texto: 'Esta mañana, con un escalofrío.' },
        dolor: { texto: 'Al tragar, un poco. Tengo llagas en la boca.' },
        otros: { texto: 'No toso, y orino sin molestias. Solo la fiebre.' },
        antecedentes: { texto: 'Su hija: «Tiene un cáncer de mama. El último ciclo de quimio fue hace nueve días».', nota: { id: 'quimio', tipo: 'bien' } },
        medicacion: { texto: 'Las pastillas para las náuseas. Y la quimio, hace nueve días.', nota: { id: 'quimio', tipo: 'bien' } },
        alergias: { texto: 'A nada. Penicilina he tomado muchas veces.', nota: { id: 'alergias', tipo: 'bien' } },
        viajes: { texto: '¿Yo? Si no salgo ni al rellano.' }
    },
    exploracion: {
        inspeccion: { texto: 'Cansada, pero habla y bromea. No parece grave, y ese es el problema.' },
        garganta: { texto: 'Llagas en la boca por la quimioterapia. Sin pus.', nota: { id: 'foco', tipo: 'bien' } },
        pulmon: { texto: 'Murmullo normal en los dos lados.', nota: { id: 'foco', tipo: 'bien' } },
        piel: { texto: 'El reservorio para la quimio está limpio, sin rojez ni dolor.', nota: { id: 'foco', tipo: 'bien' } },
        abdomen: { texto: 'Blando. No duele.' },
        renal: { texto: 'No duele en ningún lado.' }
    },
    pruebas: {
        hemocultivos: [
            { si: 'antibiotico', texto: 'Enviados, pero con el antibiótico ya dentro es más fácil que salgan negativos.',
              nota: { id: 'hemo-tarde', tipo: 'regular', puntos: -20, texto: 'Hemocultivos después del antibiótico: se sacan antes, siempre que no lo retrasen.' } },
            { texto: 'Dos parejas: una del reservorio y otra de una vena del brazo.', nota: { id: 'hemocultivos', tipo: 'bien' } }
        ],
        analitica: { hechos: ['hemograma'], texto: 'Neutrófilos: 180 por microlitro. Plaquetas 74.000. Hemoglobina 9,8 g/dl. Función renal normal.', nota: { id: 'hemograma', tipo: 'bien' } },
        gasometria: { texto: 'Lactato 1,6 mmol/l.', nota: { id: 'gaso', tipo: 'regular', puntos: 0, texto: 'Lactato: bien pedido, para ver si la infección ya afecta a la circulación.' } },
        orina: { texto: 'Sin leucocitos. Con tan pocos neutrófilos, eso no descarta una infección.', nota: { id: 'orina', tipo: 'regular', puntos: 0, texto: 'Análisis de orina: forma parte de la búsqueda del foco. Sin neutrófilos puede salir limpio aunque haya infección.' } },
        rx: { opcion: 'torax', texto: 'Normal. Sin neutrófilos, una neumonía puede no verse aún.', imagen: { tipo: 'torax' }, nota: { id: 'rx', tipo: 'regular', puntos: 0, texto: 'Radiografía de tórax: solo si hay síntomas respiratorios, y nunca antes del antibiótico.' } },
        tc: { opcion: 'torax', texto: 'Sin hallazgos.', nota: { id: 'tc', tipo: 'regular', puntos: -40, texto: 'TC: de entrada no. Se reserva para cuando la fiebre sigue pese al tratamiento.' } }
    },
    tratamientos: {
        antibiotico: [
            { si: 'antibiotico', texto: 'Ya lleva la primera dosis.' },
            { si: (e) => e.minuto <= 57, vida: 12, hechos: ['antibiotico', 'via'], texto: 'Piperacilina con tazobactam en vena, dentro de la primera hora. Cubre también Pseudomonas.', nota: { id: 'antibiotico', tipo: 'bien' } },
            { vida: 6, hechos: ['antibiotico', 'via'], texto: 'Primera dosis puesta, pero ha pasado más de una hora.',
              nota: { id: 'antibiotico-tarde', tipo: 'mal', puntos: -130, texto: 'Antibiótico pasada la primera hora: sin neutrófilos, una infección se convierte en sepsis muy deprisa.' } }
        ],
        amoxicilina: { texto: 'Se la toma. No cubre lo que puede tener.',
                       nota: { id: 'amoxicilina', tipo: 'mal', puntos: -120, texto: 'Amoxicilina por boca: no cubre Pseudomonas. Aquí hace falta un antibiótico de amplio espectro en vena.' } },
        paracetamolO: { hechos: ['paracetamol'], texto: 'Le baja algo la fiebre. La infección sigue ahí.' },
        paracetamol: { hechos: ['paracetamol', 'via'], texto: 'Le baja algo la fiebre. La infección sigue ahí.' },
        ibuprofeno: { vida: -5, texto: 'Le baja la fiebre, y le sangra un poco la encía.',
                      nota: { id: 'ibuprofeno', tipo: 'mal', puntos: -70, texto: 'Ibuprofeno con las plaquetas bajas por la quimioterapia: aumenta el riesgo de sangrado.' } },
        aas: { vida: -6, texto: 'Le sangra la encía.',
               nota: { id: 'aas', tipo: 'mal', puntos: -70, texto: 'Ácido acetilsalicílico con las plaquetas bajas: aumenta el riesgo de sangrado.' } },
        corticoide: { vida: -6, hechos: ['via'], texto: 'Le baja la fiebre. Ahora cuesta más saber si empeora.',
                      nota: { id: 'corticoide', tipo: 'mal', puntos: -70, texto: 'Corticoide: no sube los neutrófilos y baja aún más las defensas.' } },
        suero: { hechos: ['via'], texto: 'Pasa el suero. La tensión sigue bien.' },
        oxigeno: { hechos: ['oxigeno'], texto: 'Saturaba bien. No nota diferencia.' }
    },
    claves: [
        { id: 'quimio', puntos: 80, texto: 'Averiguar que está en quimioterapia' },
        { id: 'foco', puntos: 30, texto: 'Buscar el foco: boca, pulmones o piel del reservorio' },
        { id: 'alergias', puntos: 20, texto: 'Preguntar por alergias a antibióticos' },
        { id: 'hemocultivos', puntos: 90, texto: 'Sacar hemocultivos antes del antibiótico' },
        { id: 'antibiotico', puntos: 200, texto: 'Poner antibiótico de amplio espectro en la primera hora' },
        { id: 'hemograma', puntos: 80, texto: 'Pedir un hemograma para contar los neutrófilos' }
    ],
    diagnosticos: [
        { id: 'neutropenia', nombre: 'Neutropenia febril' },
        { id: 'catarro', nombre: 'Catarro común' },
        { id: 'gripe', nombre: 'Gripe' },
        { id: 'faringitis', nombre: 'Faringitis' },
        { id: 'neumonia', nombre: 'Neumonía' },
        { id: 'pielonefritis', nombre: 'Pielonefritis' },
        { id: 'reaccion', nombre: 'Fiebre por la quimioterapia' }
    ],
    destinos: {
        hemodinamica: { mal: 'No es una arteria del corazón lo que está cerrado.' },
        planta: { bien: true, si: 'antibiotico', texto: 'Ingresa en habitación individual, con antibiótico en vena y pendiente de los cultivos.', mal: 'Sube sin la primera dosis de antibiótico, y eso no podía esperar.' },
        uci: { mal: 'La tensión y el lactato están bien. Por ahora le basta la planta, con vigilancia.' },
        observacion: { mal: 'Con 180 neutrófilos y fiebre necesita ingresar, no unas horas en una sala llena de gente.' },
        alta: { mal: 'Algunos casos de bajo riesgo se tratan en casa, pero tras valorarlos con una escala y con el antibiótico ya puesto. Ella tiene llagas y los neutrófilos por los suelos.' },
        quirofano: { mal: 'No hay nada que operar.' }
    },
    explicacion: [
        'Fiebre en alguien que ha recibido quimioterapia hace pocos días es una urgencia, aunque tenga buen aspecto.',
        'Con menos de 500 neutrófilos no hay pus, ni condensación en la radiografía, ni casi síntomas. La fiebre puede ser lo único que se vea.',
        'Se sacan hemocultivos y se pone un antibiótico que cubra Pseudomonas en la primera hora, sin esperar el hemograma.',
        'La guía española y la británica coinciden: pasar de 38 grados con menos de 500 neutrófilos, o camino de tenerlos, ya cuenta.'
    ],
    fuentes: [
        { nombre: 'Guía SEOM de neutropenia febril', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6339667/' },
        { nombre: 'NICE CG151: sepsis neutropénica', url: 'https://www.nice.org.uk/guidance/cg151/chapter/Recommendations' },
        { nombre: 'Manual MSD: neutropenia', url: 'https://www.msdmanuals.com/es/professional/hematolog%C3%ADa/leucopenias/neutropenia' }
    ]
};
