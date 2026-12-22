/**
 * Golpes, espaldas, articulaciones y quien no tiene nada (pero algo le pasa).
 * Cada problema se escribe una vez y después llegan otras personas con lo mismo.
 */
import { nuevo, variante, reg, mal, msd, nice, aafp } from './breve.js';

const gota = nuevo({
    id: 'gota', asignatura: 'Reumatología', n: 'Arturo', edad: 56, sexo: 'h', triaje: 4, dif: 3,
    llega: 'Viene en zapatilla de andar por casa. Solo en un pie. El otro no aguanta ni el calcetín.', dice: 'Me ha rozado la sábana y he gritado. ¡La sábana!',
    c: [84, 148, 88, 98, 15, 36.9], ideal: 16, dx: 'gota', ap: [{ expresion: 'dolor', rubor: 0.3 }, { si: 'tratado', expresion: 'alivio', rubor: 0.1 }],
    P: {
        motivo: ['El dedo gordo del pie. Late.', null, 'articulacion'], inicio: ['Esta noche, de golpe. Me acosté bien.', 'inicio', 'subito'], dolor: ['En la base del dedo gordo. No puedo ni pisar.', null, 'articulacion'], otros: ['Ni fiebre ni golpe. Me pasó algo así hace un año, y se fue solo.', 'fiebre', 'sin-fiebre sin-golpe intermitente'],
        habitos: ['Ayer fue la cena de empresa. Marisco, chuletón y cerveza. Barra libre.', 'cena', 'excesos'], antecedentes: 'La tensión alta.', medicacion: ['Un diurético para la tensión. Riñón y estómago, bien.', 'medicacion'], alergias: 'A nada.'
    },
    X: { inspeccion: 'Cojea agarrándose a las paredes. Sin fiebre.', piernas: ['La base del dedo gordo, roja, hinchada y brillante. Al rozarla, salta.', 'pie', 'articulacion'], piel: ['Sin heridas ni puertas de entrada.', reg('piel', 0, 'Buscar heridas: descarta una infección.')], manos: 'Normales.' },
    L: { analitica: ['Ácido úrico alto. Riñón normal, sin leucocitos.', 'analitica'], 'rx.pie': ['Sin fracturas.', reg('rx', 10, 'Radiografía: en un primer ataque típico no cambia nada.'), 'sin-fractura'], dimero: ['Algo alto, como casi siempre que hay inflamación.', reg('dimero', 25, 'Dímero D: ni la pierna ni el pecho tienen nada que ver.')] },
    T: {
        colchicina: ['Se la toma. Esta noche la sábana ya será solo una sábana.', 'tratar', '', { hechos: ['tratado'] }], ibuprofeno: ['Se lo toma. En unas horas podrá apoyar el pie.', 'tratar', '', { hechos: ['tratado'] }], aine: ['Le alivia pronto.', reg('aine', 10, 'Antiinflamatorio en vena: por boca hace lo mismo.'), '', { hechos: ['tratado'] }], corticoide: ['Le alivia.', reg('corticoide', 10, 'Corticoide: es buena opción si no puede tomar antiinflamatorios ni colchicina.'), '', { hechos: ['tratado'] }],
        frio: ['Hielo, con un trapo por medio. Suspira.', 'frio'], consejos: ['Menos cerveza, menos marisco, más agua, y que su médico de cabecera revise el diurético. Si repite, hay tratamiento para bajar el úrico.', 'consejos'],
        aas: ['Se la toma.', mal('aas', 60, 'Aspirina: a dosis bajas sube el ácido úrico.')], antibiotico: ['Pasa por la vena. El dedo, igual.', mal('antibiotico', 60, 'Antibiótico: no hay fiebre ni infección.')], amoxicilina: ['Se la toma. El dedo, igual.', mal('antibiotico', 60, 'Antibiótico: no hay fiebre ni infección.')], furosemida: ['Orina mucho. El dedo, peor.', mal('furosemida', 70, 'Furosemida: los diuréticos suben el ácido úrico.')]
    },
    claves: 'inicio 50 Preguntar cómo empezó | fiebre 70 Preguntar por fiebre y golpes | cena 60 Preguntar por la comida y el alcohol | medicacion 50 Repasar los medicamentos | pie 90 Explorar el pie | analitica 40 Analítica: úrico, riñón e infección | tratar 120 Colchicina o antiinflamatorio, cuanto antes | frio 30 Frío local | consejos 60 Evitar el siguiente ataque',
    dxs: 'gota Ataque de gota | artritis Infección de la articulación | esguince Esguince | celulitis Celulitis | tvp Trombosis venosa',
    va: ['alta', 'tratado', 'A casa, en zapatilla. Pero de los dos pies.', 'Con ese dedo no llega ni al coche.'],
    por: ['Dolor brusco de noche, dedo gordo rojo y ardiendo, después de una cena con marisco y cerveza: gota.', 'Colchicina, antiinflamatorio o corticoide. Los tres valen, y se elige según el riñón, el estómago y lo que ya toma.', 'Si hay fiebre o mal estado, hay que pinchar la articulación: una infección se parece mucho, y no espera.'],
    fuentes: [msd('gota', 'trastornos-de-los-tejidos-musculoesquelético-y-conectivo/artritis-inducida-por-cristales/gota'), nice('gota', 'ng219')],
    sol: 'P motivo | P inicio | P otros | P habitos | P medicacion | X piernas | L analitica | T colchicina | T frio | T consejos'
});

const esguince = nuevo({
    id: 'esguince-tobillo', asignatura: 'Traumatología', n: 'Ángela', edad: 23, sexo: 'm', triaje: 5, dif: 2,
    llega: 'Se ha torcido el tobillo bajando un bordillo. Iba mirando el móvil. El móvil está perfecto.', dice: 'Lo salvé. Al móvil, digo.',
    c: [82, 118, 72, 99, 15, 36.6], ideal: 15, dx: 'esguince', ap: [{ expresion: 'dolor' }, { si: 'analgesia', expresion: 'neutro' }, { si: 'analgesia frio', expresion: 'alivio' }],
    P: {
        motivo: ['El tobillo. Se ha puesto como una pelota.', null, 'golpe'], inicio: ['Hace dos horas. El pie se fue hacia dentro.', 'mecanismo', 'golpe'], dolor: ['Aquí, por fuera, debajo del hueso.', null, 'debajo-maleolo'], otros: ['He venido andando. Cojeando, pero andando.', 'apoya'], antecedentes: 'Nada.', medicacion: 'Nada.', alergias: 'A nada.'
    },
    X: { piernas: ['Hinchado por fuera y por debajo del tobillo. Aprietas los huesos, uno a uno, y no duelen. Da cuatro pasos.', 'pie', 'debajo-maleolo hueso-ok', { imagen: { tipo: 'tobillo' } }], inspeccion: 'Entra a la pata coja, con mucha dignidad.' },
    L: { 'rx.pie': ['Sin fracturas.', reg('rx', 35, 'Radiografía: puede dar cuatro pasos y los huesos no duelen. Según las reglas de Ottawa, no hace falta.'), 'sin-fractura'] },
    T: {
        frio: ['Frío, compresión y el pie en alto. Baja un poco.', 'frio'], vendaje: ['Una venda o una tobillera, para ir con más seguridad.', 'vendaje'], paracetamolO: ['Le alivia.', 'analgesia', '', { hechos: ['analgesia'] }], ibuprofeno: ['Le alivia.', 'analgesia', '', { hechos: ['analgesia'] }], rehab: ['Moverlo desde mañana, y ejercicios de equilibrio en cuanto pueda.', 'rehab'],
        consejos: ['Apoyar según lo que aguante. Si en unos días no puede pisar, volver.', reg('consejos', 0, 'Explicar cuándo volver: bien.')], morfina: ['Le da sueño.', mal('morfina', 90, 'Morfina: para un esguince, no.')], heparina: ['Un pinchazo en la barriga.', mal('heparina', 80, 'Heparina: va a moverlo desde mañana. No hace falta.')]
    },
    claves: 'mecanismo 60 Preguntar cómo se torció | apoya 80 Preguntar si ha podido andar | pie 120 Apretar los huesos y ver si da cuatro pasos | frio 60 Frío y elevación | vendaje 40 Venda o tobillera | analgesia 50 Calmar el dolor | rehab 80 Moverlo pronto',
    dxs: 'esguince Esguince de tobillo | perone Peroné roto | gota Ataque de gota | tvp Trombosis venosa',
    va: ['alta', 'analgesia', 'A casa, mirando por dónde pisa.', 'Primero, algo para el dolor.'],
    por: ['Las reglas de Ottawa: si no duele al apretar los bordes del hueso y puede dar cuatro pasos, no necesita radiografía.', 'Frío, sujeción y moverse pronto. El reposo largo lo empeora.', 'Si duele el hueso o no puede apoyar, placa.'],
    fuentes: [msd('esguinces del tobillo', 'lesiones-y-envenenamientos/esguinces-y-otras-lesiones-de-partes-blandas/esguinces-del-tobillo'), nice('fracturas no complejas', 'ng38')],
    sol: 'P motivo | P inicio | P otros | X piernas | T frio | T vendaje | T ibuprofeno | T rehab'
});

const colles = nuevo({
    id: 'fractura-muneca', asignatura: 'Traumatología', n: 'Felisa', edad: 68, sexo: 'm', triaje: 3, dif: 3,
    llega: 'Se cayó en la pista de hielo con los nietos. Ellos, encantados: lo tienen grabado.', dice: 'Lo han subido a internet antes de llamar a la ambulancia.',
    c: [92, 144, 84, 98, 16, 36.5], ideal: 28, dx: 'colles', ap: [{ expresion: 'dolor', palidez: 0.15 }, { si: 'analgesia', expresion: 'neutro' }, { si: 'analgesia vendaje', expresion: 'alivio', palidez: 0 }],
    P: {
        motivo: ['La muñeca. No tiene forma de muñeca.', null, 'golpe'], inicio: ['Hace una hora. Puse la mano para no caerme de cara.', 'mecanismo', 'golpe'], dolor: ['Toda la muñeca. Mover los dedos, puedo.', null, 'hueso'], otros: ['Ni me mareé antes ni me di en la cabeza. Resbalé y ya está.', 'caida'], antecedentes: 'Osteoporosis, creo. Me dieron unas pastillas y no las tomo.', medicacion: ['Nada para la sangre.', 'medicacion'], alergias: 'A nada.'
    },
    X: { manos: ['Deformada como el dorso de un tenedor. Duele el hueso. Los dedos, calientes, con pulso y con sensibilidad.', 'mano', 'hueso'], inspeccion: 'Se sujeta un brazo con el otro.', piel: 'Sin heridas.', neuro: 'Normal.' },
    L: { 'rx.mano': ['El radio está roto cerca de la muñeca y se ha ido hacia atrás.', 'rx', 'fractura', { imagen: { tipo: 'rx-mano', rota: true } }], 'tc.craneo': ['Normal.', reg('tc', 35, 'TC de cráneo: ni golpe ni pérdida de conocimiento.')] },
    T: {
        morfina: ['Le baja el dolor, y por fin suelta el brazo.', 'analgesia', '', { hechos: ['analgesia'] }], paracetamol: ['Le alivia.', 'analgesia', '', { hechos: ['analgesia'] }], aine: ['Le alivia.', 'analgesia', '', { hechos: ['analgesia'] }], ibuprofeno: ['Le alivia algo.', 'analgesia', '', { hechos: ['analgesia'] }], paracetamolO: ['Le alivia algo.', 'analgesia', '', { hechos: ['analgesia'] }],
        vendaje: [['Con anestesia, traumatología coloca el hueso. Luego, la férula. Los dedos siguen calientes.', 'ferula', '', { si: 'analgesia', hechos: ['vendaje'] }], ['Le mueves la muñeca rota sin nada para el dolor. Te llama de todo.', mal('a-pelo', 70, 'Inmovilizar sin analgesia: duele muchísimo.'), '', { hechos: ['vendaje'] }]],
        frio: ['Fuera anillos, hielo y la mano en alto.', reg('frio', 0, 'Quitar anillos, frío y elevar la mano: bien.')], consejos: ['Mano en alto, mover los dedos y volver si se duermen o se ponen azules. Y hablar de la osteoporosis.', 'consejos'], rehab: ['Le pides que la mueva. Te mira.', mal('rehab', 60, 'Ejercicios: primero tiene que soldar.')]
    },
    claves: 'mecanismo 50 Preguntar cómo cayó | caida 60 Preguntar por qué cayó y si se golpeó la cabeza | medicacion 20 Preguntar por anticoagulantes | mano 90 Mirar pulso, dedos y sensibilidad | rx 100 Radiografía de la muñeca | analgesia 80 Calmar el dolor antes de tocar | ferula 90 Colocar e inmovilizar | consejos 60 Explicar cuándo volver',
    dxs: 'colles Fractura de muñeca | esguince-mano Esguince de muñeca | artritis Infección de la articulación | gota Ataque de gota',
    va: ['alta', 'analgesia vendaje', 'A casa, con una férula para que la firmen los nietos, y revisión en una semana.', 'Antes hay que calmar el dolor e inmovilizar.'],
    por: ['Caída con la mano abierta y muñeca en forma de tenedor: fractura del radio. Antes y después de colocarla se miran pulso y dedos.', 'En una persona mayor, además, hay que preguntar por qué se ha caído.', 'Una fractura así a partir de los 50 es un aviso de osteoporosis.'],
    fuentes: [msd('fracturas distales del radio', 'lesiones-y-envenenamientos/fracturas/fracturas-distales-del-radio'), nice('fracturas no complejas', 'ng38')],
    sol: 'P motivo | P inicio | P otros | P medicacion | X manos | T paracetamol | L rx mano | T vendaje | T consejos'
});

const lumbalgia = nuevo({
    id: 'lumbalgia', asignatura: 'Reumatología', n: 'Joel', edad: 38, sexo: 'h', triaje: 5, dif: 3,
    llega: 'Cambió el sofá de sitio. Luego su pareja lo prefería donde estaba.', dice: 'Al volver a moverlo, hice crac. El sofá no.',
    c: [80, 126, 78, 99, 15, 36.5], ideal: 16, dx: 'lumbalgia', ap: [{ expresion: 'dolor' }, { si: 'ibuprofeno', expresion: 'neutro' }, { si: 'ibuprofeno consejos', expresion: 'alivio' }],
    P: {
        motivo: ['La espalda, abajo. Me he quedado clavado.', null, 'espalda'], inicio: ['Ayer, levantando peso.', 'inicio', 'esfuerzo'], dolor: ['Abajo, en el centro. No baja por la pierna. Si me tumbo, se me pasa.', 'irradia', 'espalda'], otros: ['Orino bien, no noto nada dormido. Ni fiebre ni he perdido peso.', 'alarma', 'sin-fiebre'],
        antecedentes: ['Nada. Ni cáncer ni fracturas.', 'antecedentes'], medicacion: 'Nada.', alergias: 'A nada.', habitos: 'Trabajo sentado. Diez horas.'
    },
    X: { piernas: ['Fuerza, reflejos y sensibilidad normales. Al levantar la pierna recta, solo tira la espalda.', 'fuerza', 'fuerza-ok'], renal: ['No duele.', 'renal', 'renal-ok'], abdomen: 'Blando. No duele.', inspeccion: 'Anda como un robot, pero anda.', neuro: ['Todo normal.', null, 'neuro-ok'] },
    L: {
        orina: ['Normal.', reg('orina', 10, 'Orina: con la exploración del riñón normal no hacía falta.'), 'orina-ok'], 'rx.pelvis': ['Normal.', mal('rx', 50, 'Radiografía: sin señales de alarma, no ayuda.')], 'rx.abdomen': ['Normal.', mal('rx', 50, 'Radiografía: sin señales de alarma, no ayuda.')], 'tc.abdomen': ['Normal.', mal('tc', 80, 'TC: mucha radiación para un mal gesto.')]
    },
    T: {
        ibuprofeno: ['Le alivia. Se endereza tres grados.', 'analgesia'], consejos: ['Nada de cama: moverse y seguir con la vida normal. Casi todos mejoran en unas semanas. Volver si se duermen las piernas, se escapa la orina o hay fiebre.', 'consejos'], rehab: ['Ejercicio suave desde ya, y fuerza de espalda para la próxima mudanza.', 'rehab'],
        paracetamolO: ['Alivia poco.', reg('paracetamol', 10, 'Paracetamol solo: en la espalda funciona poco.')], morfina: ['Le da sueño.', mal('morfina', 90, 'Morfina: no está indicada en un dolor de espalda de un día.')], ansiolitico: ['Le da sueño.', mal('ansiolitico', 50, 'Benzodiacepina: más riesgo que beneficio.')], corticoide: ['Sin cambios.', mal('corticoide', 60, 'Corticoide: no ayuda en el dolor de espalda.')]
    },
    claves: 'inicio 40 Preguntar cómo empezó | irradia 50 Preguntar si baja por la pierna | alarma 100 Preguntar por orina, fiebre y zonas dormidas | antecedentes 40 Preguntar por cáncer o fracturas | fuerza 90 Explorar la fuerza y la sensibilidad | renal 40 Descartar el riñón | analgesia 60 Antiinflamatorio pocos días | consejos 100 Moverse y saber cuándo volver | rehab 40 Ejercicio',
    dxs: 'lumbalgia Dolor de espalda muscular | hernia Hernia de disco con ciática | colico Cólico del riñón | pielonefritis Pielonefritis | diseccion Disección de aorta',
    va: ['alta', 'consejos', 'A casa, andando. El sofá se queda donde esté.', 'Antes hay que explicarle que debe moverse y cuándo volver.'],
    por: ['Dolor tras un esfuerzo, que mejora al tumbarse, con las piernas normales y sin señales de alarma: es muscular.', 'Ni radiografía ni TC. Moverse, calor y, si hace falta, un antiinflamatorio pocos días.', 'Señales de alarma: no orinar, zona de la silla de montar dormida, pierna floja, fiebre, cáncer previo o un golpe fuerte.'],
    fuentes: [nice('dolor lumbar y ciática', 'ng59'), msd('radiculopatía lumbosacra, para distinguirla', 'trastornos-de-los-tejidos-musculoesquelético-y-conectivo/dolor-de-cuello-y-espalda/radiculopatía-lumbosacra')],
    sol: 'P motivo | P inicio | P dolor | P otros | P antecedentes | X piernas | X renal | T ibuprofeno | T consejos | T rehab'
});

const fingido = nuevo({
    id: 'nino-sano', asignatura: 'Pediatría', n: 'Pablo', edad: 8, sexo: 'h', triaje: 5, dif: 2, fam: ['Su madre', 38],
    llega: 'Le duele muchísimo la barriga. Muchísimo. Ha visto la máquina de patatas y se le ha pasado un momento.', dice: 'Ay. Ay. Ay. ¿Aquí hay wifi?',
    c: [88, 100, 62, 99, 19, 36.6], ideal: 18, dx: 'nada', ap: [{ expresion: 'dolor' }, { si: 'verdad', expresion: 'miedo' }, { si: 'verdad consejos', expresion: 'alivio' }],
    P: {
        motivo: ['La barriga. Y la cabeza. Y… esta rodilla.', null], inicio: ['Su madre: «Justo al sonar el despertador. Anoche estaba cantando».', 'inicio', 'sin-ganas'], dolor: ['Aquí. No, aquí. ¿Dónde duele lo de no poder ir al cole?', 'dolor', 'solo-cuenta'], otros: ['Su madre: «Ni fiebre, ni vómitos, ni diarrea. Se ha desayunado dos magdalenas».', 'otros', 'sin-fiebre solo-cuenta'],
        antecedentes: 'Su madre: «Nada. Es un roble. Y un teatrero».', habitos: ['Su madre: «Hoy tenía control de mates. Ay… hoy tenía control de mates».', 'cole', 'sin-ganas'], familia: 'Su madre: «En casa todo bien».'
    },
    X: {
        inspeccion: ['Buen color. Balancea las piernas y mira de reojo la máquina de patatas.', 'aspecto', 'solo-cuenta'], abdomen: ['Le preguntas por su equipo mientras aprietas. Te cuenta la alineación entera, sin un gesto de dolor.', 'abdomen', 'solo-cuenta'], garganta: ['Normal.', reg('garganta', 0, 'Garganta: en la infancia, unas anginas pueden doler en la barriga.')],
        testiculos: ['Normales.', reg('testiculos', 0, 'Explorar los testículos: en un dolor de barriga, siempre.')], piel: ['Sin manchas.', null, 'piel-ok'], renal: ['No duele.', null, 'renal-ok']
    },
    L: {
        analitica: ['Normal. Y ahora sí que llora de verdad.', mal('analitica', 60, 'Analítica: un pinchazo sin motivo.')], 'eco.abdomen': ['Normal.', reg('eco', 25, 'Ecografía: con la exploración normal, no hace falta.')], 'tc.abdomen': ['Normal.', mal('tc', 120, 'TC: radiación para nada, en la infancia.')], 'rx.abdomen': ['Dos magdalenas.', mal('rx', 60, 'Radiografía: no hace falta.')], orina: ['Normal.', reg('orina', 0, 'Orina: no molesta y descarta una infección.'), 'orina-ok']
    },
    T: {
        calma: ['Te sientas en el suelo, a su altura. Le preguntas qué pasa hoy en el cole. Baja la voz: no entiende las divisiones y le da miedo que se rían.', 'hablar', 'sin-ganas', { hechos: ['verdad'] }], consejos: [['Le explicas que el cuerpo está perfecto y que el miedo también puede doler. Hoy al cole, aunque sea tarde, y su madre hablará con la profesora de las divisiones.', 'consejos', '', { si: 'verdad', hechos: ['consejos'] }], ['Le dices a la madre que no tiene nada. Él se agarra más fuerte la barriga.', reg('pronto', 15, 'Consejos sin preguntarle a él: falta saber por qué.')]],
        paracetamolO: ['Se lo toma. «¿Ya no tengo que ir?»', mal('medicina', 40, 'Medicinas: no le duele nada, y aprende que así funciona.')], ibuprofeno: ['Se lo toma. «¿Ya no tengo que ir?»', mal('medicina', 40, 'Medicinas: no le duele nada, y aprende que así funciona.')], suero: ['Le pinchas. Ahora sí llora de verdad.', mal('suero', 70, 'Suero: un pinchazo sin motivo.')]
    },
    claves: 'inicio 80 Preguntar cuándo empezó, exactamente | dolor 40 Pedir que señale dónde duele | otros 70 Preguntar por fiebre, vómitos y apetito | cole 60 Preguntar qué había hoy en el colegio | aspecto 40 Mirarle cuando cree que no le miras | abdomen 100 Palpar la barriga distrayéndole | hablar 110 Hablar con él, a su altura | consejos 90 Tranquilizar sin regañar, y al cole',
    dxs: 'nada No está enfermo | apendicitis Apendicitis | gastroenteritis Gastroenteritis | virica Faringitis vírica | cistitis Infección de orina',
    va: ['alta', 'verdad consejos', 'Al cole, con justificante. Solo hasta las once.', 'Está bien de salud, sí. Pero nadie le ha preguntado qué le pasa.'],
    por: ['Dolor que empieza con el despertador, cambia de sitio, no quita el apetito y desaparece al distraerle: no hay enfermedad, pero sí un motivo.', 'Antes de decirlo hay que explorar bien. Despierta de noche, fiebre, pérdida de peso, vómitos o dolor en un punto fijo son otra historia.', 'No se le deja por mentiroso. Se le pregunta, se habla con la escuela y vuelve a clase cuanto antes. Si se repite, hay que pensar en acoso o ansiedad.'],
    fuentes: [msd('dolor abdominal recurrente', 'trastornos-gastrointestinales/síntomas-de-los-trastornos-gastrointestinales/dolor-abdominal-crónico-y-dolor-abdominal-recurrente'), aafp('rechazo escolar', '2003/1015/p1555')],
    sol: 'P motivo | P inicio | P dolor | P otros | P habitos | X inspeccion | X abdomen | T calma | T consejos'
});

export const HUESOS = [
    [gota,
        variante(gota, { n: 'Isidoro', edad: 64, sexo: 'h', llega: 'Bodas de plata de su hermano. Bailó hasta las tres. A las cinco se despertó gritando.', dice: 'Creí que me había dormido encima de un erizo.', P: { habitos: 'Gambas. Muchas gambas. Y vino, y un puro.', otros: 'Ni fiebre ni golpe. Esto ya me ha dado dos veces, en años distintos.' } }),
        variante(gota, { n: 'Donato', edad: 47, sexo: 'h', llega: 'Cocinero. Lleva una semana probando el menú de Navidad. Entero. Cada día.', dice: 'Es mi trabajo. Alguien tiene que probar el cordero.', P: { habitos: 'Cordero, mariscos, caldos. Y la cerveza del cocinero.', inicio: 'De madrugada, de golpe. A medianoche estaba bien.' } })],
    [esguince,
        variante(esguince, { n: 'Aarón', edad: 17, sexo: 'h', fam: ['Su entrenador', 39], llega: 'Baloncesto. Saltó, machacó y cayó encima del pie de un rival. La canasta valió.', dice: '¿Estará para el sábado?', P: { inicio: 'Hace una hora. Caí sobre otro pie y se me dobló hacia dentro.', otros: 'Su entrenador: «Salió andando. Cojo, pero andando».', antecedentes: 'Su entrenador: «Se lo torció el año pasado».' } }),
        variante(esguince, { n: 'Vera', edad: 41, sexo: 'm', llega: 'Primer día con tacones en dos años. Tres escalones.', dice: 'Iba divina. Los dos primeros.', P: { inicio: 'Hace un rato, en la boda de mi prima. El pie se fue hacia dentro.', otros: 'He llegado andando. Descalza.' } })],
    [colles,
        variante(colles, { n: 'Matías', edad: 59, sexo: 'h', llega: 'Se subió a un patinete eléctrico para demostrar que no era para tanto.', dice: 'Era para tanto.', P: { inicio: 'Hace una hora. Frené con la mano. La otra mano frenaba, ésa no.', antecedentes: 'Nada.', otros: 'En la cabeza no me di: llevaba casco. Ni me mareé.' }, T: { consejos: 'Mano en alto, mover los dedos y volver si se duermen o se ponen azules. Y el patinete, devuelto.' } }),
        variante(colles, { n: 'Ofelia', edad: 74, sexo: 'm', llega: 'Se subió a una silla para colgar una estrella. La estrella quedó perfecta.', dice: 'Está un poco torcida. La estrella, digo.', P: { inicio: 'Hace dos horas, bajando de la silla. Puse la mano.' } })],
    [lumbalgia,
        variante(lumbalgia, { n: 'Bárbara', cambia: [['El sofá se queda donde esté', 'El calcetín, que lo recoja otro'], ['para la próxima mudanza', 'para la próxima vez']], edad: 45, sexo: 'm', llega: 'Se agachó a recoger un calcetín. Su hijo se lo ha encontrado una hora después. El calcetín, y a ella.', dice: 'Hice pesas veinte años y me ha vencido un calcetín.', P: { inicio: 'Esta mañana, al agacharme a coger algo del suelo. Hice un mal gesto.', habitos: 'Doy clase. De pie, todo el día.' }, X: { inspeccion: 'Anda doblada, pero anda.' } }),
        variante(lumbalgia, { n: 'Cosme', cambia: [['El sofá se queda donde esté', 'El turrón, que suba en ascensor'], ['para la próxima mudanza', 'para el próximo quinto piso']], edad: 50, sexo: 'h', llega: 'Repartidor. Veinte cajas de turrón, quinto piso, ascensor estropeado.', dice: 'El turrón, entero. Yo, en dos trozos.', P: { inicio: 'Ayer, en el cuarto piso.', habitos: 'Cargo cajas desde los veinte años.' } })],
    [fingido,
        variante(fingido, { n: 'Carlota', cambia: [['a la madre', 'al padre'], ['Él se agarra', 'Ella se agarra'], ['a él', 'a ella'], ['con él', 'con ella']], edad: 9, sexo: 'm', fam: ['Su padre', 41], llega: 'Dice que ve doble, que le arde la frente y que quizá sea contagioso. El termómetro estaba apoyado en la bombilla.', dice: 'Lo he buscado. Son siete días en casa.', P: { motivo: 'Fiebre. Cuarenta y cinco grados.', inicio: 'Su padre: «Hoy, al ir a preparar la mochila. Ayer estaba perfecta».', dolor: 'La cabeza. ¿O era la garganta? ¿Qué es peor?', otros: 'Su padre: «Ni vómitos ni nada. El termómetro marcaba 45, pero ella está fresca como una lechuga. Y ha desayunado».', antecedentes: 'Su padre: «Nada. Mucha imaginación».', habitos: 'Su padre: «Hoy tocaba natación. Ya sé por dónde vas…».', familia: 'Su padre: «Nada».' }, T: { calma: 'Te sientas en el suelo, a su altura. Le preguntas qué pasa hoy. Baja la voz: en natación la tiran al agua y no se lo ha dicho a nadie.', consejos: 'Le explicas que el cuerpo está perfecto y que ha hecho muy bien en contarlo. Hoy mismo su padre hablará con el colegio: eso no se deja pasar.' }, X: { abdomen: 'Le preguntas por su perro mientras aprietas. Te lo cuenta todo, sin un gesto de dolor.' }, L: { 'rx.abdomen': 'Un desayuno completo.' } }),
        variante(fingido, { n: 'Dani', cambia: [['a la madre', 'a la abuela']], edad: 7, sexo: 'h', fam: ['Su abuela', 66], llega: 'Cojea. A ratos de una pierna, a ratos de la otra.', dice: 'Me he roto el pie. Los dos.', P: { motivo: 'Los pies. Y la barriga, por si acaso.', inicio: 'Su abuela: «Al subir al autobús del cole. Hasta la parada fue saltando charcos».', dolor: 'Aquí. Espera, ¿cuál te he dicho antes?', otros: 'Su abuela: «Ni fiebre ni se ha caído. Y se ha comido su bocadillo y el mío».', antecedentes: 'Su abuela: «Nada. Su padre hacía lo mismo, con esa misma cara».', habitos: 'Su abuela: «Hoy empezaba en el cole nuevo. Se han mudado en vacaciones».', familia: 'Su abuela: «Todos bien».' }, T: { calma: 'Te sientas en el suelo, a su altura. Le preguntas qué pasa hoy. Baja la voz: no conoce a nadie en el cole nuevo.', consejos: 'Le explicas que los pies están perfectos y que ponerse nervioso también se nota en el cuerpo. Hoy al cole, con su abuela hasta la puerta.' }, L: { 'rx.abdomen': 'Dos bocadillos.' } }),
        variante(fingido, { n: 'Lara', cambia: [['Él se agarra', 'Ella se agarra'], ['a él', 'a ella'], ['con él', 'con ella']], edad: 10, sexo: 'm', fam: ['Su madre', 43], llega: 'Tose mucho cuando la miran. Cuando no, tararea.', dice: 'Cof. Cof. ¿Se contagia mucho esto?', P: { motivo: 'Tos. Muy mala. Y la barriga.', inicio: 'Su madre: «Esta mañana, después de ver el horario».', dolor: 'Todo. Menos las manos, que las necesito para dibujar.', otros: 'Su madre: «Ni fiebre ni mocos. Ha repetido tostada».', habitos: 'Su madre: «Hoy tenía que exponer delante de toda la clase. Los planetas».', antecedentes: 'Su madre: «Nada. Es vergonzosa».', familia: 'Su madre: «Estamos todos bien».' }, X: { pulmon: 'Limpio en los dos lados. Con el fonendo puesto, se le olvida toser.' }, T: { calma: 'Te sientas en el suelo, a su altura. Le preguntas qué pasa hoy. Baja la voz: tiene que hablar delante de veinticinco personas y sueña con ello.', consejos: 'Le explicas que está sana y que los nervios se sienten en el cuerpo. Te cuenta los planetas a ti, y luego al cole. Le sale bordado.' }, L: { 'rx.abdomen': 'Dos tostadas.' } })]
];
