/**
 * Corazón, venas, desmayos y tensión. Cada problema se escribe una vez y
 * después llegan otras personas con lo mismo, cada una con su historia.
 */
import { nuevo, variante, reg, mal, msd, nice, aafp } from './breve.js';

const ecgBien = { imagen: { tipo: 'ecg' } };
const azucar = (valor, texto = 'Glucemia: rápida y razonable aquí.') => [`${valor} mg/dl.`, reg('glucemia', 0, texto), 'azucar-ok', { imagen: { tipo: 'glucometro', valor } }];

const tvp = nuevo({
    id: 'trombosis-pierna', asignatura: 'Cardiología', n: 'Gloria', edad: 46, sexo: 'm', triaje: 3, dif: 5,
    llega: 'Volvió de Japón hace tres días. Catorce horas sentada en ventanilla. Ahora una pierna no le entra en la bota.', dice: 'La otra bota me va perfecta.',
    c: [88, 124, 76, 97, 16, 37.1], det: 0.1, ideal: 24, dx: 'tvp', ap: [{ expresion: 'dolor' }, { si: 'heparina', expresion: 'neutro' }, { si: 'heparina consejos', expresion: 'alivio' }],
    P: {
        motivo: ['La pierna izquierda. Está como un jamón.', null, 'pantorrilla'], inicio: ['Desde anteayer, poco a poco. No me he dado ningún golpe.', 'inicio', 'sin-golpe dias'],
        dolor: 'En la pantorrilla, al andar. Tirante, como a punto de reventar.', otros: ['Ahogo no, ni dolor en el pecho. Fiebre, tampoco.', 'ahogo', 'sin-ahogo sin-fiebre'],
        viajes: ['El avión. No me levanté ni para ir al baño.', 'riesgo', 'inmovil'], antecedentes: 'Nada. Ni cáncer ni operaciones.', medicacion: ['La píldora.', null, 'pildora'], alergias: 'A nada.', familia: 'Mi madre tuvo una trombosis.', habitos: 'Fumo algo.'
    },
    X: {
        inspeccion: 'Respira tranquila y habla normal.', piernas: ['Una pantorrilla hinchada, caliente y dolorosa, tres centímetros más gruesa que la otra.', 'pierna', 'pantorrilla'],
        pulmon: ['Limpio en los dos lados.', 'pulmon', 'pulmon-limpio']
    },
    L: {
        'eco.piernas': ['Una vena no se aplasta al apretar: dentro hay un trombo.', 'eco', 'trombo-pierna'], analitica: ['Riñón y plaquetas normales.', reg('analitica', 0, 'Analítica: conviene mirar riñón y plaquetas antes de anticoagular.')],
        dimero: ['Alto.', reg('dimero', 25, 'Dímero D: con tanta sospecha no aporta nada. Sirve para descartar cuando la probabilidad es baja.')]
    },
    T: {
        heparina: ['Le pones la primera dosis en la barriga.', 'heparina'], paracetamolO: ['Le alivia.', reg('analgesia', 0, 'Analgesia: bien.')], consejos: ['Andar, seguir con el anticoagulante al menos tres meses, y venir corriendo si se ahoga o le duele el pecho.', 'consejos'],
        aas: ['Se la toma.', mal('aas', 50, 'Aspirina: no trata una trombosis venosa.')], antibiotico: ['Pasa por la vena. La pierna, igual.', mal('antibiotico', 60, 'Antibiótico: no es una infección.')]
    },
    claves: 'inicio 40 Preguntar cómo empezó y si hubo golpe | ahogo 70 Preguntar por ahogo y dolor de pecho | riesgo 60 Preguntar por viajes y tiempo sin moverse | pierna 80 Comparar las dos piernas | pulmon 30 Auscultar | eco 110 Ecografía de las venas | heparina 130 Empezar la anticoagulación | consejos 60 Explicar cuándo volver',
    dxs: 'tvp Trombosis venosa en la pierna | celulitis Celulitis | gemelo Rotura del gemelo | lumbalgia Ciática | gota Ataque de gota',
    va: ['alta', 'heparina', 'A casa con el anticoagulante y cita pronto. Sin ahogo, no hace falta ingresar.', 'Sin anticoagular, ese trombo puede acabar en el pulmón.'],
    por: ['Una sola pierna hinchada, caliente y sin golpe, tras muchas horas sin moverse: trombosis venosa hasta que se demuestre lo contrario.', 'Con probabilidad alta se va directo a la ecografía. El dímero D solo ayuda a descartar cuando es baja.', 'Se anticoagula ya, al menos tres meses. El peligro es que el trombo viaje al pulmón. Con una trombosis, la píldora con estrógenos se cambia por otro método.'],
    fuentes: [msd('trombosis venosa profunda', 'trastornos-cardiovasculares/enfermedades-de-las-venas-periféricas/trombosis-venosa-profunda'), nice('enfermedad tromboembólica', 'ng158')],
    sol: 'P motivo | P inicio | P otros | P viajes | X piernas | X pulmon | L eco piernas | T heparina | T consejos'
});

const fa = nuevo({
    id: 'fibrilacion-auricular', asignatura: 'Cardiología', n: 'Casimiro', edad: 74, sexo: 'h', triaje: 3, dif: 6,
    llega: 'Desde hace varios días nota el corazón como una lavadora centrifugando.', dice: 'Escucha, escucha. Si se oye desde fuera.',
    c: [138, 128, 80, 96, 19, 36.6], det: 0.2, mejora: ['betabloqueante', [88, 122, 76, 97, 16, 36.6]], ideal: 28, dx: 'fa', ap: [{ expresion: 'miedo', palidez: 0.2 }, { si: 'betabloqueante', expresion: 'neutro', palidez: 0 }, { si: 'betabloqueante heparina', expresion: 'alivio' }],
    P: {
        motivo: ['Palpitaciones. Va a su aire, sin compás.', null, 'palpitaciones'], inicio: ['No sé decirte. Tres días, cinco… Al principio pensé que era el café.', 'inicio', 'dias'],
        dolor: 'Dolor, no.', otros: ['Me canso antes, pero no me ahogo. No me he desmayado, y el habla y los brazos, bien.', 'alarma', 'cansancio sin-ahogo'],
        antecedentes: ['La tensión, desde hace años. Y azúcar. Sangrar, no he sangrado nunca.', 'riesgo', 'tension-cronica'], medicacion: 'La de la tensión y la del azúcar.', habitos: 'Un café. Bueno, cuatro.', alergias: 'A nada.'
    },
    X: {
        inspeccion: 'Buen color. Habla sin problema.', corazon: ['Latidos rápidos y sin ningún orden. Sin soplos.', 'corazon', 'irregular'], pulmon: ['Limpio en los dos lados.', 'pulmon', 'pulmon-limpio'],
        neuro: ['Todo normal.', reg('neuro', 0, 'Exploración neurológica: buena idea, el peligro de esto es el ictus.'), 'neuro-ok'], piernas: ['Sin edema.', null, 'piernas-ok'], cuello: ['Pulso irregular también aquí. Tiroides normal.', null, 'irregular']
    },
    L: {
        ecg: ['Rápido, estrecho, irregular y sin ondas P.', 'ecg', 'ecg-fa', { imagen: { tipo: 'ecg', irregular: true } }], analitica: ['Potasio y riñón normales. Pides también el tiroides.', 'analitica'],
        troponina: ['Negativa.', reg('troponina', 10, 'Troponina: sin dolor en el pecho no aportaba mucho.'), 'troponina-no'], 'eco.corazon': ['Late sin compás. Se contrae bien.', reg('eco', 0, 'Ecocardiograma: hay que hacerlo, aunque puede esperar.')], glucemia: azucar(134),
        'rx.torax': ['Sin agua en los pulmones.', reg('rx', 0, 'Radiografía: razonable.'), 'placa-ok', { imagen: { tipo: 'torax' } }]
    },
    T: {
        betabloqueante: ['El pulso baja a 88. Sigue irregular, pero ya no corre.', 'betabloqueante', '', { vida: 8 }], heparina: ['Empiezas la anticoagulación.', 'heparina'],
        consejos: ['Le explicas por qué necesita un anticoagulante, aunque se encuentre bien.', reg('consejos', 0, 'Explicar el tratamiento: imprescindible para que lo tome.')],
        rcp: ['Con la descarga, un trombo podría salir disparado al cerebro.', mal('descarga', 140, 'Descarga eléctrica: está estable y lleva días así. Sin anticoagular antes, puede provocar un ictus.')], aas: ['Se la toma.', mal('aas', 40, 'Aspirina: no protege del ictus en la fibrilación auricular, y sí hace sangrar.')]
    },
    claves: 'inicio 70 Preguntar desde cuándo | alarma 50 Buscar signos de gravedad | riesgo 60 Valorar el riesgo de ictus y de sangrado | corazon 50 Auscultar un ritmo sin orden | pulmon 30 Descartar agua en los pulmones | ecg 120 Electrocardiograma | analitica 40 Potasio, riñón y tiroides | betabloqueante 100 Frenar el pulso | heparina 110 Anticoagular',
    dxs: 'fa Fibrilación auricular | ansiedad Crisis de ansiedad | iamsest Infarto | arritmia Otra arritmia con riesgo de desmayo | hipertension Crisis hipertensiva',
    va: ['observacion', 'betabloqueante heparina', 'Unas horas con el monitor. Con el pulso controlado, a casa con su anticoagulante.', 'Antes hay que frenar el pulso y anticoagular.'], no: { hemodinamica: 'No hay ninguna arteria cerrada.', quirofano: 'No hay nada que operar.' },
    por: ['Pulso rápido y sin ningún orden, con un electro sin ondas P: fibrilación auricular.', 'Está estable: se frena el pulso. Como no se sabe cuándo empezó, o hace más de 48 horas, no se da una descarga sin anticoagular antes.', 'Por edad, tensión y diabetes, el riesgo de ictus es alto: necesita un anticoagulante. La aspirina no sirve.'],
    fuentes: [msd('fibrilación auricular', 'trastornos-cardiovasculares/arritmias-cardíacas-específicas/fibrilación-auricular'), nice('fibrilación auricular', 'ng196')],
    sol: 'P motivo | P inicio | P otros | P antecedentes | X corazon | X pulmon | L ecg | T betabloqueante | L analitica | T heparina'
});

const pericarditis = nuevo({
    id: 'pericarditis', asignatura: 'Cardiología', n: 'Rodrigo', edad: 31, sexo: 'h', triaje: 2, dif: 6,
    llega: 'Dolor en el pecho desde ayer. Ha dormido sentado, abrazado a un cojín.', dice: 'Tumbado me muero. Así, inclinado, no tanto.',
    c: [94, 122, 74, 98, 18, 37.7], ideal: 26, dx: 'pericarditis', ap: [{ expresion: 'dolor' }, { si: 'ibuprofeno', expresion: 'neutro' }, { si: 'ibuprofeno colchicina', expresion: 'alivio' }],
    P: {
        motivo: 'El pecho. Pincha.', inicio: ['Desde ayer, y va a más. Hace dos semanas pasé un trancazo.', 'inicio', 'dias'],
        dolor: ['Como un cuchillo, en el centro. Peor al respirar hondo y al tumbarme. Si me echo hacia delante, mejora.', 'dolor', 'postural pleuritico'],
        otros: ['Unas décimas. No me ahogo ni me he desmayado.', 'alarma', 'sin-ahogo'], antecedentes: 'Nada. Ni úlcera.', familia: 'Del corazón, nadie.', habitos: 'No fumo. Vino, en las bodas.', alergias: 'A nada.', viajes: 'No he viajado.'
    },
    X: {
        inspeccion: 'Se sienta inclinado hacia delante. Buen color.', corazon: ['Un roce, como pisar nieve, que se oye mejor al inclinarse.', 'roce', 'roce'], pulmon: ['Limpio en los dos lados.', null, 'pulmon-limpio'],
        cuello: ['Venas normales: el corazón se llena bien.', 'cuello', 'cuello-normal'], piernas: ['Normales.', null, 'piernas-ok']
    },
    L: {
        ecg: ['El ST está elevado en casi todas las derivaciones, con forma de sonrisa.', 'ecg', 'ecg-st-todo', { imagen: { tipo: 'ecg', st: 9 } }], troponina: ['Negativa: el músculo no está afectado.', 'troponina', 'troponina-no'],
        'eco.corazon': ['Una lámina fina de líquido alrededor. El corazón late sin estorbos.', 'eco', 'liquido-corazon'], analitica: ['PCR alta. Riñón normal.', reg('analitica', 0, 'Analítica: la inflamación apoya el diagnóstico.')], 'rx.torax': ['Normal.', reg('rx', 0, 'Radiografía: descarta otras causas.'), 'placa-ok', { imagen: { tipo: 'torax' } }]
    },
    T: {
        ibuprofeno: ['En una hora puede apoyar la espalda.', 'ibuprofeno'], colchicina: ['Se la toma. Evitará que vuelva.', 'colchicina'], consejos: ['Nada de deporte hasta estar del todo bien. Si se ahoga, se marea o hay fiebre alta, que vuelva.', 'consejos'], aine: ['Le alivia.', 'ibuprofeno', '', { hechos: ['ibuprofeno'] }],
        heparina: ['Le das heparina con el pericardio inflamado.', mal('heparina', 120, 'Heparina: aquí no hay trombo, y puede hacer sangrar dentro del pericardio.')], nitro: ['Le duele la cabeza, y el pecho, igual.', mal('nitro', 60, 'Nitroglicerina: no es un problema de las coronarias.')],
        corticoide: ['Mejora. Y tendrá más papeletas para recaer.', mal('corticoide', 50, 'Corticoide: se deja para cuando el resto no sirve. Aumenta las recaídas.')]
    },
    claves: 'inicio 40 Preguntar por una infección reciente | dolor 70 Ver si cambia con la postura | alarma 40 Buscar signos de gravedad | roce 50 Oír el roce | cuello 30 Mirar las venas del cuello | ecg 110 Electrocardiograma | troponina 50 Troponina | eco 60 Ecografía del corazón | ibuprofeno 90 Antiinflamatorio | colchicina 60 Colchicina | consejos 40 Reposo y cuándo volver',
    dxs: 'pericarditis Pericarditis | iamcest Infarto con ST elevado | tep Embolia de pulmón | neumotorax Neumotórax | reflujo Reflujo',
    va: ['alta', 'ibuprofeno', 'A casa, con antiinflamatorio, colchicina y sin deporte.', 'Se va con el dolor sin tratar.'], no: { hemodinamica: 'El ST está elevado en todas partes, no en el territorio de una arteria.' },
    por: ['Dolor que pincha, empeora al tumbarse y mejora inclinándose hacia delante, tras una infección: pericarditis.', 'El ST sube en casi todas las derivaciones. En un infarto sube solo en las de una arteria.', 'Antiinflamatorio y colchicina. Con mucho líquido, fiebre alta o la troponina alta, se ingresa.'],
    fuentes: [msd('pericarditis', 'trastornos-cardiovasculares/miocarditis-y-pericarditis/pericarditis'), aafp('pericarditis aguda', '2014/0401/p553')],
    sol: 'P motivo | P dolor | L ecg | P inicio | P otros | X corazon | X cuello | L troponina | L eco corazon | T ibuprofeno | T colchicina | T consejos'
});

const vasovagal = nuevo({
    id: 'sincope-vasovagal', asignatura: 'Cardiología', n: 'Jaime', edad: 20, sexo: 'h', triaje: 4, dif: 3,
    llega: 'Estudiante de Medicina. Primer día de prácticas en quirófano. Ha visto el bisturí y el suelo, en ese orden.', dice: 'Que no se entere mi tutora.',
    c: [68, 112, 68, 99, 15, 36.4], ideal: 17, dx: 'vasovagal', ap: [{ expresion: 'miedo', palidez: 0.35 }, { si: 'tumbar', expresion: 'neutro', palidez: 0.1 }, { si: 'tumbar consejos', expresion: 'alivio', palidez: 0 }],
    P: {
        motivo: ['Me he desmayado. Delante de todos.', null, 'desmayo'], inicio: ['De pie, con calor y la mascarilla puesta. Empezaron a operar y noté sudor, pitidos y todo negro.', 'aviso', 'prodromo nervios'],
        dolor: 'En el orgullo.', otros: ['Estuve segundos en el suelo, y me desperté sabiendo dónde estaba. Ni dolor en el pecho ni palpitaciones.', 'despertar', 'recupera'],
        antecedentes: 'Me pasó una vez, con una vacuna.', familia: ['Nadie ha muerto joven ni tiene nada del corazón.', 'familia', 'familia-ok'], medicacion: 'Nada.', alergias: 'A nada.', habitos: 'No había desayunado.'
    },
    X: {
        inspeccion: 'Algo pálido, pero habla y bromea. No se ha mordido la lengua.', corazon: ['Rítmico, sin soplos.', 'corazon', 'corazon-ok'], neuro: ['Todo normal.', null, 'neuro-ok'], tension: ['Igual en la camilla que de pie.', reg('tension', 0, 'Tensión tumbado y de pie: buena idea en un desmayo.'), 'tension-ok']
    },
    L: { ecg: ['Normal: ni bloqueos ni nada raro.', 'ecg', 'ecg-ok', ecgBien], glucemia: azucar(88), 'tc.craneo': ['Normal.', mal('tc', 60, 'TC de cráneo: en un desmayo con aviso y sin golpe en la cabeza no sirve de nada.')] },
    T: { tumbar: ['Con las piernas en alto le vuelve el color.', 'tumbar'], consejos: ['Desayunar, beber agua, y al primer aviso sentarse o tumbarse. Apretar los puños y cruzar las piernas ayuda.', 'consejos'], azucar: ['Se bebe el zumo.', reg('zumo', 0, 'Zumo: no es la causa, pero llevaba horas en ayunas.')], suerooral: ['Se lo bebe.', reg('agua', 0, 'Beber: ayuda a que no se repita.')] },
    claves: 'aviso 70 Preguntar qué notó antes | despertar 60 Preguntar cómo se despertó | familia 60 Preguntar por muertes súbitas en la familia | corazon 50 Auscultar el corazón | ecg 120 Electrocardiograma, siempre | tumbar 50 Tumbar y levantar las piernas | consejos 80 Enseñar a frenar el siguiente',
    dxs: 'vasovagal Desmayo vasovagal | arritmia Desmayo por una arritmia | epilepsia Crisis epiléptica | hipoglucemia Azúcar bajo | ortostatica Bajada de tensión al levantarse',
    va: ['alta', '', 'A casa, con un buen desayuno. Mañana será otro día.'],
    por: ['Calor, sudor, vista negra, unos segundos en el suelo y un despertar limpio: desmayo vasovagal.', 'Todo el mundo que se desmaya se lleva un electro. Da miedo lo contrario: sin aviso, haciendo deporte, con dolor de pecho o con muertes jóvenes en la familia.', 'Ni TC ni más pruebas si la historia es clara.'],
    fuentes: [msd('síncope', 'trastornos-cardiovasculares/síntomas-de-las-enfermedades-cardiovasculares/síncope'), nice('pérdida transitoria de conciencia', 'cg109')],
    sol: 'P motivo | T tumbar | P inicio | P otros | P familia | X corazon | L ecg | T consejos'
});

const ortostatica = nuevo({
    id: 'hipotension-ortostatica', asignatura: 'Cardiología', n: 'Leoncio', edad: 79, sexo: 'h', triaje: 3, dif: 5,
    llega: 'Se ha caído de madrugada camino del baño. Es la tercera vez este mes.', dice: 'La culpa es de la alfombra.',
    c: [78, 124, 70, 97, 15, 36.4], ideal: 20, dx: 'ortostatica', ap: [{ expresion: 'neutro', palidez: 0.2 }, { si: 'retirar', expresion: 'alivio', palidez: 0 }],
    P: {
        motivo: ['Me levanté y se me fue todo. No llegué ni a encender la luz.', null, 'mareo desmayo'], inicio: ['Siempre igual: al levantarme de la cama o del sillón. Desde hace tres semanas.', 'inicio', 'semanas'],
        dolor: 'El codo, de la caída. En la cabeza no me di.', otros: ['Ni dolor en el pecho ni palpitaciones. Sabía dónde estaba.', 'alarma', 'recupera'],
        medicacion: ['Dos para la tensión. Y hace tres semanas me dieron otra, para la próstata.', 'farmacos', 'pastillas-tension'], antecedentes: 'La tensión y la próstata.', habitos: 'Bebo poca agua, por no levantarme a orinar.', alergias: 'A nada.', familia: 'Nada del corazón.'
    },
    X: {
        tension: ['En la camilla, 136/76. A los dos minutos de pie, 98/58, y se marea.', 'tension', 'tension-cae'], corazon: ['Rítmico, sin soplos.', 'corazon', 'corazon-ok'], neuro: ['Todo normal.', 'neuro', 'neuro-ok'],
        inspeccion: 'Boca algo seca. Un moratón en el codo.', manos: 'Codo con un moratón. Lo mueve bien.', garganta: 'Boca algo seca.'
    },
    L: { ecg: ['Normal.', 'ecg', 'ecg-ok', ecgBien], analitica: ['Sin anemia. Riñón normal para su edad.', reg('analitica', 0, 'Analítica: descarta anemia y deshidratación.')], glucemia: azucar(104), 'tc.craneo': ['Normal.', reg('tc', 25, 'TC de cráneo: no se golpeó la cabeza ni toma anticoagulantes.')] },
    T: {
        retirar: ['Le quitas la de la próstata y le bajas una de la tensión, hablándolo con su centro de salud.', 'retirar'], consejos: ['Sentarse un minuto antes de ponerse de pie, beber más, y luz en el pasillo. La alfombra, fuera también.', 'consejos'],
        suerooral: ['Se lo bebe.', reg('agua', 0, 'Beber más: forma parte del tratamiento.')], suero: ['Le sube la tensión un rato.', reg('suero', 20, 'Suero: puede beber, y mañana volvería a caerse si sigue con las mismas pastillas.')]
    },
    claves: 'inicio 50 Preguntar qué hacía al caerse | alarma 50 Preguntar por dolor de pecho y palpitaciones | farmacos 90 Repasar todos los medicamentos | tension 110 Medir la tensión tumbado y de pie | corazon 30 Auscultar el corazón | neuro 40 Exploración neurológica | ecg 60 Electrocardiograma | retirar 120 Quitar el fármaco culpable | consejos 60 Enseñar a levantarse despacio',
    dxs: 'ortostatica Bajada de tensión al levantarse | vasovagal Desmayo vasovagal | arritmia Desmayo por una arritmia | ictus Ictus | vertigo Vértigo posicional',
    va: ['alta', 'retirar', 'A casa, con una pastilla menos y una lámpara más.', 'Si sigue con las mismas pastillas, volverá a caerse esta noche.'],
    por: ['Se marea justo al ponerse de pie, y la tensión cae más de 20: hipotensión ortostática.', 'En gente mayor casi siempre hay un fármaco detrás: los de la próstata, los diuréticos, los de la tensión, algunos para dormir.', 'La exploración que lo aclara cuesta tres minutos: tensión tumbado y de pie.'],
    fuentes: [msd('hipotensión ortostática', 'trastornos-cardiovasculares/síntomas-de-las-enfermedades-cardiovasculares/hipotensión-ortostática'), aafp('hipotensión ortostática', '2022/0100/p39')],
    sol: 'P motivo | P inicio | P otros | P medicacion | X tension | X corazon | X neuro | L ecg | T retirar | T consejos'
});

const hta = nuevo({
    id: 'tension-alta', asignatura: 'Cardiología', n: 'Paquita', edad: 68, sexo: 'm', triaje: 4, dif: 4,
    llega: 'Se ha tomado la tensión en la farmacia: 188/104. La han mandado corriendo. Ha venido corriendo.', dice: '¿Me va a dar algo? Dime la verdad.',
    c: [92, 186, 102, 98, 17, 36.5], mejora: ['calma', [78, 168, 92, 98, 15, 36.5], 0], ideal: 22, dx: 'hta-cronica', ap: [{ expresion: 'miedo', rubor: 0.2 }, { si: 'calma', expresion: 'neutro', rubor: 0 }, { si: 'calma consejos', expresion: 'alivio' }],
    P: {
        motivo: 'La tensión. Por las nubes. Encontrarme, me encuentro bien.', inicio: 'En la farmacia, hace un rato. Hacía meses que no me la miraba.', dolor: ['Nada. Ni el pecho, ni la cabeza, ni la espalda.', 'pecho'],
        otros: ['Veo bien, hablo bien y no me ahogo. Nervios, los que quieras.', 'alarma', 'nervios sin-ahogo'], antecedentes: ['La tensión, desde los cincuenta y tantos.', null, 'tension-cronica'],
        medicacion: ['La pastilla… Llevo dos semanas sin ella. Se me acabó y no he ido a por la receta.', 'pastillas'], habitos: 'Anoche cené jamón. Y anteayer.', alergias: 'A nada.', familia: 'Mi padre, la tensión también.'
    },
    X: { inspeccion: 'Tiene miedo, pero buen aspecto.', neuro: ['Habla, cara, fuerza y vista normales.', 'neuro', 'neuro-ok'], corazon: ['Rítmico, sin soplos.', null, 'corazon-ok'], pulmon: ['Limpio en los dos lados.', null, 'pulmon-limpio'], tension: ['Igual en los dos brazos.', reg('tension', 0, 'Tensión en los dos brazos: bien.')], piernas: ['Sin edema.', null, 'piernas-ok'] },
    L: {
        ecg: ['Normal.', 'ecg', 'ecg-ok', ecgBien], orina: ['Sin sangre ni proteínas.', 'orina', 'orina-ok', { imagen: { tipo: 'tira', valores: [['Leucocitos', 'neg'], ['Nitritos', 'neg'], ['Sangre', 'neg'], ['Proteínas', 'neg'], ['Glucosa', 'neg']] } }],
        analitica: ['Riñón e iones normales.', reg('analitica', 0, 'Analítica: mirar el riñón es razonable.')], troponina: ['Negativa.', reg('troponina', 20, 'Troponina: sin dolor en el pecho no hacía falta.')]
    },
    T: {
        calma: ['Veinte minutos en silencio y vuelves a medir: 168/92. Ya ha bajado sola.', 'calma'], consejos: ['Retomar su pastilla hoy, menos sal, y la tensión de nuevo esta semana en su centro de salud. Si hay dolor en el pecho, habla rara o ahogo, corriendo.', 'consejos'],
        betabloqueante: ['Baja a 110 de golpe. Se marea y ve doble.', mal('bajar', 130, 'Bajar la tensión de golpe en la vena: sin ningún órgano dañado, puede provocar un ictus.'), '', { vida: -12 }], nitro: ['Baja de golpe y se marea.', mal('bajar', 130, 'Bajar la tensión de golpe: sin ningún órgano dañado, puede provocar un ictus.'), '', { vida: -12 }],
        furosemida: ['Se pasa la tarde en el baño.', mal('furosemida', 50, 'Furosemida: no le sobra líquido.')], ansiolitico: ['Se duerme.', reg('ansiolitico', 20, 'Benzodiacepina: con un rato de calma bastaba.')]
    },
    claves: 'pecho 50 Preguntar por dolor en el pecho | alarma 70 Preguntar por vista, habla y ahogo | pastillas 70 Preguntar si toma su tratamiento | neuro 60 Exploración neurológica | ecg 60 Electrocardiograma | orina 40 Mirar proteínas y sangre en la orina | calma 100 Repetir la toma tras un rato de calma | consejos 100 Retomar su tratamiento y revisión',
    dxs: 'hta-cronica Tensión alta sin daño | hipertension Emergencia hipertensiva | ansiedad Crisis de ansiedad | ictus Ictus | iamsest Infarto',
    va: ['alta', 'consejos', 'A casa, con su pastilla de siempre y sin jamón unos días.', 'Antes explícale qué tiene que hacer con su pastilla.'],
    por: ['Una cifra alta sin síntomas no es una emergencia. Lo que manda es si hay daño: corazón, cerebro, riñón u ojos.', 'Se repite la toma tras un rato de calma y se retoma el tratamiento. Bajarla de golpe es peligroso.', 'La causa más frecuente es haber dejado la pastilla.'],
    fuentes: [msd('hipertensión', 'trastornos-cardiovasculares/hipertensión/hipertensión'), nice('hipertensión en adultos', 'ng136')],
    sol: 'P motivo | P dolor | P otros | P medicacion | X neuro | L ecg | L orina | T calma | T consejos'
});

const ansiedad = nuevo({
    id: 'crisis-ansiedad', asignatura: 'Cardiología', n: 'Mireia', edad: 23, sexo: 'm', triaje: 3, dif: 4,
    llega: 'Se ahoga, le hormiguean las manos y cree que le está dando un infarto. El MIR es dentro de un mes.', dice: 'Me… estoy… muriendo…',
    c: [112, 128, 80, 99, 26, 36.6], mejora: ['calma', [84, 118, 74, 99, 16, 36.6]], ideal: 18, dx: 'ansiedad', ap: [{ expresion: 'miedo', sudor: true }, { si: 'calma', expresion: 'neutro', sudor: false }, { si: 'calma consejos', expresion: 'alivio' }],
    P: {
        motivo: ['El aire… y el corazón, que se me sale…', null, 'ahogo palpitaciones'], inicio: ['Hace veinte minutos, estudiando. Pensé que no me daba tiempo a nada, y de repente, esto.', 'inicio', 'nervios'],
        dolor: 'Una presión en el pecho, sin más. No se va a ningún sitio.', otros: ['Las manos dormidas, y la boca. Fiebre, no. No me he desmayado.', 'otros', 'hormigueo'],
        antecedentes: ['Nada. Una vez me pasó algo parecido, en selectividad.', 'antecedentes'], habitos: ['Cinco cafés. ¿Son muchos?', 'cafe'], medicacion: 'Nada.', alergias: 'A nada.', viajes: 'De la biblioteca a casa.', familia: 'Nada del corazón.'
    },
    X: {
        inspeccion: 'Respira muy deprisa. Buen color, y los labios rosados.', corazon: ['Rápido y rítmico, sin soplos.', 'corazon', 'corazon-ok'], pulmon: ['Limpio en los dos lados, y entra aire de sobra.', 'pulmon', 'pulmon-limpio'], piernas: ['Normales, sin hinchazón.', null, 'piernas-ok'], neuro: ['Todo normal.', null, 'neuro-ok']
    },
    L: { ecg: ['Pulso rápido y nada más.', 'ecg', 'ecg-ok', ecgBien], glucemia: azucar(96), troponina: ['Negativa.', reg('troponina', 25, 'Troponina: a esta edad y con esta historia no hacía falta.')], gasometria: ['Le falta CO₂ de tanto respirar.', reg('gasometria', 15, 'Gasometría: explica el hormigueo, pero duele y no cambia nada.')] },
    T: {
        calma: ['Te sientas a su lado. «Coge aire en cuatro, suéltalo en seis.» A los cinco minutos, las manos despiertan.', 'calma', '', { vida: 6 }], consejos: ['Le explicas qué ha pasado: asusta, pero no es peligroso. Si se repite, hay terapia que funciona. Y menos café.', 'consejos'],
        ansiolitico: ['Se le pasa, medio dormida la tarde entera.', reg('ansiolitico', 25, 'Benzodiacepina: con compañía y respiración suele bastar.')], oxigeno: ['Se pone la mascarilla. Tiene el oxígeno al 99 %.', mal('oxigeno', 30, 'Oxígeno: satura al 99 %, no le falta.')]
    },
    claves: 'inicio 60 Preguntar qué pasaba cuando empezó | otros 40 Preguntar por otros síntomas | antecedentes 40 Preguntar si le ha pasado antes | cafe 30 Preguntar por café y otras sustancias | corazon 50 Auscultar el corazón | pulmon 50 Auscultar los pulmones | ecg 90 Electrocardiograma: primero, descartar | calma 120 Quedarte a su lado y respirar despacio | consejos 80 Explicar qué ha pasado',
    dxs: 'ansiedad Crisis de ansiedad | tep Embolia de pulmón | iamsest Infarto | asma Crisis de asma | fa Fibrilación auricular',
    va: ['alta', 'calma', 'A casa. Hoy ya no se estudia más.', 'Todavía no respira con calma.'],
    por: ['Miedo intenso, palpitaciones, ahogo con los pulmones limpios y hormigueo en manos y boca: crisis de ansiedad.', 'Es un diagnóstico que se hace después de mirar: constantes, auscultación y electro.', 'El hormigueo sale de respirar demasiado. Se arregla despacio, con alguien al lado. La bolsa de papel ya no se usa.'],
    fuentes: [msd('ataques de pánico', 'trastornos-psiquiátricos/trastornos-de-ansiedad-y-trastornos-relacionados-con-el-trauma-y-el-estrés/ataques-de-pánico-y-trastorno-de-pánico'), nice('ansiedad y pánico en adultos', 'cg113')],
    sol: 'P motivo | P inicio | P otros | P antecedentes | P habitos | X corazon | X pulmon | L ecg | T calma | T consejos'
});

export const CORAZON = [
    [tvp,
        variante(tvp, { n: 'Saturnino', edad: 69, sexo: 'h', llega: 'Le operaron la rodilla hace tres semanas. Le mandaron andar. Vio dos series enteras.', dice: 'Es que la segunda temporada es buenísima.', P: { motivo: 'La pantorrilla izquierda, dura y gorda.', viajes: 'Del sofá a la cama. La operación fue hace tres semanas.', medicacion: 'Las inyecciones de la barriga… las dejé a los cinco días.', familia: 'Nadie.', antecedentes: 'La rodilla nueva, y la tensión.' }, pistas: { 'preguntas.medicacion': '' }, X: { inspeccion: 'Respira con calma y habla normal.' } }),
        variante(tvp, { n: 'Noa', edad: 28, sexo: 'm', llega: 'Trabaja de conductora de autobús. Nueve horas al volante, y hoy no puede ni pisar el freno.', dice: 'El autobús, bien aparcado. Yo, regular.', P: { viajes: 'El domingo conduje doce horas. Bajé una vez.', familia: 'Mi tía tuvo un trombo en el pulmón.' } })],
    [fa,
        variante(fa, { n: 'Asunción', edad: 81, sexo: 'm', llega: 'Su reloj inteligente le ha mandado un aviso. Creía que era publicidad.', dice: 'Me lo regaló mi nieta. Dice que tengo arritmia, el reloj.', P: { motivo: 'El reloj pita. Y sí, noto el corazón un poco loco.', inicio: 'El reloj dice que desde el martes. Yo me canso desde antes.', habitos: 'Descafeinado.' } }),
        variante(fa, { n: 'Edmundo', edad: 67, sexo: 'h', llega: 'Boda de su hija, tres días de fiesta. El corazón sigue bailando y él no.', dice: 'El vals iba más lento que esto.', P: { inicio: 'Desde el banquete, el sábado. Hoy es martes.', habitos: 'En la boda bebí por toda la familia.' } })],
    [pericarditis, variante(pericarditis, { n: 'Nahia', edad: 26, sexo: 'm', llega: 'Monitora de yoga. Solo encuentra alivio en una postura, y se ríen de ella.', dice: 'La postura del niño. No es broma.', P: { inicio: 'Desde anteayer. Había tenido una gripe fuerte el mes pasado.', dolor: 'Pincha en el centro. Tumbada, horrible. Doblada hacia delante, se aguanta.' }, X: { inspeccion: 'Se sienta inclinada hacia delante. Buen color.' } })],
    [vasovagal,
        variante(vasovagal, { n: 'Salvador', edad: 34, sexo: 'h', llega: 'Se ha desmayado en el paritorio. El bebé, la madre y el suelo están bien.', dice: '¿Qué ha sido? ¿Niño o niña?', P: { motivo: 'Me caí redondo. Mi mujer sigue riéndose.', inicio: 'Hacía un calor tremendo. Vi… bueno, lo vi todo, y noté sudor y la vista negra.', antecedentes: 'Con los análisis también me pasa.', habitos: 'Dieciocho horas sin comer.' } }),
        variante(vasovagal, { n: 'Abril', edad: 16, sexo: 'm', llega: 'Cuatro horas de pie en primera fila, en pleno agosto. Salió el cantante y ella cayó.', dice: '¿Ha tocado la lenta? Dime que no.', P: { inicio: 'Con un calor horrible y sin beber. Pitidos, sudor y todo negro.', antecedentes: 'Nunca me había pasado.', habitos: 'Media botella de agua en todo el día.' }, pistas: { 'preguntas.inicio': 'prodromo' }, X: { inspeccion: 'Algo pálida, pero habla y canta. No se ha mordido la lengua.' } })],
    [ortostatica,
        variante(ortostatica, { n: 'Virtudes', cambia: [['luz en el pasillo. La alfombra, fuera también.', 'en misa, levantarse agarrada al banco.'], ['y una lámpara más', 'y sin prisa por comulgar']], edad: 84, sexo: 'm', llega: 'Se levantó en misa para comulgar y acabó en el regazo del cura.', dice: 'Dicen que fue un milagro. Fue un mareo.', P: { motivo: 'Me puse de pie y se me fue la vista.', inicio: 'Siempre al levantarme. Desde hace tres semanas.', medicacion: 'Dos de la tensión, y desde hace tres semanas otra para orinar, por las piernas hinchadas.', antecedentes: 'La tensión.', dolor: 'El codo, del banco.' }, T: { retirar: 'Le quitas la de orinar y le bajas una de la tensión, hablándolo con su centro de salud.' } }),
        variante(ortostatica, { n: 'Baldomero', cambia: [['luz en el pasillo. La alfombra, fuera también.', 'discutir sentado.'], ['y una lámpara más', 'y sin levantarse a discutir']], edad: 73, sexo: 'h', llega: 'Se marea cada vez que se levanta a discutir en la partida de dominó.', dice: 'Me levanto con razón y me siento sin ella.', P: { motivo: 'Me pongo de pie y todo negro.', inicio: 'Solo al levantarme. Desde hace tres semanas.', dolor: 'El codo. Caí sobre el seis doble.' } })],
    [hta,
        variante(hta, { n: 'Horacio', edad: 57, sexo: 'h', llega: 'Se compró un tensiómetro y se la ha tomado diecisiete veces. Cada vez, más alta.', dice: 'Te traigo una gráfica.', P: { motivo: 'La tensión: 188. He hecho una hoja de cálculo.', inicio: 'Empecé a medirla esta mañana y no he parado.', medicacion: 'La dejé hace un mes. Como me encontraba bien…', habitos: 'Embutidos, los justos. Bueno, los que hay.' } }),
        variante(hta, { n: 'Consuelo', edad: 76, sexo: 'm', llega: 'Venía a acompañar a su marido. Se la han tomado «ya que estaba».', dice: 'Que yo no venía a nada.', P: { motivo: 'Nada. A mí no me pasa nada. Es mi marido el que tose.', inicio: 'Me la han mirado en el pasillo, así, por mirar.', medicacion: 'Ah, la pastilla. Se la doy a él y me olvido de la mía.', habitos: 'Pongo sal, sí. La comida sin sal no es comida.' } })],
    [ansiedad,
        variante(ansiedad, { n: 'Fabio', cambia: [['Hoy ya no se estudia más', 'Hoy ya no hay más reuniones']], edad: 29, sexo: 'h', llega: 'Primer día como jefe. Reunión con veinte personas. Ha salido en ambulancia.', dice: 'Es… el corazón… seguro…', P: { inicio: 'En la reunión, hace media hora. Me tocaba hablar y empezó todo.', antecedentes: 'Nada. En el carné de conducir me pasó algo así.', habitos: 'Tres cafés y una bebida energética.', viajes: 'No.' }, T: { ansiolitico: 'Se le pasa, medio dormido la tarde entera.' } }),
        variante(ansiedad, { n: 'Rebeca', cambia: [['Hoy ya no se estudia más', 'Y por la escalera']], edad: 38, sexo: 'm', llega: 'En un ascensor parado cuarenta minutos, con un vecino que le contaba su divorcio.', dice: 'No puedo… respirar… ni con la puerta… abierta…', P: { inicio: 'En el ascensor, cuando se fue la luz.', antecedentes: 'Nada. Los sitios cerrados nunca me han gustado.', habitos: 'Un café. No ha sido el café.', viajes: 'Del tercero al segundo.' } })]
];
