/**
 * Barriga, riñón y embarazo. Cada problema se escribe una vez y después llegan
 * otras personas con lo mismo, cada una con su historia.
 */
import { nuevo, variante, reg, mal, msd, nice, aafp } from './breve.js';

const tira = (leu, nit, san, pro = 'neg') => ({ imagen: { tipo: 'tira', valores: [['Leucocitos', leu], ['Nitritos', nit], ['Sangre', san], ['Proteínas', pro], ['Glucosa', 'neg']] } });
const test = (positivo) => ({ imagen: { tipo: 'test', positivo, nombre: 'Embarazo' } });

const pielo = nuevo({
    id: 'pielonefritis', asignatura: 'Infecciosas', n: 'Mónica', edad: 32, sexo: 'm', triaje: 3, dif: 5,
    llega: 'Tiritona, fiebre y un dolor en la espalda. Hace cuatro días le escocía al orinar y lo dejó pasar.', dice: 'Pensé que con zumo de arándanos bastaba.',
    c: [108, 108, 66, 98, 19, 39.1], det: 0.3, mejora: ['antibiotico', [92, 112, 70, 98, 17, 38.1]], ideal: 32, dx: 'pielonefritis', ap: [{ expresion: 'dolor', rubor: 0.4, sudor: true }, { si: 'antibiotico', expresion: 'neutro', sudor: false }, { si: 'antibiotico analgesia', expresion: 'alivio', rubor: 0.1 }],
    P: {
        motivo: ['Fiebre, y la espalda partida.', null, 'fiebre'], inicio: ['La fiebre, desde anoche. El escozor al orinar, desde hace cuatro días.', 'inicio', 'escozor dias'], dolor: ['Aquí detrás, en el lado derecho. No se mueve.', 'dolor', 'golpe-renal'],
        otros: ['Tiritonas, y he vomitado tres veces. No retengo nada.', 'vomitos', 'vomitos fiebre'], embarazo: ['Hace diez días. Embarazada, no.', 'embarazo'], antecedentes: 'Infecciones de orina, un par. Piedras, nunca.', alergias: ['A nada. Penicilina he tomado.', 'alergias'], medicacion: 'Zumo de arándanos.'
    },
    X: { inspeccion: 'Con fiebre y mala cara, pero despejada.', renal: ['Un golpecito en el lado derecho y salta de la camilla.', 'renal', 'golpe-renal'], abdomen: ['Blando. Molesta en el costado derecho.', 'abdomen'], pulmon: ['Limpio en los dos lados.', null, 'pulmon-limpio'] },
    L: {
        orina: ['Leucocitos y nitritos positivos.', 'orina', 'orina-bacterias', tira('+++', '++', '+')], urocultivo: ['Lo envías antes de la primera dosis.', 'urocultivo'], analitica: ['Leucocitos altos. Riñón normal.', reg('analitica', 0, 'Analítica: mira el riñón y la gravedad.')],
        hemocultivos: ['Enviados.', reg('hemocultivos', 0, 'Hemocultivos: razonables con tiritona.')], 'eco.rinon': ['Riñón sin dilatar.', reg('eco', 0, 'Ecografía: descarta una obstrucción, que cambiaría todo.')], gestacion: ['Negativo.', reg('gestacion', 0, 'Test de embarazo: buena costumbre antes del antibiótico.'), 'no-embarazo', test(false)]
    },
    T: {
        antibiotico: ['Pasa la primera dosis. La tiritona se va.', 'antibiotico', '', { vida: 8 }], paracetamol: ['Le baja la fiebre y el dolor.', 'analgesia'], suero: ['Lleva un día sin retener nada. Le sienta bien.', reg('suero', 0, 'Suero: no retiene líquidos.')], antiemetico: ['Deja de vomitar.', reg('antiemetico', 0, 'Antiemético: bien.')],
        paracetamolO: ['Lo vomita.', reg('boca', 10, 'Paracetamol por boca: está vomitando.')], aine: ['Le calma.', reg('aine', 15, 'Antiinflamatorio: con fiebre, vómitos y el riñón infectado, mejor paracetamol.')], fosfomicina: ['La vomita.', mal('fosfomicina', 80, 'Fosfomicina: sirve para la vejiga, pero no llega bien al riñón.')]
    },
    claves: 'inicio 40 Preguntar por las molestias de antes | dolor 30 Preguntar dónde duele | vomitos 50 Saber si retiene líquidos | embarazo 30 Preguntar por un embarazo | alergias 30 Preguntar por alergias | renal 70 Puñopercusión renal | abdomen 30 Palpar el abdomen | orina 70 Analizar la orina | urocultivo 60 Urocultivo antes del antibiótico | antibiotico 120 Antibiótico intravenoso | analgesia 30 Bajar la fiebre y el dolor',
    dxs: 'pielonefritis Pielonefritis | cistitis Cistitis | colico Cólico del riñón | apendicitis Apendicitis | neumonia Neumonía',
    va: ['planta', 'antibiotico', 'Ingresa: no retiene nada. Mañana, sin fiebre ni vómitos, se podrá pasar a pastillas.', 'Antes de subir, la primera dosis.'], no: { observacion: 'Con vómitos y 39, unas horas se quedan cortas.' },
    por: ['Fiebre, tiritona y dolor al golpear la espalda, después de unos días con escozor: la infección ha subido al riñón.', 'Se manda un cultivo antes del antibiótico. Si vomita, está embarazada o tiene mal estado, se ingresa.', 'Con una piedra que tapona, un riñón infectado es una urgencia de urología.'],
    fuentes: [msd('infecciones urinarias bacterianas', 'enfermedades-infecciosas/infecciones-urinarias/infecciones-urinarias-bacterianas'), nice('pielonefritis aguda', 'ng111')],
    sol: 'P motivo | P inicio | P dolor | P otros | P embarazo | P alergias | X renal | X abdomen | L orina | L urocultivo | T antibiotico | T paracetamol'
});

const epi = nuevo({
    id: 'inflamacion-pelvica', asignatura: 'Ginecología', n: 'Judith', edad: 25, sexo: 'm', triaje: 3, dif: 6,
    llega: 'Una semana con dolor en la parte baja de la barriga. Desde ayer, fiebre.', dice: 'Me da un poco de corte contarlo.',
    c: [94, 114, 70, 98, 16, 38.2], det: 0.1, ideal: 32, dx: 'epi', ap: [{ expresion: 'dolor', rubor: 0.2 }, { si: 'antibiotico', expresion: 'neutro' }, { si: 'antibiotico consejos', expresion: 'alivio' }],
    P: {
        motivo: ['La barriga, abajo. A los dos lados.', null, 'dolor-bajo'], inicio: ['Una semana. Poco a poco.', 'inicio', 'dias'], dolor: ['Abajo, por igual. Y con las relaciones, mucho.', null, 'dolor-bajo'], otros: ['Fiebre desde ayer. Y un flujo que no es el mío, amarillo.', 'flujo', 'fiebre flujo'],
        habitos: ['Tengo pareja nueva desde hace dos meses. Preservativo… a veces.', 'sexual'], embarazo: ['Hace dos semanas. Tomo la píldora.', 'embarazo'], antecedentes: 'Nada.', medicacion: 'La píldora.', alergias: ['A nada.', 'alergias']
    },
    X: { abdomen: ['Duele abajo, a los dos lados. Blando.', 'abdomen', 'dolor-bajo'], ginecologica: ['Flujo amarillo. Al mover el cuello del útero, duele mucho.', 'ginecologica', 'cuello-utero'], renal: ['No duele.', null, 'renal-ok'], inspeccion: 'Algo de fiebre. Buen estado.' },
    L: {
        gestacion: ['Negativo.', 'gestacion', 'no-embarazo', test(false)], orina: ['Leucocitos, sin nitritos.', reg('orina', 0, 'Orina: descarta una infección de orina.')], 'eco.utero': ['Útero y ovarios normales. Ni quistes ni abscesos.', reg('eco', 0, 'Ecografía: descarta un absceso y una torsión.')], analitica: ['Leucocitos y PCR altos.', reg('analitica', 0, 'Analítica: ayuda a medir la gravedad.')]
    },
    T: {
        antibiotico: ['Primera dosis puesta. Seguirá con pastillas dos semanas.', 'antibiotico'], paracetamolO: ['Le alivia.', 'analgesia'], paracetamol: ['Le alivia.', 'analgesia'], ibuprofeno: ['Le alivia.', 'analgesia'],
        consejos: ['Las dos semanas enteras, y su pareja también se trata. Sin relaciones hasta acabar, pruebas de otras infecciones, y volver si va a peor en tres días.', 'consejos'], fosfomicina: ['Se bebe el sobre. Sigue igual.', mal('fosfomicina', 60, 'Fosfomicina: no es una infección de orina.')], amoxicilina: ['Se la toma.', mal('amoxicilina', 60, 'Amoxicilina: no cubre ni clamidia ni gonococo.')]
    },
    claves: 'inicio 30 Preguntar cómo empezó | flujo 50 Preguntar por el flujo y la fiebre | sexual 60 Preguntar por las relaciones, sin juzgar | embarazo 40 Preguntar por un embarazo | alergias 20 Preguntar por alergias | abdomen 40 Palpar el abdomen | ginecologica 90 Exploración ginecológica | gestacion 80 Test de embarazo | antibiotico 120 Antibiótico para varias bacterias | analgesia 20 Calmar el dolor | consejos 80 Tratar a la pareja y completar las dos semanas',
    dxs: 'epi Enfermedad inflamatoria pélvica | ectopico Embarazo ectópico | apendicitis Apendicitis | cistitis Cistitis | torsion Torsión de ovario',
    va: ['alta', 'antibiotico', 'A casa con el tratamiento y revisión en tres días.', 'Sin antibiótico, las trompas pueden quedar dañadas.'], no: { planta: 'Es leve, tolera la boca y no está embarazada: se trata en casa.' },
    por: ['Dolor bajo a los dos lados, fiebre, flujo y dolor al mover el cuello del útero: infección de las trompas, casi siempre de transmisión sexual.', 'Se trata con sospecha, sin esperar a los cultivos: el retraso deja esterilidad y embarazos ectópicos.', 'Test de embarazo siempre. Y la pareja también se trata.'],
    fuentes: [msd('enfermedad inflamatoria pélvica', 'ginecología-y-obstetricia/vaginitis-cervicitis-y-enfermedad-inflamatoria-pélvica/enfermedad-inflamatoria-pélvica'), ['CDC: enfermedad inflamatoria pélvica', 'https://www.cdc.gov/std/treatment-guidelines/pid.htm']],
    sol: 'P motivo | P inicio | P otros | P habitos | P embarazo | P alergias | X abdomen | X ginecologica | L gestacion | T antibiotico | T paracetamolO | T consejos'
});

const candida = nuevo({
    id: 'candidiasis', asignatura: 'Ginecología', n: 'Alba', edad: 28, sexo: 'm', triaje: 5, dif: 2,
    llega: 'Acabó un antibiótico el viernes. Desde el sábado, un picor que no la deja ni sentarse.', dice: 'Llevo toda la reunión bailando en la silla.',
    c: [74, 114, 70, 99, 14, 36.5], ideal: 16, dx: 'candidiasis', ap: [{ expresion: 'miedo' }, { si: 'antifungico', expresion: 'alivio' }],
    P: {
        motivo: ['Picor. Ahí abajo. Un picor horrible.', null], inicio: ['Tres días. Justo al terminar un antibiótico para las anginas.', 'inicio', 'dias'], otros: ['Flujo blanco, como requesón. Huele normal. Ni fiebre ni dolor de barriga.', 'flujo', 'flujo sin-fiebre'], dolor: ['Escuece al orinar, pero por fuera.', null, 'escozor'],
        embarazo: ['La semana pasada. No estoy embarazada.', 'embarazo'], antecedentes: 'Nada. Azúcar, tampoco.', habitos: 'Pareja de siempre.', medicacion: 'Amoxicilina, hasta el viernes.', alergias: 'A nada.'
    },
    X: { ginecologica: ['Piel roja e irritada, y flujo blanco con grumos. El cuello del útero no duele.', 'ginecologica', 'flujo'], abdomen: ['Blando. No duele.', 'abdomen'], renal: ['No duele.', null, 'renal-ok'] },
    L: { orina: ['Sin leucocitos ni nitritos.', reg('orina', 0, 'Orina: razonable si escuece al orinar.'), 'orina-ok', tira('neg', 'neg', 'neg')], glucemia: ['89 mg/dl.', reg('glucemia', 0, 'Glucemia: si se repite mucho, hay que mirar el azúcar.'), 'azucar-ok', { imagen: { tipo: 'glucometro', valor: 89 } }] },
    T: {
        antifungico: ['Óvulo y crema. Esta noche ya podrá dormir.', 'antifungico'], consejos: ['Ropa de algodón y nada de jabones íntimos. Si vuelve más de cuatro veces al año, se estudia.', 'consejos'], crema: ['Alivia una hora. Luego, peor.', mal('crema', 40, 'Crema de corticoide sola: a los hongos les encanta.')],
        amoxicilina: ['Más antibiótico. Más hongos.', mal('amoxicilina', 70, 'Amoxicilina: el antibiótico es justo lo que lo ha provocado.')], fosfomicina: ['Se bebe el sobre.', mal('fosfomicina', 50, 'Fosfomicina: no es una infección de orina.')]
    },
    claves: 'inicio 70 Preguntar por antibióticos recientes | flujo 80 Preguntar cómo es el flujo | embarazo 50 Preguntar por un embarazo: cambia el tratamiento | ginecologica 90 Exploración ginecológica | abdomen 30 Palpar el abdomen | antifungico 120 Antifúngico | consejos 50 Evitar que se repita',
    dxs: 'candidiasis Candidiasis vaginal | vaginitis Vaginitis por otra causa | cistitis Cistitis | epi Enfermedad inflamatoria pélvica',
    va: ['alta', 'antifungico', 'A casa, y mañana a la reunión sin bailar.', 'Se va con el mismo picor.'],
    por: ['Picor intenso y flujo blanco con grumos, sin mal olor: candidiasis. El antibiótico se llevó las bacterias buenas.', 'Se trata con un antifúngico local o con una dosis por boca. En el embarazo, solo local.', 'Flujo gris que huele a pescado es otra cosa: vaginosis bacteriana.'],
    fuentes: [msd('candidiasis vaginal', 'ginecología-y-obstetricia/vaginitis-cervicitis-y-enfermedad-inflamatoria-pélvica/vaginitis-candidiásica'), ['CDC: candidiasis vulvovaginal', 'https://www.cdc.gov/std/treatment-guidelines/candidiasis.htm']],
    sol: 'P motivo | P inicio | P otros | P embarazo | X ginecologica | X abdomen | T antifungico | T consejos'
});

const apendice = nuevo({
    id: 'apendicitis', asignatura: 'Cirugía', n: 'Raúl', edad: 21, sexo: 'h', triaje: 3, dif: 4,
    llega: 'Le empezó el dolor en el ombligo. Ahora está abajo, a la derecha, y anda encogido.', dice: 'Cada bache del coche ha sido una puñalada.',
    c: [98, 120, 74, 98, 17, 37.9], det: 0.3, ideal: 28, dx: 'apendicitis', ap: [{ expresion: 'dolor', palidez: 0.2 }, { si: 'analgesia', expresion: 'neutro' }, { si: 'analgesia antibiotico', expresion: 'miedo', palidez: 0.1 }],
    P: {
        motivo: ['La barriga. No me puedo ni reír.', null], inicio: ['Anoche, en el ombligo. Esta mañana se ha ido abajo, a la derecha, y ahí se ha quedado.', 'inicio', 'dolor-lado'], dolor: ['Aquí, en un punto. Constante.', null, 'dolor-lado'], otros: ['No tengo nada de hambre, y he vomitado una vez. Diarrea, no.', 'hambre', 'vomitos'],
        antecedentes: 'Nada. Conservo todas las piezas.', medicacion: 'Nada.', alergias: ['A nada.', 'alergias']
    },
    X: { inspeccion: 'Tumbado y quieto: moverse le duele.', abdomen: ['Duele mucho abajo a la derecha, y más al soltar de golpe.', 'abdomen', 'peritoneo dolor-lado'], renal: ['No duele.', 'renal', 'renal-ok'], testiculos: ['Normales.', reg('testiculos', 0, 'Explorar los testículos: buena idea en un dolor bajo.')] },
    L: {
        analitica: ['Leucocitos y PCR altos.', 'analitica'], 'eco.abdomen': ['Un tubo gordo que no se aplasta: el apéndice inflamado.', reg('imagen', 0, 'Ecografía: útil si hay dudas, y sin radiación.')], 'tc.abdomen': ['Apéndice inflamado, sin perforar.', reg('imagen', 0, 'TC: muy fiable cuando la ecografía no aclara.')],
        orina: ['Normal.', reg('orina', 0, 'Orina: descarta otras causas.'), 'orina-ok', tira('neg', 'neg', 'neg')], gestacion: ['Negativo.', reg('gestacion', 0, 'Test de embarazo: obligado antes de pensar en apendicitis en edad fértil.'), 'no-embarazo', test(false)]
    },
    T: {
        morfina: ['Le calma. El abdomen sigue doliendo en el mismo sitio.', 'analgesia', '', { hechos: ['analgesia'] }], paracetamol: ['Le calma algo.', 'analgesia', '', { hechos: ['analgesia'] }], aine: ['Le calma algo.', 'analgesia', '', { hechos: ['analgesia'] }], antibiotico: ['Una dosis antes de operar.', 'antibiotico'],
        suero: ['Lleva horas sin comer ni beber. Bien.', reg('suero', 0, 'Suero: va a operarse en ayunas.')], ibuprofeno: ['Le das algo por boca a quien va al quirófano.', reg('boca', 15, 'Por boca, nada: puede ir al quirófano.')], paracetamolO: ['Le das algo por boca a quien va al quirófano.', reg('boca', 15, 'Por boca, nada: puede ir al quirófano.')]
    },
    claves: 'inicio 70 Preguntar si el dolor se ha movido | hambre 40 Preguntar por el apetito y los vómitos | alergias 30 Preguntar por alergias | abdomen 110 Palpar el abdomen | renal 20 Descartar el riñón | analitica 60 Analítica | analgesia 80 Calmar el dolor, sin miedo a tapar nada | antibiotico 90 Antibiótico antes de operar',
    dxs: 'apendicitis Apendicitis | gastroenteritis Gastroenteritis | colico Cólico del riñón | testicular Torsión testicular | epi Enfermedad inflamatoria pélvica',
    va: ['quirofano', 'analgesia antibiotico', 'Cirugía opera hoy. Mañana, gelatina.', 'Antes: calmar el dolor y poner el antibiótico.'],
    por: ['Dolor que empieza en el ombligo y se va abajo a la derecha, sin hambre y con algo de fiebre: apendicitis.', 'Dar analgesia no esconde el diagnóstico. Eso es un mito viejo.', 'En una mujer en edad fértil, test de embarazo siempre. En la infancia, la ecografía va antes que el TC.'],
    fuentes: [msd('apendicitis', 'trastornos-gastrointestinales/abdomen-agudo-y-gastroenterología-quirúrgica/apendicitis'), aafp('apendicitis aguda', '2018/0701/p25')],
    sol: 'P motivo | P inicio | P otros | P alergias | X abdomen | X renal | T morfina | L analitica | T antibiotico'
});

const colico = nuevo({
    id: 'colico-renal', asignatura: 'Urología', n: 'Esteban', edad: 43, sexo: 'h', triaje: 2, dif: 4,
    llega: 'Camina en círculos por la sala. Ha probado todas las sillas, el suelo y una planta.', dice: 'No hay postura. ¡No hay postura!',
    c: [102, 146, 86, 98, 19, 36.8], ideal: 22, dx: 'colico', ap: [{ expresion: 'dolor', palidez: 0.3, sudor: true }, { si: 'analgesia', expresion: 'alivio', palidez: 0, sudor: false }],
    P: {
        motivo: ['El costado. Como un cuchillo que va y viene.', null, 'colico'], inicio: ['Hace dos horas, de golpe, en el sofá.', 'inicio', 'subito'], dolor: ['De la espalda a la ingle, por la izquierda. En oleadas.', 'dolor', 'colico'], otros: ['He vomitado. Fiebre, no. El pis, oscuro.', 'fiebre', 'vomitos sin-fiebre'],
        antecedentes: ['Una piedra, hace seis años. La guardo en un bote.', 'antecedentes'], habitos: 'Agua, bebo poca.', medicacion: 'Nada. Ni anticoagulantes.', alergias: ['A nada. Antiinflamatorios he tomado.', 'alergias']
    },
    X: { inspeccion: 'No encuentra postura. Suda.', renal: ['Duele en el lado izquierdo.', 'renal', 'golpe-renal'], abdomen: ['Blando. No duele más al soltar, y no hay ningún bulto que lata.', 'abdomen'], testiculos: ['Normales.', reg('testiculos', 0, 'Explorar los testículos: buena idea, el dolor puede venir de ahí.')] },
    L: {
        orina: ['Sangre, sin nitritos.', 'orina', 'orina-sangre', tira('neg', 'neg', '+++')], 'eco.rinon': ['El riñón izquierdo está algo dilatado.', 'eco', 'hidronefrosis'], analitica: ['Riñón normal, sin infección.', reg('analitica', 0, 'Analítica: mira que el riñón aguante.')], 'tc.abdomen': ['Una piedra de 5 mm cerca de la vejiga.', reg('tc', 0, 'TC: es lo más fiable para ver la piedra y medirla.'), 'piedra']
    },
    T: {
        aine: ['A los quince minutos se sienta. «Esta silla es estupenda.»', 'analgesia', '', { hechos: ['analgesia'], vida: 6 }], ibuprofeno: ['Lo vomita a los cinco minutos.', reg('boca', 15, 'Ibuprofeno por boca: está vomitando. En la vena.')], morfina: ['Le calma.', reg('morfina', 20, 'Morfina: se guarda para cuando el antiinflamatorio no basta o no se puede dar.'), '', { hechos: ['analgesia'] }], paracetamol: ['Le calma algo.', reg('paracetamol', 0, 'Paracetamol: bien como ayuda.')],
        antiemetico: ['Deja de vomitar.', reg('antiemetico', 0, 'Antiemético: bien.')], suero: ['El dolor aprieta más.', reg('suero', 20, 'Suero a chorro: no empuja la piedra. Solo si hay deshidratación.')], consejos: ['Colar el pis para cazar la piedra y beber más desde hoy. Volver si hay fiebre, no orina o el dolor no cede.', 'consejos'], antibiotico: ['Pasa por la vena.', mal('antibiotico', 50, 'Antibiótico: no hay infección.')]
    },
    claves: 'inicio 30 Preguntar cómo empezó | dolor 50 Preguntar hacia dónde va | fiebre 60 Preguntar por la fiebre: con piedra es una urgencia | antecedentes 20 Preguntar por otras piedras | alergias 30 Preguntar si puede tomar antiinflamatorios | renal 40 Puñopercusión renal | abdomen 50 Descartar otra causa en el abdomen | orina 60 Analizar la orina | eco 60 Ecografía del riñón | analgesia 120 Antiinflamatorio en vena, pronto | consejos 60 Explicar cuándo volver',
    dxs: 'colico Cólico del riñón | pielonefritis Pielonefritis | apendicitis Apendicitis | testicular Torsión testicular | lumbalgia Dolor de espalda muscular',
    va: ['alta', 'analgesia', 'A casa, con un colador y mucha agua.', 'Con ese dolor no se puede ir.'],
    por: ['Dolor brusco en oleadas, de la espalda a la ingle, sin encontrar postura y con sangre en la orina: una piedra.', 'Lo primero es un antiinflamatorio en vena. Las piedras de hasta 5 mm suelen salir solas.', 'Con fiebre, un solo riñón, o si no orina, urología ya. Y en un hombre mayor con su primer cólico, mirar la aorta.'],
    fuentes: [msd('cálculos urinarios', 'trastornos-urogenitales/cálculos-urinarios/cálculos-urinarios'), nice('cálculos renales y ureterales', 'ng118')],
    sol: 'P motivo | P alergias | T aine | P inicio | P dolor | P otros | P antecedentes | X renal | X abdomen | L orina | L eco rinon | T consejos'
});

const retencion = nuevo({
    id: 'retencion-orina', asignatura: 'Urología', n: 'Evaristo', edad: 75, sexo: 'h', triaje: 2, dif: 5,
    llega: 'Lleva once horas sin poder orinar. Ayer empezó unas pastillas para el catarro.', dice: 'O haces algo o reviento, y lo digo en serio.',
    c: [100, 168, 92, 97, 19, 36.6], det: 0.1, mejora: ['sonda', [80, 138, 80, 98, 15, 36.6]], ideal: 22, dx: 'retencion', ap: [{ expresion: 'dolor', sudor: true }, { si: 'sonda', expresion: 'alivio', sudor: false }],
    P: {
        motivo: ['Que no puedo orinar. Nada. Ni gota.', null, 'no-orina'], inicio: ['Desde anoche. Antes ya iba despacio y me levantaba cuatro veces.', 'inicio', 'no-orina'], dolor: ['Aquí abajo, en el centro. Una presión tremenda.', null, 'dolor-bajo'], otros: ['Fiebre, no. Las piernas, bien.', 'piernas', 'sin-fiebre'],
        medicacion: ['Unas pastillas para el catarro, desde ayer. De las que secan la nariz.', 'farmaco'], antecedentes: ['La próstata, grande.', 'prostata'], alergias: 'A nada.', habitos: 'Un vino en la comida.'
    },
    X: { inspeccion: 'Sudando, de pie, con las manos en la barriga.', abdomen: ['Un globo tenso encima del pubis. Al tocarlo, protesta.', 'globo', 'globo'], renal: ['No duele.', null, 'renal-ok'], piernas: ['Fuerza, reflejos y sensibilidad normales.', 'fuerza', 'fuerza-ok'], neuro: ['Todo normal.', null, 'neuro-ok'] },
    L: { 'eco.rinon': ['Vejiga enorme, con casi un litro. Los riñones, sin dilatar.', reg('eco', 0, 'Ecografía: confirma y mira los riñones, sin retrasar la sonda.'), 'globo'], orina: ['Sin infección.', 'orina', 'orina-ok', tira('neg', 'neg', '+')], analitica: ['Riñón normal.', reg('analitica', 0, 'Analítica: mira si el riñón ha sufrido.')] },
    T: {
        sonda: ['Salen novecientos mililitros. Te mira como a un santo.', 'sonda', '', { vida: 10 }], retirar: ['Fuera las pastillas del catarro: cierran la salida de la vejiga.', 'retirar'], consejos: ['Unos días con la sonda, tratamiento para la próstata, y a urología para quitarla.', reg('consejos', 0, 'Explicar el cuidado de la sonda: bien.')],
        furosemida: ['Más orina, y sin salida. Grita.', mal('furosemida', 120, 'Furosemida: fabricar más orina con la salida cerrada.'), '', { vida: -10 }], suero: ['Más líquido, y sin salida.', mal('suero', 80, 'Suero: más orina para una vejiga que ya no puede más.'), '', { vida: -6 }], morfina: ['Le duele menos. Sigue sin orinar.', mal('morfina', 50, 'Morfina: además dificulta orinar. La analgesia es la sonda.')], antibiotico: ['Pasa por la vena.', mal('antibiotico', 50, 'Antibiótico: no hay infección.')]
    },
    claves: 'inicio 40 Preguntar desde cuándo y cómo orinaba antes | piernas 50 Preguntar por las piernas | farmaco 80 Repasar lo que toma | prostata 30 Preguntar por la próstata | globo 80 Palpar el globo vesical | fuerza 40 Explorar las piernas: descartar la médula | sonda 150 Sonda vesical, ya | orina 40 Analizar la orina | retirar 80 Quitar el anticatarral',
    dxs: 'retencion Retención aguda de orina | colico Cólico del riñón | cistitis Cistitis | apendicitis Apendicitis | estrenimiento Estreñimiento',
    va: ['alta', 'sonda retirar', 'A casa con la sonda unos días, y a urología.', 'Antes hay que vaciar la vejiga y quitar lo que la ha cerrado.'],
    por: ['No orina, tiene un bulto tenso encima del pubis y una próstata grande: retención aguda.', 'La sonda es el diagnóstico, el tratamiento y el alivio. Los descongestivos y antihistamínicos para el catarro la provocan a menudo.', 'Si además fallan las piernas o no siente la zona de la silla de montar, es la médula: resonancia urgente.'],
    fuentes: [msd('retención urinaria', 'trastornos-urogenitales/trastornos-de-la-micción/retención-urinaria'), aafp('retención urinaria en adultos', '2018/1015/p496')],
    sol: 'P motivo | P inicio | X abdomen | T sonda | P otros | P medicacion | P antecedentes | X piernas | L orina | T retirar'
});

const testiculo = nuevo({
    id: 'torsion-testicular', asignatura: 'Urología', n: 'Cristian', edad: 19, sexo: 'h', triaje: 2, dif: 6,
    llega: 'Dolor en la barriga desde hace dos horas. Al final de la frase añade, muy bajito, dónde le duele de verdad.', dice: 'Es la barriga. Bueno… no es la barriga.',
    c: [104, 128, 78, 99, 18, 36.8], det: 0.2, ideal: 14, dx: 'testicular', ap: [{ expresion: 'dolor', palidez: 0.3, sudor: true }, { si: 'analgesia', expresion: 'neutro', sudor: false }],
    P: {
        motivo: ['Abajo. O sea… un testículo. No se lo digas a mi madre.', 'motivo', 'dolor-bajo'], inicio: ['Hace dos horas, durmiendo. Me despertó de golpe.', 'hora', 'subito'], dolor: ['El izquierdo. Y sube a la barriga.', null, 'dolor-bajo'], otros: ['He vomitado dos veces. Ni fiebre ni escozor al orinar.', 'otros', 'vomitos sin-fiebre'],
        antecedentes: 'Una vez me dolió así y se pasó solo.', habitos: 'Golpes, ninguno.', alergias: ['A nada.', 'alergias'], medicacion: 'Nada.'
    },
    X: { inspeccion: 'Anda con las piernas abiertas. Suda.', testiculos: ['El izquierdo está alto, duro, atravesado, y duele muchísimo. Al rozar el muslo no sube.', 'testiculos', 'testiculo'], abdomen: ['Blando. No duele.', 'abdomen'], renal: ['No duele.', null, 'renal-ok'] },
    L: { orina: ['Normal.', reg('orina', 10, 'Orina: no debe retrasar el quirófano.'), 'orina-ok', tira('neg', 'neg', 'neg')], 'tc.abdomen': ['Normal. Han pasado 25 minutos.', mal('tc', 120, 'TC: cada minuto cuenta para salvar el testículo.')], analitica: ['Normal.', reg('analitica', 15, 'Analítica: no cambia nada, y el tiempo corre.')] },
    T: { morfina: ['Le calma.', 'analgesia', '', { hechos: ['analgesia'] }], aine: ['Le calma algo.', 'analgesia', '', { hechos: ['analgesia'] }], paracetamol: ['Le calma algo.', 'analgesia', '', { hechos: ['analgesia'] }], antibiotico: ['Pasa por la vena. Sigue igual.', mal('antibiotico', 90, 'Antibiótico: confundirlo con una infección es el error que más testículos cuesta.')], frio: ['Alivia un poco.', reg('frio', 15, 'Frío: no debe retrasar nada.')] },
    claves: 'motivo 40 Darle confianza para que lo cuente | hora 90 Preguntar a qué hora empezó | otros 30 Preguntar por vómitos, fiebre y escozor | alergias 20 Preguntar por alergias antes de operar | testiculos 160 Explorar los testículos | abdomen 30 Palpar el abdomen | analgesia 80 Calmar el dolor',
    dxs: 'testicular Torsión testicular | apendicitis Apendicitis | colico Cólico del riñón | gastroenteritis Gastroenteritis | cistitis Infección de orina',
    va: ['quirofano', 'analgesia', 'Urología lo opera ya. Dentro de las seis primeras horas, casi siempre se salva.', 'Cálmale el dolor mientras avisas al quirófano.'],
    por: ['Dolor brusco, vómitos y un testículo alto y duro: torsión. No hace falta ninguna prueba para llamar al quirófano.', 'Antes de seis horas casi siempre se salva. A partir de ahí, cada hora cuenta.', 'Mucha gente joven dice «la barriga» por vergüenza. En un dolor bajo, siempre se pregunta y se explora.'],
    fuentes: [msd('torsión testicular', 'trastornos-urogenitales/trastornos-peneanos-y-escrotales/torsión-testicular'), aafp('torsión testicular', '2013/1215/p835')],
    sol: 'P motivo | P inicio | X testiculos | T morfina | P otros | P alergias | X abdomen'
});

const embarazo = nuevo({
    id: 'embarazo-sorpresa', asignatura: 'Obstetricia', n: 'Verónica', edad: 34, sexo: 'm', triaje: 5, dif: 2, fam: ['Su marido', 36],
    llega: 'Viene con su marido. Lleva dos semanas con náuseas y él cree que son las croquetas de su suegra.', dice: 'A mí las croquetas me sentaban bien hasta ahora.',
    c: [84, 110, 68, 99, 15, 36.8], ideal: 18, dx: 'embarazo-normal', ap: [{ expresion: 'neutro' }, { si: 'sabe', expresion: 'miedo' }, { si: 'sabe consejos', expresion: 'alivio' }],
    P: {
        motivo: ['Náuseas. Sobre todo al despertarme.', null, 'vomitos'], inicio: ['Su marido: «Dos semanas. Desde la comida en casa de mi madre».', 'inicio', 'semanas'], dolor: ['Dolor, no. El pecho, muy sensible.', 'dolor'], otros: ['Su marido: «Fiebre no, ni diarrea. Duerme más que el gato».', 'otros', 'cansancio sin-fiebre'],
        embarazo: ['Pues… espera. Hace seis semanas. Ay. Cariño, siéntate.', 'regla', 'retraso'], habitos: ['Su marido: «Una copa de vino en la cena. Fumar, no fuma».', 'habitos'], medicacion: ['Nada. Un ibuprofeno de vez en cuando.', 'medicacion'], antecedentes: 'Nada.', alergias: 'A nada.'
    },
    X: { inspeccion: 'Muy buen aspecto.', abdomen: ['Blando. No duele en ningún lado.', 'abdomen'] },
    L: {
        gestacion: ['Positivo. Se hace un silencio. Luego el marido pregunta si las croquetas tienen algo que ver.', 'test', 'embarazo', { hechos: ['sabe'], imagen: { tipo: 'test', positivo: true, nombre: 'Embarazo' } }], 'eco.utero': ['Dentro del útero, un embrión pequeñísimo. Y late.', reg('eco', 0, 'Ecografía: sin dolor ni sangrado puede esperar a su revisión, pero no sobra.'), 'embarazo-dentro', { hechos: ['sabe'] }],
        orina: ['Normal. Sin cetonas.', reg('orina', 0, 'Orina: razonable con vómitos.'), 'orina-ok', tira('neg', 'neg', 'neg')]
    },
    T: {
        consejos: [['Ácido fólico desde hoy, nada de alcohol, fuera el ibuprofeno, y primera visita con la matrona. Para las náuseas, comer poco y a menudo.', 'consejos', '', { si: 'sabe', hechos: ['consejos'] }], ['Le dices que coma ligero. Pero aún no sabes qué le pasa.', reg('pronto', 0, 'Consejos antes de tiempo: primero, el test.')]],
        retirar: ['El ibuprofeno, a un cajón. Para el dolor, paracetamol.', reg('retirar', 0, 'Quitar el ibuprofeno: bien visto.')], ibuprofeno: ['Se lo toma.', mal('ibuprofeno', 60, 'Ibuprofeno: en el embarazo se evita.')], antiemetico: ['Se le pasan las náuseas.', reg('antiemetico', 15, 'Antiemético en vena: con náuseas leves basta con comer poco y a menudo.')]
    },
    claves: 'inicio 30 Preguntar cuándo empezó | dolor 50 Preguntar por dolor | otros 40 Preguntar por fiebre y diarrea | regla 110 Preguntar por la última regla | habitos 40 Preguntar por alcohol y tabaco | medicacion 40 Preguntar qué toma | abdomen 40 Palpar el abdomen | test 120 Test de embarazo | consejos 110 Ácido fólico y primera visita',
    dxs: 'embarazo-normal Embarazo normal | gastroenteritis Gastroenteritis | hiperemesis Hiperemesis | ectopico Embarazo ectópico | reflujo Reflujo',
    va: ['alta', 'sabe consejos', 'A casa, los dos. Él sigue sin color.', 'Todavía falta decirle qué le pasa y qué hacer a partir de ahora.'],
    por: ['Náuseas por la mañana, sueño, pecho sensible y seis semanas sin regla: antes que cualquier otra prueba, un test de embarazo.', 'Ácido fólico, nada de alcohol ni tabaco, y revisar lo que toma.', 'Si hubiera dolor en un lado o sangrado, ecografía: hay que saber dónde está el embarazo.'],
    fuentes: [nice('atención prenatal', 'ng201'), msd('evaluación de la paciente obstétrica', 'ginecología-y-obstetricia/abordaje-de-la-mujer-embarazada-y-atención-prenatal/evaluación-de-la-paciente-obstétrica')],
    sol: 'P motivo | P inicio | P dolor | P otros | P embarazo | P habitos | P medicacion | X abdomen | L gestacion | T consejos'
});

const hiperemesis = nuevo({
    id: 'hiperemesis', asignatura: 'Obstetricia', n: 'Samira', edad: 30, sexo: 'm', av: { piel: 3 }, triaje: 3, dif: 5,
    llega: 'Embarazada de nueve semanas. Vomita hasta el agua. Le dicen que es lo normal.', dice: 'Esto no puede ser lo normal.',
    c: [112, 96, 60, 99, 17, 36.6], det: 0.2, mejora: ['suero', [90, 108, 66, 99, 15, 36.6]], ideal: 26, dx: 'hiperemesis', ap: [{ expresion: 'dolor', palidez: 0.4 }, { si: 'suero', expresion: 'neutro', palidez: 0.2 }, { si: 'suero antiemetico', expresion: 'alivio', palidez: 0.1 }],
    P: {
        motivo: ['Vomito. Diez veces al día. O quince.', null, 'vomitos'], inicio: ['Dos semanas, y cada día peor. Desde ayer no retengo ni el agua.', 'agua', 'semanas'], dolor: ['Dolor, no. Ni he sangrado.', 'alarma'], otros: ['He perdido cuatro kilos. Orino poquísimo y muy oscuro. Ni fiebre ni diarrea.', 'peso', 'peso sin-fiebre'], embarazo: ['Nueve semanas. Es el primero.', 'semanas', 'embarazo'],
        antecedentes: 'Nada.', medicacion: 'Ácido fólico, cuando no lo vomito.', alergias: 'A nada.'
    },
    X: { inspeccion: ['Ojeras, boca seca y la piel tarda en volver al pellizcarla.', 'seca'], abdomen: ['Blando. No duele.', 'abdomen'], renal: ['No duele.', null, 'renal-ok'], tension: ['Baja algo al ponerse de pie.', reg('tension', 0, 'Tensión tumbada y de pie: mide cuánto líquido le falta.')] },
    L: {
        cetonas: ['3,1 mmol/l: altas.', 'cetonas', 'cetonas'], analitica: ['Potasio algo bajo. El hígado y el tiroides, casi normales.', 'analitica'], 'eco.utero': ['Un solo embrión, con latido.', reg('eco', 0, 'Ecografía: descarta gemelos y un embarazo molar.'), 'embarazo-dentro'], gestacion: ['Positivo.', reg('gestacion', 0, 'Test de embarazo: ya lo sabías.'), 'embarazo', test(true)],
        orina: ['Concentrada, con cetonas. Sin infección.', reg('orina', 0, 'Orina: descarta una infección y enseña las cetonas.'), 'orina-ok'], glucemia: ['74 mg/dl.', reg('glucemia', 0, 'Glucemia: bien.'), 'azucar-ok', { imagen: { tipo: 'glucometro', valor: 74 } }]
    },
    T: {
        suero: ['Dos bolsas. Le vuelve el color, y por fin orina.', 'suero', '', { vida: 8 }], antiemetico: ['Por primera vez en dos semanas, hambre.', 'antiemetico'], consejos: ['Le explicas que no es culpa suya ni son nervios. Comer poco y a menudo cuando pare, y tiamina.', reg('consejos', 0, 'Escuchar y explicar: llevaba dos semanas oyendo que era normal.')],
        suerooral: ['Lo vomita.', reg('oral', 15, 'Suero por boca: no retiene ni el agua.')], ibuprofeno: ['Lo vomita.', mal('ibuprofeno', 60, 'Ibuprofeno: en el embarazo se evita.')]
    },
    claves: 'agua 50 Preguntar si retiene líquidos | alarma 40 Preguntar por dolor y sangrado | peso 60 Preguntar por el peso | semanas 30 Preguntar de cuántas semanas está | seca 50 Ver cuánto líquido le falta | abdomen 20 Palpar el abdomen | cetonas 80 Medir las cetonas | analitica 60 Mirar el potasio | suero 110 Suero en vena | antiemetico 100 Antiemético',
    dxs: 'hiperemesis Hiperemesis del embarazo | embarazo-normal Náuseas normales del embarazo | gastroenteritis Gastroenteritis | cetoacidosis Cetoacidosis diabética | apendicitis Apendicitis',
    va: ['planta', 'suero antiemetico', 'Ingresa hasta que pueda beber y comer.', 'Antes: suero y algo para los vómitos.'], no: { observacion: 'Con cuatro kilos menos y cetonas, unas horas no bastan.' },
    por: ['Náuseas tiene casi todo el mundo en el embarazo. Perder peso, no retener agua y hacer cetonas, no: es hiperemesis.', 'Suero, antiemético y reponer potasio. Antes de dar glucosa, tiamina: evita la encefalopatía de Wernicke.', 'Si alguien dice «esto no es normal», se mira.'],
    fuentes: [msd('hiperemesis gravídica', 'ginecología-y-obstetricia/trastornos-del-embarazo-temprano/hiperemesis-gravídica'), nice('atención prenatal: náuseas y vómitos', 'ng201')],
    sol: 'P motivo | P inicio | P dolor | P otros | P embarazo | X inspeccion | X abdomen | L cetonas | T suero | T antiemetico | L analitica'
});

const aborto = nuevo({
    id: 'amenaza-aborto', asignatura: 'Obstetricia', n: 'Olivia', edad: 31, sexo: 'm', triaje: 3, dif: 5, fam: ['Su pareja', 33],
    llega: 'Embarazada de nueve semanas. Ha manchado esta mañana y no ha dicho una palabra en todo el camino.', dice: 'Dime que está bien. Por favor.',
    c: [90, 116, 72, 99, 16, 36.7], ideal: 26, dx: 'aborto', ap: [{ expresion: 'miedo', palidez: 0.15 }, { si: 'late', expresion: 'neutro', palidez: 0 }, { si: 'late calma', expresion: 'alivio' }],
    P: {
        motivo: ['He sangrado. Poco, pero he sangrado.', null, 'sangrado'], inicio: ['Su pareja: «Esta mañana, al levantarse. Dos manchas, rojo oscuro».', 'cantidad', 'sangrado'], dolor: ['Como si me fuera a venir la regla. En el centro. No me duele el hombro ni un lado.', 'dolor', 'dolor-bajo'], otros: ['Su pareja: «No se ha mareado. Ni fiebre».', 'mareo', 'sin-fiebre'],
        embarazo: ['Nueve semanas. Es el tercer intento.', 'semanas', 'retraso embarazo'], antecedentes: 'Su pareja: «Dos abortos, muy al principio».', medicacion: 'Ácido fólico.', alergias: 'A nada.'
    },
    X: { inspeccion: 'Buen color. Aprieta la mano de su pareja.', abdomen: ['Blando. Molesta en el centro. No duele más al soltar.', 'abdomen'], ginecologica: ['Poca sangre. El cuello del útero está cerrado.', 'cuello'] },
    L: {
        'eco.utero': ['Dentro del útero, y el corazón late a 168. Giras la pantalla para que lo vean.', 'eco', 'embarazo-dentro', { hechos: ['late'] }], gestacion: ['Positivo.', reg('gestacion', 0, 'Test de embarazo: ya lo sabías.'), 'embarazo', test(true)], analitica: ['Sin anemia. Grupo 0 positivo.', 'analitica'], orina: ['Normal.', reg('orina', 0, 'Orina: descarta una infección.'), 'orina-ok']
    },
    T: {
        calma: ['Te quedas un rato. Le dices que no ha hecho nada mal. Porque no lo ha hecho.', 'calma'], consejos: ['No hace falta quedarse en la cama: no cambia lo que vaya a pasar. Volver si sangra más que una regla, se marea o hay fiebre, y ecografía en dos semanas.', 'consejos'], paracetamolO: ['Le alivia.', reg('analgesia', 0, 'Paracetamol: bien.')],
        ibuprofeno: ['Se lo toma.', mal('ibuprofeno', 70, 'Ibuprofeno: en el embarazo se evita.')], heparina: ['Sangra más.', mal('heparina', 120, 'Heparina: está sangrando.')]
    },
    claves: 'cantidad 50 Preguntar cuánto ha sangrado | dolor 60 Preguntar dónde duele | mareo 40 Preguntar por mareos | semanas 30 Preguntar de cuántas semanas está | abdomen 50 Palpar el abdomen | cuello 60 Ver si el cuello está cerrado | eco 130 Ecografía: dónde está y si late | analitica 40 Analítica y grupo sanguíneo | calma 60 Acompañar | consejos 70 Explicar qué esperar y cuándo volver',
    dxs: 'aborto Amenaza de aborto | ectopico Embarazo ectópico | embarazo-normal Embarazo sin complicaciones | epi Enfermedad inflamatoria pélvica | cistitis Cistitis',
    va: ['alta', 'late consejos', 'A casa, con la foto del latido en el móvil.', 'Antes hay que ver si el embarazo está dentro, si late, y explicárselo.'],
    por: ['Sangrado en las primeras semanas con el cuello cerrado y latido: amenaza de aborto. Con latido a las nueve semanas, la gran mayoría sigue adelante.', 'Lo primero es saber dónde está el embarazo: un ectópico también empieza así.', 'El reposo no lo evita. Lo que sí ayuda es no sentirse culpable. Si el grupo es Rh negativo, se valora la gammaglobulina.'],
    fuentes: [msd('aborto espontáneo', 'ginecología-y-obstetricia/trastornos-del-embarazo-temprano/aborto-espontáneo'), nice('embarazo ectópico y aborto', 'ng126')],
    sol: 'P motivo | P inicio | P dolor | P otros | P embarazo | X abdomen | L eco utero | X ginecologica | L analitica | T calma | T consejos'
});

export const BARRIGA = [
    [pielo,
        variante(pielo, { n: 'Gemma', edad: 21, sexo: 'm', llega: 'Exámenes. Aguantó las ganas, el escozor y la fiebre. Hoy ya no aguanta más.', dice: 'Me quedaba un examen. Uno.', P: { inicio: 'La fiebre, anoche. El escozor, toda la semana: no tenía tiempo de venir.', medicacion: 'Café.' } }),
        variante(pielo, { n: 'Petra', edad: 64, sexo: 'm', llega: 'Su vecina la ha traído envuelta en dos mantas. Castañetea tanto que no se la entiende.', dice: 'T-t-tengo un f-frío…', P: { embarazo: '¿Embarazada? ¡Qué más quisiera yo, hija!', inicio: 'La fiebre, desde esta noche. Escocer, desde el domingo.', medicacion: 'La del colesterol.' } })],
    [epi, variante(epi, { n: 'Tamara', edad: 34, sexo: 'm', llega: 'Le han dicho tres veces que es cistitis. Tres sobres después, sigue igual y con fiebre.', dice: 'Si me das otro sobre, lloro.', P: { inicio: 'Dos semanas. Con los sobres no mejora nada.', habitos: 'He empezado con alguien hace poco. Y no siempre con preservativo.', medicacion: 'Tres sobres de fosfomicina, en diez días.', embarazo: 'Hace diez días. No creo que esté embarazada.' } })],
    [candida, variante(candida, { n: 'Rosalía', cambia: [['y mañana a la reunión sin bailar', 'y sin más foros por hoy']], edad: 36, sexo: 'm', llega: 'Se ha leído cuarenta foros. En dos le recomendaban yogur. En uno, ajo.', dice: 'El yogur me lo he comido. No era así, ¿verdad?', P: { inicio: 'Cuatro días. Había tomado un antibiótico para una muela.', medicacion: 'Un antibiótico, la semana pasada. Y yogur.', habitos: 'Pareja de siempre. Y pantalones muy ajustados.' } })],
    [apendice,
        variante(apendice, { n: 'Jimena', edad: 14, sexo: 'm', fam: ['Su madre', 44], llega: 'Se iba de viaje de fin de curso a las seis. Son las cinco, y no puede ponerse recta.', dice: 'Que no me duele. De verdad. Ay.', P: { inicio: 'Empezó en el ombligo, anoche. No lo dije por el viaje. Ahora está aquí, a la derecha.', antecedentes: 'Su madre: «Nada. No la han operado nunca».', otros: 'Su madre: «Ni ha cenado ni ha desayunado, y ella desayuna por dos. Ha vomitado una vez».' }, X: { inspeccion: 'Tumbada y quieta: moverse le duele.' } }),
        variante(apendice, { n: 'Íker', edad: 11, sexo: 'h', c: [108, 106, 64, 98, 20, 38], fam: ['Su padre', 42], llega: 'Su padre pensaba que no quería ir a inglés. Luego lo vio saltar a la pata coja y llorar.', dice: 'Me gusta el inglés. Lo juro.', P: { inicio: 'Su padre: «Anoche decía que el ombligo. Hoy señala abajo, a la derecha».', otros: 'Su padre: «No ha querido ni la pizza. Y ha vomitado».', antecedentes: 'Su padre: «Nada».', medicacion: 'Su padre: «Nada».', alergias: 'Su padre: «A nada».' }, T: { morfina: 'Le calma, con la dosis de su peso. El abdomen sigue doliendo en el mismo sitio.' } }),
        variante(apendice, { n: 'Berta', edad: 26, sexo: 'm', llega: 'Actriz de teatro. Acabó la función doblada y el público pensó que era el papel.', dice: 'Me han aplaudido el dolor.', P: { inicio: 'En el primer acto, el ombligo. En el tercero, abajo a la derecha.' }, X: { inspeccion: 'Tumbada y quieta: moverse le duele.' } })],
    [colico,
        variante(colico, { n: 'Fidel', edad: 51, sexo: 'h', llega: 'Camionero. Ha parado en el arcén, se ha tumbado en la cabina y ha aullado.', dice: 'He visto las estrellas, y era mediodía.', P: { inicio: 'Hace una hora, conduciendo. De golpe.', antecedentes: 'Nunca. No sabía que existía un dolor así.', habitos: 'En ruta bebo poco, por no parar.' } }),
        variante(colico, { n: 'Pura', edad: 47, sexo: 'm', llega: 'Tiene tres hijos. Dice que prefiere otro parto.', dice: 'Con los niños, al menos, descansabas entre medias.', P: { inicio: 'Esta madrugada, de golpe.', antecedentes: 'Nunca había tenido una piedra.', habitos: 'Agua… Café, más bien.' } })],
    [retencion,
        variante(retencion, { n: 'Gerardo', edad: 69, sexo: 'h', llega: 'Bajó a comprar jarabe para el resfriado. Veinticuatro horas después, no puede ni abrocharse el pantalón.', dice: 'El resfriado, curado. Lo otro, no tanto.', P: { inicio: 'Desde esta mañana temprano. Ya antes el chorro era flojito.', medicacion: 'Un jarabe y unos sobres para la congestión.' } }),
        variante(retencion, { n: 'Cándido', edad: 82, sexo: 'h', llega: 'En la residencia dicen que está nervioso. Lleva la noche entera yendo al baño sin resultado.', dice: 'Que no son nervios, caramba.', P: { inicio: 'Desde anoche. Voy, y nada. Voy, y nada.', medicacion: 'Me dieron algo para dormir y para los mocos.', antecedentes: 'La próstata. Como todos los de mi mesa.' } })],
    [testiculo, variante(testiculo, { n: 'Yeray', edad: 22, sexo: 'h', llega: 'Le dice a admisión que es «un tema personal». Está verde.', dice: '¿Podemos cerrar la puerta?', P: { motivo: 'Un testículo. El izquierdo. Me quiero morir.', inicio: 'Hace tres horas, en el sofá. Esperé por si se pasaba.', antecedentes: 'Nada.', habitos: 'Nadie me ha dado ningún golpe.' } })],
    [embarazo,
        variante(embarazo, { n: 'Patricia', edad: 37, sexo: 'm', fam: ['Su marido', 40], llega: 'Su marido la trae porque «tiene gastritis». Lo ha mirado en internet, y está segurísimo.', dice: 'Él es informático, pero muy seguro de sí mismo.', P: { motivo: 'Náuseas. Y no soporto el olor del café, con lo que yo he sido.', inicio: 'Su marido: «Semana y media. Es gastritis, tiene todos los síntomas».', otros: 'Su marido: «Ni fiebre ni diarrea. Se duerme a las nueve. Gastritis, ya te digo».', embarazo: 'A ver… Siete semanas. Anda.', habitos: 'Su marido: «Una cerveza los viernes. No fuma».' }, L: { gestacion: 'Positivo. El marido cierra la pestaña del móvil, muy despacio.' } }),
        variante(embarazo, { n: 'Irina', edad: 26, sexo: 'm', fam: ['Su novio', 27], llega: 'Azafata. Siete años volando y, de repente, se marea en cada despegue.', dice: 'Yo no me mareo. Yo reparto las bolsas.', P: { motivo: 'Me mareo y me dan náuseas. A mí.', inicio: 'Su novio: «Tres vuelos seguidos. Antes, jamás».', otros: 'Su novio: «Fiebre y diarrea, no. Y llora con los anuncios».', embarazo: 'Con tanto cambio de hora… Seis semanas, o siete.', habitos: 'Su novio: «No fuma. Una copa de vez en cuando».' }, L: { gestacion: 'Positivo. El novio se sienta en el suelo, sin avisar.' } })],
    [hiperemesis, variante(hiperemesis, { n: 'Lidia', edad: 33, sexo: 'm', llega: 'Once semanas, y cinco kilos menos. Duerme abrazada a un cubo.', dice: 'Se llama Paco. El cubo.', P: { motivo: 'No retengo nada. Ni el agua, ni las galletas, ni la paciencia.', embarazo: 'Once semanas. Del primero no me pasó.', otros: 'Cinco kilos menos. Casi no orino. Fiebre y diarrea, no.' } })],
    [aborto, variante(aborto, { n: 'Sara', edad: 28, sexo: 'm', fam: ['Su hermana', 31], llega: 'Ocho semanas. Ha manchado en el trabajo, y se ha ido sin decir nada a nadie. Solo a su hermana.', dice: 'En el trabajo no lo saben. Casi nadie lo sabe.', P: { inicio: 'Su hermana: «Esta mañana. Un par de manchas, más marrón que rojo».', embarazo: 'Ocho semanas. Es el primero.', antecedentes: 'Su hermana: «Nada».', otros: 'Su hermana: «Ni mareos ni fiebre».' }, X: { inspeccion: 'Buen color. Aprieta la mano de su hermana.' } })]
];
