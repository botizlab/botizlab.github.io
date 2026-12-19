/** Hiperpotasemia grave. Nefrología, 4º curso. Parece flojera, y es el corazón a punto de pararse. */
import { fase, bien, mal, reg, caso, MSD } from './breve.js';

export default caso({
    id: 'hiperpotasemia', asignatura: 'Nefrología', nombre: 'Marcial', edad: 69, sexo: 'h', triaje: 2, dificultad: 7,
    llegada: 'Tres días con diarrea, y hoy las piernas no le sostienen. Lo trae una vecina.',
    saludo: 'Estoy flojo, nada más. Será la diarrea.',
    avatar: { complexion: 'medio', piel: 2, pelo: { estilo: 'raya', color: '#b9bdc3' }, barba: 'perilla', ropa: { color: '#8a7048' } },

    vida: 68, tiempoIdeal: 22, diagnostico: 'hiperpotasemia',
    fases: [
        fase(null, 1.3, [50, 108, 62, 97, 18, 36.5], [30, 70, 40, 88, 24, 36.2]),
        fase('calcio', 0.2, [66, 114, 66, 97, 17, 36.5], [42, 82, 46, 90, 22, 36.3]),
        fase('calcio insulina', -0.7, [74, 120, 70, 98, 16, 36.5], [56, 90, 50, 92, 20, 36.3])
    ],
    apariencia: [{ expresion: 'neutro', palidez: 0.45 }, { si: 'vida<40', expresion: 'grave', palidez: 0.7 }, { si: 'via', via: true }, { si: 'calcio', palidez: 0.2 }, { si: 'calcio insulina', expresion: 'alivio', palidez: 0.1 }],

    preguntas: {
        motivo: { texto: 'Flojera. Me levanto y las piernas no me hacen caso.' },
        inicio: { texto: 'La diarrea, desde el martes. Lo de las piernas, esta mañana.' },
        dolor: { texto: 'No me duele nada. Solo noto el corazón raro, a saltos.' },
        otros: { texto: 'He orinado muy poco. Fiebre, no.' },
        antecedentes: { texto: 'Los riñones, que me funcionan a medias. Y el corazón, grande.', nota: bien('rinon') },
        medicacion: { texto: 'Enalapril y espironolactona. No me he saltado ni una, aun con la diarrea.', nota: bien('farmacos') },
        alergias: { texto: 'A nada.' },
        habitos: { texto: 'Sal no tomo. Uso una de esas sin sodio, que es más sana.', nota: bien('farmacos') }
    },
    exploracion: {
        inspeccion: { texto: 'Lengua seca, mala cara y pulso lento.' },
        corazon: { texto: 'Tonos lentos y algo irregulares.' },
        neuro: { texto: 'Orientado. Las dos piernas flojas por igual, sin nada en la cara ni en el habla.' },
        pulmon: { texto: 'Limpio en los dos lados.' },
        abdomen: { texto: 'Blando, con muchos ruidos.' },
        piernas: { texto: 'Sin edema. Le cuesta levantarlas.' }
    },
    pruebas: {
        ecg: { texto: 'Ondas T altas y picudas, sin ondas P y con el QRS ancho. Eso no puede esperar al laboratorio.', imagen: { tipo: 'ecg', picuda: true }, hechos: ['ecg'], nota: bien('ecg') },
        analitica: { texto: 'Potasio 7,3 mmol/l. Creatinina 4,1 mg/dl, el doble que en verano.', hechos: ['potasio'], nota: bien('potasio') },
        gasometria: { texto: 'pH 7,24 con bicarbonato bajo. Y el aparato da el potasio al momento: 7,3.', hechos: ['potasio'], nota: bien('potasio') },
        glucemia: { texto: '118 mg/dl.', imagen: { tipo: 'glucometro', valor: 118 }, nota: reg('glucemia', 0, 'Glucemia: bien mirada antes de poner insulina.') },
        troponina: { texto: 'Apenas elevada, como es habitual cuando falla el riñón.', nota: reg('troponina', 0, 'Troponina: razonable, aunque el electro ya hablaba de potasio.') },
        tc: { opcion: 'craneo', texto: 'Normal.', nota: reg('tc', 50, 'TC de cráneo: flojera en las dos piernas, con la cara y el habla normales, no hace pensar en un ictus.') }
    },
    tratamientos: {
        calcio: [
            { si: 'calcio', vida: 3, texto: 'Otra dosis: el efecto dura poco, media hora como mucho.' },
            { vida: 14, hechos: ['calcio', 'via'], texto: 'No baja el potasio, pero protege el corazón. En tres minutos el electro se estrecha.', nota: bien('calcio') }
        ],
        insulinaglucosa: [
            { si: 'insulina', texto: 'Ya la lleva. Vigila la glucemia las próximas horas.' },
            { vida: 10, hechos: ['insulina', 'via'], texto: 'La insulina mete el potasio en las células, y la glucosa evita que le baje el azúcar.', nota: bien('insulina') }
        ],
        salbutamol: { vida: 4, texto: 'A dosis altas, también mete potasio en las células.', nota: bien('salbutamol') },
        suero: { vida: 5, hechos: ['via'], texto: 'Suero fisiológico: está seco de tanta diarrea y el riñón lo agradece.', nota: reg('suero', 0, 'Suero: ayuda, porque estaba deshidratado. Con cuidado, por el corazón.') },
        insulina: { vida: -10, hechos: ['via', 'insulina'], texto: 'El potasio baja, y el azúcar también: suda y tiembla.', nota: mal('insulina-sola', 70, 'Insulina sin glucosa en alguien con el azúcar normal: provoca una hipoglucemia.') },
        furosemida: { vida: -6, hechos: ['via'], texto: 'Apenas orina, y estaba seco.', nota: mal('furosemida', 50, 'Furosemida en alguien deshidratado: reseca más el riñón.') },
        betabloqueante: { vida: -25, hechos: ['via'], texto: 'El pulso se hunde.', nota: mal('betabloqueante', 130, 'Betabloqueante con el pulso a 50 y el potasio por las nubes: puede pararlo.') },
        ibuprofeno: { vida: -5, texto: 'El riñón se queja un poco más.', nota: mal('ibuprofeno', 80, 'Ibuprofeno con el riñón fallando: lo empeora y sube el potasio.') }
    },
    claves: [['rinon', 40, 'Preguntar por sus enfermedades'], ['farmacos', 60, 'Preguntar qué toma'], ['ecg', 90, 'Electrocardiograma enseguida'], ['potasio', 70, 'Medir el potasio'], ['calcio', 130, 'Calcio intravenoso para proteger el corazón'], ['insulina', 90, 'Insulina con glucosa'], ['salbutamol', 30, 'Añadir salbutamol nebulizado']],
    diagnosticos: [['hiperpotasemia', 'Hiperpotasemia grave'], ['infarto', 'Infarto agudo de miocardio'], ['ictus', 'Ictus'], ['gastroenteritis', 'Gastroenteritis sin complicar'], ['hipoglucemia', 'Hipoglucemia'], ['bloqueo', 'Bloqueo del corazón por la edad']],
    destinos: {
        uci: { bien: true, si: 'calcio', texto: 'A la UCI, con monitor y nefrología avisada por si hay que dializar. Enalapril y espironolactona, suspendidos.', mal: 'Con ese electro no llega al ascensor: primero, calcio.' },
        planta: { mal: 'Necesita monitor continuo. En planta nadie vería la arritmia.' },
        observacion: { mal: 'Con 7,3 de potasio y cambios en el electro, hace falta una cama con monitor y diálisis cerca.' },
        alta: { mal: 'Se pararía por el camino.' }
    },
    explicacion: [
        'Riñón enfermo, diarrea y dos fármacos que retienen potasio. Al deshidratarse, el riñón deja de eliminarlo, y la «sal sin sodio» suele ser cloruro de potasio.',
        'El electro manda: T picudas, P que desaparece y QRS ancho anuncian una parada. No se espera al laboratorio para poner calcio. Las guías lo siguen recomendando, aunque reconocen que los estudios que lo respaldan son flojos.',
        'Tres pasos: calcio para proteger el corazón, insulina con glucosa y salbutamol para meter el potasio en las células, y después sacarlo del cuerpo, si hace falta con diálisis.',
        'Con vómitos o diarrea, quien toma estos fármacos tiene que consultar si los para unos días.'
    ],
    fuentes: [
        ['Manual MSD: hiperpotasemia', MSD + 'trastornos-endocrinol%C3%B3gicos-y-metab%C3%B3licos/trastornos-electrol%C3%ADticos/hiperpotasemia'],
        ['UK Kidney Association: hiperpotasemia en adultos', 'https://www.ukkidney.org/sites/default/files/documents/FINAL%20VERSION%20-%20UKKA%20CLINICAL%20PRACTICE%20GUIDELINE%20-%20MANAGEMENT%20OF%20HYPERKALAEMIA%20IN%20ADULTS%20-%20UPDATED%20JULY%202026_0.pdf'],
        ['AAFP: trastornos del potasio', 'https://www.aafp.org/pubs/afp/issues/2015/0915/p487.html']
    ],
    pistas: { 'preguntas.motivo': 'debilidad', 'preguntas.inicio': 'diarrea dias', 'preguntas.dolor': 'palpitaciones', 'preguntas.antecedentes': 'rinon corazon', 'preguntas.medicacion': 'retiene-potasio', 'preguntas.habitos': 'retiene-potasio', 'exploracion.neuro': 'neuro-ok', 'exploracion.pulmon': 'pulmon-limpio', 'pruebas.ecg': 'ecg-t', 'pruebas.analitica': 'potasio rinon', 'pruebas.gasometria': 'potasio', 'pruebas.glucemia': 'azucar-ok' }
});
