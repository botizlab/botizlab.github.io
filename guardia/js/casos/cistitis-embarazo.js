/** Cistitis en una embarazada. Infecciosas y obstetricia, 4º curso. Lo mismo que la otra, y casi nada igual. */
import { fase, bien, mal, reg, caso } from './breve.js';

export default caso({
    id: 'cistitis-embarazo', asignatura: 'Obstetricia', nombre: 'Amira', edad: 29, sexo: 'm', triaje: 4, dificultad: 3,
    llegada: 'Escozor al orinar desde anoche. Y una noticia que aún no ha contado en casa.',
    saludo: 'Vengo por una tontería, pero prefería preguntar.',
    avatar: { complexion: 'medio', piel: 3, pelo: { estilo: 'melena', color: '#2b1a14' }, ojos: '#4b3222' },

    vida: 90, tiempoIdeal: 18, diagnostico: 'cistitis',
    fases: [fase(null, 0, [84, 112, 68, 99, 16, 36.8], [128, 88, 50, 93, 28, 38.6])],
    apariencia: [{ expresion: 'dolor' }, { si: 'fosfomicina', expresion: 'alivio' }],

    preguntas: {
        motivo: { texto: 'Me escuece al hacer pis y voy cada dos por tres.', nota: bien('sintomas') },
        inicio: { texto: 'Anoche. Nunca había tenido nada así.' },
        dolor: { texto: 'Abajo, al final de orinar. En la espalda, nada.' },
        otros: { texto: 'Ni fiebre, ni vómitos, ni he manchado.', nota: bien('alarma') },
        embarazo: { texto: 'Estoy de catorce semanas. Solo lo sabe mi hermana.', hechos: ['embarazo'], nota: bien('embarazo') },
        medicacion: { texto: 'Ácido fólico y yodo.' },
        alergias: { texto: 'A nada.' }
    },
    exploracion: {
        inspeccion: { texto: 'Buen aspecto. Se toca la barriga sin darse cuenta.' },
        abdomen: { texto: 'Blando. Molesta un poco encima del pubis.' },
        renal: { texto: 'No duele en ningún lado.', nota: bien('renal') }
    },
    pruebas: {
        orina: { texto: 'Leucocitos y nitritos positivos.', imagen: { tipo: 'tira', valores: [['Leucocitos', '+++'], ['Nitritos', '+'], ['Sangre', '+'], ['Proteínas', 'neg'], ['Glucosa', 'neg']] }, nota: bien('orina') },
        urocultivo: [
            { si: 'fosfomicina', texto: 'Recogido, aunque ya había tomado el antibiótico.', nota: mal('cultivo-tarde', 40, 'El urocultivo se recoge antes del antibiótico. Después, puede salir negativo sin serlo.') },
            { hechos: ['cultivo'], texto: 'Recogido a mitad del chorro y enviado. Se repetirá una semana después de tratarla, para ver que se ha curado.', nota: bien('cultivo') }
        ],
        gestacion: { texto: 'Positivo.', imagen: { tipo: 'test', positivo: true, nombre: 'Embarazo' }, nota: reg('gestacion', 0, 'Test de embarazo: si no lo preguntas, al menos así te enteras.') },
        eco: { opcion: 'utero', texto: 'Un feto de catorce semanas que no para quieto. Corazón a 150.', nota: reg('eco', 0, 'Ecografía: no hacía falta para la cistitis, pero se ha ido contenta.') },
        rx: { texto: 'Nada que ver, y has irradiado sin motivo.', nota: mal('rx', 80, 'Radiografía en una embarazada sin que fuera a cambiar nada.') },
        tc: { texto: 'Nada que ver, y has irradiado sin motivo.', nota: mal('tc', 140, 'TC en una embarazada por una cistitis: mucha radiación para nada.') }
    },
    tratamientos: {
        fosfomicina: [
            { si: 'fosfomicina', texto: 'Con un sobre basta.' },
            { vida: 10, hechos: ['fosfomicina'], texto: 'Se bebe los 3 gramos. Se puede usar en el embarazo.', nota: bien('fosfomicina') }
        ],
        paracetamolO: { texto: 'Le alivia. Es el analgésico de elección en el embarazo.', nota: reg('paracetamol', 0, 'Paracetamol: buena elección para las molestias.') },
        ibuprofeno: { texto: 'Se lo toma. Luego lee el prospecto y te mira mal.', nota: mal('ibuprofeno', 70, 'Ibuprofeno en el embarazo: se evita, sobre todo a partir de la semana 20. Para el dolor, paracetamol.') },
        amoxicilina: { texto: 'Se lo toma. Muchas bacterias de la orina no se enteran.', nota: mal('amoxicilina', 50, 'Amoxicilina sin cultivo: se puede usar en el embarazo, pero muchas cepas de E. coli son resistentes.') },
        antibiotico: { texto: 'Le pones una vía para lo que cura un sobre.', nota: mal('iv', 70, 'Antibiótico intravenoso: sin fiebre ni dolor renal, sobra.') },
        consejos: { texto: 'Si aparece fiebre o dolor en la espalda, que vuelva el mismo día. En el embarazo, la infección sube al riñón con más facilidad.' }
    },
    claves: [['sintomas', 30, 'Preguntar por los síntomas al orinar'], ['alarma', 40, 'Descartar fiebre y sangrado'], ['embarazo', 80, 'Preguntar por el embarazo'], ['renal', 40, 'Comprobar que no duelen los riñones'], ['orina', 40, 'Analizar la orina'], ['cultivo', 90, 'Urocultivo antes del antibiótico'], ['fosfomicina', 110, 'Fosfomicina en dosis única']],
    diagnosticos: [['cistitis', 'Cistitis aguda'], ['pielonefritis', 'Pielonefritis'], ['vaginitis', 'Vaginitis'], ['colico', 'Cólico renal'], ['ectopico', 'Embarazo ectópico'], ['aborto', 'Amenaza de aborto']],
    destinos: {
        alta: { bien: true, si: 'fosfomicina', texto: 'A casa, tratada y con el cultivo en marcha. Su matrona pedirá otro en una semana.', mal: 'Se va sin tratar. En el embarazo, una cistitis sube al riñón con facilidad.' },
        observacion: { mal: 'Sin fiebre ni dolor renal, no hay nada que vigilar.' },
        planta: { mal: 'Se ingresa si hay pielonefritis. Esto es una cistitis.' }
    },
    explicacion: [
        'Los síntomas son los de cualquier cistitis. Lo que cambia es ella: por eso se pregunta siempre por el embarazo.',
        'En una embarazada se hace urocultivo siempre, antes de tratar, y otro después para comprobar que se ha curado. En una mujer joven que no lo está, no hace falta.',
        'La fosfomicina en dosis única es la primera opción en las guías españolas. Una infección sin tratar puede acabar en pielonefritis y adelantar el parto.'
    ],
    fuentes: [
        ['Sacyl: cistitis aguda en el embarazo', 'https://www.saludcastillayleon.es/portalmedicamento/es/estrategias-programas/antimicrobianos/revision-guias-sacyl-pran-proa.ficheros/2045495-Infecci%C3%B3n%20urinaria.%20Cistitis%20aguda%20sintom%C3%A1tica%20en%20el%20embarazo.pdf'],
        ['NICE NG109: infección urinaria baja', 'https://www.nice.org.uk/guidance/ng109/chapter/Recommendations'],
        ['Guía europea de urología: infecciones', 'https://uroweb.org/guidelines/urological-infections/chapter/the-guideline']
    ],
    pistas: { 'preguntas.motivo': 'escozor', 'preguntas.dolor': 'dolor-bajo', 'preguntas.embarazo': 'embarazo', 'exploracion.renal': 'renal-ok', 'pruebas.orina': 'orina-bacterias', 'pruebas.gestacion': 'embarazo', 'pruebas.eco.utero': 'embarazo-dentro' }
});
