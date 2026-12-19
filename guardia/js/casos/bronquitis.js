/** Bronquitis aguda. Respiratorio, 4º curso. Parece la neumonía de antes, y lo difícil es no recetar. */
import { fase, bien, mal, reg, caso, MSD } from './breve.js';

const alivio = { vida: 5, hechos: ['alivio'], texto: 'Le quita el dolor de cuerpo.', nota: bien('alivio') };

export default caso({
    id: 'bronquitis-aguda', asignatura: 'Respiratorio', nombre: 'Óscar', edad: 34, sexo: 'h', triaje: 5, dificultad: 3,
    llegada: 'Seis días tosiendo. Viene a por «el antibiótico ese que le fue tan bien a mi cuñado».',
    saludo: 'Cof, cof. Con una receta me apaño, ¿eh?',
    avatar: { complexion: 'medio', piel: 2, pelo: { estilo: 'degradado', color: '#33241b' }, barba: 'llena', ropa: { color: '#3d6f8f' } },

    vida: 90, tiempoIdeal: 10, diagnostico: 'bronquitis',
    fases: [fase(null, 0, [80, 124, 78, 98, 16, 37.3], [126, 92, 54, 90, 30, 38.6])],
    apariencia: [{ expresion: 'neutro', rubor: 0.1 }, { si: 'alivio consejos', expresion: 'alivio' }],

    preguntas: {
        motivo: { texto: 'La tos, que no me deja dormir. Y mi mujer tampoco duerme, claro.' },
        inicio: { texto: 'Seis días. Empezó como un catarro, con mocos, y se me ha bajado al pecho.', nota: bien('tiempo') },
        dolor: { texto: 'Me escuece aquí en medio, de tanto toser.' },
        otros: { texto: 'Echo moco verde. Fiebre no he tenido, y subo las escaleras sin ahogarme.', nota: bien('sintomas') },
        antecedentes: { texto: 'Nada. Ni asma ni nada de pulmón.' },
        habitos: { texto: 'No fumo. El moco verde, entonces, ¿de qué es?' },
        alergias: { texto: 'A nada.' }
    },
    exploracion: {
        inspeccion: { texto: 'Buen color. Habla sin pararse a respirar.', nota: bien('gravedad') },
        pulmon: { texto: 'Algún ronquido suelto que se mueve al toser. Ni crepitantes ni zonas apagadas.', nota: bien('auscultar') },
        percusion: { texto: 'Suena igual en los dos lados.' },
        garganta: { texto: 'Algo roja, sin placas.' }
    },
    pruebas: {
        rx: { opcion: 'torax', texto: 'Pulmones limpios.', imagen: { tipo: 'torax' }, nota: reg('rx', 25, 'Radiografía: sin fiebre, sin ahogo y sin crepitantes no hacía falta. Se pide si hay sospecha de neumonía.') },
        analitica: { texto: 'Normal.', nota: reg('analitica', 15, 'Analítica: no iba a cambiar el tratamiento.') }
    },
    tratamientos: {
        consejos: { vida: 4, hechos: ['consejos'], texto: 'Le explicas que es un virus, que la tos dura dos o tres semanas y que el color del moco no dice nada. Si aparece fiebre alta o ahogo, que vuelva.', nota: bien('consejos') },
        paracetamolO: alivio,
        ibuprofeno: alivio,
        amoxicilina: { texto: 'Se va feliz con su caja. Tardará lo mismo en curarse.', nota: mal('amoxicilina', 110, 'Antibiótico en una bronquitis aguda de una persona sana: casi siempre es un virus. Que el moco sea verde no lo cambia.') },
        antibiotico: { texto: 'Una vía, por una tos.', nota: mal('iv', 130, 'Antibiótico intravenoso por una bronquitis vírica.') },
        salbutamol: { vida: -3, texto: 'Le tiemblan las manos. La tos sigue.', nota: mal('salbutamol', 50, 'Salbutamol: sin asma ni EPOC, no se recomienda para la tos de una bronquitis.') },
        corticoide: { texto: 'La tos sigue.', nota: mal('corticoide', 60, 'Corticoide: no se recomienda en la bronquitis aguda de alguien sano.') }
    },
    claves: [['tiempo', 40, 'Preguntar desde cuándo'], ['sintomas', 70, 'Preguntar por la fiebre y el ahogo'], ['gravedad', 40, 'Valorar el aspecto general'], ['auscultar', 80, 'Auscultar los pulmones'], ['alivio', 30, 'Aliviar las molestias'], ['consejos', 120, 'Explicar cuánto dura y cuándo volver']],
    diagnosticos: [['bronquitis', 'Bronquitis aguda'], ['neumonia', 'Neumonía'], ['gripe', 'Gripe'], ['asma', 'Crisis asmática'], ['tuberculosis', 'Tuberculosis'], ['tep', 'Embolia pulmonar']],
    destinos: {
        alta: { bien: true, si: 'consejos', texto: 'A casa, sin antibiótico y sabiendo por qué. Eso también es tratar.', mal: 'Se va sin que nadie le explique nada. Mañana estará en otra consulta pidiendo lo mismo.' },
        observacion: { mal: 'Respira bien y satura 98 %: no hay nada que observar.' },
        planta: { mal: 'No hay ningún motivo para ingresarlo.' }
    },
    explicacion: [
        'Tos tras un catarro, sin fiebre alta, sin ahogo y con los pulmones sin crepitantes: es una bronquitis, y casi siempre la causa un virus.',
        'El moco verde no distingue entre virus y bacterias. Lo que hace pensar en neumonía es la fiebre alta, respirar rápido, saturar mal o los crepitantes en un punto.',
        'La tos se va en un par de semanas en la mayoría, y a veces dura hasta ocho. Si lo sabe, no volverá a los tres días pidiendo otro antibiótico.'
    ],
    fuentes: [
        ['NICE NG120: tos aguda', 'https://www.nice.org.uk/guidance/ng120/chapter/Recommendations'],
        ['Manual MSD: bronquitis aguda', MSD + 'trastornos-pulmonares/bronquitis-aguda/bronquitis-aguda'],
        ['AAFP: bronquitis aguda', 'https://www.aafp.org/pubs/afp/issues/2016/1001/p560.html']
    ],
    pistas: { 'preguntas.motivo': 'tos', 'preguntas.inicio': 'dias mocos tos', 'preguntas.otros': 'esputo sin-ahogo', 'exploracion.pulmon': 'ronquidos', 'exploracion.garganta': 'sin-placas', 'pruebas.rx.torax': 'placa-ok' }
});
