/**
 * Crisis asmática con datos de riesgo vital. Respiratorio, 4º curso.
 *
 * La trampa es la gasometría: una pCO₂ «normal» en alguien que respira a 30
 * por minuto no tranquiliza. Quiere decir que se está agotando.
 */
const tratada = 'salbutamol ipratropio corticoide';

export default {
    id: 'crisis-asmatica',
    asignatura: 'Respiratorio',
    estrena: ['laboratorio'],
    nombre: 'Aitana', edad: 19, sexo: 'm', triaje: 2, dificultad: 4,
    llegada: 'Asma desde niña. Lleva dos días con un catarro y esta noche el inhalador ya no le hace nada.',
    saludo: 'No me… llega… el aire…',
    avatar: { complexion: 'medio', piel: 1, pelo: { estilo: 'mono', color: '#b5472a' } },

    vida: 68, tiempoIdeal: 26, diagnostico: 'asma',
    fases: [
        { deterioro: 1.1, mejor: { fc: 112, tas: 132, tad: 82, sat: 92, fr: 28, temp: 37.1 }, peor: { fc: 150, tas: 92, tad: 58, sat: 74, fr: 42, temp: 37.1 } },
        { si: 'salbutamol', deterioro: 0.3, mejor: { fc: 112, tas: 130, tad: 80, sat: 93, fr: 24, temp: 37.1 }, peor: { fc: 148, tas: 94, tad: 58, sat: 78, fr: 38, temp: 37.1 } },
        { si: tratada, deterioro: -1.2, mejor: { fc: 104, tas: 124, tad: 76, sat: 95, fr: 18, temp: 37.1 }, peor: { fc: 138, tas: 98, tad: 60, sat: 84, fr: 32, temp: 37.1 } }
    ],
    apariencia: [
        { expresion: 'miedo', cianosis: 0.3, sudor: true },
        { si: 'salbutamol', expresion: 'neutro', cianosis: 0.1 },
        { si: tratada, expresion: 'alivio', cianosis: 0, sudor: false },
        { si: 'vida<40', expresion: 'grave', cianosis: 0.65 },
        { si: 'oxigeno', mascarilla: true },
        { si: 'via', via: true }
    ],

    preguntas: {
        motivo: [{ si: '!salbutamol', texto: 'Asma… como nunca…' }, { texto: 'El asma. Ya puedo decir una frase entera.' }],
        inicio: [{ si: '!salbutamol', texto: 'Anoche… cada vez… peor…' }, { texto: 'Empezó con el catarro, hace dos días. Anoche fue a peor.' }],
        dolor: { texto: 'No duele… aprieta…' },
        otros: { texto: 'Mocos… y tos… Fiebre, no…' },
        antecedentes: { texto: 'Asma… El año pasado… estuve en la UCI…', nota: { id: 'riesgo', tipo: 'bien' } },
        medicacion: { texto: 'El azul… doce veces hoy… El otro lo dejé… en verano…', nota: { id: 'riesgo', tipo: 'bien' } },
        alergias: { texto: 'A los gatos…' },
        habitos: { texto: 'No… no fumo…' }
    },
    exploracion: {
        inspeccion: [
            { si: '!salbutamol', texto: 'Sentada hacia delante, con sudor y usando los músculos del cuello. No termina las frases.', nota: { id: 'gravedad', tipo: 'bien' } },
            { texto: 'Respira con menos esfuerzo y ya habla con frases.' }
        ],
        pulmon: [
            { si: tratada, texto: 'Entra mucho más aire. Quedan sibilancias sueltas al final de la espiración.' },
            { si: 'salbutamol', texto: 'Sibilancias en los dos lados. Entra algo más de aire que antes.' },
            { texto: 'Sibilancias en los dos lados y muy poca entrada de aire. No hay asimetría.', nota: { id: 'auscultar', tipo: 'bien' } }
        ],
        percusion: { texto: 'Hiperresonancia igual en los dos lados.' },
        cuello: { texto: 'Tira de los músculos del cuello en cada respiración. Tráquea centrada.' },
        corazon: { texto: 'Tonos rápidos y rítmicos, sin soplos.' }
    },
    pruebas: {
        gasometria: [
            { si: tratada, texto: 'pH 7,41, pCO₂ 36 mmHg, pO₂ 88 mmHg con oxígeno. Al llegar, la pCO₂ era de 43: demasiado alta para lo rápido que respiraba.', nota: { id: 'gaso', tipo: 'bien' } },
            { texto: 'pH 7,37, pCO₂ 43 mmHg, pO₂ 58 mmHg. Con lo rápido que respira, la pCO₂ debería estar baja. Se está agotando.', nota: { id: 'gaso', tipo: 'bien' } }
        ],
        rx: { opcion: 'torax', texto: 'Pulmones muy hinchados de aire. No hay neumotórax ni neumonía.', imagen: { tipo: 'torax' },
              nota: { id: 'rx', tipo: 'regular', puntos: 0, texto: 'Radiografía de tórax: razonable en una crisis con riesgo vital, para descartar neumotórax o neumonía. Siempre después de empezar a tratar.' } },
        analitica: { texto: 'Leucocitos algo altos. Potasio 3,4 mmol/l.',
                     nota: { id: 'analitica', tipo: 'regular', puntos: 0, texto: 'Analítica: sirve para vigilar el potasio, que baja con el salbutamol. No cambia el tratamiento inicial.' } }
    },
    tratamientos: {
        oxigeno: { hechos: ['oxigeno'], texto: 'Sube la saturación. Sigue respirando con mucho esfuerzo.', nota: { id: 'oxigeno', tipo: 'bien' } },
        salbutamol: [
            { si: '!salbutamol', vida: 8, hechos: ['salbutamol'], texto: 'Nebulizado con oxígeno. Empieza a entrar algo de aire.', nota: { id: 'salbutamol', tipo: 'bien' } },
            { vida: 4, texto: 'Otra nebulización. En una crisis grave se repite cada poco.' }
        ],
        ipratropio: [
            { si: 'ipratropio', texto: 'Ya lo lleva. Se repite cada pocas horas, no seguido.' },
            { vida: 5, hechos: ['ipratropio'], texto: 'Se añade a la nebulización. Los bronquios se abren un poco más.', nota: { id: 'ipratropio', tipo: 'bien' } }
        ],
        corticoide: [
            { si: 'corticoide', texto: 'Ya tiene su dosis. Tarda horas en hacer efecto.' },
            { vida: 4, hechos: ['corticoide', 'via'], texto: 'Primera dosis puesta. Tarda horas en notarse, por eso va pronto.', nota: { id: 'corticoide', tipo: 'bien' } }
        ],
        magnesio: { vida: 6, hechos: ['via'], texto: 'Pasa despacio, en unos veinte minutos. Respira algo mejor.',
                    nota: { id: 'magnesio', tipo: 'regular', puntos: 0, texto: 'Sulfato de magnesio: una sola dosis en vena es buena opción si no responde a lo inhalado.' } },
        vni: { texto: 'La mascarilla la agobia, aunque la tolera.',
               nota: { id: 'vni', tipo: 'regular', puntos: -10, texto: 'Ventilación no invasiva: en el asma su papel se discute. Si hace falta, en la UCI y con todo listo para intubar.' } },
        ansiolitico: { vida: -28, texto: 'Se calma… porque respira menos. La saturación cae.',
                       nota: { id: 'ansiolitico', tipo: 'mal', puntos: -180, texto: 'Benzodiacepina en una crisis asmática: estaba agitada por falta de aire, y le has frenado la respiración.' } },
        morfina: { vida: -25, texto: 'Se adormila y respira más despacio. La saturación cae.',
                   nota: { id: 'morfina', tipo: 'mal', puntos: -160, texto: 'Opioide en una crisis asmática: deprime la respiración y puede liberar histamina.' } },
        ibuprofeno: { vida: -8, texto: 'Al rato pita todavía más.',
                      nota: { id: 'ibuprofeno', tipo: 'mal', puntos: -80, texto: 'Ibuprofeno en plena crisis: los antiinflamatorios empeoran el asma de algunas personas, y aquí no trataba nada.' } },
        antibiotico: { texto: 'Pasa la dosis. No cambia nada.',
                       nota: { id: 'antibiotico', tipo: 'mal', puntos: -40, texto: 'Antibiótico: casi todas las crisis las provocan virus. Solo con datos de infección bacteriana.' } },
        suero: { hechos: ['via'], texto: 'Pasa el suero. Respira igual.' }
    },
    guia: [
        { haz: ['exploracion', 'inspeccion'], texto: 'Mírala respirar. ¿Puede acabar una frase? Eso ya te dice lo grave que es.' },
        { haz: ['exploracion', 'pulmon'], texto: 'Ausculta los dos lados. Ojo si entra poco aire.' },
        { haz: ['tratamientos', 'oxigeno'], texto: 'Satura bajo. Oxígeno ya, antes que cualquier prueba.' },
        { haz: ['tratamientos', 'salbutamol'], texto: 'Ahora abre los bronquios: salbutamol nebulizado.' },
        { haz: ['tratamientos', 'ipratropio'], texto: 'Es una crisis grave. Súmale el ipratropio.' },
        { haz: ['pruebas', 'gasometria'], texto: 'Estrenas el laboratorio. Pide una gasometría y fíjate en la pCO₂.' },
        { haz: ['tratamientos', 'corticoide'], texto: 'Esa pCO₂ no tranquiliza. El corticoide tarda horas, así que ponlo ya.' },
        { haz: ['preguntas', 'antecedentes'], texto: 'Ya puede hablar algo más. Pregunta si ha tenido crisis así.' },
        { cerrar: ['asma', 'planta'], texto: 'Mejora, pero ha llegado con riesgo vital. Hoy no duerme en casa.' }
    ],
    claves: [
        { id: 'gravedad', puntos: 30, texto: 'Reconocer la gravedad con solo mirarla' },
        { id: 'auscultar', puntos: 30, texto: 'Auscultar los dos lados' },
        { id: 'oxigeno', puntos: 80, texto: 'Poner oxígeno' },
        { id: 'salbutamol', puntos: 130, texto: 'Nebulizar salbutamol' },
        { id: 'ipratropio', puntos: 60, texto: 'Añadir ipratropio, por ser una crisis grave' },
        { id: 'corticoide', puntos: 110, texto: 'Dar corticoide pronto' },
        { id: 'riesgo', puntos: 20, texto: 'Preguntar por ingresos en UCI o por el inhalador que usa' },
        { id: 'gaso', puntos: 40, texto: 'Pedir una gasometría y saber leer la pCO₂' }
    ],
    diagnosticos: [
        { id: 'asma', nombre: 'Crisis asmática con riesgo vital' },
        { id: 'asma-leve', nombre: 'Crisis asmática leve' },
        { id: 'neumotorax', nombre: 'Neumotórax' },
        { id: 'neumonia', nombre: 'Neumonía' },
        { id: 'anafilaxia', nombre: 'Anafilaxia' },
        { id: 'ansiedad', nombre: 'Crisis de ansiedad' },
        { id: 'tep', nombre: 'Embolia pulmonar' }
    ],
    destinos: {
        planta: { bien: true, si: tratada, texto: 'Ingresa en planta, con nebulizaciones y mucha vigilancia esta noche.', mal: 'Todavía no está tratada. En planta se hundiría.' },
        uci: { bien: true, si: 'salbutamol', texto: 'La UCI es prudente: la pCO₂ no era la que tocaba.', mal: 'Antes de subirla había que empezar a abrirle los bronquios.' },
        observacion: { mal: 'Unas horas se quedan cortas: llegó con datos de riesgo vital y ya estuvo en la UCI.' },
        alta: { mal: 'Con datos de riesgo vital no se va a casa, aunque mejore. Puede repetir esta misma noche.' },
        quirofano: { mal: 'Aquí no hay nada que operar.' }
    },
    explicacion: [
        'No terminar las frases, respirar a 25 por minuto o más, o pasar de 110 pulsaciones indica una crisis grave. Saturar por debajo del 92 % o tener una pCO₂ normal ya es riesgo vital.',
        'Al hiperventilar, la pCO₂ baja. Si sale normal, es que se está agotando. Si sale alta, hay que llamar a la UCI.',
        'Se trata con oxígeno, salbutamol e ipratropio nebulizados y corticoide pronto, que por boca funciona igual que en vena si puede tragar. Si no basta, magnesio en vena.',
        'Las guías no dan la misma cifra de saturación a la que llegar (la británica pide 94-98 %). Coinciden en corregirla sin esperar.'
    ],
    fuentes: [
        { nombre: 'Guía BTS/NICE/SIGN: asma aguda en adultos', url: 'https://rightdecisions.scot.nhs.uk/asthma-pathway-bts-nice-sign-sign-244/managing-acute-asthma/management-of-acute-asthma-in-adults/acute-asthma-in-adults' },
        { nombre: 'Manual MSD: tratamiento de las crisis de asma', url: 'https://www.msdmanuals.com/es/professional/trastornos-pulmonares/asma-y-trastornos-relacionados/tratamiento-de-las-exacerbaciones-agudas-del-asma' }
    ]
};
