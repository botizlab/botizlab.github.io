/** Faringitis vírica. Infecciosas y ORL, 4º curso. Como la del estreptococo, pero con tos y mocos. */
import { fase, bien, mal, reg, caso, MSD } from './breve.js';

const alivio = { vida: 6, hechos: ['alivio'], texto: 'Se lo toma con un poco de agua. Al rato traga mejor.', nota: bien('alivio') };

export default caso({
    id: 'faringitis-virica', asignatura: 'Infecciosas', nombre: 'Bruno', edad: 8, sexo: 'h', triaje: 5, dificultad: 2,
    llegada: 'Viene con su padre. Le duele la garganta desde hace dos días y no para de estornudar.',
    saludo: '¡A… achís! Perdón.',
    avatar: { complexion: 'medio', piel: 2, pelo: { estilo: 'revuelto', color: '#5a3a22' }, ojos: '#4b3222' },
    familiar: { nombre: 'Su padre', avatar: { sexo: 'h', edad: 41, complexion: 'medio', piel: 2, pelo: { estilo: 'corto', color: '#4a2f1d' }, barba: 'sombra', ropa: { color: '#5b8f6a' } } },

    vida: 90, tiempoIdeal: 9, diagnostico: 'virica',
    fases: [
        fase(null, 0, [98, 104, 64, 99, 20, 37.8], [145, 88, 50, 94, 33, 39]),
        fase('alivio', 0, [90, 104, 64, 99, 19, 37.1], [138, 88, 50, 94, 31, 38.4])
    ],
    apariencia: [{ expresion: 'dolor', rubor: 0.25 }, { si: 'alivio', expresion: 'neutro', rubor: 0.1 }, { si: 'alivio consejos', expresion: 'alivio' }],

    preguntas: {
        motivo: { texto: 'Me rasca la garganta. Y tengo la nariz como un grifo.' },
        inicio: { texto: 'Hace dos días. Primero los mocos, y luego esto.' },
        dolor: { texto: 'La garganta. Pero me he comido el bocadillo.' },
        otros: { texto: 'Su padre: «Mocos, tos y estornudos. Unas décimas, pero ha desayunado como siempre».', nota: bien('sintomas') },
        familia: { texto: 'Su padre: «En clase están todos igual. Y yo, ya verás».' },
        alergias: { texto: 'Su padre: «A nada».' }
    },
    exploracion: {
        inspeccion: { texto: 'Buen aspecto. Le lloran un poco los ojos y tiene la nariz roja.' },
        garganta: { texto: 'Garganta roja, sin placas. La úvula está centrada y los oídos, normales.', imagen: { tipo: 'garganta' }, nota: bien('garganta') },
        cuello: { texto: 'Algún ganglio pequeño que no duele. Lo mueve sin problema.', nota: bien('cuello') },
        piel: { texto: 'Sin manchas.' },
        pulmon: { texto: 'Limpio en los dos lados.' }
    },
    pruebas: {
        estrepto: { texto: 'Negativo.', imagen: { tipo: 'test', nombre: 'Estreptococo A' }, nota: reg('test', 10, 'Test de estreptococo: con tos, mocos y sin placas ni fiebre alta, la probabilidad era tan baja que no hacía falta.') }
    },
    tratamientos: {
        paracetamolO: alivio,
        ibuprofeno: alivio,
        consejos: { vida: 4, hechos: ['consejos'], texto: 'Le explicas a su padre que dura una semana, que beba mucho y que vuelva si le cuesta respirar, babea o la fiebre sube.', nota: bien('consejos') },
        amoxicilina: { texto: 'Su padre guarda el bote. A un virus no le hace nada.', nota: mal('amoxicilina', 100, 'Antibiótico para un virus: no le cura antes, puede darle diarrea y ayuda a crear bacterias resistentes.') },
        aas: { vida: -15, texto: 'Su padre te para la mano: «¿Aspirina a un crío?».', nota: mal('aas', 120, 'Aspirina en un niño con una infección vírica: se evita por el riesgo de síndrome de Reye.') }
    },
    claves: [['sintomas', 90, 'Preguntar por la tos, los mocos y la fiebre'], ['garganta', 80, 'Mirar la garganta'], ['cuello', 40, 'Buscar ganglios en el cuello'], ['alivio', 60, 'Aliviar el dolor'], ['consejos', 110, 'Explicar qué esperar y cuándo volver']],
    diagnosticos: [['virica', 'Faringitis vírica'], ['estreptococo', 'Faringoamigdalitis por estreptococo'], ['mono', 'Mononucleosis infecciosa'], ['gripe', 'Gripe'], ['escarlatina', 'Escarlatina'], ['absceso', 'Absceso periamigdalino']],
    destinos: {
        alta: { bien: true, texto: 'A casa, con pañuelos y paciencia. En una semana estará bien.' },
        observacion: { mal: 'Come, bebe y juega. No hay nada que vigilar aquí.' },
        planta: { mal: 'Un resfriado no se ingresa.' }
    },
    explicacion: [
        'Tos, mocos y estornudos, sin placas ni fiebre alta: es un virus. La tos y la falta de placas bajan la puntuación de Centor, que mide lo probable que es el estreptococo.',
        'La mayoría de los dolores de garganta son víricos y se curan solos en una semana. El antibiótico no acorta nada.',
        'Lo que sí ayuda es aliviar el dolor y explicar los signos de alarma: babeo, dificultad para respirar o fiebre que no cede.'
    ],
    fuentes: [['NICE NG84: dolor de garganta agudo', 'https://www.nice.org.uk/guidance/ng84/chapter/Recommendations'], ['Manual MSD: faringoamigdalitis', MSD + 'trastornos-otorrinolaringol%C3%B3gicos/trastornos-bucales-y-far%C3%ADngeos/faringoamigdalitis']],
    pistas: { 'preguntas.motivo': 'garganta mocos', 'preguntas.inicio': 'dias', 'preguntas.otros': 'mocos tos', 'preguntas.familia': 'contagio', 'exploracion.garganta': 'sin-placas', 'exploracion.piel': 'piel-ok', 'exploracion.pulmon': 'pulmon-limpio', 'pruebas.estrepto': 'estrepto-no' }
});
