/**
 * Intoxicación por monóxido de carbono. Toxicología, 4º curso.
 *
 * El monitor marca 98 % y miente: el pulsioxímetro corriente confunde la
 * hemoglobina con monóxido con la que lleva oxígeno. Hay que preguntar.
 */
export default {
    id: 'monoxido-carbono',
    asignatura: 'Toxicología',
    nombre: 'Teresa', edad: 62, sexo: 'm', triaje: 3, dificultad: 6,
    llegada: 'Dolor de cabeza, mareo y náuseas desde que se ha levantado. Cree que le sentó mal la cena.',
    saludo: 'Tengo la cabeza como un bombo. Y el estómago, del revés.',
    avatar: { complexion: 'robusto', piel: 1, pelo: { estilo: 'rizado', color: '#b4b9bf' }, gafas: true },
    familiar: { nombre: 'Su marido', avatar: { sexo: 'h', edad: 65, complexion: 'medio', piel: 1, pelo: { estilo: 'coronilla', color: '#d5d8dc' }, ropa: { color: '#8a5a44' } } },

    vida: 78, tiempoIdeal: 16, diagnostico: 'monoxido',
    fases: [
        { deterioro: 0.5, mejor: { fc: 98, tas: 138, tad: 82, sat: 98, fr: 19, temp: 36.5 }, peor: { fc: 134, tas: 88, tad: 52, sat: 96, fr: 32, temp: 36.3 } },
        { si: 'oxigeno', deterioro: -0.9, mejor: { fc: 80, tas: 130, tad: 78, sat: 99, fr: 16, temp: 36.5 }, peor: { fc: 126, tas: 94, tad: 56, sat: 97, fr: 28, temp: 36.3 } }
    ],
    apariencia: [
        { expresion: 'dolor', palidez: 0.2 },
        { si: 'oxigeno', mascarilla: true, expresion: 'neutro', palidez: 0 },
        { si: 'oxigeno vida>84', expresion: 'alivio' },
        { si: 'vida<40', expresion: 'grave', palidez: 0.5 },
        { si: 'via', via: true }
    ],

    preguntas: {
        motivo: { texto: 'La cabeza. Y que me mareo en cuanto me muevo.' },
        inicio: { texto: 'Esta mañana, en casa. Y es curioso: en la calle se me ha pasado un poco.', nota: { id: 'casa', tipo: 'bien' } },
        dolor: { texto: 'Toda la cabeza, como un casco. No había tenido nunca un dolor así.' },
        otros: { texto: 'Su marido: «Fiebre no. Pero yo también tengo la cabeza fatal, y el perro no se ha levantado».', nota: { id: 'casa', tipo: 'bien' } },
        antecedentes: { texto: 'La tensión un poco alta. De la cabeza, nunca.' },
        medicacion: { texto: 'Una pastilla para la tensión.' },
        alergias: { texto: 'A los mejillones.' },
        habitos: { texto: 'Nunca he fumado. Anoche encendimos el brasero, eso sí, con la ventana bien cerrada.', nota: { id: 'casa', tipo: 'bien' } }
    },
    exploracion: {
        inspeccion: { texto: 'Cansada y con náuseas. Buen color, sin cianosis: aquí eso no tranquiliza.' },
        neuro: { texto: 'Consciente. Contesta bien, aunque despacio. Fuerza, habla y marcha normales, y no ha perdido el conocimiento.', nota: { id: 'neuro', tipo: 'bien' } },
        cuello: { texto: 'Nuca blanda. Yugulares normales.' },
        pulmon: { texto: 'Murmullo normal en los dos lados.' },
        corazon: { texto: 'Tonos rítmicos, algo rápidos.' },
        abdomen: { texto: 'Blando. No duele en ningún punto.' }
    },
    pruebas: {
        gasometria: { hechos: ['cohb'], texto: 'Carboxihemoglobina: 22 %. Lo normal en quien no fuma es menos del 3 %. El 98 % del monitor era falso.', nota: { id: 'cohb', tipo: 'bien' } },
        ecg: { texto: 'Taquicardia sinusal, sin signos de isquemia.', imagen: { tipo: 'ecg' }, nota: { id: 'ecg', tipo: 'bien' } },
        troponina: { texto: 'Negativa.', nota: { id: 'troponina', tipo: 'regular', puntos: 0, texto: 'Troponina: bien pedida. El monóxido puede dañar el corazón aunque no duela el pecho.' } },
        glucemia: { texto: '104 mg/dl.', imagen: { tipo: 'glucometro', valor: 104 } },
        analitica: { texto: 'Todo normal.', nota: { id: 'analitica', tipo: 'regular', puntos: 0, texto: 'Analítica general: razonable, aunque no da el diagnóstico. Hay que pedir la carboxihemoglobina.' } },
        tc: { opcion: 'craneo', texto: 'Normal para su edad.',
              nota: { id: 'tc', tipo: 'regular', puntos: -40, texto: 'TC de cráneo: la exploración era normal y la pista estaba en casa. Mientras, seguía sin oxígeno.' } },
        rx: { opcion: 'torax', texto: 'Normal.', imagen: { tipo: 'torax' }, nota: { id: 'rx', tipo: 'regular', puntos: -5, texto: 'Radiografía de tórax: sin humo de incendio ni síntomas respiratorios, no aportaba nada.' } }
    },
    tratamientos: {
        oxigeno: [
            { si: 'oxigeno', texto: 'Ya lo lleva. Que no se lo quite.' },
            { vida: 10, hechos: ['oxigeno'], texto: 'Al 100 %, con mascarilla reservorio. El monitor no cambia, pero la cabeza le va aflojando.', nota: { id: 'oxigeno', tipo: 'bien' } }
        ],
        paracetamolO: { texto: 'Le alivia algo. La causa sigue ahí.' },
        paracetamol: { hechos: ['via'], texto: 'Le alivia algo. La causa sigue ahí.' },
        ibuprofeno: { texto: 'Le alivia algo, y le revuelve más el estómago.',
                      nota: { id: 'ibuprofeno', tipo: 'mal', puntos: -30, texto: 'Ibuprofeno con náuseas y sin saber la causa: tapa el síntoma y no trata nada.' } },
        ansiolitico: { vida: -12, texto: 'Se adormila. Ahora cuesta saber si empeora.',
                       nota: { id: 'ansiolitico', tipo: 'mal', puntos: -90, texto: 'Benzodiacepina en una intoxicación que ya deprime el cerebro: la adormece y oculta los síntomas.' } },
        morfina: { vida: -14, hechos: ['via'], texto: 'Se adormila y respira más despacio.',
                   nota: { id: 'morfina', tipo: 'mal', puntos: -100, texto: 'Opioide en una intoxicación por monóxido: deprime la respiración, que es por donde se elimina.' } },
        suero: { hechos: ['via'], texto: 'Pasa el suero. Sigue igual.' }
    },
    claves: [
        { id: 'casa', puntos: 110, texto: 'Preguntar dónde empezó, si hay alguien más enfermo o cómo calientan la casa' },
        { id: 'neuro', puntos: 50, texto: 'Hacer una exploración neurológica' },
        { id: 'cohb', puntos: 130, texto: 'Pedir una gasometría con carboxihemoglobina' },
        { id: 'oxigeno', puntos: 170, texto: 'Poner oxígeno al 100 %, aunque el monitor marque 98 %' },
        { id: 'ecg', puntos: 40, texto: 'Hacer un electrocardiograma' }
    ],
    diagnosticos: [
        { id: 'monoxido', nombre: 'Intoxicación por monóxido de carbono' },
        { id: 'gastroenteritis', nombre: 'Gastroenteritis' },
        { id: 'migrana', nombre: 'Migraña' },
        { id: 'gripe', nombre: 'Gripe' },
        { id: 'ictus', nombre: 'Ictus' },
        { id: 'hipertension', nombre: 'Crisis hipertensiva' },
        { id: 'vertigo', nombre: 'Vértigo periférico' }
    ],
    destinos: {
        hemodinamica: { mal: 'No es una arteria del corazón lo que está cerrado.' },
        observacion: { bien: true, si: 'oxigeno', texto: 'Se queda con oxígeno unas horas, hasta que no tenga síntomas y la carboxihemoglobina sea normal. Su marido, en la cama de al lado.', mal: 'Observación, sí, pero con oxígeno al 100 %.' },
        planta: { bien: true, si: 'oxigeno', texto: 'Ingresa con oxígeno. Le habría bastado con observación. A su marido también lo tratan.', mal: 'Sube a planta sin oxígeno, que es el tratamiento.' },
        alta: { mal: 'Vuelve a la misma casa, con el mismo brasero. Y sin haber eliminado el monóxido.' },
        uci: { mal: 'Está consciente y estable. Le basta con oxígeno y unas horas de observación.' },
        quirofano: { mal: 'No hay nada que operar.' }
    },
    explicacion: [
        'Dolor de cabeza, mareo y náuseas en invierno, en varias personas de la misma casa, y que mejora al salir. Pregunta siempre por braseros, estufas y calderas.',
        'El pulsioxímetro corriente no sirve: lee la carboxihemoglobina como si llevara oxígeno. Se confirma midiéndola en sangre, y vale una muestra de vena. El nivel confirma la exposición, pero no dice por sí solo lo grave que es.',
        'El tratamiento es oxígeno al 100 % hasta que no haya síntomas y la carboxihemoglobina se normalice, normalmente unas seis horas. También hay que avisar para que nadie vuelva a entrar hasta ventilar y revisar la casa.',
        'En la cámara hiperbárica las fuentes no coinciden. Se plantea en casos graves y en el embarazo, pero las pruebas a favor son discutidas. Por eso aquí no puntúa.'
    ],
    fuentes: [
        { nombre: 'Manual MSD: envenenamiento con monóxido de carbono', url: 'https://www.msdmanuals.com/es/professional/lesiones-y-envenenamientos/intoxicaci%C3%B3n/envenenamiento-con-mon%C3%B3xido-de-carbono' },
        { nombre: 'Guía alemana S2k de intoxicación por monóxido', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8607608/' },
        { nombre: 'Critical Care 2014: revisión de Chiew y Buckley', url: 'https://ccforum.biomedcentral.com/articles/10.1186/cc13846' }
    ]
};
