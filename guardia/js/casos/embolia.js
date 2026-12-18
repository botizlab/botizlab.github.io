/**
 * Embolia pulmonar, sin shock. Respiratorio, 4º curso.
 *
 * La trampa es el dímero D. Con una probabilidad alta no decide nada: salga
 * lo que salga, hay que hacer el TC. Solo sirve cuando la sospecha es baja.
 */
export default {
    id: 'embolia-pulmonar',
    asignatura: 'Respiratorio',
    estrena: ['tc'],
    nombre: 'Elena', edad: 34, sexo: 'm', triaje: 2, dificultad: 5,
    llegada: 'Se ahoga desde hace dos horas. Anteayer le quitaron la escayola de la pierna.',
    saludo: 'Me falta el aire, y al respirar hondo me da un pinchazo.',
    avatar: { complexion: 'medio', piel: 0, pelo: { estilo: 'melena', color: '#a5672f' }, gafas: true },

    vida: 72, tiempoIdeal: 38, diagnostico: 'tep',
    fases: [
        { deterioro: 0.5, mejor: { fc: 106, tas: 124, tad: 78, sat: 93, fr: 22, temp: 37.1 }, peor: { fc: 146, tas: 78, tad: 46, sat: 78, fr: 38, temp: 37.1 } },
        { si: 'heparina', deterioro: 0, mejor: { fc: 96, tas: 124, tad: 78, sat: 94, fr: 19, temp: 37.1 }, peor: { fc: 138, tas: 84, tad: 50, sat: 80, fr: 34, temp: 37.1 } }
    ],
    apariencia: [
        { expresion: 'miedo', cianosis: 0.15, palidez: 0.2 },
        { si: 'oxigeno', mascarilla: true, cianosis: 0, expresion: 'neutro' },
        { si: 'heparina oxigeno', expresion: 'alivio', palidez: 0 },
        { si: 'vida<40', expresion: 'grave', cianosis: 0.5 },
        { si: 'via', via: true }
    ],

    preguntas: {
        motivo: { texto: 'Me falta el aire. Solo con venir del coche ya no podía.' },
        inicio: { texto: 'Hace dos horas, de repente, sentada en el sofá.' },
        dolor: { texto: 'En el costado derecho, al coger aire. Y la pierna, que la tengo cargada.' },
        otros: { texto: 'Algo de tos. Sin fiebre, y no he echado sangre.' },
        antecedentes: { texto: 'Nada. Bueno, me rompí el tobillo hace un mes.' },
        medicacion: { texto: 'Solo la píldora.', nota: { id: 'riesgo', tipo: 'bien' } },
        viajes: { texto: 'Cuatro semanas con la escayola. Del sofá a la cama.', nota: { id: 'riesgo', tipo: 'bien' } },
        alergias: { texto: 'Al polvo. A contrastes o medicinas, no.' },
        familia: { texto: 'Mi madre tuvo un trombo en la pierna, ahora que lo dices.' },
        embarazo: { texto: 'Hace diez días. No, no hay ninguna posibilidad.' }
    },
    exploracion: {
        inspeccion: { texto: 'Respira rápido, pero habla con frases enteras.' },
        pulmon: { texto: 'Murmullo conservado en los dos lados. Suena normal, y aun así le falta el aire.', nota: { id: 'auscultar', tipo: 'bien' } },
        corazon: { texto: 'Tonos rápidos y rítmicos.' },
        cuello: { texto: 'Yugulares normales.' },
        piernas: { texto: 'La pantorrilla izquierda está hinchada, caliente y duele al apretar. La otra, normal.', nota: { id: 'pierna', tipo: 'bien' } }
    },
    pruebas: {
        tc: { opcion: 'torax', hechos: ['tc'], texto: 'Hay trombos en las arterias pulmonares de los dos lados. El ventrículo derecho no está dilatado.', imagen: { tipo: 'angiotc' }, nota: { id: 'tc', tipo: 'bien' } },
        dimero: { texto: 'Alto.',
                  nota: { id: 'dimero', tipo: 'mal', puntos: -50, texto: 'Dímero D con probabilidad alta: no decide nada. Negativo no la descarta y positivo no la confirma. Toca TC directamente.' } },
        ecg: { texto: 'Taquicardia sinusal. Sin signos de infarto.', imagen: { tipo: 'ecg' },
               nota: { id: 'ecg', tipo: 'regular', puntos: 0, texto: 'Electrocardiograma: bien para descartar otras causas. En la embolia, lo más habitual es ver solo taquicardia.' } },
        rx: { opcion: 'torax', texto: 'Casi normal. No explica que le falte tanto el aire.', imagen: { tipo: 'torax' },
              nota: { id: 'rx', tipo: 'regular', puntos: 0, texto: 'Radiografía de tórax: sirve para buscar otras causas. Que salga normal no descarta la embolia.' } },
        gasometria: { texto: 'pO₂ 61 mmHg, pCO₂ 30 mmHg. Le falta oxígeno y respira de más.',
                      nota: { id: 'gaso', tipo: 'regular', puntos: 0, texto: 'Gasometría: compatible, pero no confirma ni descarta la embolia.' } },
        troponina: { texto: 'Negativa.', nota: { id: 'troponina', tipo: 'regular', puntos: 0, texto: 'Troponina: ayuda a estimar el riesgo cuando la embolia ya está confirmada.' } },
        analitica: { texto: 'Hemograma, coagulación y función renal normales.', nota: { id: 'analitica', tipo: 'regular', puntos: 0, texto: 'Analítica: la función renal y la coagulación vienen bien para el contraste y la heparina.' } },
        gestacion: { texto: 'Negativo.', imagen: { tipo: 'test', nombre: 'Embarazo' }, nota: { id: 'gestacion', tipo: 'regular', puntos: 0, texto: 'Test de embarazo: prudente antes de un TC en edad fértil.' } },
        eco: [
            { opcion: 'piernas', texto: 'Un trombo en la vena poplítea izquierda: no se deja comprimir.', nota: { id: 'eco', tipo: 'regular', puntos: 0, texto: 'Ecografía de la pierna: encontrar el trombo apoya el diagnóstico y ya justifica anticoagular.' } },
            { opcion: 'corazon', texto: 'El ventrículo derecho no está dilatado.', nota: { id: 'eco-c', tipo: 'regular', puntos: 0, texto: 'Ecografía del corazón: mira si sufre el ventrículo derecho. Es sobre todo para cuando hay shock.' } }
        ]
    },
    tratamientos: {
        oxigeno: { hechos: ['oxigeno'], vida: 5, texto: 'Sube la saturación y se tranquiliza un poco.', nota: { id: 'oxigeno', tipo: 'bien' } },
        heparina: [
            { si: 'heparina', texto: 'Ya tiene su dosis.' },
            { vida: 14, hechos: ['heparina', 'via'], texto: 'Puesta. No deshace el trombo, pero impide que crezca mientras el cuerpo lo disuelve.', nota: { id: 'heparina', tipo: 'bien' } }
        ],
        paracetamol: { hechos: ['via'], texto: 'Le duele menos al respirar.' },
        paracetamolO: { texto: 'Al rato le duele menos al respirar.' },
        aas: { texto: 'Se la toma. Sigue ahogándose.',
               nota: { id: 'aas', tipo: 'mal', puntos: -50, texto: 'Ácido acetilsalicílico: no trata una embolia. Hace falta anticoagular.' } },
        ansiolitico: { vida: -14, texto: 'Se calma y respira menos. La saturación baja.',
                       nota: { id: 'ansiolitico', tipo: 'mal', puntos: -100, texto: 'Benzodiacepina: no era ansiedad. Le faltaba oxígeno de verdad.' } },
        furosemida: { vida: -12, texto: 'Orina más y le baja la tensión.',
                      nota: { id: 'furosemida', tipo: 'mal', puntos: -70, texto: 'Furosemida: no había líquido en los pulmones, y aquí nada la justificaba.' } },
        nitro: { vida: -16, texto: 'Se marea. La tensión baja.',
                 nota: { id: 'nitro', tipo: 'mal', puntos: -90, texto: 'Nitroglicerina en una embolia: llega menos sangre a un ventrículo derecho que ya va forzado.' } },
        antibiotico: { hechos: ['via'], texto: 'Pasa la dosis. No cambia nada.',
                       nota: { id: 'antibiotico', tipo: 'mal', puntos: -40, texto: 'Antibiótico: sin fiebre y con los pulmones limpios, no es una neumonía.' } }
    },
    guia: [
        { haz: ['exploracion', 'pulmon'], texto: 'Se ahoga de golpe. Empieza por los pulmones.' },
        { haz: ['tratamientos', 'oxigeno'], texto: 'Suenan bien, y aun así satura bajo. Ponle oxígeno.' },
        { haz: ['preguntas', 'viajes'], texto: 'Piensa en un trombo. ¿Ha estado sin moverse?' },
        { haz: ['exploracion', 'piernas'], texto: 'Cuatro semanas de escayola. Mírale las piernas.' },
        { haz: ['tratamientos', 'heparina'], texto: 'La sospecha es alta. Empieza a anticoagular sin esperar al TC.' },
        { haz: ['pruebas', 'tc', 'torax'], texto: 'Estrenas el TC. El dímero D aquí no decide nada: pide el tórax con contraste.' },
        { cerrar: ['tep', 'planta'], texto: 'Tensión normal y ventrículo derecho bien. Decide dónde sigue.' }
    ],
    claves: [
        { id: 'auscultar', puntos: 20, texto: 'Auscultar los pulmones' },
        { id: 'riesgo', puntos: 50, texto: 'Preguntar por inmovilización o anticonceptivos' },
        { id: 'pierna', puntos: 50, texto: 'Mirar las piernas en busca de una trombosis' },
        { id: 'oxigeno', puntos: 60, texto: 'Poner oxígeno' },
        { id: 'heparina', puntos: 160, texto: 'Anticoagular' },
        { id: 'tc', puntos: 160, texto: 'Confirmarlo con un TC con contraste' }
    ],
    diagnosticos: [
        { id: 'tep', nombre: 'Embolia pulmonar' },
        { id: 'neumonia', nombre: 'Neumonía' },
        { id: 'neumotorax', nombre: 'Neumotórax' },
        { id: 'infarto', nombre: 'Infarto agudo de miocardio' },
        { id: 'pericarditis', nombre: 'Pericarditis aguda' },
        { id: 'asma', nombre: 'Crisis asmática' },
        { id: 'ansiedad', nombre: 'Crisis de ansiedad' }
    ],
    destinos: {
        planta: { bien: true, si: 'heparina', texto: 'Ingresa con anticoagulación y oxígeno. En unos días respira como siempre.', mal: 'Sin anticoagular, el siguiente trombo puede ser el grande.' },
        uci: { mal: 'La tensión es normal y el ventrículo derecho va bien. Con esos datos le basta la planta.' },
        observacion: { mal: 'Necesita oxígeno y tratamiento. Unas horas no bastan.' },
        alta: { mal: 'Algunas embolias leves se tratan en casa. Esta no: necesita oxígeno.' },
        quirofano: { mal: 'La cirugía se reserva para embolias con shock, cuando no sirve otra cosa.' },
        hemodinamica: { mal: 'El catéter se reserva para embolias que hunden la tensión.' }
    },
    explicacion: [
        'Ahogo de golpe con los pulmones limpios obliga a pensar en una embolia. Aquí además había inmovilización, píldora y una pierna hinchada.',
        'En la escala de Wells suma al menos 6 puntos: 3 por los signos de trombosis, 1,5 por el pulso y 1,5 por la inmovilización. Por encima de 4 es probable, y se hace el TC sin pasar por el dímero D.',
        'Con sospecha alta se anticoagula mientras llega el TC. La fibrinólisis no se da de rutina: es sobre todo para cuando hay shock.',
        'Después hay que hablar de los anticonceptivos con estrógenos y buscar otra opción.'
    ],
    fuentes: [
        { nombre: 'NICE NG158: enfermedad tromboembólica venosa', url: 'https://www.nice.org.uk/guidance/ng158/chapter/Recommendations' },
        { nombre: 'Guía europea (ESC) de embolia pulmonar, resumida', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7467952/' },
        { nombre: 'Manual MSD: embolia pulmonar', url: 'https://www.msdmanuals.com/es/professional/trastornos-pulmonares/embolia-pulmonar/embolia-pulmonar' }
    ]
};
