/**
 * Garganta, oídos, piel e infecciones. Cada problema se escribe una vez y
 * después llegan otras personas con lo mismo, cada una con su historia.
 */
import { nuevo, variante, reg, mal, msd, nice, aafp } from './breve.js';

const mono = nuevo({
    id: 'mononucleosis', asignatura: 'Infecciosas', n: 'Adrián', edad: 18, sexo: 'h', triaje: 4, dif: 4,
    llega: 'Diez días con la garganta fatal y durmiendo catorce horas al día.', dice: 'Perdón… ¿puedo contestar tumbado?',
    c: [92, 118, 70, 98, 16, 38.2], ideal: 24, dx: 'mono', ap: [{ expresion: 'dolor', rubor: 0.3, ganglios: true }, { si: 'paracetamolO', expresion: 'neutro', rubor: 0.1 }, { si: 'paracetamolO sindeporte', expresion: 'alivio' }],
    P: {
        motivo: ['La garganta. Y el cansancio: me duermo hasta de pie.', null, 'garganta cansancio'],
        inicio: ['Hace diez días, y no mejora. En el instituto hay otra persona igual. Bueno, es mi novia.', 'inicio', 'dias contagio cansancio'],
        dolor: ['Al tragar. Y se me ha puesto el cuello como un hámster.', null, 'garganta'],
        otros: ['Fiebre por las tardes. Ni tos ni mocos.', null, 'fiebre sin-tos'],
        habitos: ['Juego al rugby. El sábado tengo partido.', 'deporte'],
        alergias: 'A nada.'
    },
    X: {
        inspeccion: 'Mucho cansancio y párpados algo hinchados. Respira sin problema.',
        garganta: ['Amígdalas enormes, con una capa blanca. La úvula, centrada.', 'garganta', 'placas', { imagen: { tipo: 'garganta', placas: true } }],
        cuello: ['Ganglios a los dos lados, también por detrás del cuello.', 'cuello', 'ganglios-detras'],
        abdomen: ['Bajo las costillas izquierdas se toca el borde del bazo.', 'bazo', 'bazo'],
        piel: ['Sin manchas.', null, 'piel-ok']
    },
    L: {
        mono: ['Anticuerpos heterófilos positivos.', 'test', 'mono-si', { imagen: { tipo: 'test', positivo: true, nombre: 'Mononucleosis' } }],
        estrepto: ['Negativo.', reg('estrepto', 0, 'Test de estreptococo: razonable con placas y fiebre.'), 'estrepto-no', { imagen: { tipo: 'test', nombre: 'Estreptococo A' } }],
        analitica: ['Muchos linfocitos de aspecto raro y las enzimas del hígado un poco altas.', reg('analitica', 0, 'Analítica: los linfocitos atípicos apoyan el diagnóstico.')],
        'eco.abdomen': ['Bazo grande, sin sangre alrededor.', reg('eco', 0, 'Ecografía: confirma el bazo grande, aunque no cambia lo que haces.'), 'bazo', { imagen: { tipo: 'eco', modo: 'bazo' } }]
    },
    T: {
        paracetamolO: ['Baja la fiebre y traga mejor.', 'paracetamolO'], ibuprofeno: ['Le calma la garganta.', 'paracetamolO', '', { hechos: ['paracetamolO'] }],
        sindeporte: ['Un mes sin contacto. Protesta, pero lo entiende cuando le explicas lo del bazo.', 'sindeporte'],
        consejos: 'Descanso, agua y paciencia: el cansancio puede durar semanas. Si le duele mucho la barriga, que venga corriendo.',
        amoxicilina: ['Al día siguiente le saldrían manchas por todo el cuerpo.', mal('amoxicilina', 90, 'Amoxicilina: es un virus, y con la mononucleosis provoca un sarpullido muy llamativo.')],
        corticoide: ['Le baja algo la hinchazón.', mal('corticoide', 40, 'Corticoide: se reserva para cuando la garganta se cierra.')]
    },
    claves: 'inicio 40 Preguntar cuánto tiempo lleva así | garganta 40 Mirar la garganta | cuello 50 Buscar ganglios, también por detrás | bazo 70 Palpar el bazo | test 70 Pedir el test de mononucleosis | paracetamolO 40 Aliviar el dolor y la fiebre | deporte 30 Preguntar por el deporte | sindeporte 80 Prohibir el deporte de contacto',
    dxs: 'mono Mononucleosis | estreptococo Anginas por estreptococo | virica Faringitis vírica | linfoma Linfoma | absceso Absceso periamigdalino',
    va: ['alta', 'sindeporte', 'A casa, a dormir. Sin deportes de contacto durante un mes.', 'Se va a casa sin saber que un golpe en la barriga puede romperle el bazo.'],
    por: ['Fiebre, placas, ganglios por detrás del cuello y un cansancio enorme durante más de una semana: mononucleosis, por el virus de Epstein-Barr.', 'El bazo crece y se vuelve frágil. Por eso, un mes sin deportes de contacto.', 'No lleva antibiótico, y la amoxicilina suele provocar un sarpullido.'],
    fuentes: [msd('mononucleosis infecciosa', 'enfermedades-infecciosas/virus-herpes/mononucleosis-infecciosa'), aafp('mononucleosis', '2015/0315/p372')],
    sol: 'P motivo | P inicio | P otros | P habitos | X garganta | X cuello | X abdomen | L mono | T paracetamolO | T sindeporte'
});

const gripe = nuevo({
    id: 'gripe', asignatura: 'Infecciosas', n: 'Gonzalo', edad: 42, sexo: 'h', triaje: 5, dif: 2, fam: ['Su mujer', 40],
    llega: 'Viene con manta, gorro y su mujer. Dice que se muere.', dice: 'Dile a los niños que los quiero.',
    c: [96, 124, 76, 97, 18, 38.8], ideal: 15, dx: 'gripe', ap: [{ expresion: 'dolor', rubor: 0.5 }, { si: 'paracetamolO', expresion: 'neutro', rubor: 0.2 }, { si: 'paracetamolO consejos', expresion: 'alivio' }],
    P: {
        motivo: ['Todo. Me duele hasta el pelo.', null, 'cansancio'],
        inicio: ['Su mujer: «Ayer a las cinco. A las cuatro estaba perfecto, y a las cinco, en la cama con escalofríos».', 'inicio', 'subito'],
        dolor: ['La cabeza, la espalda, las piernas… ¿Hay algo que no duela?', null, 'cefalea'],
        otros: ['Su mujer: «Fiebre de 39 y tos seca. Ahogarse no se ahoga, que habla por los codos».', 'alarma', 'fiebre tos'],
        familia: ['Su mujer: «En casa hemos pasado todos la gripe esta semana. Yo, trabajando».', null, 'contagio'],
        antecedentes: 'Nada. Hasta hoy.', alergias: 'A nada.'
    },
    X: {
        inspeccion: 'Cara roja y ojos brillantes. Habla con frases enteras, muy largas.',
        pulmon: ['Limpio en los dos lados.', 'pulmon', 'pulmon-limpio'],
        garganta: ['Algo roja, sin placas.', null, 'sin-placas'], cuello: ['Lo mueve sin problema.', null, 'cuello-blando']
    },
    L: {
        gripe: ['Positivo para gripe A.', reg('gripe', 0, 'Test de gripe: rápido. En alguien sano casi nunca cambia lo que haces.'), 'gripe-si', { imagen: { tipo: 'test', positivo: true, nombre: 'Gripe A' } }],
        'rx.torax': ['Normal.', reg('rx', 10, 'Radiografía de tórax: con los pulmones limpios no aportaba.'), 'placa-ok', { imagen: { tipo: 'torax' } }]
    },
    T: {
        paracetamolO: ['Baja la fiebre. «Quizá llegue a mañana», dice.', 'paracetamolO'], ibuprofeno: ['Le baja la fiebre.', 'paracetamolO', '', { hechos: ['paracetamolO'] }],
        consejos: ['Cama, agua y volver si se ahoga, se confunde o la fiebre vuelve después de haberse ido.', 'consejos'],
        aislar: ['Se pone la mascarilla.', reg('aislar', 0, 'Mascarilla: la sala de espera lo agradece.')],
        amoxicilina: ['Se la toma. Al virus le da igual.', mal('amoxicilina', 80, 'Amoxicilina: los antibióticos no hacen nada contra la gripe.')]
    },
    claves: 'inicio 60 Preguntar cómo empezó | alarma 60 Descartar signos de alarma | pulmon 70 Comprobar que los pulmones están limpios | paracetamolO 80 Bajar la fiebre y el dolor | consejos 80 Explicar cuándo volver',
    dxs: 'gripe Gripe | virica Catarro común | neumonia Neumonía | mono Mononucleosis | meningitis-b Meningitis bacteriana',
    va: ['alta', 'paracetamolO', 'A casa, con manta. En una semana, como si nada.'],
    por: ['Empieza de golpe, con fiebre alta, dolor de todo el cuerpo y tos seca. El catarro va poco a poco y deja hacer vida normal.', 'En alguien sano se cura sola. Hay que vigilar a la gente mayor, a las embarazadas y a quien tiene enfermedades crónicas.', 'Una fiebre que vuelve después de mejorar hace pensar en una neumonía.'],
    fuentes: [msd('gripe', 'enfermedades-infecciosas/virus-respiratorios/gripe'), ['CDC: antivirales para la gripe, resumen para profesionales', 'https://www.cdc.gov/flu/hcp/antivirals/summary-clinicians.html']],
    sol: 'P motivo | P inicio | P dolor | P otros | X pulmon | L gripe | T paracetamolO | T consejos'
});

const otitis = nuevo({
    id: 'otitis-media', asignatura: 'Otorrinolaringología', n: 'Daniela', edad: 4, sexo: 'm', triaje: 5, dif: 2, fam: ['Su padre', 36],
    llega: 'Ha llorado toda la noche con la mano en la oreja.', dice: 'Tengo un bicho en el oído.',
    c: [112, 98, 60, 98, 22, 38.4], ideal: 14, dx: 'otitis', ap: [{ expresion: 'dolor', rubor: 0.4 }, { si: 'paracetamolO', expresion: 'neutro' }, { si: 'paracetamolO consejos', expresion: 'alivio' }],
    P: {
        motivo: ['Me duele aquí. Dentro.', null, 'oido'],
        inicio: ['Su padre: «Esta noche. Lleva cuatro días con mocos, y de repente el oído».', 'inicio', 'mocos'],
        dolor: ['Su padre: «Solo el derecho. No le sale nada por la oreja».', 'lado', 'oido'],
        otros: ['Su padre: «Fiebre de 38,4. Vómitos no, y juega a ratos».', null, 'fiebre'],
        antecedentes: 'Su padre: «Es la primera vez que le duele».', alergias: 'Su padre: «A nada».'
    },
    X: {
        inspeccion: 'Se queja, pero te enseña su muñeco. Buen aspecto.',
        garganta: ['El tímpano derecho está rojo y abombado. El izquierdo, normal. La garganta, algo roja.', 'timpano', 'timpano'],
        cuello: ['Mueve el cuello sin problema. Detrás de la oreja no hay bulto ni dolor.', 'detras', 'cuello-blando'],
        pulmon: ['Limpio en los dos lados.', null, 'pulmon-limpio']
    },
    T: {
        paracetamolO: ['A la media hora ya no se toca la oreja.', 'paracetamolO'], ibuprofeno: ['A la media hora ya no se toca la oreja.', 'paracetamolO', '', { hechos: ['paracetamolO'] }],
        consejos: ['Calmar el dolor y esperar dos o tres días. Si sigue igual, empeora o supura, antibiótico.', 'consejos'],
        amoxicilina: ['Se toma el jarabe. Sabe a plátano.', mal('amoxicilina', 45, 'Amoxicilina: con más de dos años, un solo oído y buen estado, se puede esperar. La mayoría se cura sola.')],
        gotasoido: ['Le resbalan por el cuello.', mal('gotas', 40, 'Gotas: la infección está detrás del tímpano, y las gotas no llegan.')]
    },
    claves: 'inicio 40 Preguntar por el catarro previo | lado 40 Saber si es un oído o los dos | timpano 100 Mirar los tímpanos | detras 60 Descartar una mastoiditis y la rigidez de nuca | paracetamolO 90 Calmar el dolor | consejos 80 Explicar que se puede esperar, y cuándo volver',
    dxs: 'otitis Otitis media aguda | otitis-externa Otitis externa | cuerpo-extrano Algo metido en el oído | virica Catarro sin más | paperas Paperas',
    va: ['alta', 'paracetamolO', 'A casa, sin dolor. Si en tres días sigue igual, vuelven.'],
    por: ['En un catarro, la trompa se tapona y el oído medio se llena. El tímpano se ve rojo y abombado.', 'Lo primero es calmar el dolor. El antibiótico se guarda para menores de dos años con los dos oídos, para cuando supura o si hay mal estado.', 'Detrás de la oreja se mira siempre: hinchada, roja y con la oreja despegada es una mastoiditis.'],
    fuentes: [msd('otitis media aguda', 'trastornos-otorrinolaringológicos/trastornos-del-oído-medio-y-la-membrana-timpánica/otitis-media-aguda'), nice('otitis media aguda', 'ng91')],
    sol: 'P motivo | P inicio | P dolor | P otros | X garganta | X cuello | T paracetamolO | T consejos'
});

const externa = nuevo({
    id: 'otitis-externa', asignatura: 'Otorrinolaringología', n: 'Laia', edad: 16, sexo: 'm', triaje: 5, dif: 2,
    llega: 'Entrena en la piscina seis días a la semana. Hoy no puede ni ponerse el gorro.', dice: 'No me toques la oreja, por favor.',
    c: [80, 112, 68, 99, 15, 36.8], ideal: 14, dx: 'otitis-externa', ap: [{ expresion: 'dolor' }, { si: 'gotasoido', expresion: 'neutro' }, { si: 'gotasoido analgesia', expresion: 'alivio' }],
    P: {
        motivo: ['El oído. Me duele hasta masticar.', null, 'oido'],
        inicio: ['Tres días. Primero me picaba y me rasqué con un bastoncillo.', 'inicio', 'dias'],
        dolor: ['Solo este. Si me rozo la oreja, veo las estrellas.', null, 'oido'],
        otros: ['Ni fiebre ni mocos. Oigo como si tuviera un tapón.', 'alarma', 'sin-fiebre'],
        habitos: ['Agua. Vivo en remojo.', 'agua'], antecedentes: 'Nada. Azúcar, tampoco.', alergias: 'A nada.'
    },
    X: {
        garganta: ['Al tirar de la oreja salta del asiento. El conducto está rojo, hinchado y con restos. El tímpano se ve entero.', 'conducto', 'trago'],
        cuello: ['Sin bulto detrás de la oreja.', null, 'cuello-blando']
    },
    T: {
        gotasoido: ['Le limpias el conducto con cuidado y le pones las gotas.', 'gotasoido'],
        paracetamolO: ['Le calma.', 'analgesia', '', { hechos: ['analgesia'] }], ibuprofeno: ['Le calma.', 'analgesia', '', { hechos: ['analgesia'] }],
        consejos: ['Una semana sin meter la cabeza en el agua. Y los bastoncillos, para el arte.', 'consejos'],
        amoxicilina: ['Se la toma. A la bacteria de las piscinas no le hace nada.', mal('amoxicilina', 70, 'Amoxicilina: la otitis externa se trata con gotas. La bacteria más habitual, Pseudomonas, es resistente.')]
    },
    claves: 'inicio 40 Preguntar cómo empezó | alarma 50 Preguntar por la fiebre | agua 30 Preguntar por el agua | conducto 100 Mirar el conducto y tirar de la oreja | gotasoido 110 Gotas antibióticas | analgesia 60 Calmar el dolor | consejos 60 Oído seco y sin bastoncillos',
    dxs: 'otitis-externa Otitis externa | otitis Otitis media aguda | cuerpo-extrano Algo metido en el oído | dental Flemón dental | paperas Paperas',
    va: ['alta', 'gotasoido', 'A casa. En una semana, al agua.', 'Se va a casa con la infección sin tratar.'],
    por: ['Duele al tirar de la oreja y el conducto está hinchado: la infección está fuera, no detrás del tímpano.', 'El agua y los bastoncillos quitan la cera que protege. Bastan gotas y tener el oído seco.', 'En gente mayor con diabetes y un dolor enorme hay que pensar en la forma maligna.'],
    fuentes: [msd('otitis externa aguda', 'trastornos-otorrinolaringológicos/trastornos-del-oído-externo/otitis-externa-aguda'), aafp('otitis externa aguda', '2012/1201/p1055')],
    sol: 'P motivo | P inicio | P otros | P habitos | X garganta | T gotasoido | T ibuprofeno | T consejos'
});

const absceso = nuevo({
    id: 'absceso-amigdala', asignatura: 'Otorrinolaringología', n: 'Iván', edad: 27, sexo: 'h', triaje: 3, dif: 5,
    llega: 'Cinco días con anginas. Desde ayer no puede abrir la boca y habla como si tuviera una patata dentro.', dice: 'Nnno phuedo… tragggar…',
    c: [104, 122, 74, 98, 18, 38.7], det: 0.25, mejora: ['drenado', [84, 120, 74, 99, 15, 37.4]], ideal: 22, dx: 'absceso', ap: [{ expresion: 'dolor', rubor: 0.4, ganglios: true }, { si: 'drenado', expresion: 'neutro', rubor: 0.2 }, { si: 'drenado antibiotico', expresion: 'alivio' }],
    P: {
        motivo: ['La garganta… Solo este lado.', null, 'garganta'],
        inicio: ['Cinco días. Ayer fue a peor, de golpe.', 'inicio', 'dias'],
        dolor: ['A la izquierda. Y me sube al oído.', null, 'garganta oido'],
        otros: ['Fiebre. Y se me cae la baba. Respirar, respiro bien.', 'aire', 'fiebre sin-ahogo'],
        medicacion: 'Ibuprofeno que tenía por casa.', alergias: ['A nada. Antibióticos he tomado muchos.', 'alergias'], habitos: 'Fumo algo.'
    },
    X: {
        inspeccion: ['Voz de patata caliente. Respira sin esfuerzo ni ruidos.', null, 'sin-ahogo'],
        garganta: ['Solo abre dos dedos. El paladar está abombado a la izquierda y empuja la úvula al otro lado.', 'garganta', 'uvula trismo', { imagen: { tipo: 'garganta', absceso: true } }],
        cuello: ['Ganglios dolorosos a la izquierda. Mueve la nuca.', null, 'cuello-blando']
    },
    L: {
        analitica: ['Leucocitos altos. El resto, normal.', reg('analitica', 0, 'Analítica: confirma la infección, sin retrasar el drenaje.')],
        estrepto: ['Positivo.', reg('estrepto', 10, 'Test de estreptococo: con un absceso delante ya no cambia nada.'), 'estrepto-si', { imagen: { tipo: 'test', positivo: true, nombre: 'Estreptococo A' } }]
    },
    T: {
        puncion: ['Sale pus. Casi al momento abre la boca y traga.', 'puncion', '', { hechos: ['drenado'], vida: 8 }],
        antibiotico: ['Pasa la primera dosis.', 'antibiotico'], paracetamol: ['Le baja la fiebre y le calma.', 'analgesia'], aine: ['Le calma bastante.', 'analgesia'],
        suero: ['Lleva un día sin beber. Le sienta bien.', reg('suero', 0, 'Suero: no podía tragar.')], corticoide: ['Le baja la hinchazón.', reg('corticoide', 0, 'Corticoide: una dosis ayuda con el dolor.')],
        paracetamolO: ['Lo intenta, pero no puede tragar.', reg('boca', 10, 'Paracetamol por boca: no puede tragar. Mejor en vena.')],
        amoxicilina: ['No puede tragarla.', mal('amoxicilina', 60, 'Amoxicilina por boca: no puede tragar, y sin vaciar el pus no basta.')]
    },
    claves: 'inicio 30 Preguntar cuánto tiempo lleva | aire 60 Asegurarte de que respira bien | alergias 30 Preguntar por alergias | garganta 80 Ver la úvula desviada | analgesia 40 Calmar el dolor en vena | puncion 110 Vaciar el absceso | antibiotico 90 Antibiótico intravenoso',
    dxs: 'absceso Absceso periamigdalino | estreptococo Anginas por estreptococo | mono Mononucleosis | epiglotitis Epiglotitis | dental Flemón dental',
    va: ['observacion', 'drenado antibiotico', 'Unas horas contigo. Cuando beba sin problema, a casa con antibiótico.', 'Hay que vaciarlo y empezar el antibiótico antes de nada.'], no: { quirofano: 'Se puede vaciar aquí mismo, con una aguja.' },
    por: ['Unas anginas que empeoran de golpe en un solo lado, sin poder abrir la boca y con la úvula empujada: hay pus detrás de la amígdala.', 'Se vacía con una aguja y se da antibiótico. El alivio es casi inmediato.', 'Antes de nada, mira cómo respira: ruido al coger aire o babeo sentado hacia delante es una emergencia.'],
    fuentes: [msd('absceso periamigdalino', 'trastornos-otorrinolaringológicos/trastornos-bucales-y-faríngeos/absceso-y-celulitis-periamigdalinos'), aafp('absceso periamigdalino', '2017/0415/p501')],
    sol: 'P motivo | P inicio | P otros | P alergias | X garganta | T paracetamol | T puncion | T antibiotico'
});

const nariz = nuevo({
    id: 'epistaxis', asignatura: 'Otorrinolaringología', n: 'Nicolás', edad: 9, sexo: 'h', triaje: 4, dif: 1, fam: ['Su madre', 38],
    llega: 'Lleva veinte minutos sangrando por la nariz, con la cabeza echada hacia atrás.', dice: 'Sabe a moneda.',
    c: [98, 104, 64, 99, 18, 36.6], ideal: 20, dx: 'epistaxis', ap: [{ expresion: 'miedo' }, { si: 'comprimir', expresion: 'alivio' }],
    P: {
        motivo: ['La nariz. No para.', null, 'sangre-nariz'],
        inicio: ['Su madre: «Hace veinte minutos, sin golpe ninguno. Le he puesto la cabeza hacia atrás, como hacía mi abuela».', 'inicio', 'sangre-nariz sin-golpe'],
        otros: ['Su madre: «Moratones raros no tiene, y no sangra por ningún otro sitio».', 'sangrados'],
        medicacion: ['Su madre: «Ni aspirina ni nada».', 'medicacion'],
        habitos: 'Su madre: «Se mete el dedo en la nariz. Hasta el codo».', familia: 'Su madre: «Nadie en casa sangra de más».'
    },
    X: {
        inspeccion: 'Buen color. Escupe algo de sangre.',
        garganta: ['Sangra la parte de delante del tabique, a la derecha. Por detrás de la garganta no cae nada.', 'nariz', 'sangre-nariz'],
        piel: ['Ni moratones ni puntitos.', 'piel', 'piel-ok'], tension: ['Normal.', reg('tension', 0, 'Tensión: bien mirada cuando alguien sangra.')]
    },
    T: {
        comprimir: ['Cabeza hacia delante y diez minutos de reloj apretando la parte blanda. Al soltar, seca.', 'comprimir'],
        consejos: ['Nada de sonarse ni de meterse el dedo en dos días. Y si vuelve, hacia delante y a apretar.', 'consejos']
    },
    claves: 'inicio 40 Preguntar cuándo empezó y si hubo golpe | sangrados 60 Preguntar si sangra por otros sitios | medicacion 50 Preguntar por aspirina y anticoagulantes | nariz 60 Ver de dónde sangra | piel 40 Buscar moratones | comprimir 130 Apretar diez minutos, cabeza hacia delante | consejos 50 Enseñar qué hacer la próxima vez',
    dxs: 'epistaxis Sangrado de nariz sin más | pti Trombocitopenia inmune | cuerpo-extrano Algo metido en la nariz | leucemia Leucemia aguda',
    va: ['alta', 'comprimir', 'A casa, con la nariz seca.', 'Se va sangrando.'],
    por: ['Casi siempre sangra por delante, donde el tabique es más fino. Aire seco, mocos y dedos hacen el resto.', 'Se aprieta la parte blanda diez minutos seguidos, con la cabeza hacia delante. Hacia atrás, la sangre se traga y se vomita.', 'Pregunta siempre por anticoagulantes y por otros sangrados.'],
    fuentes: [msd('epistaxis', 'trastornos-otorrinolaringológicos/abordaje-del-paciente-con-síntomas-nasales-y-faríngeos/epistaxis'), aafp('epistaxis', '2018/0815/p240')],
    sol: 'P motivo | P inicio | P otros | P medicacion | X garganta | X piel | T comprimir | T consejos'
});

const vppb = nuevo({
    id: 'vertigo-posicional', asignatura: 'Otorrinolaringología', n: 'Remedios', edad: 61, sexo: 'm', triaje: 4, dif: 4,
    llega: 'Se ha dado la vuelta en la cama y la habitación se ha puesto a girar.', dice: 'No me muevas mucho, que esto es un tiovivo.',
    c: [84, 132, 78, 98, 15, 36.5], ideal: 18, dx: 'vertigo', ap: [{ expresion: 'miedo', palidez: 0.2 }, { si: 'epley', expresion: 'alivio', palidez: 0 }],
    P: {
        motivo: ['Todo me da vueltas.', null, 'mareo'],
        inicio: ['Esta mañana, al girarme en la cama. Me pasa cada vez que muevo la cabeza.', 'inicio', 'gira'],
        dolor: 'Dolor, ninguno.', otros: ['Dura medio minuto y se va. Náuseas, sí. Oigo bien, sin pitidos, y la cabeza no me duele.', 'alarma', 'vomitos'],
        antecedentes: 'La tensión, controlada.', medicacion: 'Una pastilla para la tensión.', alergias: 'A nada.'
    },
    X: {
        neuro: ['Habla, cara, fuerza y coordinación normales. Camina recto.', 'neuro', 'neuro-ok'],
        posicional: ['Al tumbarle con la cabeza a la derecha, los ojos se disparan en círculos. A los veinte segundos, paran.', 'posicional', 'dix gira'],
        garganta: 'Oídos normales.', tension: ['La misma en la camilla que de pie.', reg('tension', 0, 'Tensión tumbado y de pie: descarta la otra causa habitual de mareo.'), 'tension-ok']
    },
    L: {
        glucemia: ['98 mg/dl.', reg('glucemia', 0, 'Glucemia: rápida y razonable en un mareo.'), 'azucar-ok', { imagen: { tipo: 'glucometro', valor: 98 } }],
        ecg: ['Normal.', reg('ecg', 0, 'Electrocardiograma: prudente a su edad.'), 'ecg-ok', { imagen: { tipo: 'ecg' } }],
        'tc.craneo': ['Normal.', mal('tc', 50, 'TC de cráneo: con vértigo de segundos, solo al moverse y una exploración neurológica normal, no hace falta.')]
    },
    T: {
        epley: ['Le giras la cabeza por pasos. Al sentarse, espera el mareo… y no llega.', 'epley'],
        consejos: ['Puede volver. Si algún día además habla raro, ve doble o no puede andar, corriendo.', 'consejos'],
        antiemetico: ['Se le pasan las náuseas.', reg('antiemetico', 0, 'Antiemético: alivia las náuseas.')], ansiolitico: ['Se duerme. Y al girarse, vuelve a dar vueltas.', mal('ansiolitico', 60, 'Sedantes: no curan el vértigo posicional y aumentan las caídas.')]
    },
    claves: 'inicio 60 Preguntar qué lo provoca | alarma 60 Preguntar cuánto dura y por el oído | neuro 90 Exploración neurológica | posicional 110 Maniobra de Dix-Hallpike | epley 110 Maniobra de Epley | consejos 40 Explicar cuándo volver',
    dxs: 'vertigo Vértigo posicional benigno | ictus Ictus | ortostatica Bajada de tensión al levantarse | migrana Migraña | hipoglucemia Azúcar bajo',
    va: ['alta', 'epley', 'A casa, andando y sin tiovivo.', 'Se va con todo dando vueltas.'],
    por: ['Vértigo de segundos que sale al mover la cabeza: unos cristales del oído se han ido donde no deben.', 'Dix-Hallpike lo confirma y Epley los devuelve a su sitio. Las pastillas apenas ayudan.', 'Si es continuo, con visión doble, habla rara o sin poder andar, hay que pensar en un ictus.'],
    fuentes: [msd('vértigo posicional', 'trastornos-otorrinolaringológicos/trastornos-del-oído-interno/vértigo-posicional-paroxístico-benigno'), aafp('maniobra de Epley', '2015/0801/p184')],
    sol: 'P motivo | P inicio | P otros | X neuro | X posicional | T epley | T consejos'
});

const varicela = nuevo({
    id: 'varicela', asignatura: 'Infecciosas', n: 'Álex', edad: 5, sexo: 'h', triaje: 5, dif: 2, fam: ['Su madre', 33],
    llega: 'Lleno de ampollitas. Se rasca contra el marco de la puerta, como un oso.', dice: 'Tengo treinta y dos. Las he contado.',
    c: [108, 98, 60, 99, 21, 38], ideal: 15, dx: 'varicela', ap: [{ expresion: 'neutro', rubor: 0.3, sarpullido: true }, { si: 'paracetamolO consejos', expresion: 'alivio', sarpullido: true }],
    P: {
        motivo: 'Me pica todo. Todo, todo.',
        inicio: ['Su madre: «Anteayer, tres granitos en la barriga. Hoy, mira. Y cada día le salen más».', 'inicio', 'dias'],
        otros: ['Su madre: «Unas décimas. Come, juega y no tose».', 'alarma', 'fiebre sin-tos'],
        familia: ['Su madre: «En su clase faltan seis».', null, 'contagio'],
        antecedentes: ['Su madre: «Sin enfermedades. La vacuna se la íbamos a poner».', 'defensas'], dolor: 'No duele. ¡Pica!'
    },
    X: {
        inspeccion: 'Buen aspecto. No para un segundo.',
        piel: ['Manchas, ampollas con agua y costras, todo a la vez. También en el pelo.', 'piel', 'vesiculas'],
        pulmon: ['Limpio en los dos lados.', 'pulmon', 'pulmon-limpio'], garganta: ['Un par de llaguitas en el paladar.', null, 'llagas']
    },
    T: {
        paracetamolO: ['Le baja la fiebre.', 'paracetamolO'], consejos: ['En casa hasta que todo sea costra, uñas cortas, y volver si respira mal, se duerme mucho o una herida se pone roja.', 'consejos'],
        aislar: ['A un cuarto aparte. En la sala de espera había una embarazada.', 'aislar'], antihistaminico: ['Le pica menos.', reg('antihistaminico', 0, 'Antihistamínico: ayuda con el picor, sobre todo de noche.')],
        ibuprofeno: ['Le baja la fiebre.', mal('ibuprofeno', 70, 'Ibuprofeno: en la varicela se evita. Se ha relacionado con infecciones graves de la piel.')], aas: ['Se lo toma.', mal('aas', 120, 'Aspirina: con la varicela, en la infancia, puede provocar un síndrome de Reye.')],
        amoxicilina: ['Se la toma. Las ampollas siguen saliendo.', mal('amoxicilina', 60, 'Amoxicilina: es un virus.')], antiviral: ['Se lo toma.', reg('antiviral', 25, 'Antiviral: en menores de 12 años sanos no hace falta.')]
    },
    claves: 'inicio 40 Preguntar cómo han ido saliendo | alarma 50 Buscar signos de alarma | defensas 50 Preguntar por enfermedades y vacunas | piel 90 Mirar bien las lesiones | pulmon 40 Auscultar | aislar 60 Separarle del resto | paracetamolO 60 Paracetamol para la fiebre | consejos 70 Explicar hasta cuándo contagia',
    dxs: 'varicela Varicela | zoster Herpes zóster | urticaria Urticaria | mano-pie Boca, mano y pie | escarlatina Escarlatina',
    va: ['alta', 'paracetamolO', 'A casa, a contar costras.'],
    por: ['Manchas, ampollas y costras a la vez, también en el pelo: varicela. Contagia desde dos días antes hasta que todo es costra.', 'En la infancia, sin otras enfermedades, basta con aliviar. El antiviral es para mayores de 12 años o defensas bajas.', 'Ni aspirina ni ibuprofeno.'],
    fuentes: [msd('varicela', 'enfermedades-infecciosas/virus-herpes/varicela'), ['CDC: varicela, información clínica', 'https://www.cdc.gov/chickenpox/hcp/clinical-overview/index.html']],
    sol: 'P motivo | T aislar | P inicio | P otros | P antecedentes | X piel | X pulmon | T paracetamolO | T consejos'
});

const celulitis = nuevo({
    id: 'celulitis', asignatura: 'Infecciosas', n: 'Fulgencio', edad: 66, sexo: 'h', triaje: 4, dif: 4,
    llega: 'Una pierna roja y caliente desde hace dos días. Se arañó con una zarza.', dice: 'Parece que lleve una estufa en la pierna.',
    c: [90, 134, 78, 97, 16, 37.9], ideal: 20, dx: 'celulitis', ap: [{ expresion: 'dolor', rubor: 0.2 }, { si: 'cefalexina', expresion: 'alivio' }],
    P: {
        motivo: ['La pierna. Mira qué color.', null, 'piel-roja'],
        inicio: ['Hace dos días, y cada mañana está un poco más arriba. Me arañé en el huerto.', 'inicio', 'dias piel-roja'],
        dolor: 'Toda la parte roja, sobre todo si la toco.', otros: ['Unas décimas y algún escalofrío. Como y bebo normal.', 'alarma', 'fiebre'],
        antecedentes: ['Azúcar no tengo. Trombos, tampoco.', 'diabetes'], alergias: ['A nada. Penicilina he tomado.', 'alergias'], viajes: 'Del huerto a casa y de casa al huerto.'
    },
    X: {
        inspeccion: 'Buen estado. Habla y camina bien.', piernas: ['Zona roja, caliente y tirante en una pierna, con el borde mal marcado. Hay una herida pequeña. Sin ampollas, sin zonas negras, y el pulso está.', 'pierna', 'piel-roja'],
        piel: ['La mancha no se extiende a otros sitios. Le marcas el borde con un rotulador.', reg('piel', 0, 'Marcar el borde: así mañana se sabe si avanza.'), 'piel-roja']
    },
    L: {
        'eco.piernas': ['Las venas se aplastan bien: no hay trombo.', reg('eco', 0, 'Ecografía: razonable si dudas con una trombosis.'), 'venas-ok'], analitica: ['Leucocitos algo altos. Riñón normal.', reg('analitica', 0, 'Analítica: en un caso leve no es imprescindible.')],
        glucemia: ['112 mg/dl.', reg('glucemia', 0, 'Glucemia: buena idea, la diabetes favorece estas infecciones.'), 'azucar-ok', { imagen: { tipo: 'glucometro', valor: 112 } }]
    },
    T: {
        cefalexina: ['Empieza el antibiótico. En dos días debería ceder.', 'cefalexina'], amoxicilina: ['Se la toma, pero se queda corta.', reg('amoxicilina', 40, 'Amoxicilina sola: muchos estafilococos la resisten.')], antibiotico: ['Pasa por la vena.', mal('iv', 50, 'Antibiótico intravenoso: sin fiebre alta ni mal estado, basta con pastillas.')],
        paracetamolO: ['Le calma.', reg('analgesia', 0, 'Analgesia: bien.')], consejos: ['Pierna en alto, y volver si el rojo pasa de la raya, hay fiebre alta o duele muchísimo.', 'consejos'],
        heparina: ['Le sale un moratón en la barriga.', mal('heparina', 70, 'Heparina: no hay ningún trombo.')]
    },
    claves: 'inicio 40 Preguntar por la herida y cómo avanza | alarma 60 Preguntar por fiebre y mal estado | diabetes 40 Preguntar por diabetes y trombos | alergias 50 Preguntar por alergias antes del antibiótico | pierna 90 Explorar la pierna entera | cefalexina 120 Antibiótico por boca | consejos 70 Explicar cuándo volver',
    dxs: 'celulitis Celulitis | tvp Trombosis en la pierna | gota Ataque de gota | urticaria Urticaria | artritis Infección de la articulación',
    va: ['alta', 'cefalexina', 'A casa con el antibiótico y la raya de rotulador.', 'Se va a casa con la infección sin tratar.'],
    por: ['Piel roja, caliente y que crece a partir de una herida: celulitis, casi siempre por estreptococos o estafilococos.', 'Sin fiebre alta ni mal estado se trata en casa, con pastillas.', 'Un dolor desproporcionado, ampollas moradas o piel negra obligan a pensar en una fascitis: cirugía urgente.'],
    fuentes: [msd('celulitis', 'enfermedades-infecciosas/infecciones-bacterianas-de-la-piel/celulitis'), nice('celulitis', 'ng141')],
    sol: 'P motivo | P inicio | P otros | P antecedentes | P alergias | X piernas | T cefalexina | T consejos'
});

const zoster = nuevo({
    id: 'herpes-zoster', asignatura: 'Infecciosas', n: 'Encarna', edad: 70, sexo: 'm', triaje: 4, dif: 3,
    llega: 'Tres días con un dolor que quema en el costado. Hoy le han salido ampollas.', dice: 'Es como si me plancharan la espalda.',
    c: [82, 138, 80, 97, 15, 36.9], ideal: 16, dx: 'zoster', ap: [{ expresion: 'dolor' }, { si: 'antiviral', expresion: 'neutro' }, { si: 'antiviral analgesia', expresion: 'alivio' }],
    P: {
        motivo: 'Me quema. Aquí, en el costado.',
        inicio: ['El dolor, hace tres días. Las ampollas, esta mañana.', 'inicio', 'dias'],
        dolor: ['De la espalda al pecho, como una faja. Solo por el lado derecho, y no soporto ni la camiseta.', 'dolor', 'dolor-costillas banda'],
        otros: ['Ni fiebre ni ahogo.', null, 'sin-fiebre sin-ahogo'], antecedentes: ['La varicela, de pequeña, como todo el mundo. Defensas bajas, que yo sepa, no.', 'defensas'], alergias: 'A nada.', familia: 'Vivo con mi nieto, de tres meses.'
    },
    X: {
        piel: ['Ampollas en racimo sobre piel roja, en una franja que acaba justo en el centro del cuerpo.', 'piel', 'banda'], garganta: ['Sin lesiones. La nariz y los ojos, libres.', 'ojo'],
        pulmon: ['Limpio en los dos lados.', null, 'pulmon-limpio'], corazon: ['Normal.', null, 'corazon-ok']
    },
    L: { ecg: ['Normal.', reg('ecg', 0, 'Electrocardiograma: razonable si el dolor es en el pecho.'), 'ecg-ok', { imagen: { tipo: 'ecg' } }] },
    T: {
        antiviral: ['Empieza hoy: está a tiempo.', 'antiviral'], paracetamolO: ['Le alivia algo.', 'analgesia', '', { hechos: ['analgesia'] }], ibuprofeno: ['Le alivia algo.', 'analgesia', '', { hechos: ['analgesia'] }],
        consejos: ['Tapar las ampollas, y lejos de bebés y embarazadas hasta que sean costra. El dolor puede durar.', 'consejos'], crema: ['No nota nada.', mal('crema', 40, 'Crema de corticoide: aquí no ayuda.')]
    },
    claves: 'inicio 60 Preguntar cuándo salieron las ampollas | dolor 50 Preguntar cómo es el dolor | defensas 40 Preguntar por la varicela y las defensas | piel 90 Ver que sigue una franja de un solo lado | ojo 40 Comprobar que no afecta a la cara | antiviral 120 Antiviral en las primeras 72 horas | analgesia 60 Calmar el dolor | consejos 40 Explicar a quién puede contagiar',
    dxs: 'zoster Herpes zóster | varicela Varicela | costillas Costilla rota | iamsest Infarto | urticaria Urticaria',
    va: ['alta', 'antiviral', 'A casa, con el antiviral y lejos de los bebés unos días.', 'Se va sin el antiviral, y las horas cuentan.'],
    por: ['El virus de la varicela se queda dormido en los nervios. Al despertar, quema y salen ampollas en la franja de piel de ese nervio.', 'El antiviral en las primeras 72 horas acorta el brote. La neuralgia que a veces queda es la complicación más frecuente.', 'En la frente o la punta de la nariz, puede afectar al ojo: oftalmología el mismo día.'],
    fuentes: [msd('herpes zóster', 'enfermedades-infecciosas/virus-herpes/herpes-zóster'), aafp('herpes zóster', '2017/1115/p656')],
    sol: 'P motivo | P inicio | P dolor | P antecedentes | X piel | X garganta | T antiviral | T paracetamolO | T consejos'
});

const gastro = nuevo({
    id: 'gastroenteritis', asignatura: 'Infecciosas', n: 'Samuel', edad: 3, sexo: 'h', triaje: 4, dif: 2, fam: ['Su madre', 31],
    llega: 'Ocho vómitos desde anoche. Su madre trae la ropa de recambio de toda la semana.', dice: 'Quiero agua.',
    c: [124, 94, 58, 99, 24, 37.6], ideal: 18, dx: 'gastroenteritis', ap: [{ expresion: 'dolor', palidez: 0.25 }, { si: 'suerooral', expresion: 'neutro', palidez: 0.1 }, { si: 'suerooral consejos', expresion: 'alivio', palidez: 0 }],
    P: {
        motivo: ['La barriga hace ruidos.', null, 'vomitos'],
        inicio: ['Su madre: «Anoche, vomitando. Esta mañana ha empezado la diarrea».', 'inicio', 'vomitos diarrea'],
        otros: ['Su madre: «Sangre no hay. Hizo pis hace tres horas».', 'pis', 'diarrea'],
        familia: ['Su madre: «Su hermana empezó ayer. Y mañana, yo, seguro».', null, 'contagio'], dolor: 'Aquí. Y aquí. Y aquí.', viajes: 'Su madre: «No hemos salido».'
    },
    X: {
        inspeccion: ['Despejado y con lágrimas cuando llora. Boca algo seca.', 'hidratacion'], abdomen: ['Blando, con muchos ruidos. No duele en un punto fijo.', 'abdomen'],
        piel: ['Al pellizcar, la piel vuelve enseguida. Sin manchas.', 'pliegue', 'piel-ok'], garganta: 'Normal.'
    },
    L: { glucemia: ['78 mg/dl.', reg('glucemia', 0, 'Glucemia: buena idea en quien lleva horas sin comer.'), 'azucar-ok', { imagen: { tipo: 'glucometro', valor: 78 } }] },
    T: {
        suerooral: ['A cucharaditas, cada cinco minutos. Lo retiene.', 'suerooral'], consejos: ['Suero a sorbitos, comida normal en cuanto quiera, y manos bien lavadas. Volver si no hace pis, se duerme o hay sangre.', 'consejos'],
        suero: ['Le pinchas una vía. Llora.', mal('suero', 50, 'Suero en vena: si bebe y lo retiene, mejor por la boca.')], azucar: ['Se lo bebe de un trago… y lo devuelve.', mal('zumo', 40, 'Zumo: demasiado azúcar, empeora la diarrea.')],
        amoxicilina: ['Lo vomita.', mal('antibiotico', 70, 'Antibiótico: casi siempre es un virus, y encima da más diarrea.')], paracetamolO: ['Se lo toma.', reg('paracetamol', 0, 'Paracetamol: bien si le duele.')]
    },
    claves: 'inicio 50 Preguntar cómo empezó | pis 70 Preguntar por el pis y por sangre en las heces | hidratacion 70 Ver si le falta agua | abdomen 70 Palpar la barriga | pliegue 30 Mirar la piel | suerooral 120 Suero oral a sorbitos | consejos 70 Explicar cuándo volver',
    dxs: 'gastroenteritis Gastroenteritis | apendicitis Apendicitis | cetoacidosis Cetoacidosis diabética | nada No está enfermo | cistitis Infección de orina',
    va: ['alta', 'suerooral', 'A casa, con el suero y mucha lavadora.', 'Primero hay que ver que bebe y lo retiene.'],
    por: ['Vómitos y después diarrea, con gente cercana igual: casi siempre un virus.', 'Lo que importa es el agua: se mira la boca, las lágrimas, el pis y el pellizco de la piel. Suero oral, poco y a menudo.', 'Ni antibióticos ni refrescos. Un dolor fijo abajo a la derecha, sangre o mucho sueño cambian el plan.'],
    fuentes: [msd('gastroenteritis', 'trastornos-gastrointestinales/gastroenteritis/generalidades-sobre-la-gastroenteritis'), nice('gastroenteritis en menores de 5 años', 'cg84')],
    sol: 'P motivo | P inicio | P otros | P familia | X inspeccion | X abdomen | X piel | T suerooral | T consejos'
});

const malaria = nuevo({
    id: 'paludismo', asignatura: 'Infecciosas', n: 'Mamadou', edad: 34, sexo: 'h', triaje: 2, dif: 6, av: { piel: 5 },
    llega: 'Fiebre con tiritonas desde hace tres días. En otro sitio le han dicho que es gripe.', dice: 'Un rato me congelo y al otro sudo como en agosto.',
    c: [110, 108, 66, 97, 20, 39.6], det: 0.35, mejora: ['antipaludico', [90, 114, 70, 98, 16, 38]], ideal: 34, dx: 'paludismo', ap: [{ expresion: 'dolor', sudor: true }, { si: 'antipaludico', expresion: 'neutro', sudor: false }],
    P: {
        motivo: ['Fiebre. Y la cabeza, que me estalla.', null, 'fiebre cefalea'], inicio: ['Hace tres días. Viene, se va y vuelve.', 'inicio', 'dias'],
        viajes: ['Estuve en Senegal, en la boda de mi hermano. Volví hace doce días. Pastillas no tomé: soy de allí.', 'viaje', 'viaje'],
        otros: ['Vómitos, una vez. Tos no tengo. Orino, pero oscuro.', null, 'sin-tos vomitos'], dolor: ['La cabeza y todo el cuerpo.', null, 'cefalea'], antecedentes: 'La tuve de niño. Aquí, nunca.', alergias: 'A nada.'
    },
    X: {
        inspeccion: 'Con fiebre y tiritando, pero habla y razona bien.', neuro: ['Consciente, y sabe dónde está y qué día es.', 'neuro', 'neuro-ok'], cuello: ['Nuca blanda.', null, 'cuello-blando'],
        abdomen: ['El bazo se toca un poco.', null, 'bazo'], piel: ['Sin manchas. Los ojos, algo amarillos.', null, 'piel-ok'], pulmon: ['Limpio en los dos lados.', null, 'pulmon-limpio']
    },
    L: {
        malaria: ['Se ven parásitos dentro de los glóbulos rojos: Plasmodium falciparum, menos del 1 %.', 'malaria', 'parasitos', { hechos: ['visto'] }], analitica: ['Plaquetas bajas y algo de anemia. Riñón normal.', 'analitica', 'plaquetas'],
        glucemia: ['86 mg/dl.', 'glucemia', 'azucar-ok', { imagen: { tipo: 'glucometro', valor: 86 } }], gripe: ['Negativo para las dos.', reg('gripe', 0, 'Test de gripe: rápido, pero no era la pregunta.'), 'gripe-no', { imagen: { tipo: 'test', nombre: 'Gripe y covid' } }],
        hemocultivos: ['Enviados.', reg('hemocultivos', 0, 'Hemocultivos: bien en una fiebre alta tras un viaje.')], 'rx.torax': ['Normal.', reg('rx', 0, 'Radiografía: razonable con fiebre alta.'), 'placa-ok', { imagen: { tipo: 'torax' } }]
    },
    T: {
        antipaludico: [['Se los toma y no los vomita.', 'antipaludico', '', { si: 'visto', vida: 8 }], ['Se los toma, sin saber aún si lo necesita.', reg('a-ciegas', 40, 'Antipalúdicos antes de la gota gruesa: se confirma primero, que tarda minutos.'), '', { hechos: ['antipaludico'] }]],
        paracetamolO: ['Baja un poco la fiebre.', 'antitermico'], paracetamol: ['Baja un poco la fiebre.', 'antitermico'], suero: ['Le sienta bien.', reg('suero', 0, 'Suero: con cuidado, sin pasarse.')],
        antibiotico: ['Pasa la primera dosis. Sin cambios.', reg('antibiotico', 30, 'Antibiótico: no actúa sobre el parásito de la malaria.')]
    },
    claves: 'viaje 100 Preguntar por los viajes | inicio 30 Preguntar cómo es la fiebre | neuro 50 Comprobar que no hay confusión | malaria 120 Gota gruesa el mismo día | analitica 50 Analítica | glucemia 30 Mirar el azúcar | antitermico 30 Bajar la fiebre | antipaludico 120 Antipalúdicos cuanto antes',
    dxs: 'paludismo Malaria | gripe Gripe | dengue Dengue | meningitis-b Meningitis bacteriana | mono Mononucleosis',
    va: ['planta', 'antipaludico', 'Ingresa para vigilar las primeras dosis. La malaria por falciparum puede empeorar en horas.', 'Antes de subir a planta hay que empezar el tratamiento.'], no: { alta: 'Una malaria por falciparum no se manda a casa el primer día.' },
    por: ['Fiebre al volver de una zona con malaria es malaria hasta que se demuestre lo contrario, también en quien nació allí: la defensa se pierde con los años.', 'La gota gruesa se pide el mismo día. Con confusión, el azúcar bajo o los riñones fallando, es grave: artesunato en vena y UCI.', 'La consulta del viajero, antes de salir, evita casi todos estos casos.'],
    fuentes: [msd('paludismo', 'enfermedades-infecciosas/protozoos-extraintestinales/paludismo'), ['CDC: tratamiento de la malaria', 'https://www.cdc.gov/malaria/hcp/clinical-guidance/index.html']],
    sol: 'P motivo | P inicio | P viajes | P otros | X neuro | L malaria | L analitica | L glucemia | T paracetamolO | T antipaludico'
});

export const INFECCIONES = [
    [mono,
        variante(mono, { n: 'Paula', edad: 17, sexo: 'm', llega: 'Una semana con fiebre. Se ha dormido en mitad de un examen.', dice: 'He suspendido Química. Roncando.', P: { inicio: 'Hace más de una semana. Creo que me lo pegó un chico en las fiestas.', habitos: 'Hago judo. Compito en dos semanas.', dolor: 'Al tragar. Y tengo bultos en el cuello.' } }),
        variante(mono, { n: 'Asier', edad: 21, sexo: 'h', dif: 5, llega: 'Ya tomó un antibiótico que le sobró a su compañero de piso. No ha servido.', dice: 'Llevo durmiendo desde el martes.', P: { motivo: 'La garganta, y que no puedo con mi alma.', inicio: 'Dos semanas. Bebimos todos del mismo vaso en un concierto.', habitos: 'Boxeo, tres días por semana.' } })],
    [gripe,
        variante(gripe, { n: 'Pilar', edad: 52, sexo: 'm', fam: ['Su hijo', 20], llega: 'Profesora. En su clase faltan catorce. Ahora falta ella.', dice: 'Veintiocho años dando clase y siempre caigo en vacaciones.', P: { motivo: 'Me han pasado por encima veinte autobuses.', inicio: 'Su hijo: «Ayer, en la cena. Entre la sopa y el segundo».', familia: 'Su hijo: «En su colegio está la mitad en la cama».', otros: 'Su hijo: «Fiebre de 39 y tos seca. Ahogo, nada».', antecedentes: 'Nada importante.' }, T: { paracetamolO: 'Baja la fiebre. Pregunta si puede corregir exámenes.' } }),
        variante(gripe, { n: 'Kevin', edad: 23, sexo: 'h', fam: ['Su madre', 50], llega: 'Streamer. Se desconectó en directo, y ocho mil personas preguntan por él.', dice: 'Di en el chat que estoy vivo.', P: { motivo: 'Me duele todo. Hasta las pestañas.', inicio: 'Su madre: «Ayer por la tarde, de golpe. Dejó el ordenador, figúrate».', familia: 'Su madre: «Su hermana la tuvo el lunes».', otros: 'Su madre: «39 y pico, y tos. Respira bien».' }, T: { paracetamolO: 'Baja la fiebre. Ya pregunta por el wifi.' } })],
    [otitis,
        variante(otitis, { n: 'Marc', edad: 6, sexo: 'h', fam: ['Su abuelo', 68], llega: 'Su abuelo le ha puesto un ajo en la oreja. No ha funcionado.', dice: 'Huelo a pizza.', P: { motivo: 'El oído. Y el ajo.', inicio: 'Su abuelo: «Esta noche. Llevaba días constipado».', otros: 'Su abuelo: «Fiebre, algo. El ajo se lo he quitado ya».' }, X: { garganta: 'Queda algo de ajo fuera. El tímpano derecho está rojo y abombado; el izquierdo, normal.' } }),
        variante(otitis, { n: 'Yasmin', edad: 3, sexo: 'm', av: { piel: 3 }, fam: ['Su madre', 29], llega: 'No ha querido ni ver los dibujos. Se tira de la oreja sin parar.', dice: 'Au.', P: { motivo: 'Au. Aquí.', dolor: 'Su madre: «El derecho. Solo ese».', otros: 'Su madre: «38 y medio. Ha desayunado un poco».' } })],
    [externa,
        variante(externa, { n: 'Rubí', edad: 29, sexo: 'm', llega: 'Vuelve de una semana de surf con un oído que no soporta ni el viento.', dice: 'Las olas, increíbles. El oído, no.', P: { inicio: 'Desde el jueves. Me entró agua y me puse a hurgar con una horquilla.', habitos: 'Surf, mañana y tarde.' }, T: { consejos: 'Una semana sin meter la cabeza en el agua. Y las horquillas, al pelo.' } }),
        variante(externa, { n: 'Anselmo', edad: 55, sexo: 'h', llega: 'Lleva audífono. Desde hace tres días no puede ponérselo del dolor.', dice: '¿Cómo? ¿Que si oigo bien?', P: { motivo: 'El oído del audífono. No aguanto ni el roce.', inicio: 'Tres días. Me picaba y me rasqué con la patilla de las gafas.', habitos: 'Me ducho con el audífono puesto, a veces. Se me olvida.' }, T: { consejos: 'Unos días sin audífono y sin agua. Y las gafas, en la nariz.' } })],
    [absceso, variante(absceso, { n: 'Ainara', edad: 20, sexo: 'm', llega: 'Dejó el antibiótico al segundo día porque «ya estaba bien». No lo estaba.', dice: 'Ghhno me entra ni ehl agua…', P: { inicio: 'Una semana. Mejoré, dejé las pastillas, y ayer empeoró todo.', medicacion: 'Amoxicilina. Dos días de siete.', habitos: 'No fumo.' } })],
    [nariz,
        variante(nariz, { n: 'Martina', edad: 7, sexo: 'm', fam: ['Su profesora', 45], llega: 'Le ha empezado a sangrar la nariz en clase. Cinco niños se han mareado.', dice: 'He manchado el examen. ¿Me lo quitan?', P: { inicio: 'Su profesora: «Hace un cuarto de hora, en plena clase. No se ha dado con nada».', otros: 'Su profesora: «He llamado a casa: ni moratones ni otros sangrados».', medicacion: 'Su profesora: «Dice su madre que no toma nada».', habitos: 'Su profesora: «En clase ponemos la calefacción muy fuerte».', familia: 'Su profesora: «Su madre dice que nadie».' } }),
        variante(nariz, { n: 'Tomás', edad: 37, sexo: 'h', fam: ['Su novia', 35], llega: 'Iba a pedirle matrimonio a su novia. Al sacar el anillo, la nariz.', dice: 'La camisa era blanca.', P: { motivo: 'La nariz. Justo hoy.', inicio: 'Su novia: «Hace veinte minutos, de la nada. ¡Y he dicho que sí!».', otros: 'Su novia: «No sangra nunca. Son los nervios y este aire tan seco».', medicacion: 'Su novia: «Nada de aspirinas».', habitos: 'Su novia: «Está constipado y se suena como un elefante».', familia: 'Nadie.' }, T: { consejos: 'Dos días sin sonarse fuerte. Y enhorabuena.' } })],
    [vppb,
        variante(vppb, { n: 'Joaquín', edad: 54, sexo: 'h', llega: 'Pintor. Mirar al techo le ha costado casi una caída.', dice: 'Yo no he bebido, ¿eh? Que conste.', P: { inicio: 'Ayer, al mirar al techo. Y esta noche, al girarme en la cama.', antecedentes: 'Nada.', medicacion: 'Nada.' } }),
        variante(vppb, { n: 'Dolores', edad: 72, sexo: 'm', llega: 'Se ha tumbado en la peluquería para lavarse el pelo y ha creído que se moría.', dice: 'El tinte, a medias. No mires.', P: { inicio: 'Al echar la cabeza atrás en el lavacabezas. Cada vez que la muevo, otra vez.' } })],
    [varicela,
        variante(varicela, { n: 'Chloe', edad: 6, sexo: 'm', fam: ['Su padre', 35], llega: 'Se ha pintado lunares con rotulador para que nadie note los de verdad.', dice: 'Los rojos son míos. Los verdes, también.', P: { inicio: 'Su padre: «Hace dos días, unos granitos. Hoy está entera, y la mitad es rotulador».', antecedentes: 'Su padre: «Está sana. Vacunada de casi todo: esta no».', familia: 'Su padre: «Su primo la tuvo hace dos semanas».' }, X: { piel: 'Quitas el verde con alcohol. Debajo: manchas, ampollas y costras a la vez, también en el pelo.' } }),
        variante(varicela, { n: 'Jon', edad: 8, sexo: 'h', fam: ['Su abuela', 66], llega: 'Mañana era la excursión al acuario. Mañana ya no.', dice: '¿Y si voy con capucha?', P: { inicio: 'Su abuela: «El lunes, en la espalda. Ahora hasta en las orejas».', antecedentes: 'Su abuela: «Más sano que una manzana. La vacuna no se la pusieron».' } })],
    [celulitis,
        variante(celulitis, { n: 'Milagros', edad: 59, sexo: 'm', llega: 'Se depiló con prisas para una boda. Tres días después, la pierna parece un tomate.', dice: 'En la foto salgo sentada, menos mal.', P: { inicio: 'Hace tres días, alrededor de un corte de la cuchilla. Va subiendo.', viajes: 'Solo a la boda.' } }),
        variante(celulitis, { n: 'Santos', edad: 48, sexo: 'h', llega: 'Le picó un mosquito y se rascó con ganas. Ahora la pierna está roja y brillante.', dice: 'Era un mosquito como un helicóptero.', P: { inicio: 'La picada, el domingo. El rojo, desde ayer, y crece.', viajes: 'No he salido.' } })],
    [zoster,
        variante(zoster, { n: 'Eusebio', edad: 63, sexo: 'h', llega: 'Se presentó a una oposición por tercera vez. A los dos días, un cinturón de ampollas.', dice: 'Creía que era la silla.', P: { inicio: 'El dolor, hace cuatro días. Las ampollas, desde anoche.', antecedentes: 'La varicela, de niño. Estrés, todo el del mundo.', familia: 'Vivo con mi mujer.' } }),
        variante(zoster, { n: 'Candela', edad: 41, sexo: 'm', llega: 'Cree que le ha picado una araña. Muy ordenada, la araña.', dice: 'Busqué en internet y ya me he despedido de todos.', P: { inicio: 'Dos días con quemazón. Las ampollas, hoy al ducharme.', antecedentes: 'La varicela la pasé en primero de primaria.', familia: 'Una hija de dos años.' } })],
    [gastro,
        variante(gastro, { n: 'Emma', edad: 7, sexo: 'm', c: [108, 98, 60, 99, 22, 37.7], fam: ['Su padre', 41], llega: 'Cumpleaños de ayer: veinte invitados. Hoy vomitan quince.', dice: 'La tarta era de unicornio.', P: { inicio: 'Su padre: «De madrugada, vómitos. Y ahora, diarrea».', familia: 'Su padre: «En el grupo de madres y padres están cayendo uno a uno».' }, X: { inspeccion: 'Despejada y con lágrimas cuando llora. Boca algo seca.' } }),
        variante(gastro, { n: 'Borja', edad: 32, sexo: 'h', c: [98, 116, 72, 99, 17, 37.5], fam: ['Su mujer', 32], llega: 'Comió un bocadillo que llevaba dos días en el coche. En agosto.', dice: 'Olía normal. Casi.', P: { motivo: 'Vómitos. Y lo otro.', inicio: 'Su mujer: «Anoche, vomitando. Desde las seis, diarrea».', otros: 'Su mujer: «Sangre no. Orina poco, pero orina».', familia: 'Su mujer: «Mi hermano comió el otro medio. Está igual».', dolor: 'Retortijones por todas partes.' }, X: { inspeccion: 'Despejado y con mala cara. Boca algo seca.' }, T: { suerooral: 'A sorbitos. Esta vez se queda dentro.', suero: 'Le pones una vía.', consejos: 'Suero a sorbitos, comida normal en cuanto apetezca y manos lavadas. Y los bocadillos, del día.' } }),
        variante(gastro, { n: 'Inés', edad: 24, sexo: 'm', c: [96, 110, 68, 99, 17, 37.6], fam: ['Su compañera', 23], llega: 'Erasmus. Primera vez que cocina pollo.', dice: 'Por dentro estaba rosita. Pensé que era así.', P: { motivo: 'La barriga. No salgo del baño.', inicio: 'Su compañera: «Desde anoche. Primero vomitó, y luego ya todo».', otros: 'Su compañera: «Sangre no ha visto. Ha hecho pis hace un rato».', familia: 'Su compañera: «Yo también comí, y regular».', dolor: 'Retortijones, por todos lados.' }, X: { inspeccion: 'Despejada, con ojeras y la boca algo seca.' }, T: { suerooral: 'A sorbitos. Se queda dentro.', suero: 'Le pones una vía.' } })],
    [malaria,
        variante(malaria, { n: 'Aïcha', edad: 45, sexo: 'm', av: { piel: 4 }, llega: 'Fiebre y tiritonas. Hace tres semanas que volvió de ver a su madre.', dice: 'Primero el frío. Luego, el horno.', P: { viajes: 'Guinea, a ver a mi madre. Un mes. Pastillas, las dos primeras semanas.', antecedentes: 'De niña la tuve, creo.' } }),
        variante(malaria, { n: 'Lucas', edad: 26, sexo: 'h', llega: 'Voluntario en Mozambique hasta la semana pasada. Cree que es la vacuna de la gripe.', dice: 'El mosquitero lo usaba de hamaca.', P: { viajes: 'Mozambique, tres meses. Las pastillas las dejé: me daban pesadillas.', antecedentes: 'Nada. Nunca había tenido algo así.' } })]
];
