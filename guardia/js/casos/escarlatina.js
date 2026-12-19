/** Escarlatina. Infecciosas, 4º curso. El estreptococo de siempre, con una toxina que pinta la piel. */
import { fase, bien, mal, caso, MSD } from './breve.js';

const fiebre = { vida: 6, hechos: ['antitermico'], texto: 'Le baja la fiebre y pide agua.', nota: bien('fiebre') };

export default caso({
    id: 'escarlatina', asignatura: 'Infecciosas', nombre: 'Leire', edad: 6, sexo: 'm', triaje: 4, dificultad: 3,
    llegada: 'Viene con su abuela. Fiebre desde ayer, y esta mañana ha amanecido llena de puntitos rojos.',
    saludo: 'La abuela dice que parezco una fresa.',
    avatar: { complexion: 'delgado', piel: 1, pelo: { estilo: 'coleta', color: '#a5622f' }, ojos: '#5b7488' },
    familiar: { nombre: 'Su abuela', avatar: { sexo: 'm', edad: 67, complexion: 'robusto', piel: 1, pelo: { estilo: 'rizado', color: '#c3c6cb' }, gafas: true, ropa: { color: '#8c5fa8' } } },

    vida: 86, tiempoIdeal: 14, diagnostico: 'escarlatina',
    fases: [
        fase(null, 0, [118, 100, 62, 99, 22, 39], [158, 84, 48, 94, 36, 40]),
        fase('antitermico', 0, [100, 100, 62, 99, 20, 37.5], [146, 84, 48, 94, 33, 39])
    ],
    apariencia: [{ expresion: 'dolor', rubor: 0.75, sarpullido: true, ganglios: true }, { si: 'antitermico', expresion: 'neutro', rubor: 0.5 }, { si: 'antitermico amoxicilina', expresion: 'alivio', rubor: 0.4 }],

    preguntas: {
        motivo: { texto: 'Me duele la garganta y me pica la barriga.' },
        inicio: { texto: 'Su abuela: «Ayer, la garganta y la fiebre. Los granitos, esta mañana: empezaron en el pecho».', nota: bien('orden') },
        dolor: { texto: 'Al tragar. Y la cabeza un poco.' },
        otros: { texto: 'Su abuela: «Treinta y nueve de fiebre. Ni tos ni mocos, y ha vomitado una vez».', nota: bien('orden') },
        alergias: { texto: 'Su abuela: «A ninguna medicina. Amoxicilina ya ha tomado».', nota: bien('alergias') },
        medicacion: { texto: 'Su abuela: «Nada. Esto no le ha salido por ninguna pastilla».' },
        familia: { texto: 'Su abuela: «En el cole hay dos niños con lo mismo».' }
    },
    exploracion: {
        inspeccion: { texto: 'Mejillas muy rojas, y blanca alrededor de la boca. Está atenta y bebe.' },
        garganta: { texto: 'Amígdalas rojas con placas. La lengua está roja y con granitos, como una fresa.', imagen: { tipo: 'garganta', placas: true }, nota: bien('lengua') },
        piel: { texto: 'Puntitos rojos en el tronco y en los pliegues. Son ásperos, como papel de lija, y al apretar se borran.', nota: bien('piel') },
        cuello: { texto: 'Ganglios dolorosos en la parte anterior. Dobla el cuello sin problema.' },
        neuro: { texto: 'Despierta y charlatana. Ninguna alteración.' }
    },
    pruebas: {
        estrepto: { texto: 'Positivo para estreptococo del grupo A.', imagen: { tipo: 'test', positivo: true, nombre: 'Estreptococo A' }, hechos: ['test'], nota: bien('test') }
    },
    tratamientos: {
        amoxicilina: [
            { si: 'amoxicilina', texto: 'Ya la tiene recetada.' },
            { vida: 6, hechos: ['amoxicilina'], texto: 'Primera dosis. Su abuela apunta en la nevera los diez días, uno por uno.', nota: bien('amoxicilina') }
        ],
        paracetamolO: fiebre,
        ibuprofeno: fiebre,
        consejos: { texto: 'En casa al menos 24 horas desde la primera dosis. Y los diez días enteros, aunque mejore antes.' },
        aas: { vida: -15, texto: 'Su abuela te quita la pastilla: «Eso a los niños no».', nota: mal('aas', 120, 'Aspirina en una niña con fiebre: se evita por el riesgo de síndrome de Reye.') },
        corticoide: { texto: 'Los granitos siguen igual.', nota: mal('corticoide', 60, 'Corticoide intravenoso: no trata la infección ni cambia el exantema.') },
        crema: { texto: 'Se pringa. La causa está en la garganta, no en la piel.', nota: mal('crema', 30, 'Crema de corticoide: el exantema lo hace una toxina y se va solo.') }
    },
    claves: [['orden', 50, 'Preguntar cómo empezó y por la fiebre'], ['lengua', 60, 'Mirar la garganta y la lengua'], ['piel', 90, 'Tocar el exantema, no solo verlo'], ['test', 60, 'Confirmar el estreptococo'], ['alergias', 40, 'Preguntar por alergias antes de recetar'], ['amoxicilina', 110, 'Amoxicilina durante diez días'], ['fiebre', 30, 'Bajar la fiebre']],
    diagnosticos: [['escarlatina', 'Escarlatina'], ['estreptococo', 'Faringoamigdalitis por estreptococo'], ['virica', 'Faringitis vírica'], ['sarampion', 'Sarampión'], ['urticaria', 'Urticaria'], ['meningococo', 'Sepsis meningocócica'], ['mono', 'Mononucleosis infecciosa']],
    destinos: {
        alta: { bien: true, si: 'amoxicilina', texto: 'A casa con el antibiótico, y sin cole hasta pasadas 24 horas de tratamiento.', mal: 'Se va sin el antibiótico: puede complicarse y contagia más días.' },
        observacion: { mal: 'Bebe, está atenta y tiene buen color: puede tratarse en casa.' },
        planta: { mal: 'No hay ninguna complicación que vigilar en el hospital.' }
    },
    explicacion: [
        'Dolor de garganta y fiebre, y al día siguiente un exantema áspero que se borra al apretar. Con la lengua de fresa y la palidez alrededor de la boca, es casi una firma.',
        'La causa es el mismo estreptococo de las anginas. La diferencia es una toxina que enrojece la piel.',
        'Amoxicilina o penicilina diez días. Puede volver al colegio pasadas 24 horas desde la primera dosis si está bien.',
        'Cuidado con las manchas que NO se borran al apretar: esas son petequias y obligan a pensar en el meningococo.'
    ],
    fuentes: [['UKHSA: escarlatina', 'https://www.gov.uk/government/publications/scarlet-fever-symptoms-diagnosis-treatment/scarlet-fever-factsheet'], ['Manual MSD: infecciones estreptocócicas', MSD + 'enfermedades-infecciosas/cocos-grampositivos/infecciones-estreptoc%C3%B3cicas']],
    pistas: { 'preguntas.motivo': 'garganta', 'preguntas.inicio': 'garganta fiebre exantema', 'preguntas.otros': 'fiebre sin-tos', 'preguntas.familia': 'contagio', 'exploracion.garganta': 'placas lengua-fresa', 'exploracion.piel': 'exantema aspero', 'exploracion.cuello': 'ganglios-delante cuello-blando', 'exploracion.neuro': 'neuro-ok', 'pruebas.estrepto': 'estrepto-si' }
});
