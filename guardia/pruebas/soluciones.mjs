/** El camino bueno de los casos sin guía: [pasos, destino]. */
import { buscarAccion, viene } from '../js/catalogo.js';
const L = (texto) => texto.trim().split(/\s*\|\s*/).map((p) => {
    const [t, id, o] = p.split(' ');
    return [{ P: 'preguntas', X: 'exploracion', L: 'pruebas', T: 'tratamientos' }[t], id, o];
});

export const SOLUCIONES = {
    'faringitis-virica': [L('P motivo | P inicio | P otros | X garganta | X cuello | T paracetamolO | T consejos'), 'alta'],
    escarlatina: [L('P inicio | P otros | P alergias | X garganta | X piel | L estrepto | T amoxicilina | T paracetamolO'), 'alta'],
    'cistitis-embarazo': [L('P motivo | P otros | P embarazo | X renal | L orina | L urocultivo | T fosfomicina'), 'alta'],
    'bronquitis-aguda': [L('P inicio | P otros | X inspeccion | X pulmon | T paracetamolO | T consejos'), 'alta'],
    tuberculosis: [L('P inicio | P otros | P viajes | T aislar | X pulmon | L rx torax | L esputo | T antituberculosos'), 'planta'],
    'neumotorax-leve': [L('P inicio | P otros | X pulmon | X cuello | L rx torax | T paracetamolO | T consejos'), 'alta'],
    'epoc-agudizada': [L('T venturi | P antecedentes | P otros | X pulmon | T salbutamol | T ipratropio | T corticoide | T antibiotico | L gasometria | T vni'), 'planta'],
    anafilaxia: [L('X piel | T adrenalina | T tumbar | T oxigeno | T suero | P inicio | X pulmon'), 'observacion'],
    'edema-pulmon': [L('T oxigeno | X pulmon | T furosemida | T nitro | P inicio | P antecedentes | L ecg | L rx torax'), 'planta'],
    hiperpotasemia: [L('P antecedentes | P medicacion | L ecg | T calcio | T insulinaglucosa | T salbutamol | L analitica'), 'uci'],
    'torsion-ovario': [L('P inicio | P dolor | X abdomen | T morfina | L gestacion | L eco utero'), 'quirofano'],
    preeclampsia: [L('P dolor | P embarazo | T betabloqueante | X neuro | L orina | T magnesio | L analitica | L eco utero'), 'planta'],
    'diseccion-aorta': [L('P dolor | P antecedentes | X manos | X corazon | L ecg | T morfina | T betabloqueante | L tc torax'), 'quirofano'],
    'meningitis-bacteriana': [L('P otros | P alergias | X cuello | X neuro | X piel | L hemocultivos | L lumbar | T corticoide | T antibiotico'), 'planta'],
    'monoxido-carbono': [L('P otros | T oxigeno | X neuro | L gasometria | L ecg'), 'observacion'],
    'neutropenia-febril': [L('P antecedentes | P alergias | X garganta | L hemocultivos | T antibiotico | L analitica'), 'planta']
};

/** El camino bueno de cualquier caso: el suyo, el de la guía, o el del primero que tuvo lo mismo. */
export function solucion(c, casos = []) {
    if (c.sol) return [L(c.sol).filter(([tipo, id]) => viene(buscarAccion(tipo, id), c)), Object.keys(c.destinos).find((d) => c.destinos[d].bien)];
    if (SOLUCIONES[c.id]) return SOLUCIONES[c.id];
    if (c.guia) return [c.guia.filter((g) => g.haz).map((g) => g.haz), c.guia.at(-1).cerrar[1]];
    const b = casos.find((x) => x.id === c.base);
    const [pasos, destino] = b ? solucion(b, casos) : [];
    return b && [pasos.filter(([tipo, id]) => viene(buscarAccion(tipo, id), c)), destino];
}
