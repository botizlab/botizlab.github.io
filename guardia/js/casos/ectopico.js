/**
 * Embarazo ectópico roto. Obstetricia y ginecología, 4º curso.
 *
 * Toma la píldora y dice que no puede ser. Da igual: en edad fértil, dolor y
 * desmayo obligan a hacer el test.
 */
export default {
    id: 'ectopico-roto',
    asignatura: 'Ginecología y obstetricia',
    estrena: ['eco'],
    nombre: 'Marina', edad: 29, sexo: 'm', triaje: 1, dificultad: 5,
    llegada: 'Se ha desmayado en el trabajo. Le duele mucho la barriga desde esta mañana.',
    saludo: 'Estoy muy mareada… y me duele aquí abajo…',
    avatar: { complexion: 'medio', piel: 3, pelo: { estilo: 'ondulado', color: '#1f1a1a' } },

    vida: 66, tiempoIdeal: 22, diagnostico: 'ectopico',
    fases: [
        { deterioro: 1.5, mejor: { fc: 112, tas: 96, tad: 60, sat: 98, fr: 20, temp: 36.4 }, peor: { fc: 150, tas: 54, tad: 30, sat: 90, fr: 34, temp: 35.8 } },
        { si: 'volumen', deterioro: 0.9, mejor: { fc: 104, tas: 102, tad: 62, sat: 98, fr: 19, temp: 36.4 }, peor: { fc: 146, tas: 58, tad: 32, sat: 90, fr: 32, temp: 35.8 } },
        { si: 'sangre', deterioro: 0.3, mejor: { fc: 94, tas: 110, tad: 68, sat: 98, fr: 18, temp: 36.4 }, peor: { fc: 138, tas: 66, tad: 38, sat: 91, fr: 30, temp: 35.9 } }
    ],
    apariencia: [
        { expresion: 'dolor', palidez: 0.7, sudor: true },
        { si: 'sangre', expresion: 'neutro', palidez: 0.35, sudor: false },
        { si: 'vida<35', expresion: 'grave', palidez: 0.9, sudor: true },
        { si: 'oxigeno', mascarilla: true },
        { si: 'via', via: true }
    ],

    preguntas: {
        motivo: { texto: 'Me duele la barriga y, al levantarme, se me va todo.' },
        inicio: { texto: 'Esta mañana, de golpe. Como un tirón, y cada vez peor.' },
        dolor: { texto: 'Abajo, a la derecha. Y es raro, pero también me duele el hombro.' },
        otros: { texto: 'He manchado un poco. Fiebre no, ni diarrea.' },
        antecedentes: { texto: 'Una infección en las trompas, con veinte años.' },
        medicacion: { texto: 'Solo la píldora.' },
        alergias: { texto: 'A nada.' },
        embarazo: { texto: 'Hace siete semanas… Pero tomo la píldora. Aunque vomité unos días, y alguna la perdí.', nota: { id: 'regla', tipo: 'bien' } }
    },
    exploracion: {
        inspeccion: { texto: 'Muy pálida, con sudor frío y manchas en la piel de las rodillas.' },
        abdomen: { texto: 'Duro y muy doloroso abajo, sobre todo a la derecha. Al soltar, duele más.', nota: { id: 'abdomen', tipo: 'bien' } },
        corazon: { texto: 'Tonos muy rápidos, sin soplos.' },
        manos: { texto: 'Manos frías. Aprietas la uña y el color tarda en volver.' }
    },
    pruebas: {
        gestacion: { hechos: ['embarazo'], texto: 'Positivo.', imagen: { tipo: 'test', positivo: true, nombre: 'Embarazo' }, nota: { id: 'gestacion', tipo: 'bien' } },
        eco: [
            { opcion: 'abdomen', hechos: ['liquido'], texto: 'Líquido libre entre el hígado y el riñón. Con esa tensión, piensa que es sangre.', imagen: { tipo: 'eco', modo: 'higado' }, nota: { id: 'eco', tipo: 'bien' } },
            { opcion: 'utero', hechos: ['liquido'], texto: 'Útero vacío, una masa a un lado y mucho líquido detrás.', imagen: { tipo: 'eco', modo: 'utero' }, nota: { id: 'eco', tipo: 'bien' } }
        ],
        analitica: { minutos: 3, texto: 'Hemoglobina 8,9 g/dl. Grupo A, Rh negativo. Quedan cruzadas dos bolsas.', nota: { id: 'grupo', tipo: 'bien' } },
        orina: { texto: 'Sin infección. Algo de sangre, por el manchado.',
                 nota: { id: 'orina', tipo: 'regular', puntos: -10, texto: 'Análisis de orina: lo que urgía de esa orina era el test de embarazo.' } },
        tc: { opcion: 'abdomen', vida: -18, texto: 'Mucha sangre en la pelvis. En el escáner casi la pierdes.',
              nota: { id: 'tc', tipo: 'mal', puntos: -200, texto: 'TC a una paciente en shock: la ecografía lo da en dos minutos, sin moverla de tu lado.' } }
    },
    tratamientos: {
        suero: [
            { si: 'volumen', texto: 'Más suero diluye la sangre que le queda. Necesita hematíes.' },
            { vida: 6, hechos: ['volumen', 'via'], texto: 'Dos vías gruesas y suero. La tensión sube un poco.', nota: { id: 'volumen', tipo: 'bien' } }
        ],
        sangre: [
            { si: 'sangre', vida: 4, texto: 'Otra bolsa. Aguanta, pero sigue sangrando.' },
            { vida: 14, hechos: ['sangre', 'volumen', 'via'], minutos: 5, texto: 'Empieza a pasar la primera bolsa. Recupera algo de color.', nota: { id: 'sangre', tipo: 'bien' } }
        ],
        oxigeno: { hechos: ['oxigeno'], texto: 'Le pones oxígeno mientras la preparas.' },
        paracetamol: { hechos: ['via'], texto: 'El dolor baja un poco.' },
        morfina: [
            { si: 'volumen', hechos: ['via'], texto: 'Dosis pequeña y vigilando la tensión. Le alivia.' },
            { vida: -10, hechos: ['via'], texto: 'Le alivia, pero la tensión cae.',
              nota: { id: 'morfina', tipo: 'mal', puntos: -50, texto: 'Morfina en pleno shock y sin reponer volumen: baja aún más la tensión.' } }
        ],
        heparina: { vida: -35, texto: 'Sangra más. La tensión se hunde.',
                    nota: { id: 'heparina', tipo: 'mal', puntos: -250, texto: 'Anticoagular a alguien que se está desangrando por dentro.' } },
        aas: { vida: -12, texto: 'Se la traga con náuseas. Ahora sangrará más.',
               nota: { id: 'aas', tipo: 'mal', puntos: -120, texto: 'Aspirina en una hemorragia interna: dificulta que se forme el coágulo.' } },
        ibuprofeno: { vida: -6, texto: 'No le quita el dolor.',
                      nota: { id: 'ibuprofeno', tipo: 'mal', puntos: -60, texto: 'Ibuprofeno en una hemorragia, y por boca a quien va a entrar en quirófano.' } },
        antibiotico: { hechos: ['via'], texto: 'Pasa la dosis. No cambia nada.',
                       nota: { id: 'antibiotico', tipo: 'mal', puntos: -30, texto: 'Antibiótico como tratamiento: esto no es una infección, es una hemorragia.' } },
        nitro: { vida: -30, texto: 'La tensión se desploma.',
                 nota: { id: 'nitro', tipo: 'mal', puntos: -150, texto: 'Nitroglicerina a una paciente en shock.' } },
        furosemida: { vida: -20, texto: 'Pierde el poco volumen que le quedaba.',
                      nota: { id: 'furosemida', tipo: 'mal', puntos: -120, texto: 'Furosemida a una paciente en shock por sangrado.' } }
    },
    guia: [
        { haz: ['preguntas', 'embarazo'], texto: 'Mujer joven, dolor abajo y un desmayo. Hay una pregunta que no puede faltar.' },
        { haz: ['tratamientos', 'suero'], texto: 'Está en shock. Vías gruesas y suero mientras sigues.' },
        { haz: ['pruebas', 'gestacion'], texto: 'Dice que no puede ser. Haz el test igualmente.' },
        { haz: ['pruebas', 'eco', 'abdomen'], texto: 'Estrenas el ecógrafo. Busca líquido libre en el abdomen, sin moverla.' },
        { haz: ['exploracion', 'abdomen'], texto: 'Es sangre. Palpa el abdomen mientras avisan a ginecología.' },
        { haz: ['pruebas', 'analitica'], texto: 'Saca sangre para cruzar, y mira el Rh.' },
        { haz: ['tratamientos', 'sangre'], texto: 'Con suero no basta. Ponle una transfusión de hematíes.' },
        { cerrar: ['ectopico', 'quirofano'], texto: 'La hemorragia no para sola. Decide adónde va, y rápido.' }
    ],
    claves: [
        { id: 'regla', puntos: 40, texto: 'Preguntar por la última regla' },
        { id: 'abdomen', puntos: 20, texto: 'Explorar el abdomen' },
        { id: 'gestacion', puntos: 140, texto: 'Hacer un test de embarazo aunque tome la píldora' },
        { id: 'eco', puntos: 130, texto: 'Buscar líquido libre con la ecografía, a pie de cama' },
        { id: 'volumen', puntos: 70, texto: 'Coger vías y empezar a reponer volumen' },
        { id: 'grupo', puntos: 40, texto: 'Sacar sangre para cruzar y conocer el Rh' },
        { id: 'sangre', puntos: 60, texto: 'Transfundir' }
    ],
    diagnosticos: [
        { id: 'ectopico', nombre: 'Embarazo ectópico roto' },
        { id: 'apendicitis', nombre: 'Apendicitis aguda' },
        { id: 'torsion', nombre: 'Torsión de ovario' },
        { id: 'aborto', nombre: 'Aborto espontáneo' },
        { id: 'epi', nombre: 'Enfermedad inflamatoria pélvica' },
        { id: 'colico', nombre: 'Cólico renal' },
        { id: 'gastroenteritis', nombre: 'Gastroenteritis' }
    ],
    destinos: {
        quirofano: { bien: true, si: (e) => e.hechos.has('embarazo') || e.hechos.has('liquido'), texto: 'La operan enseguida y cortan el sangrado. Al despertar, pregunta por su gato.', mal: 'Era el sitio, pero ginecología necesita saber por qué: falta el test o la ecografía.' },
        uci: { mal: 'La UCI no para la hemorragia. Hay que operarla ya.' },
        planta: { mal: 'En planta se desangra. Hay que operarla ya.' },
        observacion: { mal: 'No hay nada que observar: está sangrando por dentro.' },
        alta: { mal: 'En casa se habría desangrado.' },
        hemodinamica: { mal: 'No es una arteria del corazón. Es cosa de ginecología, en quirófano.' }
    },
    explicacion: [
        'Dolor abajo, manchado, desmayo o shock en edad fértil: hay que pensar en un embarazo ectópico, diga lo que diga sobre la regla o los anticonceptivos. Cerca de un tercio no tiene ningún factor de riesgo.',
        'El test de embarazo y la ecografía se hacen en minutos y junto a la cama. El dolor en el hombro aparece porque la sangre irrita el diafragma.',
        'Si está inestable, se opera sin más pruebas mientras se repone sangre. El metotrexato queda para casos estables y sin rotura.',
        'Si es Rh negativo, recibe inmunoglobulina anti-D.'
    ],
    fuentes: [
        { nombre: 'NICE NG126: embarazo ectópico y aborto', url: 'https://www.nice.org.uk/guidance/ng126/chapter/Recommendations' },
        { nombre: 'Manual MSD: embarazo ectópico', url: 'https://www.msdmanuals.com/es/professional/ginecolog%C3%ADa-y-obstetricia/trastornos-del-embarazo-temprano/embarazo-ect%C3%B3pico' },
        { nombre: 'American Family Physician: diagnóstico y manejo', url: 'https://www.aafp.org/pubs/afp/issues/2020/0515/p599.html' }
    ]
};
