/**
 * Sangre, azúcar, calor, alcohol y alergias. Cada problema se escribe una vez
 * y después llegan otras personas con lo mismo, cada una con su historia.
 */
import { nuevo, variante, reg, mal, msd, nice, aafp } from './breve.js';

const ecgBien = ['Normal.', reg('ecg', 0, 'Electrocardiograma: razonable aquí.'), 'ecg-ok', { imagen: { tipo: 'ecg' } }];
const azucar = (valor, texto = 'Glucemia: rápida y razonable aquí.') => [`${valor} mg/dl.`, reg('glucemia', 0, texto), 'azucar-ok', { imagen: { tipo: 'glucometro', valor } }];

const b12 = nuevo({
    id: 'deficit-b12', asignatura: 'Hematología', n: 'Luna', edad: 27, sexo: 'm', triaje: 4, dif: 5,
    llega: 'Vegana desde los diecinueve. Lleva meses sin energía, y ahora se le duermen los pies.', dice: 'Mi abuela dice que me falta carne en la sangre.',
    c: [94, 108, 66, 99, 16, 36.5], ideal: 30, dx: 'b12', ap: [{ expresion: 'neutro', palidez: 0.5 }, { si: 'b12', expresion: 'alivio', palidez: 0.4 }],
    P: {
        motivo: ['Cansancio. Subo un piso y necesito sentarme.', null, 'cansancio'], inicio: ['Meses. Se ha ido metiendo poco a poco.', 'inicio', 'semanas'],
        dolor: ['Dolor, no. Hormigueo en los dos pies, como si llevara calcetines de arena.', 'hormigueo', 'hormigueo'], otros: ['Ni fiebre ni sangrados. Me han salido moratones de tropezarme, eso sí.', null, 'sin-fiebre'],
        habitos: ['Soy vegana desde hace ocho años. Ni huevos ni leche. Suplementos, no: pensaba que con las algas bastaba.', 'dieta', 'vegana'], antecedentes: 'Nada. Ni me han operado del estómago.', medicacion: 'Nada.', alergias: 'A nada.'
    },
    X: {
        inspeccion: ['Muy pálida. La lengua, lisa y roja.', 'palidez', 'palidez'], neuro: ['No nota bien la vibración en los pies, y con los ojos cerrados se tambalea.', 'neuro', 'hormigueo'], corazon: 'Rítmico, algo rápido.',
        abdomen: 'Blando. No duele.', garganta: 'La lengua está lisa, como sin relieve.'
    },
    L: {
        analitica: ['Anemia: hemoglobina de 9,1. Los glóbulos rojos son muy grandes.', 'analitica', 'anemia macrocitica'], vitaminas: ['Vitamina B12 muy baja. El hierro, normal.', 'vitaminas', 'b12-baja'],
        frotis: ['Glóbulos rojos grandes y ovalados. Ninguna célula inmadura.', reg('frotis', 0, 'Frotis: apoya el diagnóstico.')], ecg: ecgBien, glucemia: azucar(84)
    },
    T: {
        b12: ['Primera inyección. En unos días empezará a notar la energía. El hormigueo tardará más.', 'b12'], consejos: ['Puede seguir siendo vegana sin problema, pero con un suplemento de B12 toda la vida.', 'consejos'],
        hierro: ['Se lo toma. No es lo que le falta.', mal('hierro', 45, 'Hierro: lo tiene normal.')], sangre: ['Le pones una bolsa.', mal('sangre', 80, 'Transfusión: es joven, está estable y se va a recuperar con la vitamina.')]
    },
    claves: 'inicio 30 Preguntar cuánto tiempo lleva | dieta 80 Preguntar por la dieta y los suplementos | hormigueo 50 Preguntar por hormigueos | palidez 40 Ver la palidez y la lengua | neuro 80 Explorar la sensibilidad y el equilibrio | analitica 70 Analítica | vitaminas 90 Medir hierro y vitamina B12 | b12 120 Vitamina B12 intramuscular | consejos 70 Suplemento de por vida',
    dxs: 'b12 Anemia por falta de vitamina B12 | ferropenica Anemia por falta de hierro | leucemia Leucemia aguda | hipotiroidismo Hipotiroidismo | ansiedad Ansiedad',
    va: ['alta', 'b12', 'A casa, con sus inyecciones y su suplemento.', 'Se va sin tratar, y los nervios pueden quedar dañados.'], no: { planta: 'Está estable: las inyecciones se ponen en su centro de salud.' },
    por: ['La vitamina B12 solo está en alimentos de origen animal. Las reservas duran años, y por eso avisa tan tarde.', 'Anemia con glóbulos rojos grandes y síntomas de nervios: B12 hasta que se demuestre lo contrario. Con síntomas nerviosos se empieza por inyecciones.', 'Dar solo ácido fólico corrige la anemia y deja avanzar el daño de los nervios.'],
    fuentes: [msd('deficiencia de vitamina B12', 'trastornos-nutricionales/deficiencia-dependencia-e-intoxicación-vitamínica/deficiencia-de-vitamina-b12'), nice('déficit de vitamina B12', 'ng239'), ['American Family Physician: déficit de vitamina B12', 'https://www.aafp.org/afp/2017/0915/p384']],
    sol: 'P motivo | P inicio | P dolor | P habitos | X inspeccion | X neuro | L analitica | L vitaminas | T b12 | T consejos'
});

const ferro = nuevo({
    id: 'anemia-ferropenica', asignatura: 'Hematología', n: 'Esther', edad: 39, sexo: 'm', triaje: 4, dif: 4,
    llega: 'Se duerme en los semáforos. Esta mañana se ha mareado en la ducha.', dice: 'Me apetece comer hielo. Todo el rato. ¿Es raro?',
    c: [96, 106, 64, 99, 17, 36.5], ideal: 28, dx: 'ferropenica', ap: [{ expresion: 'neutro', palidez: 0.5 }, { si: 'hierro', expresion: 'alivio', palidez: 0.4 }],
    P: {
        motivo: ['Estoy agotada, y me mareo.', null, 'cansancio mareo'], inicio: ['Desde antes del verano. Cada mes, peor.', 'inicio', 'semanas'], dolor: 'Ninguno.',
        otros: ['Ni fiebre ni he perdido peso. Se me cae el pelo.', null, 'sin-fiebre'], embarazo: ['Hace una semana. Me dura ocho días y mancho la cama. Siempre ha sido así, desde que tuve al segundo.', 'regla', 'regla-abundante'],
        antecedentes: 'Dos partos. Nada más.', medicacion: 'Nada. Ni aspirina ni antiinflamatorios.', alergias: 'A nada.', habitos: 'Como de todo.', familia: 'De colon, nadie. Y sangrar de más, tampoco.'
    },
    X: { inspeccion: ['Muy pálida por dentro del párpado. Las uñas se le rompen.', 'palidez', 'palidez'], abdomen: ['Blando. No duele.', 'abdomen'], corazon: ['Algo rápido, con un soplo suave.', reg('corazon', 0, 'Auscultar: un soplo suave es normal con anemia.')], piel: ['Ni moratones ni puntitos.', null, 'piel-ok'], neuro: ['Normal.', null, 'neuro-ok'] },
    L: {
        analitica: ['Anemia: hemoglobina de 8,8. Los glóbulos rojos son muy pequeños.', 'analitica', 'anemia microcitica'], vitaminas: ['Ferritina de 4: no le queda hierro guardado. La B12, normal.', 'vitaminas', 'ferritina'], ecg: ecgBien, glucemia: azucar(91),
        gestacion: ['Negativo.', reg('gestacion', 0, 'Test de embarazo: prudente en edad fértil.'), 'no-embarazo', { imagen: { tipo: 'test', nombre: 'Embarazo' } }], 'eco.utero': ['Un mioma pequeño.', reg('eco', 0, 'Ecografía: ayuda a saber por qué sangra tanto.')]
    },
    T: {
        hierro: ['Empieza el hierro. Durante meses, no durante días.', 'hierro'], consejos: ['Hierro en ayunas o con zumo de naranja. Se le pondrán las heces negras. Y cita en ginecología por las reglas.', 'consejos'],
        sangre: ['Le pones una bolsa.', mal('sangre', 90, 'Transfusión: está estable. Con el hierro se recupera sin los riesgos de la sangre.')], b12: ['Le pones la inyección.', mal('b12', 40, 'Vitamina B12: la tiene normal.')]
    },
    claves: 'inicio 30 Preguntar cuánto tiempo lleva | regla 100 Preguntar por las reglas | palidez 50 Mirar el color por dentro del párpado | abdomen 30 Palpar el abdomen | analitica 80 Analítica | vitaminas 90 Medir la ferritina | hierro 120 Hierro por boca | consejos 80 Buscar la causa y explicar el tratamiento',
    dxs: 'ferropenica Anemia por falta de hierro | b12 Anemia por falta de vitamina B12 | leucemia Leucemia aguda | hipotiroidismo Hipotiroidismo | ansiedad Ansiedad',
    va: ['alta', 'hierro', 'A casa con el hierro, y a ginecología.', 'Se va sin lo que le falta.'], no: { planta: 'Está estable: se trata en casa.' },
    por: ['Cansancio, palidez y ganas de comer hielo, con glóbulos rojos pequeños y ferritina baja: falta hierro.', 'Tratar es la mitad. La otra es saber por dónde se pierde: aquí, por las reglas.', 'En un hombre, o después de la menopausia, hay que mirar el estómago y el intestino.'],
    fuentes: [msd('anemia ferropénica', 'hematología/anemias-causadas-por-deficiencia-de-la-eritropoyesis/anemia-ferropénica'), aafp('anemia ferropénica', '2013/0115/p98')],
    sol: 'P motivo | P inicio | P otros | P embarazo | X inspeccion | X abdomen | L analitica | L vitaminas | T hierro | T consejos'
});

const pti = nuevo({
    id: 'trombocitopenia', asignatura: 'Hematología', n: 'Valeria', edad: 30, sexo: 'm', triaje: 2, dif: 7,
    llega: 'Le sangran las encías al cepillarse, y las piernas se le han llenado de puntitos rojos.', dice: 'Me encuentro bien, de verdad. Solo estoy… a lunares.',
    c: [80, 116, 72, 99, 15, 36.6], det: 0.12, ideal: 34, dx: 'pti', ap: [{ expresion: 'neutro', sarpullido: true }, { si: 'corticoide', expresion: 'alivio', sarpullido: true }],
    P: {
        motivo: ['Los puntitos. Y moratones que no sé de qué son.', null, 'sangra-facil'], inicio: ['Desde el lunes. Cada día hay más.', 'inicio', 'dias'], dolor: ['Nada. La cabeza tampoco.', 'cabeza'],
        otros: ['Las encías, y la nariz dos veces. Ni fiebre, ni he perdido peso, ni sangre en el baño.', 'sangrados', 'sin-fiebre sangra-facil'], medicacion: ['Nada. Un ibuprofeno ayer, por la espalda.', 'medicacion'], antecedentes: 'Nada. Nunca había sangrado de más.', familia: 'Nadie sangra de más.', alergias: 'A nada.'
    },
    X: {
        inspeccion: 'Muy buen aspecto. Un moratón en cada brazo.', piel: ['Puntitos rojos en las piernas. Aprietas con un cristal y no se borran.', 'piel', 'petequias'], abdomen: ['Blando. El bazo no se toca.', 'bazo'], cuello: ['Sin ganglios.', 'ganglios', 'cuello-blando'],
        neuro: ['Todo normal.', 'neuro', 'neuro-ok'], garganta: 'Encías con sangre y alguna ampolla roja en la mejilla por dentro.'
    },
    L: {
        analitica: ['9.000 plaquetas. Los glóbulos rojos y los blancos, perfectos.', 'analitica', 'plaquetas'], frotis: ['Pocas plaquetas, y grandes. Ninguna célula rara.', 'frotis', 'frotis-ok'],
        orina: ['Sin sangre.', reg('orina', 0, 'Orina: buscar sangre es razonable.'), 'orina-ok'], 'tc.craneo': ['Normal.', reg('tc', 25, 'TC de cráneo: sin dolor de cabeza ni golpe no hacía falta.')]
    },
    T: {
        corticoide: ['Empieza el tratamiento. Las plaquetas tardarán unos días en subir.', 'corticoide'], retirar: ['Ni un ibuprofeno más.', 'retirar'], consejos: ['Nada de golpes ni de antiinflamatorios. Si le duele la cabeza, avisar al momento.', reg('consejos', 0, 'Explicar el riesgo: bien.')],
        ibuprofeno: ['Las encías sangran más.', mal('ibuprofeno', 110, 'Ibuprofeno: con 9.000 plaquetas puede provocar un sangrado grave.'), '', { vida: -8 }], aas: ['Las encías sangran más.', mal('aas', 120, 'Aspirina: con 9.000 plaquetas puede provocar un sangrado grave.'), '', { vida: -10 }], heparina: ['Empieza a sangrar por la nariz.', mal('heparina', 150, 'Heparina: anticoagular a quien no tiene plaquetas es muy peligroso.'), '', { vida: -20 }],
        sangre: ['Le pones una bolsa.', mal('sangre', 60, 'Transfusión de hematíes: los glóbulos rojos están perfectos.')]
    },
    claves: 'inicio 30 Preguntar cuándo empezó | sangrados 60 Preguntar por dónde sangra | cabeza 50 Preguntar por dolor de cabeza | medicacion 40 Preguntar por antiinflamatorios | piel 70 Ver que no se borran al apretar | bazo 40 Comprobar que no hay bazo grande | ganglios 20 Buscar ganglios | neuro 30 Exploración neurológica | analitica 90 Analítica | frotis 80 Frotis: descartar una leucemia | corticoide 110 Corticoides | retirar 50 Quitar el ibuprofeno',
    dxs: 'pti Trombocitopenia inmune (PTI) | leucemia Leucemia aguda | meningococo Sepsis por meningococo | urticaria Urticaria | epistaxis Sangrado de nariz sin más',
    va: ['planta', 'corticoide', 'Ingresa en hematología hasta que las plaquetas suban.', 'Antes de subir, hay que empezar el tratamiento.'], no: { alta: 'Con 9.000 plaquetas y sangrado, en casa no.' },
    por: ['Puntitos que no se borran y sangrado en alguien que está bien, con las plaquetas por los suelos y el resto de la sangre perfecta: trombocitopenia inmune.', 'El frotis descarta una leucemia. Si hay anemia, fiebre o células raras, el camino es otro.', 'Con sangrado o plaquetas muy bajas, corticoides. Y ni un antiinflamatorio.'],
    fuentes: [msd('trombocitopenia inmunitaria', 'hematología/trombocitopenia-y-disfunción-plaquetaria/tromboticopenia-inmunitaria'), msd('leucemia linfoblástica aguda, para el diagnóstico diferencial', 'oncología/leucemias/leucemia-linfoblástica-aguda-lla')],
    sol: 'P motivo | P inicio | P dolor | P otros | P medicacion | X piel | X abdomen | X cuello | X neuro | L analitica | L frotis | T retirar | T corticoide'
});

const leucemia = nuevo({
    id: 'leucemia-aguda', asignatura: 'Hematología', n: 'Gael', edad: 22, sexo: 'h', triaje: 2, dif: 8,
    llega: 'Tres semanas de cansancio. Hoy, fiebre y un moratón enorme de apoyarse en la mesa.', dice: 'Será que duermo poco. ¿No?',
    c: [114, 104, 60, 97, 20, 38.7], det: 0.35, mejora: ['antibiotico', [98, 110, 66, 98, 17, 37.9]], ideal: 40, dx: 'leucemia', ap: [{ expresion: 'neutro', palidez: 0.6, sudor: true }, { si: 'antibiotico', sudor: false, expresion: 'miedo' }],
    P: {
        motivo: ['No tiro. Dejé de entrenar porque no podía con la mochila.', null, 'cansancio'], inicio: ['Tres semanas. Y la fiebre, desde anoche.', 'inicio', 'semanas fiebre'], dolor: 'Los huesos, sobre todo las piernas.',
        otros: ['Me sangran las encías y tengo moratones por todas partes. Tos no.', 'sangrados', 'sangra-facil sin-tos'], antecedentes: 'Nada. Nunca he estado malo.', medicacion: ['Paracetamol, ayer.', 'medicacion'], alergias: ['A nada. Penicilina he tomado.', 'alergias'], familia: 'Nada de la sangre.'
    },
    X: {
        inspeccion: ['Muy pálido y con fiebre. Contesta bien.', 'palidez', 'palidez'], piel: ['Moratones y puntitos que no se borran al apretar.', 'piel', 'petequias'], abdomen: ['El bazo se toca.', 'bazo', 'bazo'], garganta: 'Encías hinchadas, con algo de sangre.',
        cuello: ['Ganglios pequeños. Nuca blanda.', null, 'cuello-blando'], pulmon: ['Limpio en los dos lados.', null, 'pulmon-limpio'], neuro: ['Todo normal.', null, 'neuro-ok']
    },
    L: {
        analitica: ['Hemoglobina de 7,4, 18.000 plaquetas y casi sin neutrófilos.', 'analitica', 'anemia plaquetas'], frotis: ['Muchas células inmaduras: blastos.', 'frotis', 'blastos'], hemocultivos: ['Los sacas antes del antibiótico.', 'hemocultivos'],
        'rx.torax': ['Normal.', reg('rx', 0, 'Radiografía: busca el foco de la fiebre.'), 'placa-ok', { imagen: { tipo: 'torax' } }], orina: ['Normal.', reg('orina', 0, 'Orina: busca el foco de la fiebre.'), 'orina-ok'], mono: ['Negativo.', reg('mono', 0, 'Test de mononucleosis: razonable antes de ver el frotis.')]
    },
    T: {
        antibiotico: ['Antibiótico de amplio espectro, en la primera hora. Sin defensas no se espera.', 'antibiotico', '', { vida: 8 }], paracetamol: ['Le baja la fiebre.', reg('antitermico', 0, 'Paracetamol: bien para la fiebre.')], paracetamolO: ['Le baja la fiebre.', reg('antitermico', 0, 'Paracetamol: bien para la fiebre.')],
        aislar: ['Habitación individual.', reg('aislar', 0, 'Habitación individual: no tiene defensas.')], sangre: ['Le sube un poco el color.', reg('sangre', 0, 'Transfusión: con 7,4 y síntomas está justificada. Que la lleve hematología.')], suero: ['Le sienta bien.', reg('suero', 0, 'Suero: razonable con fiebre.')],
        corticoide: ['Baja la fiebre y, de paso, borra las pistas.', mal('corticoide', 110, 'Corticoide: antes de estudiar la médula puede esconder el diagnóstico.')], ibuprofeno: ['Le sangran más las encías.', mal('ibuprofeno', 110, 'Ibuprofeno: con 18.000 plaquetas, ni tocarlo.'), '', { vida: -8 }], amoxicilina: ['Se la toma.', mal('amoxicilina', 60, 'Amoxicilina por boca: fiebre sin defensas es una urgencia, y va por la vena.')]
    },
    claves: 'inicio 40 Preguntar cuánto tiempo lleva | sangrados 50 Preguntar por sangrados | medicacion 20 Preguntar qué ha tomado | alergias 30 Preguntar por alergias antes del antibiótico | palidez 30 Ver la palidez | piel 50 Buscar petequias | bazo 40 Palpar el bazo | analitica 80 Analítica urgente | frotis 100 Frotis | hemocultivos 60 Hemocultivos antes del antibiótico | antibiotico 120 Antibiótico en la primera hora',
    dxs: 'leucemia Leucemia aguda | pti Trombocitopenia inmune (PTI) | mono Mononucleosis | b12 Anemia por falta de vitamina B12 | neutropenia Fiebre sin defensas por quimioterapia',
    va: ['planta', 'antibiotico', 'Ingresa hoy mismo en hematología. Te quedas un rato más a su lado.', 'Con fiebre y sin defensas, el antibiótico va antes que la cama.'], no: { alta: 'Con esto no puede irse a casa.' },
    por: ['Anemia, sangrado y fiebre a la vez, en pocas semanas: la médula está fallando. El frotis enseña los blastos.', 'Con fiebre y sin neutrófilos, cultivos y antibiótico en la primera hora.', 'Los corticoides se evitan hasta que hematología estudie la médula. Dar una noticia así pide sentarse, tiempo y palabras claras.'],
    fuentes: [msd('leucemia linfoblástica aguda', 'oncología/leucemias/leucemia-linfoblástica-aguda-lla'), msd('leucemia mieloide aguda', 'oncología/leucemias/leucemia-mieloide-aguda-lma'), nice('cánceres de la sangre', 'ng47')],
    sol: 'P motivo | P inicio | P otros | P medicacion | P alergias | X inspeccion | X piel | X abdomen | L analitica | L hemocultivos | T antibiotico | L frotis'
});

const hipo = nuevo({
    id: 'hipoglucemia', asignatura: 'Endocrinología', n: 'Alonso', edad: 36, sexo: 'h', triaje: 2, dif: 4, fam: ['Su mujer', 35],
    llega: 'Su mujer lo ha encontrado discutiendo con la nevera. Tiembla y suda.', dice: 'La nevera ha empezado.',
    c: [112, 132, 78, 98, 18, 36.2], det: 1.1, mejora: ['azucar', [82, 124, 74, 99, 15, 36.5], -0.8], ideal: 14, dx: 'hipoglucemia', ap: [{ expresion: 'miedo', palidez: 0.4, sudor: true }, { si: 'azucar', expresion: 'neutro', palidez: 0.1, sudor: false }, { si: 'azucar consejos', expresion: 'alivio', palidez: 0 }],
    P: {
        motivo: [['¿A mí? Nada. ¿Quién eres?', null, 'confusion', { si: '!azucar' }], ['Ya estoy. ¿He dicho algo raro?']], inicio: ['Su mujer: «Hace media hora. Estaba normal, y empezó a temblar y a decir cosas sin sentido».', 'inicio', 'temblor'],
        antecedentes: ['Su mujer: «Diabetes, desde los doce. Con insulina».', 'diabetes', 'diabetes'], medicacion: ['Su mujer: «Se puso la rápida para cenar. Y entonces llamó su hermano, y no cenó».', 'insulina'], otros: 'Su mujer: «Ni fiebre ni golpes. Beber, no bebe».', alergias: 'Su mujer: «A nada».', habitos: 'Su mujer: «Hoy ha ido al gimnasio, además».'
    },
    X: { inspeccion: 'Suda, tiembla y está de mal humor. Traga bien.', neuro: ['Algo confuso, pero despierto. Mueve los dos lados por igual.', 'neuro', 'confusion temblor'], corazon: 'Rápido y rítmico.' },
    L: {
        glucemia: [['41 mg/dl.', 'glucemia', 'azucar-bajo', { si: '!azucar', imagen: { tipo: 'glucometro', valor: 41 } }], ['118 mg/dl. Ha subido.', reg('repetir', 0, 'Repetir la glucemia a los quince minutos: eso es.'), '', { imagen: { tipo: 'glucometro', valor: 118 } }]],
        ecg: ecgBien, 'tc.craneo': ['Normal. Han pasado 25 minutos, y el azúcar sigue abajo.', mal('tc', 90, 'TC de cráneo: antes de cualquier prueba en alguien confuso, el azúcar.')]
    },
    T: {
        azucar: ['Un vaso de zumo. A los diez minutos, te pide perdón. Y a la nevera.', 'azucar', '', { vida: 12 }], glucagon: ['Le sube el azúcar, y las náuseas.', reg('glucagon', 25, 'Glucagón: es para quien no puede tragar.'), '', { hechos: ['azucar'], vida: 10 }],
        consejos: ['Después del zumo, un bocadillo. Y primero se cena, o se tiene la cena delante, y luego la insulina.', 'consejos'], insulina: ['Se te duerme en los brazos.', mal('insulina', 200, 'Insulina: con el azúcar a 41, bajarlo más puede ser mortal.'), '', { vida: -40 }], insulinaglucosa: ['Le baja y le sube.', mal('insulina', 120, 'Insulina: tenía el azúcar a 41.'), '', { vida: -15 }]
    },
    claves: 'inicio 30 Preguntar cómo empezó | diabetes 60 Preguntar por la diabetes | insulina 50 Saber qué insulina se puso y si comió | neuro 40 Exploración neurológica | glucemia 130 Azúcar en el dedo, lo primero | azucar 130 Azúcar por boca, si puede tragar | consejos 70 Comer después y evitar la siguiente',
    dxs: 'hipoglucemia Hipoglucemia | ictus Ictus | alcohol Intoxicación por alcohol | epilepsia Crisis epiléptica | cetoacidosis Cetoacidosis diabética',
    va: ['alta', 'azucar consejos', 'A casa, con la cena puesta.', 'Primero que suba el azúcar, que coma y que sepa por qué ha pasado.'], no: { uci: 'Con un zumo estaba resuelto.' },
    por: ['Confusión, temblor y sudor en alguien con diabetes: azúcar en el dedo antes que nada.', 'Si puede tragar, 15 gramos de azúcar rápido, esperar quince minutos y repetir. Después, pan o galletas.', 'Si no puede tragar: glucagón, o glucosa en vena.'],
    fuentes: [msd('hipoglucemia', 'trastornos-endocrinológicos-y-metabólicos/diabetes-mellitus-e-hipoglucemia/hipoglucemia'), nice('diabetes tipo 1 en adultos', 'ng17')],
    sol: 'L glucemia | T azucar | P inicio | P antecedentes | P medicacion | X neuro | T consejos'
});

const cad = nuevo({
    id: 'cetoacidosis', asignatura: 'Endocrinología', n: 'Naiara', edad: 19, sexo: 'm', triaje: 2, dif: 7,
    llega: 'Dos semanas bebiendo agua sin parar. Hoy vomita y respira como si hubiera corrido.', dice: '¿Tenéis… agua?',
    c: [122, 100, 58, 98, 30, 36.5], det: 0.6, mejora: ['suero', [100, 112, 66, 99, 23, 36.6]], ideal: 34, dx: 'cetoacidosis', ap: [{ expresion: 'dolor', palidez: 0.35 }, { si: 'suero', expresion: 'neutro', palidez: 0.2 }, { si: 'suero insulina', expresion: 'alivio', palidez: 0.1 }],
    P: {
        motivo: ['Vómitos… y no puedo con mi cuerpo.', null, 'vomitos'], inicio: ['La sed, hace dos semanas. Me levanto cinco veces a hacer pis.', 'sed', 'sed semanas'], dolor: 'La barriga, toda.', otros: ['He perdido seis kilos comiendo como siempre. Fiebre, no.', 'peso', 'peso'],
        antecedentes: ['Nada. Mi prima tiene diabetes desde niña.', 'antecedentes'], medicacion: 'Nada.', habitos: 'Refrescos. Litros.', alergias: 'A nada.', familia: 'Mi prima, diabetes.'
    },
    X: { inspeccion: ['Respira hondo y deprisa. El aliento huele a fruta pasada, y la boca está seca.', 'aliento', 'respira-rapido'], abdomen: ['Duele un poco por todas partes. Blando.', 'abdomen'], neuro: ['Despierta, aunque lenta.', null, 'neuro-ok'], pulmon: ['Limpio. Solo respira mucho.', null, 'pulmon-limpio'] },
    L: {
        glucemia: ['486 mg/dl.', 'glucemia', 'azucar-alto', { imagen: { tipo: 'glucometro', valor: 486 } }], cetonas: ['5,9 mmol/l: altísimas.', 'cetonas', 'cetonas'], gasometria: ['pH de 7,12 y bicarbonato de 8: la sangre está ácida.', 'gasometria'],
        analitica: ['Potasio de 4,6. Se puede poner insulina.', 'potasio', '', { hechos: ['potasio'] }], ecg: ecgBien, orina: ['Glucosa y cetonas a tope.', reg('orina', 0, 'Orina: apoya el diagnóstico.')]
    },
    T: {
        suero: ['Un litro en la primera hora. La boca se humedece y el pulso baja.', 'suero', '', { vida: 10 }],
        insulina: [['En perfusión lenta, mirando el potasio cada dos horas.', 'insulina', '', { si: 'potasio suero', vida: 8 }], ['Se la pones sin saber el potasio y sin suero. El corazón da un salto raro.', mal('insulina-antes', 120, 'Insulina antes del suero y del potasio: la insulina lo hunde, y puede parar el corazón.'), '', { hechos: ['insulina'], vida: -12 }]],
        antiemetico: ['Deja de vomitar.', reg('antiemetico', 0, 'Antiemético: bien.')], azucar: ['Se bebe el zumo con ansia.', mal('zumo', 120, 'Azúcar: tenía 486.'), '', { vida: -10 }], suerooral: ['Lo vomita.', reg('oral', 15, 'Suero por boca: está vomitando. Necesita vena.')], insulinaglucosa: ['Le pones azúcar a quien tiene 486.', mal('glucosa', 60, 'Glucosa: todavía no. Se añade cuando baje de 250.')]
    },
    claves: 'sed 60 Preguntar por la sed y la orina | peso 30 Preguntar por el peso | antecedentes 20 Preguntar por diabetes | aliento 40 Ver cómo respira | abdomen 20 Palpar el abdomen | glucemia 90 Azúcar en el dedo | cetonas 80 Cetonas | gasometria 50 Gasometría | suero 100 Suero, lo primero | potasio 90 Mirar el potasio antes de la insulina | insulina 100 Insulina en vena',
    dxs: 'cetoacidosis Cetoacidosis diabética | gastroenteritis Gastroenteritis | apendicitis Apendicitis | ansiedad Crisis de ansiedad | hiperemesis Vómitos del embarazo',
    va: ['uci', 'suero insulina', 'A la UCI o a una unidad donde puedan vigilarla hora a hora.', 'Antes del traslado: suero, potasio e insulina.'],
    por: ['Mucha sed, mucha orina, pérdida de peso y vómitos: azúcar y cetonas en el dedo. Así empiezan muchas diabetes tipo 1.', 'El orden importa: primero suero, después mirar el potasio, y luego la insulina. Si el potasio está por debajo de 3,3, se repone antes.', 'El dolor de barriga puede imitar una apendicitis. La respiración profunda es el cuerpo echando ácido.'],
    fuentes: [msd('complicaciones agudas de la diabetes', 'trastornos-endocrinológicos-y-metabólicos/diabetes-mellitus-e-hipoglucemia/complicaciones-agudas-de-la-diabetes-mellitus'), nice('diabetes tipo 1 en adultos', 'ng17')],
    sol: 'P motivo | X inspeccion | L glucemia | L cetonas | T suero | P inicio | P otros | P antecedentes | L gasometria | L analitica | T insulina | X abdomen'
});

const calor = nuevo({
    id: 'golpe-calor', asignatura: 'Patología general', n: 'Damián', edad: 41, sexo: 'h', triaje: 1, dif: 6, fam: ['Su amigo', 43],
    llega: 'Media maratón a las doce del mediodía, en julio. En el kilómetro diecinueve empezó a correr en zigzag.', dice: '¿Cuánto… queda… para la piscina?',
    c: [148, 98, 52, 95, 30, 41.2], det: 1.6, mejora: ['enfriar', [108, 110, 64, 98, 20, 38.6], 0.1], ideal: 20, dx: 'golpe-calor', peor: [160, 70, 35, 88, 36, 42.3], ap: [{ expresion: 'grave', rubor: 0.8 }, { si: 'enfriar', expresion: 'neutro', rubor: 0.2 }, { si: 'enfriar suero', expresion: 'alivio' }],
    P: {
        motivo: ['Voy… bien… ¿Y mi dorsal?', null, 'confusion'], inicio: ['Su amigo: «Salimos a las doce, con 36 grados. Hace un cuarto de hora empezó a decir tonterías».', 'inicio', 'calor'], otros: ['Su amigo: «Ni tos ni fiebre estos días. Ha vomitado, y no ha bebido nada en toda la carrera».', 'otros', 'sin-tos'],
        antecedentes: 'Su amigo: «Ninguna enfermedad. Se entrena mucho».', medicacion: ['Su amigo: «Nada. Ni pastillas para correr».', 'medicacion'], alergias: 'Su amigo: «Creo que a nada».'
    },
    X: { inspeccion: ['Piel ardiendo. No sabe dónde está.', null, 'confusion'], neuro: ['Confuso, con los dos lados iguales. No ha convulsionado.', 'neuro', 'confusion'], cuello: ['Nuca blanda.', null, 'cuello-blando'], piel: ['Roja y muy caliente, sin manchas.', null, 'piel-ok'] },
    L: { glucemia: azucar(82, 'Glucemia: siempre en alguien confuso.'), analitica: ['Riñón algo tocado y los músculos, sufriendo.', 'analitica'], ecg: ['Muy rápido. Sin nada más.', reg('ecg', 0, 'Electrocardiograma: bien como vigilancia.'), '', { imagen: { tipo: 'ecg' } }], 'tc.craneo': ['Normal. Han pasado 25 minutos a 41 grados.', mal('tc', 80, 'TC: primero se enfría. Cada minuto cuenta.')] },
    T: {
        enfriar: ['A la bañera con agua y hielo. Diez minutos después, 38,6. «¿Por qué estoy en una bañera?»', 'enfriar', '', { vida: 15 }], suero: ['Suero frío por la vena.', 'suero', '', { vida: 6 }], oxigeno: ['Respira mejor.', reg('oxigeno', 0, 'Oxígeno: bien mientras se recupera.')],
        paracetamol: ['Sigue a 41.', mal('paracetamol', 60, 'Paracetamol: no es fiebre, es calor. No sirve, y castiga al hígado.')], paracetamolO: ['Sigue a 41.', mal('paracetamol', 60, 'Paracetamol: no es fiebre, es calor. No sirve, y castiga al hígado.')], tumbar: ['Le levantas las piernas.', reg('tumbar', 0, 'Tumbar: bien, mientras llega el hielo.')], suerooral: ['Se atraganta.', mal('beber', 40, 'Beber: con confusión puede atragantarse.')]
    },
    claves: 'inicio 60 Preguntar qué estaba haciendo | otros 40 Preguntar por fiebre antes | medicacion 20 Preguntar por fármacos | neuro 70 Ver si hay confusión | enfriar 180 Enfriar con agua y hielo, ya | suero 80 Suero | analitica 60 Mirar riñón y músculo',
    dxs: 'golpe-calor Golpe de calor | agotamiento Agotamiento por calor | meningitis-b Meningitis bacteriana | hipoglucemia Azúcar bajo | ictus Ictus',
    va: ['uci', 'enfriar suero', 'A la UCI, ya fresquito, para vigilar riñones y músculos.', 'Hay que enfriar antes de mover a nadie.'],
    por: ['Más de 40 grados y confusión tras horas de calor o esfuerzo: golpe de calor. Si la cabeza está clara, es agotamiento.', 'Se enfría primero y se pregunta después. Lo mejor, meter el cuerpo en agua con hielo.', 'Los antitérmicos no funcionan: el termostato está bien, lo que falla es la ventilación.'],
    fuentes: [msd('golpe de calor', 'lesiones-y-envenenamientos/enfermedades-por-calor/golpe-de-calor'), ['CDC: enfermedades por calor', 'https://www.cdc.gov/niosh/heat-stress/about/illnesses.html']],
    sol: 'T enfriar | T suero | P inicio | P otros | P medicacion | X neuro | L glucemia | L analitica'
});

const opioide = nuevo({
    id: 'intoxicacion-opioide', asignatura: 'Farmacología', n: 'Herminia', edad: 80, sexo: 'm', triaje: 1, dif: 7, fam: ['Su nieto', 27],
    llega: 'No la despiertan. Anoche tenía frío y durmió con la manta eléctrica al máximo.', dice: '…',
    c: [58, 100, 58, 86, 7, 36.4], det: 1.8, mejora: ['naloxona', [76, 122, 70, 97, 14, 36.5], 0], ideal: 14, dx: 'opioides', peor: [44, 70, 40, 62, 4, 35.8], ap: [{ expresion: 'dormido', cianosis: 0.35, palidez: 0.3 }, { si: 'naloxona', expresion: 'neutro', cianosis: 0, palidez: 0.1 }, { si: 'naloxona retirar', expresion: 'alivio' }],
    P: {
        motivo: [['No contesta. Suelta un ronquido.', null, 'confusion', { si: '!naloxona' }], ['¿Ya es de día? ¿Quién eres?']], inicio: ['Su nieto: «Anoche cenó y habló normal. Esta mañana no había forma».', 'inicio'], antecedentes: 'Su nieto: «La espalda. Se la operaron dos veces».',
        medicacion: ['Su nieto: «Lleva un parche para el dolor, de fentanilo. El médico se lo subió hace poco».', 'parche', 'opioide'], otros: 'Su nieto: «Fiebre no. Ni se ha caído».', habitos: 'Su nieto: «Beber, no. La manta eléctrica la puso al nueve».', alergias: 'Su nieto: «A nada».'
    },
    X: {
        inspeccion: ['Labios morados. Coge aire muy de vez en cuando.', 'respira', 'respira-lento'], neuro: ['Pupilas como puntas de alfiler. Solo se mueve si le aprietas fuerte.', 'pupilas', 'pupilas confusion'], piel: ['Un parche pegado en la espalda, todavía caliente. Y otro, de hace tres días, al lado.', 'piel', 'opioide'],
        pulmon: ['Entra poco aire, pero igual en los dos lados.', null, 'pulmon-limpio']
    },
    L: { glucemia: azucar(112, 'Glucemia: siempre en alguien que no despierta.'), gasometria: ['Mucho CO₂ acumulado.', reg('gasometria', 0, 'Gasometría: mide lo poco que respira.')], ecg: ecgBien, 'tc.craneo': ['Normal. Casi deja de respirar dentro del aparato.', mal('tc', 120, 'TC: con seis respiraciones por minuto no se va a ninguna parte.'), '', { vida: -20 }] },
    T: {
        oxigeno: ['Le ayudas a respirar. El color mejora.', 'oxigeno', '', { vida: 6 }], naloxona: ['Poco a poco, por la vena. Abre los ojos. «¿Quién ha apagado la manta?»', 'naloxona', '', { vida: 20 }], retirar: ['Le quitas los dos parches y limpias la piel.', 'retirar'],
        morfina: ['Deja de respirar.', mal('morfina', 250, 'Morfina: se estaba intoxicando con opioides.'), '', { vida: -60 }], ansiolitico: ['Respira aún menos.', mal('ansiolitico', 200, 'Benzodiacepina: frena todavía más la respiración.'), '', { vida: -40 }], consejos: ['Nunca calor encima del parche, y quitar siempre el viejo antes de poner el nuevo.', reg('consejos', 0, 'Explicar cómo se usa el parche: evita la próxima.')]
    },
    claves: 'inicio 30 Preguntar cuándo se la vio bien | parche 80 Preguntar por los medicamentos | respira 50 Contar las respiraciones | pupilas 80 Mirar las pupilas | piel 70 Buscar parches en la piel | oxigeno 80 Ayudar a respirar | naloxona 150 Naloxona | retirar 90 Quitar los parches',
    dxs: 'opioides Intoxicación por opioides | ictus Ictus | hipoglucemia Azúcar bajo | alcohol Intoxicación por alcohol | monoxido Intoxicación por monóxido',
    va: ['observacion', 'naloxona retirar', 'Unas horas con el monitor: la naloxona se va antes que el opioide, y puede volver a dormirse.', 'Antes: naloxona, y fuera los parches.'], no: { alta: 'La naloxona dura menos que el opioide: se volvería a dormir en casa.' },
    por: ['Alguien que no despierta, respira muy despacio y tiene las pupilas como alfileres: opioides hasta que se demuestre lo contrario.', 'Primero que respire; después, naloxona en dosis pequeñas. Y a vigilar, porque dura poco.', 'Un parche con calor encima, o dos a la vez, suelta mucha más dosis.'],
    fuentes: [msd('toxicidad por opioides', 'trastornos-psiquiátricos/trastorno-por-consumo-de-opioides/toxicidad-y-abstinencia-de-opioides'), ['OMS: sobredosis de opioides', 'https://www.who.int/news-room/fact-sheets/detail/opioid-overdose']],
    sol: 'X inspeccion | T oxigeno | X neuro | T naloxona | P medicacion | X piel | T retirar | P inicio | L glucemia'
});

const alcohol = nuevo({
    id: 'intoxicacion-etilica', asignatura: 'Farmacología', n: 'Pol', edad: 19, sexo: 'h', triaje: 3, dif: 3, fam: ['Su amiga', 19],
    llega: 'Paellas de la universidad. Lo traen entre tres. Uno de los tres tampoco va recto.', dice: 'Yo a ti te quiero mucho, ¿eh? Mucho.',
    c: [96, 112, 66, 97, 14, 36.1], det: 0.15, ideal: 18, dx: 'alcohol', ap: [{ expresion: 'neutro', rubor: 0.4 }, { si: 'tumbar', expresion: 'dormido', rubor: 0.2 }],
    P: {
        motivo: ['Nada. Solo voy… contento.', null, 'confusion'], inicio: ['Su amiga: «Empezó a las once de la mañana. A las seis ya no sabía decir su apellido».', 'cantidad', 'bebido'], otros: ['Su amiga: «Ha vomitado dos veces. No se ha caído ni se ha dado en la cabeza. Yo iba al lado».', 'golpe', 'vomitos'],
        habitos: ['Su amiga: «Cerveza, calimocho y unos chupitos. Otras cosas, no. Seguro».', 'drogas', 'bebido'], antecedentes: ['Su amiga: «Ni diabetes ni nada».', 'diabetes'], medicacion: 'Su amiga: «No toma nada».', alergias: 'Su amiga: «A nada. Bueno, al trabajo».'
    },
    X: { inspeccion: ['Huele a alcohol, habla arrastrando y se ríe. Se despierta al llamarle.', null, 'bebido'], neuro: ['Torpe, con las pupilas normales y los dos lados iguales. Ni bultos ni heridas en la cabeza.', 'neuro'], abdomen: 'Blando. Ruge.', piel: 'Sin golpes. Un corazón pintado con rotulador.', pulmon: ['Limpio en los dos lados.', null, 'pulmon-limpio'] },
    L: { glucemia: ['84 mg/dl.', 'glucemia', 'azucar-ok', { imagen: { tipo: 'glucometro', valor: 84 } }], 'tc.craneo': ['Normal.', mal('tc', 50, 'TC de cráneo: sin golpe, con la exploración normal y mejorando, no hace falta.')], analitica: ['Alcohol alto. Lo demás, normal.', reg('analitica', 10, 'Analítica: no cambia nada si la historia es clara.')] },
    T: {
        tumbar: ['De lado, con alguien cerca. Si vomita, no se ahoga.', 'lado', '', { hechos: ['tumbar'] }], suero: ['Orina más. La borrachera dura lo mismo.', reg('suero', 15, 'Suero: no acelera nada. Solo si hay deshidratación.')], consejos: ['Mañana hablaréis con calma, sin sermón.', reg('consejos', 0, 'Hablar del consumo sin juzgar: bien, cuando pueda escuchar.')],
        ansiolitico: ['Se duerme demasiado y respira poco.', mal('ansiolitico', 130, 'Benzodiacepina: con alcohol encima, puede dejar de respirar.'), '', { vida: -20 }], naloxona: ['Nada cambia.', mal('naloxona', 30, 'Naloxona: las pupilas y la respiración son normales.')], b12: ['Ay.', mal('b12', 50, 'Vitamina B12: el mito de la inyección que quita la borrachera. No existe.')], paracetamolO: ['Se lo toma.', mal('paracetamol', 40, 'Paracetamol: con tanto alcohol, mejor que el hígado descanse.')]
    },
    claves: 'cantidad 50 Preguntar cuánto y desde cuándo | golpe 80 Preguntar si se ha dado en la cabeza | drogas 50 Preguntar por otras sustancias | diabetes 30 Preguntar por enfermedades | neuro 80 Mirar pupilas, cabeza y los dos lados | glucemia 100 Azúcar en el dedo | lado 100 Tumbar de lado, con vigilancia',
    dxs: 'alcohol Intoxicación por alcohol | hipoglucemia Azúcar bajo | ictus Ictus | opioides Intoxicación por opioides | epilepsia Crisis epiléptica',
    va: ['observacion', 'tumbar', 'A dormirla, de lado y vigilado. Mañana, un café y una charla.', 'Antes ponle de lado.'], no: { alta: 'Todavía no puede cuidarse. Y sus amigos, tampoco.' },
    por: ['El alcohol es lo último que se piensa, no lo primero: antes, azúcar, golpe en la cabeza y otras sustancias.', 'No hay antídoto. De lado, abrigado y con alguien mirando.', 'Si no despierta, respira despacio, está frío o va a peor, deja de ser una borrachera más.'],
    fuentes: [nice('trastornos por consumo de alcohol: complicaciones', 'cg100'), msd('hipoglucemia, siempre a descartar', 'trastornos-endocrinológicos-y-metabólicos/diabetes-mellitus-e-hipoglucemia/hipoglucemia')],
    sol: 'P motivo | L glucemia | T tumbar | P inicio | P otros | P habitos | P antecedentes | X inspeccion | X neuro'
});

const urticaria = nuevo({
    id: 'urticaria', asignatura: 'Dermatología', n: 'Fátima', edad: 33, sexo: 'm', triaje: 4, dif: 3,
    llega: 'Ronchas por todo el cuerpo, una hora después de probar el sushi de erizo.', dice: 'Parezco un mapa.',
    c: [86, 120, 74, 99, 16, 36.6], ideal: 14, dx: 'urticaria', ap: [{ expresion: 'miedo', sarpullido: true, rubor: 0.3 }, { si: 'antihistaminico', expresion: 'alivio', sarpullido: false, rubor: 0.1 }],
    P: {
        motivo: ['Me pica hasta el pensamiento.', null], inicio: ['Hace una hora. Probé una cosa nueva en la cena. Me salen en un sitio, se van y salen en otro.', 'inicio', 'alergeno habones'], dolor: 'No duele. Pica.',
        otros: ['Respirar, bien. Ni la garganta cerrada, ni mareo, ni vómitos.', 'alarma', 'sin-ahogo'], alergias: ['A nada, que yo supiera.', 'alergias'], medicacion: 'Nada nuevo.', antecedentes: 'Asma no tengo.'
    },
    X: { inspeccion: 'Se rasca sin parar. Habla normal y tiene buen color.', piel: ['Ronchas rosadas, con relieve, de todos los tamaños. Al apretar se borran.', 'piel', 'habones'], garganta: ['Labios, lengua y úvula normales.', 'garganta'], pulmon: ['Limpio en los dos lados, sin pitidos.', 'pulmon', 'pulmon-limpio'], tension: ['Normal.', reg('tension', 0, 'Tensión: bien mirada en una reacción alérgica.')] },
    T: {
        antihistaminico: ['A la media hora, el mapa se ha borrado.', 'antihistaminico'], consejos: ['Nada de erizo hasta que lo vea alergología. Si se hincha la cara, se ahoga o se marea: 112.', 'consejos'], corticoide: ['Mejora algo.', reg('corticoide', 20, 'Corticoide: con el antihistamínico suele bastar.')],
        adrenalina: ['Le tiembla todo.', mal('adrenalina', 70, 'Adrenalina: es para la anafilaxia. Aquí solo está la piel.')], crema: ['Se la pone por todo el cuerpo. Medio tubo.', mal('crema', 30, 'Crema de corticoide: no sirve para la urticaria.')]
    },
    claves: 'inicio 60 Preguntar qué ha comido o tomado | alarma 90 Preguntar por ahogo, garganta y mareo | alergias 30 Preguntar por alergias | piel 60 Mirar las ronchas | garganta 60 Mirar labios, lengua y úvula | pulmon 60 Auscultar: ¿hay pitidos? | antihistaminico 110 Antihistamínico | consejos 80 Evitar la causa y saber cuándo llamar',
    dxs: 'urticaria Urticaria | anafilaxia Anafilaxia | varicela Varicela | escarlatina Escarlatina | pti Trombocitopenia inmune',
    va: ['alta', 'antihistaminico', 'A casa. Esta noche, tortilla.', 'Se va rascándose.'],
    por: ['Ronchas que pican, se borran al apretar y cambian de sitio: urticaria.', 'Lo importante es lo que no hay. Si además hay ahogo, vómitos, mareo o garganta cerrada, es anafilaxia, y entonces sí: adrenalina.', 'Antihistamínico que no dé sueño y evitar la causa.'],
    fuentes: [msd('urticaria', 'trastornos-dermatológicos/abordaje-del-paciente-dermatológico/urticaria'), aafp('urticaria', '2017/0601/p717')],
    sol: 'P motivo | P inicio | P otros | P alergias | X piel | X garganta | X pulmon | T antihistaminico | T consejos'
});

export const METABOLISMO = [
    [b12,
        variante(b12, { n: 'Dídac', edad: 35, sexo: 'h', llega: 'Vegano y triatleta. Ya no acaba ni la parte de nadar.', dice: 'Es mental, seguro. O el bañador.', P: { motivo: 'No tiro. Antes corría maratones, y ahora me cansa la escalera.', habitos: 'Vegano desde hace siete años. Legumbres, muchas. Suplementos, ninguno: pensaba que no hacía falta.', dolor: 'Hormigueo en los pies. Pensé que eran las zapatillas.' }, X: { inspeccion: 'Muy pálido. La lengua, lisa y roja.' }, T: { consejos: 'Puede seguir siendo vegano sin problema, pero con un suplemento de B12 toda la vida.' } }),
        variante(b12, { n: 'Azucena', edad: 43, sexo: 'm', llega: 'Se tropieza con las aceras y se le caen las llaves. En el trabajo creen que bebe.', dice: 'Yo no bebo. Yo tropiezo.', P: { motivo: 'Cansancio, y una torpeza que no es mía.', habitos: 'Vegana estricta, once años. Y sin suplementos, que leí que eran un negocio.', dolor: 'Hormigueo en los pies, y ahora también en las manos.' } })],
    [ferro,
        variante(ferro, { n: 'Nadia', edad: 18, sexo: 'm', llega: 'Se ha mareado en clase de gimnasia por cuarta vez. La profesora ya no se lo cree.', dice: 'No es por no correr. Bueno, también.', P: { inicio: 'Desde principio de curso.', embarazo: 'Hace diez días. Me dura nueve, y cambio de compresa cada hora.', antecedentes: 'Nada. Nunca me había hecho un análisis.', otros: 'Ni fiebre ni he perdido peso. Se me rompen las uñas.' } }),
        variante(ferro, { n: 'Manuela', edad: 45, sexo: 'm', llega: 'Se quedó dormida en la reunión de padres. De pie.', dice: 'La tutora hablaba muy despacio, pero aun así.', P: { embarazo: 'Hace cinco días. Cada mes es una inundación, desde hace un par de años.', inicio: 'Un año, o más. Lo achacaba a los niños.', antecedentes: 'Tres partos. Y unos miomas.' } })],
    [pti, variante(pti, { n: 'Norberto', edad: 44, sexo: 'h', llega: 'Se ha afeitado y, dos horas después, la barbilla sigue sangrando.', dice: 'He gastado un rollo de papel higiénico.', P: { motivo: 'El corte del afeitado, que no para. Y unos puntitos en las piernas.', otros: 'Las encías, y hace dos días la nariz. Ni fiebre, ni peso, ni sangre en el baño.', medicacion: 'Ibuprofeno, por la espalda.' } })],
    [leucemia, variante(leucemia, { n: 'Carolina', edad: 29, sexo: 'm', llega: 'Le iban a sacar una muela. El dentista vio las encías y la mandó aquí.', dice: 'Iba a por una muela y me han mandado a urgencias.', P: { motivo: 'Cansancio. Me pesa hasta el pelo.', inicio: 'Un mes, más o menos. Y la fiebre, desde ayer.', antecedentes: 'Nada. Nunca he estado mala.' }, X: { inspeccion: 'Muy pálida y con fiebre. Contesta bien.' } })],
    [hipo,
        variante(hipo, { n: 'Begoña', cambia: [['se cena', 'se come'], ['cena', 'comida']], edad: 48, sexo: 'm', fam: ['Su hermana', 51], llega: 'Iba a la compra y la han encontrado intentando abrir un coche que no era suyo.', dice: 'Este coche no me quiere.', P: { inicio: 'Su hermana: «Hace media hora, en el aparcamiento. Temblaba y no me reconocía».', medicacion: 'Su hermana: «Se pincha antes de comer. Hoy se pinchó y se fue a comprar la comida».', antecedentes: 'Su hermana: «Diabetes, de toda la vida. Con insulina».', habitos: 'Su hermana: «Vino andando, hora y media».', otros: 'Su hermana: «Ni fiebre ni golpes. Beber, no bebe».' }, X: { neuro: 'Algo confusa, pero despierta. Mueve los dos lados por igual.' }, T: { azucar: 'Un vaso de zumo. A los diez minutos pregunta por su coche. El suyo.' } }),
        variante(hipo, { n: 'Ernesto', cambia: [['con la cena puesta', 'con la merienda hecha']], edad: 24, sexo: 'h', fam: ['Su amigo', 25], llega: 'Partido de liga. A la media hora empezó a pasar el balón al árbitro.', dice: 'Estaba desmarcado.', P: { inicio: 'Su amigo: «En el segundo tiempo. Temblaba y no sabía en qué campo estaba».', medicacion: 'Su amigo: «Se puso la insulina de siempre. Y jugó noventa minutos».', antecedentes: 'Su amigo: «Diabetes, desde pequeño. Con insulina».', habitos: 'Su amigo: «Merendó una manzana».', otros: 'Su amigo: «Golpes, no. Alcohol, tampoco».', alergias: 'Su amigo: «A nada».' }, T: { azucar: 'Un vaso de zumo. A los diez minutos pregunta el resultado.', consejos: 'Después del zumo, un bocadillo. Los días de partido, menos insulina y más merienda.' } })],
    [cad,
        variante(cad, { n: 'Biel', edad: 18, sexo: 'h', llega: 'Se lleva una garrafa de cinco litros a clase. Hoy no se tiene en pie.', dice: 'El agua… ya no me llena…', P: { inicio: 'La sed, hace tres semanas. De noche voy al baño seis veces.', otros: 'Los pantalones se me caen. Siete kilos. Fiebre, no.', antecedentes: 'Nada. A mi abuela le pasaba algo del azúcar, de mayor.' }, X: { neuro: 'Despierto, aunque lento.' } }),
        variante(cad, { n: 'Ariadna', edad: 25, sexo: 'm', dif: 7, llega: 'Tiene diabetes desde niña. Con la mudanza, la insulina se quedó en alguna caja.', dice: 'Está en una caja… que pone «varios»…', P: { motivo: 'Vómitos. Y sé lo que es, me ha pasado otra vez.', inicio: 'Dos días sin ponérmela. Tengo una sed horrible.', otros: 'Vómitos desde anoche. Y tres kilos menos. Fiebre, no.', antecedentes: 'Diabetes tipo 1, desde los ocho años.', medicacion: 'Insulina. Cuando la encuentro.', familia: 'Nadie más.' }, pistas: { 'preguntas.inicio': 'sed dias' } })],
    [calor,
        variante(calor, { n: 'Ionel', edad: 52, sexo: 'h', fam: ['Su compañero', 45], llega: 'Asfaltando una carretera en agosto, a las tres de la tarde. Ha empezado a hablarle al cono.', dice: 'Ese… no trabaja nada…', P: { motivo: 'Estoy bien… ¿Y mi casco?', inicio: 'Su compañero: «Desde las ocho al sol, con 39 grados. Hace un rato empezó a desvariar».', otros: 'Su compañero: «Ni tos ni fiebre antes. Ha vomitado».', antecedentes: 'Su compañero: «Está sano. No falta nunca».', medicacion: 'Su compañero: «Que yo sepa, nada».', alergias: 'Su compañero: «Ni idea».' } })],
    [opioide, variante(opioide, { n: 'Pascual', edad: 76, sexo: 'h', fam: ['Su hija', 50], llega: 'Llevaba un parche, y como seguía doliendo, se puso otro. Y luego otro.', dice: 'Jjjrr… … … jjjrr…', P: { inicio: 'Su hija: «A mediodía estaba bien. Le llamé a las seis y roncaba».', antecedentes: 'Su hija: «Las rodillas, fatal. Está esperando operarse».', medicacion: 'Su hija: «Parches de fentanilo. Y hoy le dolía mucho».', habitos: 'Su hija: «Bebe un vasito en las comidas. Hoy, ni eso».', otros: 'Su hija: «Ni fiebre ni se ha caído».', alergias: 'Su hija: «A nada».' }, X: { piel: 'Tres parches pegados en el pecho, en fila.' }, T: { naloxona: 'Poco a poco, por la vena. Abre los ojos. «Las rodillas ya no me duelen.»', retirar: 'Le quitas los tres parches y limpias la piel.' } })],
    [alcohol,
        variante(alcohol, { n: 'Celia', edad: 26, sexo: 'm', fam: ['Su hermana', 29], llega: 'Despedida de soltera. Lleva una diadema con antenas y un solo zapato.', dice: '¡Vivan los novios! ¿Quiénes son?', P: { motivo: 'Nada. Estoy celebrando.', inicio: 'Su hermana: «Desde la comida. Eran las cuatro y ya iba por la sexta».', otros: 'Su hermana: «Ha vomitado una vez. Golpes, ninguno: la sentamos a tiempo».', habitos: 'Su hermana: «Sangría y mojitos. Drogas, no».', antecedentes: 'Su hermana: «Está sana».', medicacion: 'Su hermana: «No toma nada».', alergias: 'Su hermana: «A nada».' }, X: { inspeccion: 'Huele a alcohol, habla arrastrando y canta. Se despierta al llamarla.', piel: 'Sin golpes. Purpurina, mucha.' } }),
        variante(alcohol, { n: 'Fausto', edad: 53, sexo: 'h', fam: ['Su amigo', 55], llega: 'Su equipo ha subido a primera después de treinta años. Lo ha celebrado los treinta de golpe.', dice: '¡Campeones! ¡Eh, tú, campeones!', P: { inicio: 'Su amigo: «Desde el pitido final. O desde el descanso».', otros: 'Su amigo: «Ha vomitado en la fuente. No se ha caído: lo teníamos cogido».', habitos: 'Su amigo: «Cerveza y cava. Nada más».', antecedentes: 'Su amigo: «La tensión. Azúcar no tiene».', medicacion: 'Su amigo: «La de la tensión».', alergias: 'Su amigo: «Al equipo rival».' }, X: { piel: 'Sin golpes. La cara pintada con los colores del club.' } })],
    [urticaria,
        variante(urticaria, { n: 'Octavio', edad: 46, sexo: 'h', llega: 'Le recetaron un antibiótico para una muela. A la segunda pastilla, ronchas.', dice: 'La muela, perfecta. Yo, a topos.', P: { inicio: 'Hace una hora. Empecé ayer con un antibiótico. Salen, se van y salen en otro lado.', medicacion: 'Amoxicilina, desde ayer.', alergias: 'Hasta hoy, a nada.' }, T: { consejos: 'Nada de ese antibiótico hasta que lo vea alergología. Si se hincha la cara, se ahoga o se marea: 112.' } }),
        variante(urticaria, { n: 'Gisela', edad: 21, sexo: 'm', llega: 'Se apuntó a una cata de frutos secos. Llegó hasta el pistacho.', dice: 'El anacardo me había gustado.', P: { inicio: 'Hace tres cuartos de hora, con los pistachos. Unas ronchas se van y salen otras.' }, T: { consejos: 'Nada de frutos secos hasta que lo vea alergología. Si se hincha la cara, se ahoga o se marea: 112.' } })]
];
