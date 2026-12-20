/**
 * Cistitis aguda no complicada. Infecciosas y nefrourología, 4º curso.
 * Segunda práctica: llega el análisis de orina.
 */
const alivio = {
    texto: 'Le alivia las molestias.',
    nota: { id: 'dolor', tipo: 'regular', puntos: 0, texto: 'Analgésico: ayuda con las molestias hasta que hace efecto el antibiótico.' }
};

export default {
    id: 'cistitis',
    asignatura: 'Infecciosas',
    estrena: ['orina'],
    nombre: 'Nerea', edad: 26, sexo: 'm', triaje: 5, dificultad: 1,
    llegada: 'Desde esta mañana va al baño cada diez minutos.',
    saludo: 'Perdona, ¿dónde está el baño?',
    avatar: { complexion: 'medio', piel: 3, pelo: { estilo: 'rizado', color: '#2a1c18' } },

    vida: 90, tiempoIdeal: 13, diagnostico: 'cistitis',
    fases: [{ deterioro: 0, mejor: { fc: 76, tas: 118, tad: 72, sat: 99, fr: 14, temp: 36.7 }, peor: { fc: 125, tas: 90, tad: 52, sat: 93, fr: 28, temp: 38.5 } }],
    apariencia: [{ expresion: 'dolor' }, { si: 'fosfomicina', expresion: 'alivio' }],

    preguntas: {
        motivo: { texto: 'Me escuece al hacer pis, y cuando llego salen cuatro gotas.', nota: { id: 'sintomas', tipo: 'bien' } },
        inicio: { texto: 'Esta mañana. Me pasó otra vez, hace un par de años.' },
        dolor: { texto: 'Aquí abajo, en el centro. En la espalda, nada.' },
        otros: { texto: 'Ni fiebre, ni tiritona, ni vómitos. Tampoco flujo raro.', nota: { id: 'alarma', tipo: 'bien' } },
        embarazo: { texto: 'La semana pasada, y llevo un DIU. No puede ser.', nota: { id: 'embarazo', tipo: 'bien' } },
        alergias: { texto: 'Que yo sepa, a nada.' }
    },
    exploracion: {
        inspeccion: { texto: 'Buen aspecto, algo inquieta. Sin fiebre.' },
        abdomen: { texto: 'Blando. Molesta un poco al apretar encima del pubis.' },
        renal: { texto: 'No duele en ningún lado: los riñones parecen libres.', nota: { id: 'renal', tipo: 'bien' } }
    },
    pruebas: {
        orina: {
            texto: 'Leucocitos y nitritos positivos: hay bacterias en la orina.', hechos: ['orina'],
            imagen: { tipo: 'tira', valores: [['Leucocitos', '+++'], ['Nitritos', '+'], ['Sangre', '+'], ['Proteínas', 'neg'], ['Glucosa', 'neg']] },
            nota: { id: 'orina', tipo: 'bien' }
        },
        gestacion: {
            texto: 'Negativo.', imagen: { tipo: 'test', nombre: 'Embarazo' },
            nota: { id: 'gestacion', tipo: 'regular', puntos: 0, texto: 'Test de embarazo: prudente, aunque con sus respuestas no era imprescindible.' }
        }
    },
    tratamientos: {
        fosfomicina: [
            { si: 'fosfomicina', texto: 'Con un sobre basta.' },
            { vida: 10, hechos: ['fosfomicina'], texto: 'Se bebe los 3 gramos. Con una sola dosis está tratada.', nota: { id: 'fosfomicina', tipo: 'bien' } }
        ],
        amoxicilina: { texto: 'Se lo toma, pero a muchas bacterias de la orina no les hace nada.', nota: { id: 'amoxi', tipo: 'mal', puntos: -60, texto: 'Amoxicilina: muchas cepas de E. coli, la causa habitual, son resistentes.' } },
        antibiotico: { texto: 'Le das por vena lo que se cura con un sobre.', nota: { id: 'iv', tipo: 'mal', puntos: -80, texto: 'Antibiótico intravenoso: excesivo para una cistitis sin complicar.' } },
        paracetamolO: alivio,
        ibuprofeno: alivio
    },
    guia: [
        { haz: ['preguntas', 'motivo'], texto: 'Pregúntale qué le pasa.' },
        { haz: ['preguntas', 'otros'], texto: 'Suena a infección de orina. ¿Es solo la vejiga? Pregunta por la fiebre.' },
        { haz: ['exploracion', 'renal'], texto: 'Comprueba los riñones: golpea suave en la espalda.' },
        { haz: ['preguntas', 'embarazo'], texto: 'Con un embarazo, el tratamiento cambia. Pregúntalo siempre.' },
        { haz: ['pruebas', 'orina'], texto: 'Estrenas el análisis de orina. Pídelo.' },
        { haz: ['tratamientos', 'fosfomicina'], texto: 'Leucocitos y nitritos: infección. Dale fosfomicina, un sobre.' },
        { cerrar: ['cistitis', 'alta'], texto: 'Ya está. Cierra el caso.' }
    ],
    claves: [
        { id: 'sintomas', puntos: 30, texto: 'Preguntar por los síntomas al orinar' },
        { id: 'alarma', puntos: 50, texto: 'Descartar fiebre y otros signos de alarma' },
        { id: 'renal', puntos: 50, texto: 'Comprobar que no duelen los riñones' },
        { id: 'embarazo', puntos: 40, texto: 'Preguntar por un posible embarazo' },
        { id: 'orina', puntos: 70, texto: 'Analizar la orina' },
        { id: 'fosfomicina', puntos: 120, texto: 'Fosfomicina en dosis única' }
    ],
    diagnosticos: [
        { id: 'cistitis', nombre: 'Cistitis aguda' },
        { id: 'pielonefritis', nombre: 'Pielonefritis' },
        { id: 'vaginitis', nombre: 'Vaginitis' },
        { id: 'colico', nombre: 'Cólico renal' },
        { id: 'ectopico', nombre: 'Embarazo ectópico' }
    ],
    destinos: {
        alta: { bien: true, si: 'fosfomicina', texto: 'A casa. Si aparece fiebre o dolor en la espalda, que vuelva.', mal: 'Se va a casa con la infección sin tratar.' },
        observacion: { mal: 'No tiene fiebre ni nada que vigilar.' },
        planta: { mal: 'Una cistitis sin complicar se trata en casa.' },
        uci: { mal: 'Aquí no hay nada grave.' },
        quirofano: { mal: 'No hay nada que operar.' }
    },
    explicacion: [
        'Escozor, ganas continuas y poca cantidad, sin fiebre ni dolor en la espalda: la infección se queda en la vejiga.',
        'Con fiebre, vómitos o puñopercusión dolorosa habría que pensar en el riñón, y entonces la fosfomicina no sirve: no alcanza niveles suficientes en el tejido renal.',
        'En una mujer joven y sana basta con 3 gramos de fosfomicina una vez. No hace falta urocultivo.'
    ],
    fuentes: [
        { nombre: 'Sacyl: cistitis aguda no complicada en la mujer', url: 'https://www.saludcastillayleon.es/portalmedicamento/es/estrategias-programas/antimicrobianos/revision-guias-sacyl-pran-proa.ficheros/2044680-Infecci%C3%B3n%20urinaria.Cistitis%20aguda%20no%20complicada%20en%20mujer.pdf' },
        { nombre: 'Guía NICE: infección de orina baja', url: 'https://www.nice.org.uk/guidance/ng109' }
    ]
};
