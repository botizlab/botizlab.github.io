/** Preeclampsia grave. Obstetricia, 4º curso. Un dolor de cabeza que no es solo un dolor de cabeza. */
import { fase, bien, mal, reg, caso, MSD } from './breve.js';

export default caso({
    id: 'preeclampsia', asignatura: 'Obstetricia', nombre: 'Lorena', edad: 33, sexo: 'm', triaje: 2, dificultad: 7,
    llegada: 'Embarazada de 35 semanas. Le duele la cabeza desde ayer y hoy ve lucecitas.',
    saludo: 'Será el cansancio, pero veo como chispas.',
    avatar: { complexion: 'robusto', piel: 2, pelo: { estilo: 'ondulado', color: '#6b3f24' }, ojos: '#6b4630', ropa: { color: '#7aa6c9' } },
    familiar: { nombre: 'Su pareja', avatar: { sexo: 'h', edad: 35, complexion: 'medio', piel: 2, pelo: { estilo: 'tazon', color: '#33241b' }, barba: 'perilla', ropa: { color: '#566a4f' } } },

    vida: 68, tiempoIdeal: 36, diagnostico: 'preeclampsia',
    fases: [
        fase(null, 1, [94, 172, 114, 97, 19, 36.7], [128, 206, 132, 88, 30, 36.9]),
        fase('labetalol', 0.3, [82, 148, 94, 97, 17, 36.7], [112, 182, 118, 90, 27, 36.9]),
        fase('labetalol magnesio', -0.6, [80, 144, 90, 98, 16, 36.7], [106, 172, 110, 92, 24, 36.9])
    ],
    apariencia: [{ expresion: 'dolor', rubor: 0.3 }, { si: 'via', via: true }, { si: 'labetalol', expresion: 'neutro', rubor: 0.1 }, { si: 'labetalol magnesio', expresion: 'alivio' }, { si: 'vida<40', expresion: 'grave' }],

    preguntas: {
        motivo: { texto: 'La cabeza. Con el paracetamol no se me ha pasado.' },
        inicio: { texto: 'Ayer por la tarde. Y las chispas, esta mañana.' },
        dolor: { texto: 'La frente, apretando. Y aquí arriba, en la boca del estómago, a la derecha.', nota: bien('alarma') },
        otros: { texto: 'Su pareja: «Se ha hinchado en tres días: los anillos no le entran. Fiebre no tiene».', nota: bien('alarma') },
        antecedentes: { texto: 'Nada. La tensión siempre la he tenido baja.' },
        medicacion: { texto: 'Hierro y vitaminas.' },
        embarazo: { texto: 'Treinta y cinco semanas, es el primero. La última revisión fue hace un mes y estaba todo bien.', nota: bien('semanas') },
        familia: { texto: 'A mi hermana le adelantaron el parto por la tensión.' },
        alergias: { texto: 'A nada.' }
    },
    exploracion: {
        inspeccion: { texto: 'Cara y manos hinchadas. El bebé se mueve.' },
        neuro: { texto: 'Orientada, sin nada en la cara ni en el habla. Los reflejos de las rodillas están muy vivos.', nota: bien('reflejos') },
        abdomen: { texto: 'Útero blando. Duele al apretar debajo de las costillas, a la derecha.' },
        piernas: { texto: 'Las dos piernas hinchadas.' },
        pulmon: { texto: 'Limpio en los dos lados.' },
        corazon: { texto: 'Tonos rítmicos, sin soplos.' }
    },
    pruebas: {
        orina: { texto: 'Proteínas +++. Sin infección.', imagen: { tipo: 'tira', valores: [['Leucocitos', 'neg'], ['Nitritos', 'neg'], ['Sangre', 'neg'], ['Proteínas', '+++'], ['Glucosa', 'neg']] }, nota: bien('proteinas') },
        analitica: { texto: 'Plaquetas 108.000 y transaminasas algo altas. Creatinina normal. Hay que vigilar un HELLP.', nota: bien('analitica') },
        eco: { opcion: 'utero', texto: 'Un bebé algo pequeño para sus semanas, con buen latido.', nota: bien('bebe') },
        tc: { opcion: 'craneo', vida: -8, texto: 'Normal. Media hora más con la tensión por las nubes.', nota: mal('tc', 60, 'TC de cráneo antes de tratar: la exploración era normal y la causa estaba en la tensión y la orina.') }
    },
    tratamientos: {
        betabloqueante: [
            { si: 'labetalol', texto: 'Ya lo lleva. Que no baje de golpe: al bebé también le llega sangre con esa tensión.' },
            { vida: 12, hechos: ['labetalol', 'via'], texto: 'Labetalol en vena, despacio. La tensión baja de 160, sin hundirse.', nota: bien('labetalol') }
        ],
        magnesio: [
            { si: 'magnesio', texto: 'Ya lo lleva. Vigila los reflejos, la respiración y cuánto orina.' },
            { vida: 12, hechos: ['magnesio', 'via'], texto: 'Le da calor por todo el cuerpo. Es lo que evita que convulsione.', nota: bien('magnesio') }
        ],
        paracetamolO: { texto: 'Le alivia poco. La causa sigue ahí.' },
        paracetamol: { hechos: ['via'], texto: 'Le alivia poco. La causa sigue ahí.' },
        ibuprofeno: { vida: -6, texto: 'La tensión sube un poco más.', nota: mal('ibuprofeno', 90, 'Ibuprofeno al final del embarazo: contraindicado, por el corazón del bebé y el riñón de la madre.') },
        furosemida: { vida: -6, hechos: ['via'], texto: 'Orina más, y al bebé le llega menos sangre.', nota: mal('furosemida', 70, 'Furosemida por los edemas: en la preeclampsia falta líquido dentro de los vasos, aunque parezca que sobra.') },
        suero: { vida: -6, hechos: ['via'], texto: 'Mucho líquido deprisa. Empieza a costarle respirar.', nota: mal('suero', 60, 'Suero en carga en una preeclampsia: puede acabar en edema de pulmón.') },
        ansiolitico: { vida: -6, texto: 'Se adormila. Ahora cuesta vigilarla.', nota: mal('ansiolitico', 60, 'Benzodiacepina: para prevenir la convulsión, lo que funciona es el magnesio.') },
        nitro: { vida: -4, texto: 'Le duele más la cabeza.', nota: mal('nitro', 40, 'Nitroglicerina: no es de primera línea en el embarazo. Labetalol, hidralazina o nifedipino.') }
    },
    claves: [['semanas', 40, 'Preguntar por el embarazo'], ['alarma', 60, 'Buscar signos de alarma: luces, dolor arriba, hinchazón'], ['reflejos', 30, 'Explorar los reflejos'], ['proteinas', 70, 'Buscar proteínas en la orina'], ['analitica', 60, 'Mirar plaquetas e hígado'], ['bebe', 40, 'Comprobar cómo está el bebé'], ['labetalol', 110, 'Bajar la tensión con labetalol'], ['magnesio', 120, 'Sulfato de magnesio para evitar convulsiones']],
    diagnosticos: [['preeclampsia', 'Preeclampsia grave'], ['migrana', 'Migraña'], ['hipertension', 'Hipertensión de siempre'], ['hsa', 'Hemorragia subaracnoidea'], ['tensional', 'Cefalea tensional'], ['colecistitis', 'Colecistitis']],
    destinos: {
        uci: { bien: true, si: 'labetalol magnesio', texto: 'Vigilancia estrecha, con obstetricia y anestesia. Ya estable, deciden el parto: nace una niña pequeña y con muy mal genio.', mal: 'Antes de moverla: bajar la tensión y poner magnesio.' },
        planta: { bien: true, si: 'labetalol magnesio', texto: 'Ingresa en obstetricia con vigilancia continua. Ya estable, deciden el parto: nace una niña pequeña y con muy mal genio.', mal: 'Sube con la tensión en 17 y sin magnesio. Puede convulsionar en el ascensor.' },
        quirofano: { mal: 'El parto es el tratamiento, pero primero hay que estabilizarla: con esa tensión, una cesárea es muy peligrosa.' },
        observacion: { mal: 'Es grave: necesita ingresar con obstetricia.' },
        alta: { mal: 'A casa con chispas en los ojos y la tensión en 17: lo siguiente es una convulsión.' }
    },
    explicacion: [
        'Más de 20 semanas de embarazo, tensión alta y proteínas en la orina: preeclampsia. Con 160/110 o más, dolor de cabeza que no cede, luces o dolor bajo las costillas, es grave.',
        'Dos cosas a la vez: bajar la tensión por debajo de 160/110, sin pasarse, y magnesio para prevenir las convulsiones.',
        'Lo que la cura es el parto. El momento se decide con obstetricia, según las semanas y cómo estén las dos, y siempre con la madre estable.',
        'Plaquetas bajas y transaminasas altas avisan del síndrome HELLP, que es la misma enfermedad un paso más allá.'
    ],
    fuentes: [
        ['Manual MSD: preeclampsia y eclampsia', MSD + 'ginecolog%C3%ADa-y-obstetricia/complicaciones-prenatales/preeclampsia-y-eclampsia'],
        ['NICE NG133: hipertensión en el embarazo', 'https://www.nice.org.uk/guidance/ng133/chapter/Recommendations']
    ],
    pistas: { 'preguntas.motivo': 'cefalea', 'preguntas.inicio': 'luces', 'preguntas.dolor': 'cefalea dolor-costillas', 'preguntas.otros': 'edemas', 'preguntas.embarazo': 'embarazo', 'exploracion.inspeccion': 'edemas', 'exploracion.neuro': 'neuro-ok', 'exploracion.abdomen': 'dolor-costillas', 'exploracion.piernas': 'edemas', 'exploracion.pulmon': 'pulmon-limpio', 'pruebas.orina': 'orina-proteinas', 'pruebas.analitica': 'plaquetas', 'pruebas.eco.utero': 'embarazo-dentro' }
});
