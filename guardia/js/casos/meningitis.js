/**
 * Meningitis bacteriana. Enfermedades infecciosas, 4º curso.
 *
 * El orden es todo: hemocultivos, punción y antibiótico, dentro de la primera
 * hora. Un TC «por si acaso» sin signos de alarma solo retrasa el tratamiento.
 */
export default {
    id: 'meningitis-bacteriana',
    asignatura: 'Enfermedades infecciosas',
    nombre: 'Izan', edad: 22, sexo: 'h', triaje: 2, dificultad: 6,
    llegada: 'Fiebre y dolor de cabeza desde anoche. Su compañero de piso lo ve «raro, como ido».',
    saludo: 'Apaga la luz… por favor…',
    avatar: { complexion: 'medio', piel: 2, pelo: { estilo: 'degradado', color: '#241a18' }, barba: 'sombra' },
    familiar: { nombre: 'Su compañero', avatar: { sexo: 'h', edad: 23, complexion: 'delgado', piel: 4, pelo: { estilo: 'rizado', color: '#1f1a1a' }, ropa: { color: '#3d8f6b' } } },

    vida: 72, tiempoIdeal: 27, diagnostico: 'meningitis-b',
    fases: [
        { deterioro: 0.9, mejor: { fc: 108, tas: 118, tad: 70, sat: 97, fr: 20, temp: 39.2 }, peor: { fc: 146, tas: 74, tad: 40, sat: 88, fr: 34, temp: 40.1 } },
        { si: 'antibiotico', deterioro: 0.1, mejor: { fc: 98, tas: 120, tad: 72, sat: 97, fr: 18, temp: 38.5 }, peor: { fc: 138, tas: 80, tad: 44, sat: 89, fr: 32, temp: 39.8 } },
        { si: 'antibiotico corticoide', deterioro: -0.4, mejor: { fc: 92, tas: 120, tad: 72, sat: 98, fr: 17, temp: 38.1 }, peor: { fc: 132, tas: 84, tad: 48, sat: 90, fr: 30, temp: 39.6 } }
    ],
    apariencia: [
        { expresion: 'dolor', rubor: 0.4, sudor: true },
        { si: 'antibiotico', expresion: 'neutro', rubor: 0.25 },
        { si: 'vida<40', expresion: 'grave', rubor: 0, palidez: 0.5 },
        { si: 'oxigeno', mascarilla: true },
        { si: 'via', via: true }
    ],

    preguntas: {
        motivo: { texto: 'La cabeza… me va a estallar…' },
        inicio: { texto: 'Su compañero: «Anoche cenó bien. Esta mañana ya no se tenía en pie».' },
        dolor: { texto: 'Toda la cabeza… y la nuca. La luz me mata.' },
        otros: { texto: 'Su compañero: «Cuarenta de fiebre, y ha vomitado dos veces».', nota: { id: 'sintomas', tipo: 'bien' } },
        antecedentes: { texto: 'Su compañero: «Está sano. La semana pasada tuvo mucho dolor de oído».' },
        medicacion: { texto: 'Paracetamol… esta mañana.' },
        alergias: { texto: 'Su compañero: «A la penicilina no, que se la dieron el año pasado».', nota: { id: 'alergias', tipo: 'bien' } },
        viajes: { texto: 'Su compañero: «No hemos salido de Castellón».' }
    },
    exploracion: {
        inspeccion: { texto: 'Con fiebre, los ojos cerrados y pocas ganas de hablar. Contesta, pero se duerme.' },
        cuello: { texto: 'Nuca rígida: no puede llevar la barbilla al pecho.', nota: { id: 'nuca', tipo: 'bien' } },
        neuro: { texto: 'Glasgow 14: algo confuso. Pupilas iguales y reactivas. Mueve bien los dos lados, y no ha convulsionado.', nota: { id: 'alarma', tipo: 'bien' } },
        piel: { texto: 'Sin manchas. Has mirado también piernas y tronco.', nota: { id: 'piel', tipo: 'bien' } },
        garganta: { texto: 'El tímpano derecho está rojo y abombado.' }
    },
    pruebas: {
        hemocultivos: [
            { si: 'antibiotico', texto: 'Enviados, pero con el antibiótico ya dentro es más fácil que salgan negativos.',
              nota: { id: 'hemo-tarde', tipo: 'regular', puntos: -20, texto: 'Hemocultivos después del antibiótico: se sacan antes, siempre que no lo retrasen.' } },
            { minutos: 3, hechos: ['cultivos'], texto: 'Dos parejas de frascos, camino del laboratorio.', nota: { id: 'hemocultivos', tipo: 'bien' } }
        ],
        lumbar: [
            { si: 'antibiotico', hechos: ['lcr'], texto: 'Líquido turbio. 1.900 leucocitos, casi todos neutrófilos. Glucosa 21 mg/dl y proteínas 2,6 g/l. En el Gram ya no se ven bacterias.', imagen: { tipo: 'lcr', turbio: true }, nota: { id: 'lumbar', tipo: 'bien' } },
            { hechos: ['lcr'], texto: 'Líquido turbio. 1.900 leucocitos, casi todos neutrófilos. Glucosa 21 mg/dl y proteínas 2,6 g/l. En el Gram, diplococos grampositivos.', imagen: { tipo: 'lcr', turbio: true }, nota: { id: 'lumbar', tipo: 'bien' } }
        ],
        glucemia: { texto: '108 mg/dl. Te servirá para comparar con la del líquido cefalorraquídeo.', imagen: { tipo: 'glucometro', valor: 108 } },
        analitica: { texto: 'Leucocitos 21.000 y proteína C reactiva muy alta. Plaquetas y coagulación normales.',
                     nota: { id: 'analitica', tipo: 'regular', puntos: 0, texto: 'Analítica: útil, y se saca a la vez que los hemocultivos. No hay que esperarla.' } },
        gasometria: { texto: 'Lactato 2,6 mmol/l.', nota: { id: 'gaso', tipo: 'regular', puntos: 0, texto: 'Gasometría con lactato: ayuda a ver si la infección está afectando a todo el cuerpo.' } },
        tc: { opcion: 'craneo', texto: 'Normal. Media hora después, sigue sin antibiótico y está más dormido.',
              nota: { id: 'tc', tipo: 'mal', puntos: -110, texto: 'TC antes de la punción sin signos de alarma: no hacía falta. Y si la hace, primero hemocultivos y antibiótico.' } },
        rx: { opcion: 'torax', texto: 'Pulmones limpios.', imagen: { tipo: 'torax' }, nota: { id: 'rx', tipo: 'regular', puntos: -10, texto: 'Radiografía de tórax: no es la prioridad. Primero, punción y antibiótico.' } }
    },
    tratamientos: {
        antibiotico: [
            { si: 'antibiotico', texto: 'Ya lleva la primera dosis.' },
            { si: (e) => e.minuto <= 57, vida: 10, hechos: ['antibiotico', 'via'], texto: 'Cefalosporina de tercera generación en vena, dentro de la primera hora.', nota: { id: 'antibiotico', tipo: 'bien' } },
            { vida: 6, hechos: ['antibiotico', 'via'], texto: 'Primera dosis puesta, pero ha pasado más de una hora.',
              nota: { id: 'antibiotico-tarde', tipo: 'mal', puntos: -120, texto: 'Antibiótico pasada la primera hora. En una meningitis, cada retraso deja más secuelas.' } }
        ],
        corticoide: [
            { si: 'corticoide', texto: 'Ya lleva su dosis.' },
            { vida: 4, hechos: ['corticoide', 'via'], texto: 'Dexametasona, junto a la primera dosis de antibiótico.', nota: { id: 'corticoide', tipo: 'bien' } }
        ],
        paracetamol: { vida: 2, hechos: ['via'], texto: 'Le baja algo la fiebre y el dolor.' },
        paracetamolO: { texto: 'Lo vomita a los cinco minutos.' },
        morfina: { vida: -8, hechos: ['via'], texto: 'Le alivia, pero ya no sabes si está dormido por la morfina o por la infección.',
                   nota: { id: 'morfina', tipo: 'mal', puntos: -50, texto: 'Opioide en alguien confuso: no te deja ver si empeora.' } },
        ansiolitico: { vida: -12, texto: 'Se queda dormido y cuesta despertarlo.',
                       nota: { id: 'ansiolitico', tipo: 'mal', puntos: -80, texto: 'Benzodiacepina en alguien confuso y sin convulsiones: lo adormece y oculta cómo evoluciona.' } },
        suero: { vida: 2, hechos: ['via'], texto: 'Tenía la boca seca. La tensión se mantiene.' },
        oxigeno: { hechos: ['oxigeno'], texto: 'Saturaba bien. No nota diferencia.' },
        amoxicilina: { texto: 'La vomita.', nota: { id: 'amoxicilina', tipo: 'mal', puntos: -90, texto: 'Antibiótico por boca en una meningitis: no llega lo suficiente. Tiene que ir en vena.' } }
    },
    claves: [
        { id: 'sintomas', puntos: 20, texto: 'Preguntar por fiebre y vómitos' },
        { id: 'nuca', puntos: 50, texto: 'Buscar rigidez de nuca' },
        { id: 'alarma', puntos: 50, texto: 'Descartar signos de alarma antes de la punción' },
        { id: 'piel', puntos: 40, texto: 'Buscar manchas que no desaparecen al presionar' },
        { id: 'alergias', puntos: 20, texto: 'Preguntar por alergias a antibióticos' },
        { id: 'hemocultivos', puntos: 50, texto: 'Sacar hemocultivos antes del antibiótico' },
        { id: 'lumbar', puntos: 100, texto: 'Hacer una punción lumbar' },
        { id: 'antibiotico', puntos: 130, texto: 'Poner antibiótico en vena en la primera hora' },
        { id: 'corticoide', puntos: 40, texto: 'Dar dexametasona con la primera dosis' }
    ],
    diagnosticos: [
        { id: 'meningitis-b', nombre: 'Meningitis bacteriana' },
        { id: 'meningitis-v', nombre: 'Meningitis vírica' },
        { id: 'encefalitis', nombre: 'Encefalitis herpética' },
        { id: 'hsa', nombre: 'Hemorragia subaracnoidea' },
        { id: 'migrana', nombre: 'Migraña' },
        { id: 'gripe', nombre: 'Gripe' },
        { id: 'sinusitis', nombre: 'Sinusitis aguda' }
    ],
    destinos: {
        hemodinamica: { mal: 'No es una arteria del corazón lo que está cerrado.' },
        uci: { bien: true, si: 'antibiotico', texto: 'Ingresa en la UCI, con vigilancia neurológica y aislamiento el primer día.', mal: 'Sube a la UCI sin la primera dosis de antibiótico, y eso no podía esperar.' },
        planta: { bien: true, si: 'antibiotico', texto: 'Ingresa con aislamiento el primer día y controles muy seguidos. A la mínima, UCI.', mal: 'Sube a planta sin la primera dosis de antibiótico, y eso no podía esperar.' },
        observacion: { mal: 'Necesita ingresar: días de antibiótico en vena y mucha vigilancia.' },
        alta: { mal: 'Es una meningitis bacteriana. En casa puede morir en horas.' },
        quirofano: { mal: 'No hay nada que operar.' }
    },
    explicacion: [
        'Fiebre, dolor de cabeza, rigidez de nuca y confusión. No suelen estar los cuatro, pero con dos ya hay que pensarlo.',
        'Primero hemocultivos, después punción lumbar y antibiótico, todo en la primera hora. Si la punción se va a retrasar, el antibiótico no espera.',
        'El TC va antes de la punción solo con signos de alarma: un lado que no se mueve, una convulsión, pupilas anormales o un Glasgow muy bajo o que cae.',
        'Muchos neutrófilos, glucosa baja y proteínas altas apuntan a bacterias. La dexametasona ayuda sobre todo si es neumococo, y en la meningocócica no se da de rutina.',
        'Qué antibiótico se suma a la cefalosporina cambia según la guía y las resistencias de cada zona. El Manual MSD añade vancomicina y la guía NICE no lo hace siempre.'
    ],
    fuentes: [
        { nombre: 'NICE NG240: meningitis bacteriana', url: 'https://www.nice.org.uk/guidance/ng240/chapter/Recommendations' },
        { nombre: 'Manual MSD: meningitis bacteriana aguda', url: 'https://www.msdmanuals.com/es/professional/trastornos-neurol%C3%B3gicos/meningitis/meningitis-bacteriana-aguda' }
    ]
};
