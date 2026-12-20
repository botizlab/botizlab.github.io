/**
 * Qué se ha descubierto del paciente y qué podría ser, con lo del manual.
 *
 * Solo cuenta lo que se ha preguntado, explorado o pedido de verdad. Cada caso
 * trae sus `pistas`: 'tipo.acción' o 'tipo.acción.opción' → hallazgos. Si la
 * respuesta cambia según el momento, es una lista, una por regla.
 */
import { ENFERMEDADES, NOMBRE } from './manual.js';
import { nuevaPartida, constantes } from './motor.js';

/** Los pacientes que se escribieron antes que el manual. */
export const PISTAS = {
    'faringitis-estreptococo': {
        'preguntas.motivo': 'garganta', 'preguntas.dolor': 'garganta', 'preguntas.otros': 'fiebre sin-tos', 'preguntas.familia': 'contagio',
        'exploracion.garganta': 'placas', 'exploracion.cuello': 'ganglios-delante cuello-blando', 'exploracion.piel': 'piel-ok', 'pruebas.estrepto': 'estrepto-si'
    },
    cistitis: {
        'preguntas.motivo': 'escozor', 'preguntas.dolor': 'dolor-bajo', 'preguntas.otros': 'sin-fiebre', 'exploracion.abdomen': 'dolor-bajo',
        'exploracion.renal': 'renal-ok', 'pruebas.orina': 'orina-bacterias'
    },
    'neumonia-leve': {
        'preguntas.motivo': 'tos fiebre', 'preguntas.inicio': 'dias subito', 'preguntas.dolor': 'pleuritico', 'preguntas.otros': 'fiebre esputo tos',
        'exploracion.pulmon': 'crepitantes', 'exploracion.percusion': 'matidez', 'exploracion.neuro': 'neuro-ok', 'pruebas.rx.torax': 'placa-neumonia'
    },
    'neumotorax-tension': {
        'preguntas.motivo': ['ahogo', ''], 'preguntas.inicio': 'subito', 'preguntas.dolor': 'pleuritico', 'preguntas.otros': 'sin-tos', 'preguntas.antecedentes': 'intermitente', 'preguntas.habitos': 'tabaco',
        'exploracion.pulmon': ['abolido', 'menos-aire', ''], 'exploracion.percusion': ['timpanismo', ''], 'exploracion.cuello': ['yugulares traquea', ''],
        'pruebas.rx.torax': 'placa-neumotorax', 'pruebas.eco.pulmon': 'placa-neumotorax', 'pruebas.tc.torax': 'placa-neumotorax'
    },
    'crisis-asmatica': {
        'preguntas.motivo': 'asma ahogo', 'preguntas.inicio': 'dias mocos', 'preguntas.otros': 'tos mocos', 'preguntas.antecedentes': 'asma', 'preguntas.medicacion': 'asma',
        'exploracion.inspeccion': 'ahogo', 'exploracion.pulmon': 'sibilancias', 'exploracion.percusion': 'timpanismo2', 'pruebas.rx.torax': 'placa-ok'
    },
    'infarto-st': {
        'preguntas.motivo': 'opresivo', 'preguntas.inicio': 'subito', 'preguntas.dolor': 'opresivo irradiado', 'preguntas.otros': 'vomitos', 'preguntas.antecedentes': 'tension-cronica', 'preguntas.habitos': 'tabaco',
        'exploracion.pulmon': 'pulmon-limpio', 'exploracion.corazon': 'corazon-ok', 'exploracion.cuello': 'cuello-normal', 'exploracion.piernas': 'piernas-ok',
        'pruebas.ecg': 'ecg-st', 'pruebas.rx.torax': 'placa-ok'
    },
    'ectopico-roto': {
        'preguntas.motivo': 'mareo dolor-bajo', 'preguntas.inicio': 'subito', 'preguntas.dolor': 'dolor-lado hombro', 'preguntas.otros': 'sangrado', 'preguntas.medicacion': 'pildora', 'preguntas.embarazo': 'retraso',
        'exploracion.abdomen': 'peritoneo dolor-lado', 'pruebas.gestacion': 'embarazo', 'pruebas.eco.abdomen': 'liquido-libre', 'pruebas.eco.utero': 'utero-vacio liquido-libre',
        'pruebas.analitica': 'anemia', 'pruebas.tc.abdomen': 'liquido-libre'
    },
    'embolia-pulmonar': {
        'preguntas.motivo': 'ahogo', 'preguntas.inicio': 'subito', 'preguntas.dolor': 'pleuritico', 'preguntas.otros': 'tos', 'preguntas.antecedentes': 'inmovil', 'preguntas.medicacion': 'pildora', 'preguntas.viajes': 'inmovil',
        'exploracion.pulmon': 'pulmon-limpio', 'exploracion.cuello': 'cuello-normal', 'exploracion.piernas': 'pantorrilla',
        'pruebas.tc.torax': 'trombo-pulmon', 'pruebas.rx.torax': 'placa-ok', 'pruebas.eco.piernas': 'trombo-pierna', 'pruebas.gestacion': 'no-embarazo'
    },
    'meningitis-bacteriana': {
        'preguntas.motivo': 'cefalea', 'preguntas.inicio': 'subito', 'preguntas.dolor': 'cefalea luz', 'preguntas.otros': 'fiebre vomitos', 'preguntas.antecedentes': 'oido',
        'exploracion.inspeccion': 'confusion', 'exploracion.cuello': 'rigidez', 'exploracion.neuro': 'confusion', 'exploracion.piel': 'piel-ok', 'exploracion.garganta': 'oido',
        'pruebas.lumbar': 'lcr-bacteria', 'pruebas.rx.torax': 'placa-ok'
    },
    'monoxido-carbono': {
        'preguntas.motivo': 'cefalea mareo', 'preguntas.inicio': 'fuera-mejor', 'preguntas.dolor': 'cefalea', 'preguntas.otros': 'varios sin-fiebre', 'preguntas.habitos': 'brasero',
        'exploracion.inspeccion': 'vomitos', 'exploracion.neuro': 'neuro-ok', 'exploracion.cuello': 'cuello-blando', 'exploracion.pulmon': 'pulmon-limpio',
        'pruebas.gasometria': 'cohb', 'pruebas.ecg': 'ecg-sin-st', 'pruebas.rx.torax': 'placa-ok'
    },
    'neutropenia-febril': {
        'preguntas.motivo': 'fiebre', 'preguntas.dolor': 'garganta llagas', 'preguntas.otros': 'sin-tos', 'preguntas.antecedentes': 'quimio', 'preguntas.medicacion': 'quimio',
        'exploracion.garganta': 'llagas', 'exploracion.pulmon': 'pulmon-limpio', 'exploracion.piel': 'piel-ok', 'exploracion.renal': 'renal-ok',
        'pruebas.analitica': 'neutrofilos', 'pruebas.rx.torax': 'placa-ok'
    }
};

/** Lo que se aprende cuando la respuesta es la normal del catálogo. */
const NORMALES = {
    'exploracion.pulmon': 'pulmon-limpio', 'exploracion.renal': 'renal-ok', 'exploracion.piel': 'piel-ok', 'exploracion.piernas': 'piernas-ok', 'exploracion.cuello': 'cuello-normal cuello-blando',
    'exploracion.neuro': 'neuro-ok', 'exploracion.corazon': 'corazon-ok', 'pruebas.ecg': 'ecg-ok', 'pruebas.rx.torax': 'placa-ok', 'pruebas.estrepto': 'estrepto-no', 'pruebas.gestacion': 'no-embarazo',
    'pruebas.troponina': 'troponina-no', 'pruebas.glucemia': 'azucar-ok', 'pruebas.orina': 'orina-ok', 'pruebas.eco.piernas': 'venas-ok',
    'pruebas.gripe': 'gripe-no', 'pruebas.frotis': 'frotis-ok', 'pruebas.analitica': 'analitica-ok'
};

/** Lo que se ve en el monitor nada más llegar. En la infancia, los límites cambian. */
export function alLlegar(caso) {
    const c = constantes(nuevaPartida(caso)), peque = caso.edad < 12;
    return [
        c.temp >= 37.8 ? 'fiebre' : c.temp <= 37.4 && 'sin-fiebre',
        c.fc > (peque ? 125 : 100) && 'taquicardia', c.fc < 52 && 'pulso-lento',
        c.tas < (peque ? 80 : 90) && 'hipotension', c.tas >= 160 && 'hipertension',
        c.sat < 92 && 'sat-baja', c.fr > (peque ? 28 : 22) && 'respira-rapido'
    ].filter(Boolean);
}

/** Los hallazgos de una acción ya hecha. `n` es qué regla del caso contestó, o -1. */
export function hallazgosDe(caso, { tipo, id, opcion, n }) {
    const clave = `${tipo}.${id}`, conZona = opcion ? `${clave}.${opcion}` : clave;
    if (n < 0) return (NORMALES[conZona] || '').split(' ').filter(Boolean);
    const p = caso.pistas?.[conZona] ?? caso.pistas?.[clave] ?? '';
    return (Array.isArray(p) ? p[n] ?? '' : p).split(' ').filter(Boolean);
}

/** Todo lo descubierto, sin repetir y en el orden en que apareció. */
export const descubierto = (e) => [...new Set([...alLlegar(e.caso), ...e.registro.flatMap((r) => hallazgosDe(e.caso, r))])];

const POR_ID = new Map(ENFERMEDADES.flatMap((x) => x.ids.map((id) => [id, x])));
export const enfermedad = (id) => POR_ID.get(id);

/**
 * Ordena las posibilidades. `opciones` son los diagnósticos del caso, o todas
 * las del manual si se mira fuera de la consulta. `encaja` va de 0 a 1 y
 * `pega`, de mucho a nada, es lo que se enseña.
 */
export function posibles(hallazgos, opciones) {
    const tiene = new Set(hallazgos);
    const lista = opciones.map(({ id, nombre }) => {
        const x = POR_ID.get(id);
        const favor = Object.keys(x?.si || {}).filter((h) => tiene.has(h)).sort((a, b) => x.si[b] - x.si[a]);
        const contra = Object.keys(x?.no || {}).filter((h) => tiene.has(h)).sort((a, b) => x.no[b] - x.no[a]);
        const puntos = favor.reduce((s, h) => s + x.si[h], 0) - contra.reduce((s, h) => s + x.no[h], 0);
        return { id, nombre, favor, contra, puntos };
    }).sort((a, b) => b.puntos - a.puntos || a.nombre.localeCompare(b.nombre, 'es'));
    const tope = Math.max(lista[0]?.puntos || 0, 6);
    for (const x of lista) {
        x.encaja = Math.max(0, x.puntos) / tope;
        x.pega = x.puntos <= -3 ? 'no' : x.encaja >= 0.75 ? 'mucho' : x.encaja >= 0.4 ? 'algo' : 'poco';
    }
    return lista;
}

export const nombres = (l) => l.map((h) => NOMBRE[h] || h);
