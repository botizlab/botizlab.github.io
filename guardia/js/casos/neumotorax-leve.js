/** Neumotórax espontáneo pequeño. Respiratorio, 4º curso. Aquí lo valiente es no pinchar. */
import { fase, bien, mal, reg, caso, MSD } from './breve.js';

const alivio = (via) => ({ vida: 4, hechos: ['analgesia', ...(via ? ['via'] : [])], texto: 'Le calma el pinchazo y respira hondo.', nota: bien('analgesia') });
const sano = { opcion: ['d2', 'd5'], vida: -18, texto: 'Pinchas el lado sano.', nota: mal('lado', 140, 'Has pinchado el lado sano.') };

export default caso({
    id: 'neumotorax-leve', asignatura: 'Respiratorio', nombre: 'Unai', edad: 24, sexo: 'h', triaje: 3, dificultad: 4,
    llegada: 'Un pinchazo en el costado izquierdo esta mañana, estudiando. Ha venido andando.',
    saludo: 'Igual es una tontería, pero me pincha al respirar.',
    avatar: { complexion: 'delgado', piel: 1, pelo: { estilo: 'revuelto', color: '#5c3d25' }, gafas: true, ropa: { color: '#c06a3f' } },

    vida: 90, tiempoIdeal: 20, diagnostico: 'neumotorax',
    fases: [fase(null, 0, [78, 122, 76, 97, 16, 36.6], [132, 88, 52, 84, 32, 36.5])],
    apariencia: [{ expresion: 'dolor' }, { si: 'via', via: true }, { si: 'analgesia', expresion: 'neutro' }, { si: 'analgesia consejos', expresion: 'alivio' }],

    preguntas: {
        motivo: { texto: 'Un pinchazo en el lado izquierdo, al coger aire.' },
        inicio: { texto: 'Hace tres horas, sentado. De golpe. Ni me he dado un golpe ni nada.', nota: bien('subito') },
        dolor: { texto: 'En el costado izquierdo. Si respiro flojito, casi no lo noto.' },
        otros: { texto: 'Ni tos ni fiebre. He subido tres pisos y no me he ahogado.', nota: bien('ahogo') },
        antecedentes: { texto: 'Nada. Nunca he tenido nada de pulmón.' },
        habitos: { texto: 'Fumo cuando salgo. O sea, los jueves. Y los viernes.' },
        viajes: { texto: 'Ni viajes ni escayolas. Bueno, vuelo el domingo. ¿Pasa algo?' }
    },
    exploracion: {
        inspeccion: { texto: 'Alto y delgado. Habla con normalidad y tiene buen color.' },
        pulmon: { texto: 'Entra algo menos de aire arriba, en el lado izquierdo. El resto suena bien.', nota: bien('auscultar') },
        percusion: { texto: 'Un poco más hueco arriba, a la izquierda.' },
        cuello: { texto: 'Venas normales y tráquea centrada: no hay tensión.', nota: bien('tension') },
        piernas: { texto: 'Ni hinchazón ni dolor.' }
    },
    pruebas: {
        rx: { opcion: 'torax', texto: 'Neumotórax izquierdo pequeño, arriba. El mediastino está en su sitio.', imagen: { tipo: 'torax', leve: true }, hechos: ['rx'], nota: bien('rx') },
        eco: { opcion: 'pulmon', texto: 'Arriba, a la izquierda, la pleura no desliza.', imagen: { tipo: 'eco', modo: 'barras' }, nota: reg('eco', 0, 'Ecografía pulmonar: rápida y sin radiación. Buena idea.') },
        ecg: { texto: 'Ritmo sinusal, normal.', imagen: { tipo: 'ecg' }, nota: reg('ecg', 0, 'Electrocardiograma: razonable en un dolor de pecho.') },
        tc: { opcion: 'torax', texto: 'Confirma lo que ya se veía en la placa.', nota: reg('tc', 40, 'TC de tórax: la placa bastaba, y un TC irradia muchísimo más.') },
        dimero: { texto: 'Negativo.', nota: reg('dimero', 10, 'Dímero D: la placa ya explicaba el dolor.') }
    },
    tratamientos: {
        paracetamolO: alivio(),
        ibuprofeno: alivio(),
        paracetamol: alivio(true),
        consejos: { vida: 4, hechos: ['consejos'], texto: 'Nada de aviones hasta que una placa confirme que se ha resuelto, y nada de buceo. Que deje el tabaco, y si se ahoga, al hospital sin esperar.', nota: bien('consejos') },
        oxigeno: { texto: 'Ya saturaba bien. No cambia nada.', nota: reg('oxigeno', 10, 'Oxígeno: con 97 % y sin ahogo, no lo necesitaba.') },
        aguja: [sano, { vida: -10, texto: 'Sale un poco de aire y mucho susto.', nota: mal('aguja', 100, 'Aguja en un neumotórax sin tensión ni ahogo: es para cuando la vida corre peligro.') }],
        drenaje: [sano, { vida: -12, texto: 'Un tubo en el pecho y varios días de ingreso, por algo que se iba a curar solo.', nota: mal('drenaje', 110, 'Drenaje en un neumotórax que casi no da síntomas: se puede observar, sea cual sea el tamaño.') }],
        ansiolitico: { texto: 'Le entra sueño. El pinchazo sigue.', nota: mal('ansiolitico', 60, 'Benzodiacepina para un dolor que tenía explicación en la placa.') }
    },
    claves: [['subito', 40, 'Preguntar cómo empezó'], ['ahogo', 60, 'Preguntar si le falta el aire'], ['auscultar', 50, 'Comparar los dos pulmones'], ['tension', 50, 'Descartar tensión mirando el cuello'], ['rx', 100, 'Radiografía de tórax'], ['analgesia', 40, 'Calmar el dolor'], ['consejos', 100, 'Explicar qué evitar y cuándo volver']],
    diagnosticos: [['neumotorax', 'Neumotórax sin tensión'], ['neumotorax-tension', 'Neumotórax a tensión'], ['tep', 'Embolia pulmonar'], ['pericarditis', 'Pericarditis aguda'], ['neumonia', 'Neumonía'], ['muscular', 'Dolor muscular'], ['ansiedad', 'Crisis de ansiedad']],
    destinos: {
        alta: { bien: true, si: 'rx consejos', texto: 'A casa, con otra placa en unos días y el vuelo cancelado.', mal: 'Se va sin saber qué tiene o qué no puede hacer. Y el domingo coge un avión.' },
        observacion: { bien: true, si: 'rx', texto: 'Se queda unas horas y se repite la placa. Igual de pequeño: a casa, con revisión.', mal: 'Observar, sí, pero sabiendo qué: falta una placa.' },
        planta: { mal: 'Casi no tiene síntomas: puede ir a casa con revisión.' }
    },
    explicacion: [
        'Joven, alto y delgado, con un dolor brusco al respirar: hay que buscar un neumotórax. La placa lo confirma.',
        'Lo que decide el tratamiento no es tanto el tamaño como la forma en que está él. Sin ahogo y con buenas constantes, se puede observar y repetir la placa.',
        'La aguja y el drenaje son para quien se ahoga o está a tensión. No se vuela hasta que se haya resuelto, y se desaconseja bucear.'
    ],
    fuentes: [['British Thoracic Society: guía de enfermedad pleural (2023)', 'https://thorax.bmj.com/content/78/11/1143'], ['Manual MSD: neumotórax', MSD + 'trastornos-pulmonares/trastornos-mediast%C3%ADnicos-y-pleurales/neumot%C3%B3rax']],
    pistas: { 'preguntas.motivo': 'pleuritico', 'preguntas.inicio': 'subito', 'preguntas.dolor': 'pleuritico', 'preguntas.otros': 'sin-ahogo sin-tos', 'exploracion.pulmon': 'menos-aire', 'exploracion.percusion': 'timpanismo', 'exploracion.cuello': 'cuello-normal', 'exploracion.piernas': 'piernas-ok', 'pruebas.rx.torax': 'placa-neumotorax', 'pruebas.eco.pulmon': 'placa-neumotorax', 'pruebas.ecg': 'ecg-ok', 'pruebas.tc.torax': 'placa-neumotorax' }
});
