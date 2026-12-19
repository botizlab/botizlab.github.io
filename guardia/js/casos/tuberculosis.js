/** Tuberculosis pulmonar. Infecciosas, 4º curso. La tos que no es ni catarro ni neumonía. */
import { fase, bien, mal, reg, caso, MSD } from './breve.js';

export default caso({
    id: 'tuberculosis', asignatura: 'Infecciosas', nombre: 'Mateo', edad: 41, sexo: 'h', triaje: 3, dificultad: 5,
    llegada: 'Lleva cinco semanas tosiendo. Ha venido porque ayer, en el pañuelo, había sangre.',
    saludo: 'He tomado dos antibióticos y sigo igual. Cof.',
    avatar: { complexion: 'delgado', piel: 2, pelo: { estilo: 'corto', color: '#3a2a20' }, barba: 'sombra', cejas: 'gruesas', ropa: { color: '#6b7a55' } },

    vida: 80, tiempoIdeal: 30, diagnostico: 'tuberculosis',
    fases: [fase(null, 0, [92, 116, 72, 96, 18, 37.9], [130, 88, 50, 86, 32, 39])],
    apariencia: [{ expresion: 'neutro', palidez: 0.3 }, { si: 'aislado', mascarilla: true }, { si: 'aislado tratado', expresion: 'alivio' }],

    preguntas: {
        motivo: { texto: 'Esta tos. Y lo de la sangre, que me ha asustado.' },
        inicio: { texto: 'Cinco semanas. Pensaba que era el tabaco de mi compañero de piso.', nota: bien('tiempo') },
        dolor: { texto: 'Dolor, no. Cansancio, todo el del mundo.' },
        otros: { texto: 'Sudo tanto por la noche que cambio las sábanas. He perdido siete kilos, y tengo unas décimas cada tarde.', nota: bien('sintomas') },
        viajes: { texto: 'No he salido. Pero el chico con el que comparto piso tosía igual, y se fue en verano.', nota: bien('contacto') },
        antecedentes: { texto: 'Nada que yo sepa. La prueba del VIH no me la he hecho nunca.' },
        alergias: { texto: 'A nada.' }
    },
    exploracion: {
        inspeccion: { texto: 'Muy delgado. La ropa le queda grande.' },
        pulmon: { texto: 'Crepitantes arriba, en el lado derecho.', nota: bien('auscultar') },
        cuello: { texto: 'Un par de ganglios pequeños y firmes.' }
    },
    pruebas: {
        rx: { opcion: 'torax', texto: 'Una cavidad en el lóbulo superior derecho, con manchas alrededor.', imagen: { tipo: 'torax', cavidad: true }, hechos: ['rx'], nota: bien('rx') },
        esputo: { hechos: ['bacilos'], texto: 'Baciloscopia positiva: hay bacilos. Mandas también cultivo y PCR, y pides dos muestras más.', nota: bien('esputo') },
        analitica: { texto: 'Algo de anemia. El hígado, bien: hay que saberlo antes de tratar.', nota: reg('analitica', 0, 'Analítica: conviene tener la función hepática antes de empezar, porque el tratamiento puede dañar el hígado.') },
        tc: { opcion: 'torax', texto: 'Confirma la cavidad que ya se veía en la placa.', nota: reg('tc', 30, 'TC de tórax: la placa y el esputo ya daban el diagnóstico.') }
    },
    tratamientos: {
        aislar: { hechos: ['aislado'], texto: 'Mascarilla y a una habitación individual con la puerta cerrada. El resto de la sala respira, nunca mejor dicho.', nota: bien('aislar') },
        antituberculosos: [
            { si: 'tratado', texto: 'Ya los tiene pautados.' },
            { si: 'bacilos', vida: 6, hechos: ['tratado'], texto: 'Isoniazida, rifampicina, pirazinamida y etambutol. Serán seis meses, y sin saltarse ni uno.', nota: bien('tratar') },
            { hechos: ['tratado'], texto: 'Cuatro fármacos durante meses, sin haber buscado el bacilo.', nota: mal('sin-esputo', 70, 'Tratar sin recoger esputo: luego no se puede saber a qué fármacos es sensible.') }
        ],
        amoxicilina: { texto: 'El tercer antibiótico que no le hará nada.', nota: mal('amoxicilina', 80, 'Otro antibiótico corriente: no trata la tuberculosis y retrasa el diagnóstico.') },
        antibiotico: { texto: 'Tampoco sirve contra este bacilo.', nota: mal('iv', 80, 'Antibiótico intravenoso corriente: no trata la tuberculosis.') },
        corticoide: { vida: -8, texto: 'Se encuentra mejor unas horas. El bacilo, también.', nota: mal('corticoide', 90, 'Corticoide en una tuberculosis sin tratar: baja las defensas y puede extenderla.') },
        paracetamolO: { texto: 'Le bajan las décimas.' }
    },
    claves: [['tiempo', 40, 'Preguntar desde cuándo tose'], ['sintomas', 60, 'Preguntar por el peso y los sudores de noche'], ['contacto', 30, 'Buscar un contacto enfermo'], ['auscultar', 30, 'Auscultar los pulmones'], ['aislar', 110, 'Ponerle mascarilla y aislarlo'], ['rx', 70, 'Radiografía de tórax'], ['esputo', 100, 'Buscar el bacilo en el esputo'], ['tratar', 80, 'Empezar los cuatro fármacos']],
    diagnosticos: [['tuberculosis', 'Tuberculosis'], ['neumonia', 'Neumonía'], ['bronquitis', 'Bronquitis aguda'], ['cancer-pulmon', 'Cáncer de pulmón'], ['tep', 'Embolia pulmonar'], ['gripe', 'Gripe']],
    destinos: {
        planta: { bien: true, si: 'aislado', texto: 'Ingresa en una habitación de aislamiento, con el tratamiento vigilado. Salud pública busca a quien haya convivido con él.', mal: 'Sube a planta sin aislar, con gente muy frágil en la cama de al lado.' },
        alta: { bien: true, si: 'aislado tratado', texto: 'A casa, aislado y con tratamiento. También vale: las guías británicas solo ingresan si hace falta. Salud pública busca contactos.', mal: 'Se va en autobús, tosiendo bacilos y sin tratar.' },
        observacion: { mal: 'En la sala de observación contagiaría a los demás.' },
        uci: { mal: 'Respira bien. Necesita aislamiento, no la UCI.' }
    },
    explicacion: [
        'Tos de más de dos o tres semanas, sudores de noche, pérdida de peso y sangre al toser: hay que pensar en tuberculosis aunque parezca cosa de otro siglo.',
        'Lo primero es que deje de contagiar: mascarilla y habitación aparte. Después, placa y esputo, mejor con tres muestras y cultivo.',
        'Se empieza con cuatro fármacos, y el tratamiento dura seis meses. Se ofrece siempre la prueba del VIH, y es de declaración obligatoria.',
        'En dónde tratarlo, las fuentes difieren: en España es habitual aislar unas tres semanas, en el hospital si en casa no se puede. NICE prefiere no ingresar sin un motivo claro.'
    ],
    fuentes: [
        ['SEIMC y SEPAR: consenso sobre tuberculosis', 'https://seimc.org/wp-content/uploads/2025/05/geim-dc-2010-tuberculosis.pdf'],
        ['Manual MSD: tuberculosis', MSD + 'enfermedades-infecciosas/micobacterias/tuberculosis'],
        ['NICE NG33: tuberculosis', 'https://www.nice.org.uk/guidance/ng33/chapter/Recommendations']
    ],
    pistas: { 'preguntas.motivo': 'tos hemoptisis', 'preguntas.inicio': 'semanas tos', 'preguntas.dolor': 'cansancio', 'preguntas.otros': 'sudor-noche peso fiebre', 'preguntas.viajes': 'contagio', 'exploracion.pulmon': 'crepitantes', 'pruebas.rx.torax': 'placa-cavidad', 'pruebas.esputo': 'bacilos', 'pruebas.tc.torax': 'placa-cavidad' }
});
