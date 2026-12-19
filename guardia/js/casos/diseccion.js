/** Disección de aorta. Cardiología, 4º curso. Parece un infarto, y lo que cura un infarto lo mata. */
import { fase, bien, mal, reg, caso, MSD } from './breve.js';

export default caso({
    id: 'diseccion-aorta', asignatura: 'Cardiología', nombre: 'Ramiro', edad: 63, sexo: 'h', triaje: 1, dificultad: 8,
    llegada: 'Dolor en el pecho desde hace cuarenta minutos, bajando una persiana. La ambulancia apunta «posible infarto».',
    saludo: 'Me he… roto algo. Por dentro.',
    avatar: { complexion: 'robusto', piel: 2, pelo: { estilo: 'corto', color: '#8f949b' }, barba: 'llena', cejas: 'gruesas', ropa: { color: '#5c6f86' } },

    vida: 70, tiempoIdeal: 24, diagnostico: 'diseccion',
    fases: [
        fase(null, 1.1, [104, 184, 102, 96, 22, 36.5], [146, 62, 36, 82, 34, 36]),
        fase('labetalol', 0.4, [66, 116, 70, 97, 17, 36.5], [124, 66, 38, 86, 30, 36.1])
    ],
    apariencia: [{ expresion: 'dolor', palidez: 0.5, sudor: true }, { si: 'via', via: true }, { si: 'analgesia', expresion: 'miedo' }, { si: 'labetalol analgesia', expresion: 'neutro', sudor: false, palidez: 0.3 }, { si: 'vida<35', expresion: 'grave', palidez: 0.8 }],

    preguntas: {
        motivo: { texto: 'El pecho. Y ahora la espalda.' },
        inicio: { texto: 'De golpe, y desde el primer segundo, lo peor que he sentido nunca.', nota: bien('dolor') },
        dolor: { texto: 'Como si me desgarraran. Empezó en el pecho y se me ha ido a la espalda, entre las paletillas.', nota: bien('dolor') },
        otros: { texto: 'Sudor frío. Y esta mano, la izquierda, la tengo dormida.' },
        antecedentes: { texto: 'La tensión, por las nubes desde hace años.', nota: bien('hipertension') },
        medicacion: { texto: 'Las pastillas de la tensión las dejé en verano.', nota: bien('hipertension') },
        familia: { texto: 'Mi padre se murió de golpe. Dijeron que del corazón.' },
        alergias: { texto: 'A nada. Contrastes ya me han puesto.' }
    },
    exploracion: {
        inspeccion: { texto: 'Pálido, sudando y con mucho miedo. No encuentra postura.' },
        manos: { texto: 'El pulso de la muñeca izquierda casi no se nota. Tensión: 184 en el brazo derecho y 138 en el izquierdo.', nota: bien('pulsos') },
        corazon: { texto: 'Un soplo que no tenía por qué estar ahí, al final de cada latido.', nota: bien('soplo') },
        pulmon: { texto: 'Murmullo conservado en los dos lados.' },
        cuello: { texto: 'Yugulares normales.' },
        neuro: { texto: 'Consciente, orientado y mueve todo. La mano izquierda, más fría.' },
        piernas: { texto: 'Sin edema. Pulsos presentes.' }
    },
    pruebas: {
        ecg: { texto: 'Taquicardia sinusal. Ni rastro de ST elevado.', imagen: { tipo: 'ecg' }, nota: bien('ecg') },
        rx: { opcion: 'torax', texto: 'El mediastino está ensanchado.', imagen: { tipo: 'torax', mediastino: true }, nota: reg('rx', 0, 'Radiografía: un mediastino ancho da la pista, pero una placa normal no descarta la disección.') },
        tc: { opcion: 'torax', minutos: 12, texto: 'La aorta tiene dos canales, desde su salida del corazón. Es una disección de tipo A.', hechos: ['tc'], imagen: { tipo: 'aorta' }, nota: bien('tc') },
        eco: { opcion: 'corazon', texto: 'La raíz de la aorta está dilatada. No hay líquido alrededor del corazón.', nota: reg('eco', 0, 'Ecocardiograma: rápido, y busca líquido en el pericardio. Es buena idea si no retrasa el TC.') },
        troponina: { texto: 'Negativa.', nota: reg('troponina', 0, 'Troponina: razonable. Pero que sea negativa no explica este dolor.') },
        analitica: { texto: 'Hemoglobina 13. Quedan cruzadas cuatro bolsas.', nota: reg('analitica', 0, 'Analítica y cruzar sangre: hará falta en el quirófano.') },
        dimero: { texto: 'Altísimo.', nota: reg('dimero', 10, 'Dímero D: sale alto, pero con esta sospecha no cambia nada. Hace falta el TC.') }
    },
    tratamientos: {
        betabloqueante: [
            { si: 'labetalol', texto: 'Ya lo lleva. El objetivo es un pulso de unos 60 y una tensión entre 100 y 120.' },
            { vida: 14, hechos: ['labetalol', 'via'], texto: 'Labetalol en vena. Menos pulso y menos tensión: menos fuerza en cada latido contra el desgarro.', nota: bien('labetalol') }
        ],
        morfina: { vida: 5, hechos: ['analgesia', 'via'], texto: 'El dolor afloja, y con él la tensión.', nota: bien('analgesia') },
        paracetamol: { hechos: ['via'], texto: 'No le hace ni cosquillas.' },
        aas: { vida: -14, texto: 'Se la toma. Ahora sangrará más.', nota: mal('aas', 120, 'Ácido acetilsalicílico sin descartar la disección: los brazos no tenían la misma tensión.') },
        heparina: { vida: -26, hechos: ['via'], texto: 'Se marea y se pone blanco. El desgarro sangra.', nota: mal('heparina', 170, 'Heparina en una disección de aorta: puede ser mortal. El dolor desgarrador y los pulsos distintos eran el aviso.') },
        nitro: [
            { si: 'labetalol', texto: 'Ahora sí, si la tensión sigue alta. Primero había que frenar el pulso.' },
            { vida: -8, texto: 'Baja la tensión, pero el corazón se acelera y golpea más.', nota: mal('nitro', 70, 'Nitroglicerina antes que el betabloqueante: el pulso se dispara y el desgarro avanza.') }
        ],
        suero: { vida: -5, hechos: ['via'], texto: 'La tensión sube más todavía.', nota: mal('suero', 50, 'Suero con la tensión en 18: aquí hay que bajarla, no subirla.') },
        oxigeno: { hechos: ['oxigeno'], texto: 'Saturaba 96 %. No cambia nada.', nota: reg('oxigeno', 5, 'Oxígeno: con 96 % no le hacía falta.') }
    },
    claves: [['dolor', 60, 'Preguntar cómo es el dolor'], ['hipertension', 30, 'Preguntar por la tensión'], ['pulsos', 80, 'Comparar los pulsos y la tensión de los dos brazos'], ['soplo', 30, 'Auscultar el corazón'], ['ecg', 40, 'Electrocardiograma, para descartar un infarto'], ['tc', 120, 'TC de tórax con contraste'], ['analgesia', 50, 'Morfina para el dolor'], ['labetalol', 110, 'Betabloqueante para bajar el pulso y la tensión']],
    diagnosticos: [['diseccion', 'Disección de aorta'], ['iamcest', 'Infarto con elevación del ST'], ['tep', 'Embolia pulmonar'], ['pericarditis', 'Pericarditis aguda'], ['neumotorax', 'Neumotórax'], ['colico', 'Cólico renal'], ['ansiedad', 'Crisis de ansiedad']],
    destinos: {
        quirofano: { bien: true, si: 'tc labetalol', texto: 'Cirugía cardíaca lo opera esa misma noche y le cambia el trozo de aorta roto. Sale a las nueve horas, y entero.', mal: 'A cirugía hay que llegar con el TC hecho y la tensión controlada.' },
        hemodinamica: { mal: 'En hemodinámica le habrían dado más anticoagulantes, con la aorta abierta.' },
        uci: { mal: 'Cuando el desgarro está en la aorta ascendente, se opera ya. La UCI sola es para las de tipo B sin complicar.' },
        observacion: { mal: 'Cada hora que pasa, la mortalidad sube. No hay nada que observar.' },
        planta: { mal: 'No sobreviviría a la noche.' },
        alta: { mal: 'No llegaría a la puerta.' }
    },
    explicacion: [
        'Dolor máximo desde el primer segundo, desgarrador y que viaja a la espalda, en un hipertenso: hay que pensar en la aorta antes de dar por hecho un infarto.',
        'La pista está en las manos: pulsos o tensiones distintas entre los dos brazos. No aparece siempre, pero cuando está, obliga a buscarla.',
        'Se confirma con un TC con contraste. Mientras, morfina y un betabloqueante en vena: el pulso alrededor de 60 y la tensión entre 100 y 120. Nada de anticoagular.',
        'Si afecta a la aorta ascendente, tipo A, se opera de urgencia. Las de tipo B sin complicaciones se tratan con medicación.'
    ],
    fuentes: [
        ['Manual MSD: disección aórtica', MSD + 'trastornos-cardiovasculares/enfermedades-de-la-aorta-y-sus-ramas/disecci%C3%B3n-a%C3%B3rtica'],
        ['EMRA: disección de la aorta torácica', 'https://www.emra.org/emresident/article/thoracic-aortic-dissection']
    ],
    pistas: { 'preguntas.inicio': 'subito', 'preguntas.dolor': 'desgarro', 'preguntas.antecedentes': 'tension-cronica', 'preguntas.medicacion': 'tension-cronica', 'exploracion.manos': 'pulsos', 'exploracion.corazon': 'soplo', 'exploracion.pulmon': 'pulmon-limpio', 'exploracion.cuello': 'cuello-normal', 'exploracion.piernas': 'piernas-ok', 'pruebas.ecg': 'ecg-sin-st', 'pruebas.rx.torax': 'mediastino', 'pruebas.tc.torax': 'aorta', 'pruebas.troponina': 'troponina-no' }
});
