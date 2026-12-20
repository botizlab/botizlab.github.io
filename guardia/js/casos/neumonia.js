/**
 * Neumonía adquirida en la comunidad, leve. Respiratorio, 4º curso.
 * Tercera práctica: llegan los rayos X, y por primera vez hay que decidir si ingresa.
 */
const sinFiebre = { vida: 8, hechos: ['antitermico'], texto: 'Le baja la fiebre y respira más a gusto.', nota: { id: 'fiebre', tipo: 'bien' } };

export default {
    id: 'neumonia-leve',
    asignatura: 'Respiratorio',
    estrena: ['rx'],
    nombre: 'Julián', edad: 47, sexo: 'h', triaje: 4, dificultad: 2,
    llegada: 'Cuatro días con tos y fiebre. Su mujer lo ha traído casi a rastras.',
    saludo: 'Si es un catarro, mujer… Cof, cof.',
    avatar: { complexion: 'robusto', piel: 2, pelo: { estilo: 'raya', color: '#3a2a20' }, barba: 'bigote' },
    familiar: { nombre: 'Su mujer', avatar: { sexo: 'm', edad: 46, complexion: 'medio', piel: 2, pelo: { estilo: 'rizado', color: '#4a2c1c' }, gafas: true, ropa: { color: '#7d63b8' } } },

    vida: 82, tiempoIdeal: 18, diagnostico: 'neumonia',
    fases: [
        { deterioro: 0, mejor: { fc: 98, tas: 126, tad: 78, sat: 96, fr: 21, temp: 38.5 }, peor: { fc: 135, tas: 88, tad: 50, sat: 84, fr: 36, temp: 39.8 } },
        { si: 'antitermico', deterioro: 0, mejor: { fc: 86, tas: 126, tad: 78, sat: 96, fr: 18, temp: 37.5 }, peor: { fc: 130, tas: 88, tad: 50, sat: 84, fr: 34, temp: 39 } }
    ],
    apariencia: [
        { expresion: 'dolor', rubor: 0.4, sudor: true },
        { si: 'antitermico', expresion: 'neutro', rubor: 0.1, sudor: false },
        { si: 'amoxicilina antitermico', expresion: 'alivio' }
    ],

    preguntas: {
        motivo: { texto: 'Tos, fiebre y sin fuerzas.' },
        inicio: { texto: 'El lunes, de golpe, con una tiritona.' },
        dolor: { texto: 'Aquí, a la derecha, cuando respiro hondo.' },
        otros: { texto: 'Su mujer: «Fiebre de 38,9, y al toser echa moco amarillo».', nota: { id: 'sintomas', tipo: 'bien' } },
        antecedentes: { texto: 'Su mujer: «Nada. Pero no pisa un médico desde la mili».' },
        alergias: { texto: 'A nada. Bueno, a los lunes.', nota: { id: 'alergias', tipo: 'bien' } },
        habitos: { texto: 'El tabaco lo dejé hace diez años. Una cerveza los domingos.' }
    },
    exploracion: {
        inspeccion: { texto: 'Cansado y con fiebre, pero habla con frases enteras y sabe bien dónde está.' },
        pulmon: { texto: 'Crepitantes en la base derecha. El resto suena limpio.', nota: { id: 'auscultar', tipo: 'bien' } },
        percusion: { texto: 'Matidez en la base derecha: suena a lleno.' },
        neuro: { texto: 'Consciente y orientado. Ninguna confusión.' }
    },
    pruebas: {
        rx: { opcion: 'torax', texto: 'Condensación en la base del pulmón derecho.', imagen: { tipo: 'torax', neumonia: 'der' }, hechos: ['rx'], nota: { id: 'rx', tipo: 'bien' } },
        analitica: { texto: 'Leucocitos altos. Urea normal.', nota: { id: 'analitica', tipo: 'regular', puntos: 0, texto: 'Analítica: razonable, y la urea completa el CURB-65. Aquí no cambiaba la decisión.' } }
    },
    tratamientos: {
        amoxicilina: [
            { si: 'amoxicilina', texto: 'Ya la tiene recetada.' },
            { vida: 10, hechos: ['amoxicilina'], texto: 'Un gramo cada ocho horas, de cinco a siete días. Primera toma, aquí mismo.', nota: { id: 'amoxicilina', tipo: 'bien' } }
        ],
        paracetamolO: sinFiebre,
        ibuprofeno: sinFiebre,
        antibiotico: { texto: 'Funciona igual que por boca, pero con una vía puesta.', nota: { id: 'iv', tipo: 'mal', puntos: -50, texto: 'Antibiótico intravenoso: puede tragar y va a casa, así que bastaba por boca.' } }
    },
    guia: [
        { haz: ['preguntas', 'otros'], texto: 'Cuatro días con tos. Pregunta por la fiebre y por lo que echa.' },
        { haz: ['exploracion', 'pulmon'], texto: 'Ponle el fonendo y compara los dos lados.' },
        { haz: ['pruebas', 'rx', 'torax'], texto: 'Algo suena en la base derecha. Estrenas los rayos X: pide el tórax.' },
        { haz: ['preguntas', 'alergias'], texto: 'Es una neumonía. Antes del antibiótico, las alergias.' },
        { haz: ['tratamientos', 'amoxicilina'], texto: 'Receta amoxicilina.' },
        { haz: ['tratamientos', 'paracetamolO'], texto: 'Y algo para la fiebre.' },
        { cerrar: ['neumonia', 'alta'], texto: 'Tiene menos de 65 años, buena tensión y ninguna confusión: puede tratarse en casa.' }
    ],
    claves: [
        { id: 'sintomas', puntos: 40, texto: 'Preguntar por la fiebre y el esputo' },
        { id: 'auscultar', puntos: 70, texto: 'Auscultar los pulmones' },
        { id: 'rx', puntos: 90, texto: 'Confirmar con una radiografía de tórax' },
        { id: 'alergias', puntos: 40, texto: 'Preguntar por alergias antes de recetar' },
        { id: 'amoxicilina', puntos: 110, texto: 'Amoxicilina por boca' },
        { id: 'fiebre', puntos: 30, texto: 'Aliviar la fiebre y el dolor' }
    ],
    diagnosticos: [
        { id: 'neumonia', nombre: 'Neumonía' },
        { id: 'bronquitis', nombre: 'Bronquitis aguda' },
        { id: 'gripe', nombre: 'Gripe' },
        { id: 'tep', nombre: 'Tromboembolismo pulmonar' },
        { id: 'neumotorax', nombre: 'Neumotórax' },
        { id: 'tuberculosis', nombre: 'Tuberculosis' }
    ],
    destinos: {
        alta: { bien: true, si: 'amoxicilina', texto: 'A casa con antibiótico, y revisión en dos o tres días.', mal: 'Se va a casa con una neumonía sin tratar.' },
        observacion: { mal: 'No tiene ningún criterio de gravedad: podía irse a casa.' },
        planta: { mal: 'No cumple ningún criterio de gravedad: se trata en casa.' },
        uci: { mal: 'La UCI es para neumonías graves, y esta no lo es.' },
        quirofano: { mal: 'No hay nada que operar.' }
    },
    explicacion: [
        'Fiebre, tos con esputo, dolor al respirar y crepitantes en un punto concreto: hay que pensar en neumonía y confirmarla con una radiografía.',
        'Lo siguiente es decidir dónde se trata. El CURB-65 suma un punto por confusión, urea alta, respiración de 30 o más, tensión baja y 65 años o más. Con 0 o 1 se puede tratar en casa.',
        'En un adulto sano, la amoxicilina a dosis altas cubre el neumococo, la causa más frecuente.'
    ],
    fuentes: [
        { nombre: 'PROA Zamora: neumonía adquirida en la comunidad', url: 'https://www.saludcastillayleon.es/CAZamora/en/comisiones-hospitalarias/grupo-proa-za.files/2597229-Neumon%C3%ADa_Adquirida_en_la_Comunidad_PROAZA.pdf' },
        { nombre: 'Guía NICE: neumonía', url: 'https://www.nice.org.uk/guidance/ng250' }
    ]
};
