/** Anafilaxia. Urgencias e inmunología, 4º curso. Primero la adrenalina; todo lo demás puede esperar. */
import { fase, bien, mal, reg, caso, MSD } from './breve.js';

const segundaLinea = (nombre, id) => [
    { si: '!adrenalina', vida: -4, texto: 'Se lo pones. Mientras, sigue cerrándosele la garganta.', nota: mal(`${id}-antes`, 70, `${nombre} antes que la adrenalina: tarda en hacer efecto y no salva la vida.`) },
    { texto: 'Ayuda con los picores.', nota: reg(id, 0, `${nombre}: de segunda línea, y siempre después de la adrenalina.`) }
];

export default caso({
    id: 'anafilaxia', asignatura: 'Inmunología', nombre: 'Noelia', edad: 19, sexo: 'm', triaje: 1, dificultad: 5,
    llegada: 'La traen de una cena. Diez minutos después del postre se ha llenado de ronchas y le falta el aire.',
    saludo: 'Se me… cierra… la garganta…',
    avatar: { complexion: 'medio', piel: 2, pelo: { estilo: 'mono', color: '#7a4a28' }, ojos: '#6b4630', ropa: { color: '#c2536b' } },

    vida: 60, tiempoIdeal: 13, diagnostico: 'anafilaxia',
    fases: [
        fase(null, 3, [124, 88, 50, 91, 28, 36.6], [158, 50, 28, 70, 42, 36.2]),
        fase('adrenalina', -0.8, [108, 112, 66, 97, 19, 36.6], [140, 78, 44, 88, 30, 36.4])
    ],
    apariencia: [
        { expresion: 'miedo', rubor: 0.8, sarpullido: true, sudor: true }, { si: 'vida<40', expresion: 'grave', cianosis: 0.35 },
        { si: 'adrenalina', expresion: 'neutro', rubor: 0.3, sudor: false, cianosis: 0 }, { si: 'adrenalina vida>78', expresion: 'alivio', sarpullido: false },
        { si: 'oxigeno', mascarilla: true }, { si: 'via', via: true }
    ],

    preguntas: {
        motivo: [{ si: '!adrenalina', texto: 'Me pica todo… y no me entra el aire…' }, { texto: 'Ya respiro. Me tiembla todo, pero respiro.' }],
        inicio: [{ si: '!adrenalina', texto: 'El postre… llevaba nueces… Diez minutos…', nota: bien('causa') }, { texto: 'Fue el postre: llevaba nueces. A los diez minutos empezó todo.', nota: bien('causa') }],
        dolor: { texto: 'Me duele la barriga. Retortijones.' },
        otros: { texto: 'Se me ha ido la vista al levantarme… He vomitado.' },
        alergias: { texto: 'A las nueces… Nunca me había pasado así de fuerte.', nota: bien('causa') },
        antecedentes: { texto: 'Asma, de pequeña.' }
    },
    exploracion: {
        inspeccion: { texto: 'Labios hinchados, voz ronca y mucha angustia.' },
        piel: { texto: 'Ronchas por todo el cuerpo, que pican y cambian de sitio.', nota: bien('piel') },
        pulmon: [{ si: '!adrenalina', texto: 'Sibilancias en los dos lados.', nota: bien('pulmon') }, { texto: 'Queda algún pitido suelto.', nota: bien('pulmon') }],
        garganta: { texto: 'Úvula hinchada. Todavía pasa el aire.' },
        corazon: { texto: 'Tonos muy rápidos, sin soplos.' }
    },
    pruebas: {
        gasometria: { texto: 'pO₂ algo baja. Nada que cambie lo que hay que hacer.', nota: reg('gasometria', 15, 'Gasometría: el diagnóstico es de vista. Primero, la adrenalina.') },
        ecg: { texto: 'Taquicardia sinusal.', imagen: { tipo: 'ecg' }, nota: reg('ecg', 0, 'Electrocardiograma: bien como vigilancia.') }
    },
    tratamientos: {
        adrenalina: [
            { si: 'adrenalina', vida: 6, texto: 'Segunda dosis, a los cinco minutos de la primera. Termina de abrirse.' },
            { vida: 24, hechos: ['adrenalina'], texto: 'Medio miligramo en el muslo. En un par de minutos se le abre la garganta.', nota: bien('adrenalina') }
        ],
        tumbar: { vida: 4, texto: 'Tumbada y con las piernas en alto. La tensión lo agradece.', nota: bien('tumbar') },
        oxigeno: { vida: 4, hechos: ['oxigeno'], texto: 'Con mascarilla reservorio. Satura mejor.', nota: bien('oxigeno') },
        suero: { vida: 5, hechos: ['via', 'suero'], texto: 'Un litro deprisa. La tensión sube.', nota: bien('suero') },
        salbutamol: [
            { si: '!adrenalina', vida: 1, texto: 'Pita algo menos. La tensión sigue por los suelos.', nota: mal('salbutamol-antes', 50, 'Salbutamol antes que la adrenalina: abre el bronquio, pero no sube la tensión ni deshincha la garganta.') },
            { vida: 2, texto: 'Se van los últimos pitidos.', nota: reg('salbutamol', 0, 'Salbutamol: buen añadido si siguen los pitidos tras la adrenalina.') }
        ],
        antihistaminico: segundaLinea('Antihistamínico', 'antihistaminico'),
        corticoide: segundaLinea('Corticoide', 'corticoide').map((r) => ({ ...r, hechos: ['via'] })),
        ansiolitico: { vida: -14, texto: 'Se le cierran los ojos. La garganta, también.', nota: mal('ansiolitico', 110, 'Benzodiacepina: no es ansiedad, es que no le entra el aire.') }
    },
    claves: [['causa', 40, 'Preguntar qué ha comido o tocado'], ['piel', 30, 'Mirar la piel'], ['pulmon', 30, 'Auscultar los pulmones'], ['adrenalina', 200, 'Adrenalina intramuscular en el muslo'], ['tumbar', 40, 'Tumbarla con las piernas en alto'], ['oxigeno', 40, 'Poner oxígeno'], ['suero', 50, 'Pasar suero deprisa']],
    diagnosticos: [['anafilaxia', 'Anafilaxia'], ['asma', 'Crisis asmática'], ['urticaria', 'Urticaria'], ['ansiedad', 'Crisis de ansiedad'], ['vasovagal', 'Síncope vasovagal'], ['escarlatina', 'Escarlatina']],
    destinos: {
        observacion: { bien: true, si: 'adrenalina', texto: 'Se queda varias horas por si vuelve. Después, a casa con dos autoinyectores de adrenalina y cita con alergología.', mal: 'Observar una anafilaxia sin adrenalina es mirar cómo se cierra.' },
        uci: { bien: true, si: 'adrenalina', texto: 'La vigilan de cerca. Con lo bien que ha respondido, habría bastado con observación.', mal: 'No llega a la UCI sin adrenalina.' },
        planta: { mal: 'Necesita vigilancia estrecha unas horas, no una habitación en planta.' },
        alta: { mal: 'Puede repetir horas después sin volver a comer nueces. Hay que vigilarla.' }
    },
    explicacion: [
        'Ronchas más falta de aire o tensión baja, minutos después de comer algo: es anafilaxia. El diagnóstico es clínico y no espera a ninguna prueba.',
        'Adrenalina intramuscular en la cara externa del muslo, hasta medio miligramo, y se repite a los cinco o quince minutos si no mejora. Es lo único que salva la vida.',
        'Los antihistamínicos alivian el picor y los corticoides no han demostrado evitar la recaída. Van después, nunca en lugar de la adrenalina.',
        'Puede haber una segunda reacción horas más tarde. Por eso se observa, y se va a casa con autoinyector y sabiendo usarlo.'
    ],
    fuentes: [
        ['Manual MSD: anafilaxia', MSD + 'inmunolog%C3%ADa-y-trastornos-al%C3%A9rgicos/enfermedades-al%C3%A9rgicas-autoinmunitarias-y-otros-trastornos-por-hipersensibilidad/anafilaxia'],
        ['Osakidetza: anafilaxia', 'https://www.osakidetza.euskadi.eus/contenidos/informacion/gidep_epdt/es_def/adjuntos/GIDEP_Anafilaxia.pdf'],
        ['Clínica Universidad de Navarra: guía de actuación', 'https://www.cun.es/dam/cun/archivos/pdf/publicaciones-cun/urgencias/guia-actuacion-anafilaxia']
    ],
    pistas: { 'preguntas.motivo': 'ahogo', 'preguntas.inicio': 'subito alergeno', 'preguntas.otros': 'vomitos mareo', 'preguntas.alergias': 'alergeno', 'preguntas.antecedentes': 'asma', 'exploracion.piel': 'habones', 'exploracion.pulmon': 'sibilancias', 'exploracion.garganta': 'hinchazon', 'exploracion.inspeccion': 'hinchazon', 'pruebas.ecg': 'ecg-ok' }
});
