/** Torsión de ovario. Ginecología, 4º curso. Duele como el ectópico, y el reloj corre para el ovario. */
import { fase, bien, mal, reg, caso, MSD } from './breve.js';

const calma = { vida: 6, hechos: ['via', 'analgesia'], texto: 'El dolor baja lo justo para poder explorarla.', nota: bien('analgesia') };

export default caso({
    id: 'torsion-ovario', asignatura: 'Ginecología', nombre: 'Irene', edad: 22, sexo: 'm', triaje: 2, dificultad: 5,
    llegada: 'Dolor brusco en la parte baja de la barriga, a la izquierda, en clase de spinning. No ha parado de vomitar.',
    saludo: 'Es como si… me retorcieran algo por dentro.',
    avatar: { complexion: 'delgado', piel: 2, pelo: { estilo: 'coleta', color: '#4a2d1b' }, ojos: '#5b7a5a', ropa: { color: '#e08a3c' } },

    vida: 74, tiempoIdeal: 18, diagnostico: 'torsion',
    fases: [
        fase(null, 0.5, [106, 124, 76, 98, 20, 37.2], [138, 90, 52, 92, 30, 38]),
        fase('analgesia', 0.3, [92, 120, 74, 98, 17, 37.2], [130, 90, 52, 92, 28, 38])
    ],
    apariencia: [{ expresion: 'dolor', palidez: 0.4, sudor: true }, { si: 'via', via: true }, { si: 'analgesia', expresion: 'neutro', sudor: false, palidez: 0.25 }, { si: 'analgesia eco', expresion: 'miedo' }],

    preguntas: {
        motivo: { texto: 'La barriga, abajo. Nunca me ha dolido nada tanto.' },
        inicio: { texto: 'Hace dos horas, de golpe. La semana pasada me dio dos veces, pero se me pasó solo.', nota: bien('intermitente') },
        dolor: { texto: 'Abajo a la izquierda. No se va del todo, pero viene en oleadas.', nota: bien('dolor') },
        otros: { texto: 'He vomitado cuatro veces. Ni fiebre, ni diarrea, ni me escuece al orinar.' },
        antecedentes: { texto: 'Un quiste en el ovario. Me dijeron que ya lo mirarían.' },
        embarazo: { texto: 'Hace dos semanas. Tomo la píldora y no me he saltado ninguna.' },
        alergias: { texto: 'A nada.' }
    },
    exploracion: {
        inspeccion: { texto: 'Pálida y encogida. Cambia de postura sin encontrar ninguna buena.' },
        abdomen: { texto: 'Duele mucho al apretar abajo, a la izquierda. La barriga no está dura.', nota: bien('abdomen') },
        renal: { texto: 'No duele en ningún lado.' }
    },
    pruebas: {
        gestacion: { texto: 'Negativo.', hechos: ['test'], imagen: { tipo: 'test', nombre: 'Embarazo' }, nota: bien('gestacion') },
        eco: { opcion: 'utero', texto: 'Ovario izquierdo muy grande, con un quiste de 7 cm. Le llega algo de sangre, y eso no descarta nada.', hechos: ['eco'], imagen: { tipo: 'eco', modo: 'ovario' }, nota: bien('eco') },
        orina: { texto: 'Sin sangre ni infección.', nota: reg('orina', 0, 'Orina: razonable para descartar un cólico o una infección.') },
        analitica: { texto: 'Leucocitos algo altos. Hemoglobina normal.', nota: reg('analitica', 0, 'Analítica: útil para el quirófano, aunque no da el diagnóstico.') },
        tc: { opcion: 'abdomen', texto: 'Una masa en la pelvis izquierda. Media hora y mucha radiación para verlo peor que con la ecografía.', nota: mal('tc', 60, 'TC en una mujer de 22 años: la ecografía es mejor aquí, no irradia y tarda dos minutos.') }
    },
    tratamientos: {
        morfina: calma,
        paracetamol: { vida: 3, hechos: ['via', 'analgesia'], texto: 'Alivia algo. Se queda corto.', nota: bien('analgesia') },
        suero: { vida: 1, hechos: ['via'], texto: 'Ha vomitado mucho: le viene bien, y la dejas en ayunas.' },
        ibuprofeno: { texto: 'Lo vomita.', nota: mal('ibuprofeno', 30, 'Una pastilla a quien no para de vomitar: la analgesia, en vena.') },
        paracetamolO: { texto: 'Lo vomita.', nota: mal('pastilla', 30, 'Una pastilla a quien no para de vomitar: la analgesia, en vena.') },
        antibiotico: { hechos: ['via'], texto: 'No cambia nada. El ovario sigue girado.', nota: mal('antibiotico', 50, 'Antibiótico: no hay infección. Lo que falta es devolver la sangre al ovario.') },
        heparina: { vida: -10, hechos: ['via'], texto: 'Ahora sangrará más cuando la operen.', nota: mal('heparina', 110, 'Heparina antes de una operación urgente: más sangrado y ningún beneficio.') }
    },
    claves: [['intermitente', 40, 'Preguntar cómo empezó y si le había pasado antes'], ['dolor', 30, 'Preguntar dónde y cómo duele'], ['abdomen', 50, 'Palpar el abdomen'], ['gestacion', 90, 'Test de embarazo, siempre'], ['eco', 120, 'Ecografía de útero y ovarios'], ['analgesia', 70, 'Analgesia en vena']],
    diagnosticos: [['torsion', 'Torsión de ovario'], ['ectopico', 'Embarazo ectópico'], ['apendicitis', 'Apendicitis aguda'], ['colico', 'Cólico renal'], ['epi', 'Enfermedad inflamatoria pélvica'], ['gastroenteritis', 'Gastroenteritis']],
    destinos: {
        quirofano: { bien: true, si: 'eco', texto: 'Por laparoscopia, desenroscan el ovario y quitan el quiste. Estaba morado, y en unos minutos recupera el color: se salva.', mal: 'Al quirófano hay que llegar con una sospecha clara. Una ecografía son dos minutos.' },
        observacion: { mal: 'Cada hora girado, el ovario pierde. No es momento de observar.' },
        planta: { mal: 'Ingresada sin operar, pierde el ovario.' },
        uci: { mal: 'Está estable. Lo que necesita es un quirófano.' },
        alta: { mal: 'Se va con el ovario retorcido. Cuando vuelva, ya no servirá.' }
    },
    explicacion: [
        'Dolor brusco a un lado, vómitos, un quiste conocido y episodios que se pasaban solos: el ovario se giraba y se soltaba, hasta que se quedó girado.',
        'En una mujer con dolor en la parte baja de la barriga, el test de embarazo va primero, siempre. Negativo, el ectópico baja mucho en la lista.',
        'La ecografía enseña el ovario grande. Que llegue algo de sangre en el Doppler no descarta la torsión: manda la sospecha.',
        'Se opera cuanto antes, por laparoscopia. Se desenrosca y se conserva el ovario aunque tenga mal color, porque casi siempre se recupera.'
    ],
    fuentes: [
        ['Manual MSD: torsión anexial', MSD + 'ginecolog%C3%ADa-y-obstetricia/otros-trastornos-ginecol%C3%B3gicos/torsi%C3%B3n-anexial'],
        ['ACOG, opinión 783: torsión anexial', 'https://pubmed.ncbi.nlm.nih.gov/31348225/']
    ],
    pistas: { 'preguntas.motivo': 'dolor-bajo', 'preguntas.inicio': 'subito intermitente', 'preguntas.dolor': 'dolor-bajo dolor-lado', 'preguntas.otros': 'vomitos', 'preguntas.antecedentes': 'quiste', 'exploracion.abdomen': 'dolor-lado', 'exploracion.renal': 'renal-ok', 'pruebas.gestacion': 'no-embarazo', 'pruebas.eco.utero': 'ovario', 'pruebas.orina': 'orina-ok' }
});
