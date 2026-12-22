/** Exacerbación de EPOC. Respiratorio, 4º curso. Pita como un asma, pero con el oxígeno hay que ir con cuidado. */
import { fase, bien, mal, reg, caso, MSD } from './breve.js';

export default caso({
    id: 'epoc-agudizada', asignatura: 'Respiratorio', nombre: 'Fermín', edad: 71, sexo: 'h', triaje: 2, dificultad: 6,
    llegada: 'Lleva tres días ahogándose más de lo normal. Lo trae su hijo, con una bolsa llena de inhaladores.',
    saludo: 'Hoy… no me llega… ni con los tres…',
    avatar: { complexion: 'robusto', piel: 2, pelo: { estilo: 'coronilla', color: '#cfd2d6' }, barba: 'bigote', ropa: { color: '#7a6a58' } },
    familiar: { nombre: 'Su hijo', avatar: { sexo: 'h', edad: 44, complexion: 'medio', piel: 2, pelo: { estilo: 'rapado', color: '#3a2a20' }, ropa: { color: '#466a8f' } } },

    vida: 62, tiempoIdeal: 24, diagnostico: 'epoc',
    fases: [
        fase(null, 0.7, [106, 148, 86, 90, 25, 37.6], [142, 92, 54, 72, 40, 37.8]),
        fase('venturi', 0.3, [100, 142, 84, 92, 23, 37.6], [138, 92, 54, 84, 37, 37.8]),
        fase('venturi abierto', 0, [98, 138, 82, 92, 21, 37.6], [132, 94, 56, 86, 34, 37.8]),
        fase('vni', -0.8, [90, 134, 78, 92, 18, 37.4], [126, 96, 58, 87, 30, 37.6]),
        fase('oxigeno', 1.4, [98, 144, 84, 96, 13, 37.6], [130, 90, 52, 92, 7, 37.6])
    ],
    apariencia: [
        { expresion: 'dolor', cianosis: 0.35, sudor: true, yugular: false },
        { si: 'venturi', mascarilla: true, cianosis: 0.15 }, { si: 'abierto', expresion: 'neutro' },
        { si: 'vni', mascarilla: true, cianosis: 0, sudor: false, expresion: 'alivio' },
        { si: 'oxigeno', mascarilla: true, cianosis: 0, expresion: 'dormido' }, { si: 'via', via: true }
    ],

    preguntas: {
        motivo: { texto: 'El aire… Que no me llega.' },
        inicio: { texto: 'Su hijo: «Desde el lunes. Se constipó y ha ido a peor».' },
        otros: { texto: 'Su hijo: «Tose más que nunca, y lo que echa se ha vuelto verde. Antes era blanco».', nota: bien('esputo') },
        antecedentes: { texto: 'Su hijo: «EPOC, de hace diez años. El invierno pasado ya estuvo ingresado con una mascarilla que le apretaba».', nota: bien('antecedentes') },
        medicacion: { texto: 'Su hijo: «Tres inhaladores. Se los pone cuando se acuerda».' },
        habitos: { texto: 'Dos paquetes… cincuenta años… Hoy, ninguno. Que conste.' },
        alergias: { texto: 'Su hijo: «A nada».' }
    },
    exploracion: {
        inspeccion: { texto: 'Labios azulados. Sopla con los labios juntos y tira de los hombros para respirar. Contesta, pero está algo adormilado.' },
        pulmon: { texto: 'Sibilancias en los dos lados y poca entrada de aire, igual a derecha y a izquierda.', nota: bien('auscultar') },
        percusion: { texto: 'Hueco en los dos lados por igual.' },
        piernas: { texto: 'Sin edema. Las pantorrillas, normales.' },
        corazon: { texto: 'Tonos rápidos y apagados.' }
    },
    pruebas: {
        gasometria: [
            { si: 'vni', texto: 'pH 7,36 y pCO₂ 54 mmHg. La ventilación está funcionando.', nota: bien('gasometria') },
            { si: 'oxigeno', texto: 'pH 7,19 y pCO₂ 92 mmHg. Con tanto oxígeno retiene cada vez más CO₂.', hechos: ['gases'], nota: bien('gasometria') },
            { hechos: ['gases'], texto: 'pH 7,28, pCO₂ 68 mmHg y pO₂ 51 mmHg. Retiene CO₂ y la sangre está ácida.', nota: bien('gasometria') }
        ],
        rx: { opcion: 'torax', texto: 'Pulmones muy hinchados de aire. Ni neumonía ni neumotórax.', imagen: { tipo: 'torax' }, nota: reg('rx', 0, 'Radiografía: útil para descartar neumonía y neumotórax, sin retrasar el tratamiento.') },
        ecg: { texto: 'Taquicardia sinusal.', imagen: { tipo: 'ecg' }, nota: reg('ecg', 0, 'Electrocardiograma: razonable.') },
        analitica: { texto: 'Leucocitos algo altos. Función renal normal.', nota: reg('analitica', 0, 'Analítica: razonable en una exacerbación grave.') },
        tc: { opcion: 'torax', vida: -10, texto: 'Tumbado se ahoga más. No hay trombos.', nota: mal('tc', 50, 'TC en alguien que no aguanta tumbado, sin que nada apuntara a una embolia.') }
    },
    tratamientos: {
        venturi: [
            { si: 'venturi', texto: 'Ya la lleva, y satura entre 88 y 92 %. No hay que subir más.' },
            { vida: 8, hechos: ['venturi'], texto: 'Al 28 %, para que sature entre 88 y 92 %. Ni más ni menos.', nota: bien('oxigeno') }
        ],
        oxigeno: { vida: -14, hechos: ['oxigeno'], texto: 'Sube a 97 %. Parece que mejora, hasta que deja de contestar: respira cada vez menos.', nota: mal('mucho-oxigeno', 130, 'Oxígeno a tope en una EPOC que retiene CO₂: se adormila y deja de respirar. El objetivo es 88-92 %.') },
        salbutamol: { vida: 5, hechos: ['abierto'], texto: 'Nebulizado con aire, y con el oxígeno controlado aparte. Afloja un poco.', nota: bien('salbutamol') },
        ipratropio: { vida: 3, hechos: ['abierto'], texto: 'Junto con el salbutamol. Entra algo más de aire.', nota: bien('ipratropio') },
        corticoide: { vida: 4, hechos: ['via'], texto: 'Cinco días de corticoide aceleran la recuperación. Por boca también vale si traga bien.', nota: bien('corticoide') },
        antibiotico: { vida: 2, hechos: ['via', 'antibiotico'], texto: 'Con el moco verde, más cantidad y más ahogo, está indicado.', nota: bien('antibiotico') },
        amoxicilina: { hechos: ['antibiotico'], texto: 'Con el moco verde, más cantidad y más ahogo, está indicado.', nota: bien('antibiotico') },
        vni: [
            { si: 'vni', texto: 'Ya está con ella.' },
            { si: 'gases', vida: 12, hechos: ['vni'], texto: 'La mascarilla que le apretaba. Le empuja el aire y va echando el CO₂.', nota: bien('vni') },
            { vida: 8, hechos: ['vni'], texto: 'Mejora. Aunque sin gasometría no sabías si la necesitaba.', nota: reg('vni-ciegas', 40, 'Ventilación no invasiva sin gasometría: se decide con el pH y el CO₂ delante.') }
        ],
        ansiolitico: { vida: -18, texto: 'Se relaja tanto que casi no respira.', nota: mal('ansiolitico', 110, 'Benzodiacepina en alguien que retiene CO₂: le quita las ganas de respirar.') },
        morfina: { vida: -18, hechos: ['via'], texto: 'Se relaja tanto que casi no respira.', nota: mal('morfina', 110, 'Opioide en alguien que retiene CO₂: le frena la respiración.') },
        furosemida: { vida: -3, hechos: ['via'], texto: 'Orina más. Los pulmones siguen pitando.', nota: mal('furosemida', 50, 'Furosemida: no hay edema ni crepitantes que hagan pensar en agua en los pulmones.') }
    },
    claves: [['antecedentes', 40, 'Preguntar por sus enfermedades'], ['esputo', 40, 'Preguntar por el esputo'], ['auscultar', 40, 'Auscultar los pulmones'], ['oxigeno', 100, 'Oxígeno controlado, con objetivo 88-92 %'], ['salbutamol', 60, 'Nebulizar salbutamol'], ['ipratropio', 40, 'Añadir ipratropio'], ['corticoide', 60, 'Dar corticoide'], ['antibiotico', 30, 'Antibiótico, porque el esputo es purulento'], ['gasometria', 80, 'Gasometría arterial'], ['vni', 100, 'Ventilación no invasiva']],
    diagnosticos: [['epoc', 'Exacerbación de EPOC'], ['asma', 'Crisis asmática'], ['neumonia', 'Neumonía'], ['eap', 'Edema agudo de pulmón'], ['tep', 'Embolia pulmonar'], ['neumotorax', 'Neumotórax']],
    destinos: {
        planta: { bien: true, si: 'vni', texto: 'Sube a neumología con la ventilación puesta y otra gasometría en una hora.', mal: 'Con el pH en 7,28 necesita ventilación antes de subir.' },
        uci: { bien: true, si: 'vni', texto: 'Sube a intermedios con la ventilación puesta y otra gasometría en una hora.', mal: 'Antes de moverlo, ventilación no invasiva.' },
        observacion: { mal: 'Retiene CO₂ con acidosis: necesita ventilación y un ingreso.' },
        alta: { mal: 'Con esa gasometría no llega ni al ascensor.' }
    },
    explicacion: [
        'EPOC conocida, más ahogo, más tos y el moco verde: es una exacerbación. Se trata con broncodilatadores, cinco días de corticoide y, si el moco es purulento, antibiótico.',
        'La trampa es el oxígeno. En quien retiene CO₂ hay que quedarse entre 88 y 92 %, con una mascarilla que controle la dosis. Más oxígeno no es mejor.',
        'La gasometría decide: con un pH por debajo de 7,35 y el CO₂ alto, pese a lo anterior, toca ventilación no invasiva.'
    ],
    fuentes: [
        ['Manual MSD: exacerbación de EPOC', MSD + 'trastornos-pulmonares/enfermedad-pulmonar-obstructiva-cr%C3%B3nica-y-trastornos-relacionados/tratamiento-de-la-exacerbaci%C3%B3n-aguda-de-la-enfermedad-pulmonar-obstructiva-cr%C3%B3nica'],
        ['British Thoracic Society: circuito de la EPOC', 'https://www.brit-thoracic.org.uk/document-library/clinical-resources/quality-improvement/appendix-2-copd-assessment-pathway-v19-280726'],
        ['NICE NG115: EPOC', 'https://www.nice.org.uk/guidance/ng115/chapter/Recommendations']
    ],
    pistas: { 'preguntas.motivo': 'ahogo', 'preguntas.inicio': 'dias', 'preguntas.otros': 'tos esputo', 'preguntas.antecedentes': 'epoc', 'preguntas.habitos': 'tabaco', 'exploracion.pulmon': 'sibilancias', 'exploracion.percusion': 'timpanismo2', 'exploracion.piernas': 'piernas-ok', 'pruebas.gasometria': 'co2', 'pruebas.rx.torax': 'placa-ok', 'pruebas.ecg': 'ecg-ok' }
});
