/**
 * Infarto con elevación del ST, de cara anterior. Cardiología, 4º curso.
 *
 * Con el electro en la mano ya está todo decidido: esperar la troponina, o
 * mandarlo a la UCI sin abrir la arteria, es perder corazón.
 */
const electro = { tipo: 'ecg', st: 16, der: 'V3' };

export default {
    id: 'infarto-st',
    asignatura: 'Cardiología',
    estrena: ['ecg'],
    nombre: 'Ramón', edad: 58, sexo: 'h', triaje: 2, dificultad: 4,
    llegada: 'Dolor en el pecho desde hace una hora, mientras subía la compra. Dice que será el cocido.',
    saludo: 'Es como si tuviera a alguien sentado encima del pecho.',
    avatar: { complexion: 'robusto', piel: 1, pelo: { estilo: 'coronilla', color: '#6b6460' }, barba: 'bigote', gafas: true },

    vida: 76, tiempoIdeal: 15, diagnostico: 'iamcest',
    fases: [
        { deterioro: 1.1, mejor: { fc: 88, tas: 148, tad: 90, sat: 97, fr: 18, temp: 36.5 }, peor: { fc: 128, tas: 84, tad: 52, sat: 86, fr: 32, temp: 36.3 } },
        { si: 'aas', deterioro: 0.5, mejor: { fc: 84, tas: 138, tad: 84, sat: 97, fr: 17, temp: 36.5 }, peor: { fc: 122, tas: 88, tad: 54, sat: 87, fr: 30, temp: 36.3 } }
    ],
    apariencia: [
        { expresion: 'dolor', palidez: 0.45, sudor: true },
        { si: 'alivio', expresion: 'neutro', palidez: 0.3 },
        { si: 'vida<40', expresion: 'grave', palidez: 0.7 },
        { si: 'oxigeno', mascarilla: true },
        { si: 'via', via: true }
    ],

    preguntas: {
        motivo: { texto: 'Me aprieta el pecho. No se me pasa ni sentado.' },
        inicio: { texto: 'Hará una hora, subiendo la compra. Y no ha parado.' },
        dolor: { texto: 'En el centro. Me aprieta, y se va al brazo izquierdo y a la mandíbula.', nota: { id: 'dolor', tipo: 'bien' } },
        otros: { texto: 'Un sudor frío… y he estado a punto de vomitar.' },
        antecedentes: { texto: 'Tensión alta y colesterol. Del azúcar me dijeron que andaba justo.' },
        medicacion: { texto: 'La de la tensión, cuando me acuerdo. Y nada para la impotencia, si es lo que viene ahora.' },
        alergias: { texto: 'A ninguna medicina. Tampoco he sangrado nunca del estómago.', nota: { id: 'alergias', tipo: 'bien' } },
        habitos: { texto: 'Un paquete al día desde la mili.' },
        familia: { texto: 'Mi padre murió del corazón a los 54.' }
    },
    exploracion: {
        inspeccion: { texto: 'Pálido, con sudor frío y la mano cerrada sobre el pecho.' },
        corazon: { texto: 'Tonos rítmicos. No se oyen soplos.' },
        pulmon: { texto: 'Murmullo conservado en los dos lados, sin crepitantes. El corazón aún aguanta.' },
        cuello: { texto: 'Yugulares normales.' },
        manos: { texto: 'Pulsos iguales en los dos brazos, y tensión parecida en ambos.' },
        piernas: { texto: 'Sin edema. Pulsos presentes.' }
    },
    pruebas: {
        ecg: [
            { si: 'ecg', texto: 'Sigue igual: ST elevado de V1 a V4.', imagen: electro },
            { si: (e) => e.minuto <= 7, hechos: ['ecg'], texto: 'ST elevado de V1 a V4. Es un infarto de cara anterior y está pasando ahora.', imagen: electro, nota: { id: 'ecg', tipo: 'bien' } },
            { hechos: ['ecg'], texto: 'ST elevado de V1 a V4. Es un infarto de cara anterior y lleva un rato pasando.', imagen: electro,
              nota: { id: 'ecg-tarde', tipo: 'mal', puntos: -60, texto: 'Electrocardiograma tarde: con dolor en el pecho se hace en los primeros 10 minutos.' } }
        ],
        troponina: { texto: 'Un poco elevada. En la primera hora aún puede salir normal.',
                     nota: { id: 'troponina', tipo: 'regular', puntos: -25, texto: 'Troponina: se saca, pero con el ST elevado no se espera el resultado para actuar.' } },
        analitica: { texto: 'Glucosa 148 mg/dl. El resto, normal.',
                     nota: { id: 'analitica', tipo: 'regular', puntos: -10, texto: 'Analítica: se extrae al coger la vía. Esperarla retrasa el cateterismo.' } },
        rx: { opcion: 'torax', texto: 'Mediastino normal. Pulmones limpios.', imagen: { tipo: 'torax' },
              nota: { id: 'rx', tipo: 'regular', puntos: -25, texto: 'Radiografía de tórax: no debe retrasar el cateterismo si el electro es claro y no sospechas otra cosa.' } },
        eco: { opcion: 'corazon', texto: 'La cara anterior casi no se mueve. Sin derrame pericárdico.',
               nota: { id: 'eco', tipo: 'regular', puntos: 0, texto: 'Ecografía del corazón: apoya el diagnóstico en dos minutos, pero con este electro no hacía falta.' } },
        tc: { opcion: 'torax', texto: 'Aorta normal y arterias pulmonares libres.',
              nota: { id: 'tc', tipo: 'mal', puntos: -120, texto: 'TC con un infarto claro en el electro: casi media hora más con la arteria cerrada.' } }
    },
    tratamientos: {
        aas: [
            { si: 'aas', texto: 'Ya la ha tomado.' },
            { vida: 8, hechos: ['aas'], texto: 'Trescientos miligramos, y masticados, para que actúe antes.', nota: { id: 'aas', tipo: 'bien' } }
        ],
        nitro: { vida: 5, hechos: ['alivio'], texto: 'Debajo de la lengua. Con esa tensión se puede. El dolor afloja, pero no se va.', nota: { id: 'alivio', tipo: 'bien' } },
        morfina: { vida: 3, hechos: ['alivio', 'via'], texto: 'Dosis pequeña, poco a poco. Le alivia bastante.', nota: { id: 'alivio', tipo: 'bien' } },
        heparina: { vida: 3, hechos: ['via'], texto: 'Puesta. Hemodinámica queda avisada de la dosis.',
                    nota: { id: 'heparina', tipo: 'regular', puntos: 0, texto: 'Heparina: forma parte del tratamiento. Cuándo y cuánta se acuerda con hemodinámica.' } },
        oxigeno: { hechos: ['oxigeno'], texto: 'Ya saturaba bien. No nota diferencia.',
                   nota: { id: 'oxigeno', tipo: 'regular', puntos: 0, texto: 'Oxígeno: con saturación normal no aporta nada en el infarto. Se guarda para cuando está baja.' } },
        ibuprofeno: { vida: -6, texto: 'El dolor sigue igual.',
                      nota: { id: 'ibuprofeno', tipo: 'mal', puntos: -90, texto: 'Ibuprofeno en un infarto: los antiinflamatorios se evitan porque aumentan el riesgo cardíaco, y no tratan la causa.' } },
        furosemida: { vida: -8, texto: 'Orina mucho y le baja la tensión.',
                      nota: { id: 'furosemida', tipo: 'mal', puntos: -60, texto: 'Furosemida sin congestión: tenía los pulmones limpios.' } },
        ansiolitico: { texto: 'Se relaja un poco. La arteria sigue cerrada.',
                       nota: { id: 'ansiolitico', tipo: 'mal', puntos: -40, texto: 'Benzodiacepina: no trata el infarto y hace perder tiempo.' } },
        suero: { hechos: ['via'], texto: 'Le coges la vía. Con la tensión así no necesita volumen.' },
        rcp: { vida: -25, texto: 'Le das una descarga estando consciente. Grita y empeora.',
               nota: { id: 'rcp', tipo: 'mal', puntos: -150, texto: 'Desfibrilar a un paciente consciente y con pulso. Basta con tener el desfibrilador al lado.' } }
    },
    guia: [
        { haz: ['preguntas', 'dolor'], texto: 'Dolor en el pecho. Pregunta cómo es y adónde se va.' },
        { haz: ['pruebas', 'ecg'], texto: 'Estrenas el electro. En un dolor así, antes de diez minutos.' },
        { haz: ['preguntas', 'alergias'], texto: 'Mira ese ST: es un infarto. Antes de la aspirina, pregunta por alergias.' },
        { haz: ['tratamientos', 'aas'], texto: 'Ácido acetilsalicílico, ya.' },
        { haz: ['tratamientos', 'nitro'], texto: 'Tiene la tensión alta. Puedes aliviarle el dolor con nitroglicerina.' },
        { cerrar: ['iamcest', 'hemodinamica'], texto: 'No esperes la troponina. Hay que abrir esa arteria cuanto antes.' }
    ],
    claves: [
        { id: 'dolor', puntos: 40, texto: 'Preguntar cómo es el dolor y adónde va' },
        { id: 'ecg', puntos: 200, texto: 'Hacer un electrocardiograma en los primeros 10 minutos' },
        { id: 'alergias', puntos: 20, texto: 'Preguntar por alergias antes de la aspirina' },
        { id: 'aas', puntos: 170, texto: 'Dar ácido acetilsalicílico cuanto antes' },
        { id: 'alivio', puntos: 70, texto: 'Aliviar el dolor' }
    ],
    diagnosticos: [
        { id: 'iamcest', nombre: 'Infarto con elevación del ST' },
        { id: 'iamsest', nombre: 'Infarto sin elevación del ST' },
        { id: 'pericarditis', nombre: 'Pericarditis aguda' },
        { id: 'diseccion', nombre: 'Disección de aorta' },
        { id: 'reflujo', nombre: 'Reflujo gastroesofágico' },
        { id: 'tep', nombre: 'Embolia pulmonar' },
        { id: 'ansiedad', nombre: 'Crisis de ansiedad' }
    ],
    destinos: {
        hemodinamica: { bien: true, si: 'ecg aas', texto: 'Le abren la arteria con un stent. Cuanto antes se abre, más corazón se salva.', mal: 'Era el sitio, pero te has dejado algo antes: el electro o la aspirina.' },
        uci: { mal: 'La UCI coronaria viene después. Primero hay que abrir la arteria.' },
        planta: { mal: 'En planta, con la arteria cerrada, sigue perdiendo corazón.' },
        observacion: { mal: 'No hay nada que observar: el electro ya lo dice todo.' },
        alta: { mal: 'Es un infarto. En casa puede morir.' },
        quirofano: { mal: 'De entrada se abre con un catéter, no en el quirófano.' }
    },
    explicacion: [
        'Un dolor que oprime, va al brazo o a la mandíbula y trae sudor frío pide un electrocardiograma en los primeros 10 minutos.',
        'Con esta clínica y el ST elevado, la arteria está cerrada. Se da aspirina y se abre con un catéter cuanto antes, a ser posible en menos de dos horas. La troponina se pide, pero no se espera.',
        'Si no se puede llegar a tiempo a una sala de hemodinámica, se valora la fibrinólisis.',
        'En el oxígeno no todas las fuentes dicen lo mismo. Las guías NICE y europea no lo dan de rutina con saturación normal. El Manual MSD aún lo incluye en la atención inicial. Por eso aquí ni suma ni resta.'
    ],
    fuentes: [
        { nombre: 'NICE CG95: dolor torácico agudo', url: 'https://www.nice.org.uk/guidance/cg95/chapter/Recommendations' },
        { nombre: 'NICE NG185: síndromes coronarios agudos', url: 'https://www.nice.org.uk/guidance/ng185/chapter/Recommendations' },
        { nombre: 'Manual MSD: infarto agudo de miocardio', url: 'https://www.msdmanuals.com/es/professional/trastornos-cardiovasculares/enfermedad-coronaria/infarto-agudo-de-miocardio' }
    ]
};
