/**
 * Faringoamigdalitis estreptocócica. Infecciosas y ORL, 4º curso.
 * Primera práctica: preguntar, mirar, una prueba rápida y una receta.
 */
export default {
    id: 'faringitis-estreptococo',
    asignatura: 'Infecciosas',
    nombre: 'Vega', edad: 7, sexo: 'm', triaje: 5, dificultad: 1,
    llegada: 'Viene con su madre. Desde ayer le duele la garganta y no quiere comer.',
    saludo: 'Me duele cuando trago…',
    avatar: { complexion: 'delgado', piel: 1, pelo: { estilo: 'trenzas', color: '#8a4f2a' }, ojos: '#3b6b4a' },
    familiar: { nombre: 'Su madre', avatar: { sexo: 'm', edad: 38, complexion: 'medio', piel: 1, pelo: { estilo: 'melena', color: '#8a4f2a' }, ojos: '#3b6b4a', ropa: { color: '#c46a8d' } } },

    vida: 88, tiempoIdeal: 13, diagnostico: 'estreptococo',
    fases: [
        { deterioro: 0, mejor: { fc: 108, tas: 102, tad: 64, sat: 99, fr: 21, temp: 38.7 }, peor: { fc: 150, tas: 88, tad: 50, sat: 94, fr: 34, temp: 39.6 } },
        { si: 'antitermico', deterioro: 0, mejor: { fc: 94, tas: 102, tad: 64, sat: 99, fr: 19, temp: 37.4 }, peor: { fc: 140, tas: 88, tad: 50, sat: 94, fr: 32, temp: 38.8 } }
    ],
    apariencia: [
        { expresion: 'dolor', rubor: 0.5, ganglios: true },
        { si: 'antitermico', expresion: 'neutro', rubor: 0.2 },
        { si: 'antitermico amoxicilina', expresion: 'alivio', rubor: 0.1 }
    ],

    preguntas: {
        motivo: { texto: 'Me duele la garganta. Mucho.' },
        inicio: { texto: 'Ayer en el cole. Antes estaba bien.' },
        dolor: { texto: 'Aquí dentro, al tragar. Y un poco la barriga.' },
        otros: { texto: 'Su madre: «Ha tenido 38,8. Ni tos ni mocos».', nota: { id: 'sintomas', tipo: 'bien' } },
        antecedentes: { texto: 'Su madre: «Nada, nunca ha estado ingresada».' },
        medicacion: { texto: 'Su madre: «Nada todavía».' },
        alergias: { texto: 'Su madre: «Ninguna. Ya ha tomado amoxicilina otras veces».', nota: { id: 'alergias', tipo: 'bien' } },
        habitos: { texto: 'Su madre: «¡Tiene siete años!».' },
        viajes: { texto: 'Fuimos a la nieve. Me caí dos veces.' },
        familia: { texto: 'Su madre: «Nada importante. Su hermano tuvo anginas la semana pasada».' }
    },
    exploracion: {
        inspeccion: { texto: 'Cansada y con la cara roja, pero atenta. Traga saliva sin babear.' },
        garganta: { texto: 'Amígdalas rojas, grandes y con placas blancas. La úvula está centrada.', imagen: { tipo: 'garganta', placas: true }, nota: { id: 'garganta', tipo: 'bien' } },
        cuello: { texto: 'Ganglios dolorosos en la parte anterior del cuello. Lo mueve sin problema.', nota: { id: 'cuello', tipo: 'bien' } },
        piel: { texto: 'Sin manchas ni sarpullido.' }
    },
    pruebas: {
        estrepto: { texto: 'Positivo para estreptococo del grupo A.', imagen: { tipo: 'test', positivo: true, nombre: 'Estreptococo A' }, hechos: ['test'], nota: { id: 'test', tipo: 'bien' } }
    },
    tratamientos: {
        amoxicilina: [
            { si: 'amoxicilina', texto: 'Ya la tiene recetada.' },
            { si: 'test', vida: 6, hechos: ['amoxicilina'], texto: 'Primera dosis. Su madre se lleva la pauta para diez días completos.', nota: { id: 'amoxicilina', tipo: 'bien' } },
            { hechos: ['amoxicilina'], texto: 'Empieza el antibiótico sin saber si hay bacteria.', nota: { id: 'sin-test', tipo: 'mal', puntos: -90, texto: 'Antibiótico sin confirmar. Muchas faringitis son víricas, y el test tarda cinco minutos.' } }
        ],
        paracetamolO: { vida: 6, hechos: ['antitermico'], texto: 'Le baja la fiebre y traga mejor.', nota: { id: 'fiebre', tipo: 'bien' } },
        ibuprofeno: { vida: 6, hechos: ['antitermico'], texto: 'Le baja la fiebre y traga mejor.', nota: { id: 'fiebre', tipo: 'bien' } },
        aas: { vida: -15, texto: 'Su madre te mira raro: «¿Aspirina a una niña?».', nota: { id: 'aas', tipo: 'mal', puntos: -120, texto: 'Aspirina en una niña con fiebre: se evita por el riesgo de síndrome de Reye.' } }
    },
    guia: [
        { haz: ['preguntas', 'motivo'], texto: 'Tu primera paciente. Empieza por preguntarle qué le pasa.' },
        { haz: ['preguntas', 'otros'], texto: 'Fiebre sin tos hace pensar en una bacteria. Pregúntalo.' },
        { mira: 'libreta', texto: 'Mira: una misión tachada en tu libreta. Las que faltan salen con interrogantes. Tócala cuando no sepas qué hacer.' },
        { mira: 'telefono', texto: 'Si aun así te atascas, llama por teléfono al doctor Botiz: te dirá el siguiente paso. Baja la nota, así que guárdatelo para cuando haga falta.' },
        { haz: ['exploracion', 'garganta'], texto: 'Ahora, explorar. Mírale la garganta con la linterna.' },
        { haz: ['exploracion', 'cuello'], texto: 'Hay placas. Busca ganglios en el cuello.' },
        { haz: ['pruebas', 'estrepto'], texto: 'Todo apunta al estreptococo. Confírmalo con el test rápido.' },
        { haz: ['preguntas', 'alergias'], texto: 'Positivo: necesita antibiótico. Antes, pregunta por alergias.' },
        { haz: ['tratamientos', 'amoxicilina'], texto: 'Sin alergias. Receta amoxicilina.' },
        { haz: ['tratamientos', 'paracetamolO'], texto: 'Trata también la fiebre y el dolor.' },
        { cerrar: ['estreptococo', 'alta'], texto: 'Solo queda decidir qué tiene y adónde va.' }
    ],
    claves: [
        { id: 'sintomas', puntos: 30, texto: 'Preguntar por la fiebre y la tos' },
        { id: 'garganta', puntos: 50, texto: 'Mirar la garganta' },
        { id: 'cuello', puntos: 30, texto: 'Buscar ganglios en el cuello' },
        { id: 'test', puntos: 90, texto: 'Confirmar con el test rápido antes de dar antibiótico' },
        { id: 'alergias', puntos: 50, texto: 'Preguntar por alergias antes de recetar' },
        { id: 'amoxicilina', puntos: 100, texto: 'Amoxicilina por boca' },
        { id: 'fiebre', puntos: 30, texto: 'Aliviar la fiebre y el dolor' }
    ],
    diagnosticos: [
        { id: 'estreptococo', nombre: 'Faringoamigdalitis por estreptococo' },
        { id: 'virica', nombre: 'Faringitis vírica' },
        { id: 'mono', nombre: 'Mononucleosis infecciosa' },
        { id: 'absceso', nombre: 'Absceso periamigdalino' },
        { id: 'escarlatina', nombre: 'Escarlatina' }
    ],
    destinos: {
        alta: { bien: true, si: 'amoxicilina', texto: 'A casa, con antibiótico y tratamiento para la fiebre.', mal: 'Se va a casa sin el antibiótico que necesita.' },
        observacion: { mal: 'Traga, bebe y está atenta: puede irse a casa.' },
        planta: { mal: 'No necesita ingresar: puede tratarse en casa.' },
        uci: { mal: 'La UCI no es sitio para unas anginas.' },
        quirofano: { mal: 'No hay nada que operar.' }
    },
    explicacion: [
        'Fiebre, placas, ganglios dolorosos en la parte anterior del cuello y nada de tos, en una niña en edad escolar: son los criterios que hacen probable el estreptococo.',
        'Aun así, la clínica sola falla a menudo. El test rápido evita dar antibióticos a quien tiene un virus.',
        'La penicilina y la amoxicilina son las de elección, durante 10 días. Amoxicilina con clavulánico no hace falta.'
    ],
    fuentes: [
        { nombre: 'Manual MSD: faringoamigdalitis', url: 'https://www.msdmanuals.com/es/professional/trastornos-otorrinolaringol%C3%B3gicos/trastornos-bucales-y-far%C3%ADngeos/faringoamigdalitis' },
        { nombre: 'Guía NICE: dolor de garganta agudo', url: 'https://www.nice.org.uk/guidance/ng84' }
    ]
};
