/** Edema agudo de pulmón. Cardiología, 4º curso. El corazón no puede, y el agua se queda en los pulmones. */
import { fase, bien, mal, reg, caso, MSD } from './breve.js';

export default caso({
    id: 'edema-pulmon', asignatura: 'Cardiología', nombre: 'Rosario', edad: 78, sexo: 'm', triaje: 2, dificultad: 6,
    llegada: 'Se ha despertado ahogándose a las cuatro de la mañana. Ha llegado sentada en la camilla, sin querer tumbarse.',
    saludo: 'No me tumbéis… que me ahogo…',
    avatar: { complexion: 'robusto', piel: 1, pelo: { estilo: 'rizado', color: '#d9dbdf' }, gafas: true },
    familiar: { nombre: 'Su hija', avatar: { sexo: 'm', edad: 50, complexion: 'medio', piel: 1, pelo: { estilo: 'corto', color: '#7a5233' }, ropa: { color: '#4f8f86' } } },

    vida: 60, tiempoIdeal: 20, diagnostico: 'eap',
    fases: [
        fase(null, 1, [112, 186, 102, 86, 29, 36.4], [146, 96, 54, 68, 42, 36]),
        fase('oxigeno', 0.5, [106, 178, 98, 88, 26, 36.4], [142, 96, 54, 74, 38, 36]),
        fase('furosemida', -0.4, [96, 158, 88, 90, 22, 36.5], [132, 96, 54, 78, 34, 36.2]),
        fase('furosemida nitro', -0.9, [88, 136, 80, 92, 18, 36.5], [126, 94, 54, 80, 30, 36.2])
    ],
    apariencia: [
        { expresion: 'miedo', cianosis: 0.35, sudor: true, palidez: 0.4, yugular: true }, { si: 'oxigeno', mascarilla: true, cianosis: 0.15 },
        { si: 'vni', mascarilla: true, cianosis: 0 }, { si: 'via', via: true },
        { si: 'furosemida', expresion: 'neutro', sudor: false, palidez: 0.2, cianosis: 0.05 }, { si: 'furosemida nitro', expresion: 'alivio', yugular: false, cianosis: 0 },
        { si: 'vida<35', expresion: 'grave', cianosis: 0.6 }
    ],

    preguntas: {
        motivo: { texto: 'El aire… Como si me ahogara en agua.' },
        inicio: { texto: 'Su hija: «Esta madrugada, de golpe. Pero lleva una semana durmiendo con tres almohadas».', nota: bien('tumbada') },
        dolor: { texto: 'Su hija: «Dolor en el pecho, dice que no».' },
        otros: { texto: 'Su hija: «Se le han hinchado las piernas, y echa una espuma rosa al toser. Fiebre, no».', nota: bien('tumbada') },
        antecedentes: { texto: 'Su hija: «Tuvo un infarto hace seis años, y el corazón le quedó flojo».', nota: bien('antecedentes') },
        medicacion: { texto: 'Su hija: «La pastilla de orinar la dejó hace dos semanas. Decía que no podía salir de casa».', nota: bien('antecedentes') },
        alergias: { texto: 'Su hija: «A nada».' }
    },
    exploracion: {
        inspeccion: { texto: 'Sentada, sudando y con los labios azulados. Habla a trozos.' },
        pulmon: { texto: 'Crepitantes en los dos lados, hasta media espalda. Suena a agua.', nota: bien('auscultar') },
        corazon: { texto: 'Tonos rápidos y un ruido de más, como un galope.' },
        cuello: { texto: 'Venas del cuello hinchadas. La tráquea está centrada.' },
        piernas: { texto: 'Las dos piernas hinchadas: al apretar se queda la marca del dedo.' }
    },
    pruebas: {
        ecg: { texto: 'Ondas Q antiguas, del infarto de hace años. Nada nuevo.', imagen: { tipo: 'ecg' }, nota: bien('ecg') },
        rx: { opcion: 'torax', texto: 'Corazón grande y los dos pulmones llenos de agua, sobre todo en el centro.', imagen: { tipo: 'torax', cardiomegalia: true, edema: true }, nota: bien('rx') },
        eco: [
            { opcion: 'pulmon', texto: 'Muchas líneas B en los dos lados: agua.', nota: reg('eco', 0, 'Ecografía pulmonar: rápida y certera para ver agua en los pulmones.') },
            { opcion: 'corazon', texto: 'El ventrículo izquierdo se mueve poco y está dilatado.', nota: reg('ecocardio', 0, 'Ecocardiograma: confirma la causa.') }
        ],
        troponina: { texto: 'Algo alta, sin cambios en la segunda.', nota: reg('troponina', 0, 'Troponina: bien pedida. Un infarto puede ser lo que lo ha desencadenado.') },
        gasometria: { texto: 'pO₂ 52 mmHg, pCO₂ 38 mmHg y pH 7,38. Le falta oxígeno, pero no está agotada.', nota: reg('gasometria', 0, 'Gasometría: ayuda a decidir si necesita ventilación.') },
        analitica: { texto: 'Función renal algo justa. Potasio normal.', nota: reg('analitica', 0, 'Analítica: conviene mirar el riñón y el potasio si vas a dar diuréticos.') },
        tc: { opcion: 'torax', vida: -16, texto: 'Tumbada se ahoga. Hay que sacarla a mitad.', nota: mal('tc', 70, 'TC tumbada, en alguien que no puede tumbarse.') }
    },
    tratamientos: {
        oxigeno: { vida: 6, hechos: ['oxigeno'], texto: 'Con mascarilla y sentada. Satura algo mejor.', nota: bien('oxigeno') },
        furosemida: [
            { si: 'furosemida', texto: 'Ya está orinando. Espera a ver cuánto antes de darle más.' },
            { vida: 14, hechos: ['furosemida', 'via'], texto: 'En vena. A los diez minutos orina medio litro y respira mejor.', nota: bien('furosemida') }
        ],
        nitro: [
            { si: 'nitro', texto: 'Ya la lleva. Vigila la tensión.' },
            { vida: 8, hechos: ['nitro'], texto: 'Con la tensión tan alta, le quita trabajo al corazón.', nota: bien('nitro') }
        ],
        vni: { vida: 8, hechos: ['vni', 'oxigeno'], texto: 'Le empuja el agua fuera de los pulmones y descansa.', nota: reg('vni', 0, 'Ventilación no invasiva: indicada si el ahogo es grave y no mejora pronto, o si hay acidosis.') },
        suero: { vida: -20, hechos: ['via'], texto: 'Más agua para quien se está ahogando en ella.', nota: mal('suero', 140, 'Suero en carga en un edema de pulmón: le sobra líquido, no le falta.') },
        salbutamol: { vida: -4, texto: 'Se le acelera el corazón. Los crepitantes siguen.', nota: mal('salbutamol', 50, 'Salbutamol: lo que suena es agua, no un bronquio cerrado.') },
        morfina: { vida: -6, hechos: ['via'], texto: 'Se calma, y respira más despacio.', nota: mal('morfina', 50, 'Morfina de rutina en la insuficiencia cardíaca aguda: ya no se recomienda.') },
        betabloqueante: { vida: -16, hechos: ['via'], texto: 'Le frenas un corazón que ya no podía.', nota: mal('betabloqueante', 110, 'Betabloqueante en plena descompensación: quita fuerza al corazón justo cuando le falta.') },
        antibiotico: { hechos: ['via'], texto: 'No cambia nada: no hay infección.', nota: mal('antibiotico', 50, 'Antibiótico: ni fiebre ni foco. Los crepitantes en los dos lados son agua.') },
        ansiolitico: { vida: -10, texto: 'Se adormila, y respira peor.', nota: mal('ansiolitico', 80, 'Benzodiacepina en alguien que se ahoga: no es ansiedad.') }
    },
    claves: [['tumbada', 50, 'Preguntar cómo duerme y por las piernas'], ['antecedentes', 40, 'Preguntar por el corazón y la medicación'], ['auscultar', 60, 'Auscultar los pulmones'], ['oxigeno', 70, 'Poner oxígeno, sentada'], ['furosemida', 120, 'Furosemida intravenosa'], ['nitro', 60, 'Nitroglicerina, con la tensión alta'], ['ecg', 50, 'Electrocardiograma, por si hay un infarto detrás'], ['rx', 40, 'Radiografía de tórax']],
    diagnosticos: [['eap', 'Edema agudo de pulmón'], ['neumonia', 'Neumonía'], ['epoc', 'Exacerbación de EPOC'], ['tep', 'Embolia pulmonar'], ['asma', 'Crisis asmática'], ['ansiedad', 'Crisis de ansiedad']],
    destinos: {
        planta: { bien: true, si: 'furosemida', texto: 'Sube a cardiología, orinando y sin ahogo. Su hija se lleva apuntada la pastilla que no se deja.', mal: 'Sube ahogándose: antes hay que sacarle el agua.' },
        uci: { bien: true, si: 'furosemida', texto: 'La vigilan de cerca la primera noche. Al día siguiente, a planta.', mal: 'Antes de subirla hay que empezar a tratarla.' },
        observacion: { mal: 'Ha necesitado oxígeno y medicación en vena: le toca ingresar.' },
        alta: { mal: 'A casa, volvería esta misma noche. O no volvería.' }
    },
    explicacion: [
        'Corazón enfermo, dejó el diurético, duerme con tres almohadas y se despierta ahogándose: el corazón no empuja y el agua se acumula detrás, en los pulmones. Por eso hay crepitantes en los dos lados.',
        'Sentada, oxígeno y furosemida en vena. Con la tensión alta ayuda la nitroglicerina; si la tensión fuera baja, no se daría.',
        'Siempre se busca qué lo ha desencadenado: un infarto, una arritmia, una infección o, como aquí, dejar la medicación.',
        'Sobre los nitratos, las fuentes no coinciden del todo: NICE los deja para casos como este, con la tensión muy alta, y no para todo el mundo.'
    ],
    fuentes: [
        ['Manual MSD: edema pulmonar', MSD + 'trastornos-cardiovasculares/insuficiencia-card%C3%ADaca/edema-pulmonar'],
        ['NICE CG187: insuficiencia cardíaca aguda', 'https://www.nice.org.uk/guidance/cg187/chapter/Recommendations']
    ],
    pistas: { 'preguntas.motivo': 'ahogo', 'preguntas.inicio': 'subito tumbado', 'preguntas.otros': 'edemas hemoptisis', 'preguntas.antecedentes': 'corazon', 'preguntas.medicacion': 'corazon', 'exploracion.pulmon': 'crepitantes2', 'exploracion.cuello': 'yugulares', 'exploracion.piernas': 'edemas', 'pruebas.rx.torax': 'placa-agua', 'pruebas.eco.pulmon': 'placa-agua', 'pruebas.eco.corazon': 'corazon' }
});
