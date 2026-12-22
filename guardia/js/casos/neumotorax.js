/**
 * Neumotórax a tensión. Respiratorio, 4º curso (MD1732, tema 13).
 *
 * La trampa es la radiografía: el diagnóstico es clínico, y esperar la placa
 * antes de descomprimir es lo que mata. Después del drenaje, en cambio, la
 * misma placa es lo correcto. La prueba no es mala; es mala en ese momento.
 */

const tenso = (e) => !e.hechos.has('aguja') && !e.hechos.has('drenaje');
const soloAguja = (e) => e.hechos.has('aguja') && !e.hechos.has('drenaje');
const drenado = (e) => e.hechos.has('drenaje');

export default {
    id: 'neumotorax-tension',
    asignatura: 'Respiratorio',
    estrena: ['criticos', 'via'],
    nombre: 'Hugo',
    edad: 23,
    sexo: 'h',
    triaje: 1,
    dificultad: 4,
    llegada: 'Lo traen del pabellón. Jugaba al baloncesto y de golpe ha dejado de poder respirar.',
    saludo: 'No… no puedo… respirar…',
    avatar: {
        complexion: 'delgado', piel: 2, pelo: { estilo: 'revuelto', color: '#4a2c1d' },
        barba: 'sombra', cejas: 'gruesas'
    },

    vida: 70,
    tiempoIdeal: 26,
    diagnostico: 'neumotorax-tension',

    fases: [
        {   // A tensión: cada minuto cuenta
            deterioro: 2.5,
            mejor: { fc: 125, tas: 98, tad: 62, sat: 88, fr: 33, temp: 36.7 },
            peor: { fc: 152, tas: 56, tad: 34, sat: 70, fr: 44, temp: 36.4 }
        },
        {   // Con la aguja gana tiempo, pero no está resuelto
            si: soloAguja, deterioro: 0.5,
            mejor: { fc: 96, tas: 118, tad: 74, sat: 94, fr: 21, temp: 36.7 },
            peor: { fc: 132, tas: 88, tad: 52, sat: 84, fr: 32, temp: 36.5 }
        },
        {   // Con el drenaje se recupera
            si: drenado, deterioro: -1.2,
            mejor: { fc: 82, tas: 124, tad: 78, sat: 98, fr: 16, temp: 36.7 },
            peor: { fc: 112, tas: 98, tad: 60, sat: 90, fr: 25, temp: 36.6 }
        }
    ],

    apariencia: (e) => ({
        expresion: e.fin === 'muerte' ? 'dormido' : tenso(e) ? (e.vida < 40 ? 'grave' : 'dolor') : drenado(e) ? 'alivio' : 'neutro',
        cianosis: tenso(e) ? (e.vida < 40 ? 0.75 : 0.45) : soloAguja(e) ? 0.12 : 0,
        palidez: tenso(e) ? 0.4 : 0.1,
        sudor: tenso(e),
        yugular: tenso(e),
        mascarilla: e.hechos.has('oxigeno'),
        via: e.hechos.has('via'),
        aguja: soloAguja(e) ? (e.hechos.has('aguja-d5') ? 'd5' : 'd2') : null,
        drenaje: drenado(e) ? 'd5' : null
    }),

    preguntas: {
        motivo: [
            { si: tenso, texto: 'Me ahogo… no me entra… el aire…' },
            { texto: 'Ahora respiro. Antes pensaba que me moría.' }
        ],
        inicio: [
            { si: tenso, texto: 'Hace media hora… de golpe… ni me han tocado…' },
            { texto: 'Hace un rato, al saltar a por un rebote. Nadie me dio ningún golpe.' }
        ],
        dolor: [
            { si: tenso, texto: 'Aquí… a la derecha… como un pinchazo…' },
            { texto: 'En el lado derecho, al coger aire. Ahora bastante menos.' }
        ],
        otros: { texto: 'No… ni fiebre ni tos…' },
        antecedentes: { texto: 'Nada… Bueno, una vez… me pasó algo parecido… y se fue solo.' },
        habitos: { texto: 'Fumo… medio paquete… desde los diecisiete.' },
        familia: { texto: 'A mi padre… se le pinchó un pulmón… de joven.' }
    },

    exploracion: {
        inspeccion: [
            { si: tenso, texto: 'Alto y delgado. Muy agitado, sudoroso, labios azulados y usando el cuello para respirar. El lado derecho del tórax casi no se mueve.' },
            { texto: 'Más tranquilo y con mejor color. Los dos lados del tórax se mueven.' }
        ],
        pulmon: [
            { si: tenso, texto: 'Murmullo vesicular abolido en todo el lado derecho. A la izquierda se oye bien.',
              nota: { id: 'auscultar', tipo: 'bien' } },
            { si: soloAguja, texto: 'Entra algo de aire en el lado derecho, aunque menos que en el izquierdo.' },
            { texto: 'Murmullo vesicular en ambos lados.' }
        ],
        percusion: [
            { si: tenso, texto: 'Timpanismo en el lado derecho: suena a tambor.', nota: { id: 'signos', tipo: 'bien' } },
            { texto: 'La percusión es casi igual en los dos lados.' }
        ],
        cuello: [
            { si: tenso, texto: 'Venas yugulares ingurgitadas. La tráquea está desviada hacia la izquierda.', nota: { id: 'signos', tipo: 'bien' } },
            { texto: 'Yugulares normales y tráquea centrada.' }
        ],
        corazon: [
            { si: tenso, texto: 'Tonos rítmicos y muy rápidos, sin soplos. Se oyen desplazados a la izquierda.' },
            { texto: 'Tonos rítmicos, sin soplos.' }
        ]
    },

    pruebas: {
        rx: [
            { opcion: 'torax', si: tenso, vida: -6,
              texto: 'Neumotórax derecho completo, con el mediastino empujado a la izquierda. Mientras esperabais la placa, ha empeorado mucho.',
              imagen: { tipo: 'torax', neumo: 'der', tension: true },
              nota: { id: 'rx-antes', tipo: 'mal', puntos: -140,
                      texto: 'Radiografía antes de descomprimir. El neumotórax a tensión se diagnostica explorando: esperar la placa puede matar al paciente.' } },
            { opcion: 'torax', si: soloAguja,
              texto: 'Neumotórax derecho, ya sin desviación del mediastino. Sigue haciendo falta el drenaje.',
              imagen: { tipo: 'torax', neumo: 'der' },
              nota: { id: 'rx-medio', tipo: 'regular', puntos: -10,
                      texto: 'Radiografía entre la aguja y el drenaje: lo que urgía era colocar el tubo.' } },
            { opcion: 'torax', si: drenado,
              texto: 'Pulmón derecho reexpandido y tubo bien colocado.',
              imagen: { tipo: 'torax', drenaje: 'der' },
              nota: { id: 'rx-control', tipo: 'bien' } }
        ],
        eco: [
            { opcion: 'pulmon', si: tenso,
              texto: 'Sin deslizamiento pleural en el lado derecho. En modo M se ve el «código de barras».',
              imagen: { tipo: 'eco', modo: 'barras' },
              nota: { id: 'eco', tipo: 'regular', puntos: 0,
                      texto: 'Ecografía pulmonar: rápida y válida si la tienes al lado, pero con esta clínica no hacía falta para tratar.' } },
            { opcion: 'corazon', si: tenso, texto: 'Sin derrame pericárdico. El corazón se llena mal.' }
        ],
        tc: [
            { opcion: 'torax', si: tenso, vida: -10,
              texto: 'Neumotórax derecho masivo. Ha llegado al escáner al límite.',
              nota: { id: 'tc', tipo: 'mal', puntos: -200,
                      texto: 'Mandar al TC a un paciente inestable: lejos de ti y sin tratar, se muere allí.' } }
        ],
        ecg: [
            { si: tenso, texto: 'Taquicardia sinusal, sin signos de infarto.', imagen: { tipo: 'ecg' },
              nota: { id: 'ecg', tipo: 'regular', puntos: -5, texto: 'Electrocardiograma: razonable ante un dolor torácico, pero no antes de descomprimir.' } },
            { texto: 'Ritmo sinusal, sin signos de infarto.', imagen: { tipo: 'ecg' } }
        ],
        gasometria: [
            { si: tenso, texto: 'pO₂ 48 mmHg: insuficiencia respiratoria grave.',
              nota: { id: 'gaso', tipo: 'regular', puntos: -10, texto: 'Gasometría: confirma lo que ya se veía en el monitor, y cuesta minutos.' } }
        ]
    },

    tratamientos: {
        oxigeno: { texto: 'Sube un poco la saturación. Sigue ahogándose.', hechos: ['oxigeno'],
                   nota: { id: 'oxigeno', tipo: 'bien' } },
        aguja: [
            { opcion: ['i2', 'i5'], si: tenso, vida: -35,
              texto: 'No sale aire. Has pinchado el pulmón sano y el paciente se hunde.',
              nota: { id: 'lado', tipo: 'mal', puntos: -250, texto: 'Pinchar en el lado izquierdo. El murmullo abolido estaba en el derecho.' } },
            { opcion: 'd2', si: tenso, vida: 14, hechos: ['aguja', 'aguja-d2', 'via'],
              texto: 'Sale aire a presión con un silbido. Empieza a respirar y le sube la tensión.',
              nota: { id: 'descomprimir', tipo: 'bien' } },
            { opcion: 'd5', si: tenso, vida: 14, hechos: ['aguja', 'aguja-d5', 'via'],
              texto: 'Sale aire a presión con un silbido. Empieza a respirar y le sube la tensión.',
              nota: { id: 'descomprimir', tipo: 'bien' } },
            { texto: 'Ya no hay aire a tensión. No hacía falta.' }
        ],
        drenaje: [
            { opcion: ['i2', 'i5'], vida: -35,
              texto: 'Le has puesto un tubo en el pulmón sano. Empeora.',
              nota: { id: 'lado', tipo: 'mal', puntos: -250, texto: 'Colocar el tubo en el lado izquierdo. El problema estaba en el derecho.' } },
            { si: drenado, texto: 'Ya tiene un tubo puesto y funciona.' },
            { opcion: ['d5', 'd2'], si: tenso, vida: 22, hechos: ['drenaje', 'via'],
              texto: 'Entra el tubo y sale aire a presión. Ha llegado justo, pero respira.',
              nota: { id: 'drenar', tipo: 'bien' } },
            { opcion: 'd5', vida: 12, hechos: ['drenaje', 'via'],
              texto: 'El sello de agua burbujea. El pulmón vuelve a expandirse.',
              nota: { id: 'drenar', tipo: 'bien' } },
            { opcion: 'd2', vida: 10, hechos: ['drenaje', 'via'],
              texto: 'El sello de agua burbujea. Funciona, aunque el 5º espacio es el sitio habitual para el tubo.',
              nota: { id: 'drenar', tipo: 'bien' } }
        ],
        vni: [
            { si: tenso, vida: -30,
              texto: 'La presión de la máquina mete más aire en la pleura. La tensión se desploma.',
              nota: { id: 'vni', tipo: 'mal', puntos: -180, texto: 'Ventilación con presión positiva sin drenar: aumenta el aire atrapado y empeora el neumotórax.' } }
        ],
        nitro: [
            { si: tenso, vida: -20, texto: 'Se marea y la tensión cae en picado.',
              nota: { id: 'nitro', tipo: 'mal', puntos: -100, texto: 'Nitroglicerina con hipotensión: baja aún más la sangre que llega al corazón.' } }
        ],
        furosemida: [
            { si: tenso, vida: -12, texto: 'La tensión baja todavía más.',
              nota: { id: 'furosemida', tipo: 'mal', puntos: -70, texto: 'Furosemida en un paciente hipotenso: le quitas el volumen que necesita.' } }
        ],
        ansiolitico: [
            { si: tenso, vida: -15, texto: 'Respira peor y más superficial.',
              nota: { id: 'ansiolitico', tipo: 'mal', puntos: -100, texto: 'Diazepam: no era ansiedad, era falta de oxígeno. Le has frenado la respiración.' } }
        ],
        morfina: [
            { si: tenso, vida: -12, texto: 'Se adormila y la tensión baja.',
              nota: { id: 'morfina', tipo: 'mal', puntos: -70, texto: 'Morfina antes de descomprimir: deprime la respiración y baja la tensión.' } },
            { texto: 'Le alivia el dolor del tubo.', nota: { id: 'analgesia', tipo: 'bien' } }
        ],
        paracetamol: [
            { si: tenso, texto: 'No nota nada. Sigue ahogándose.' },
            { texto: 'Le alivia el dolor del tubo.', nota: { id: 'analgesia', tipo: 'bien' } }
        ],
        suero: [
            { si: tenso, hechos: ['via'], texto: 'Le coges una vía y pasa el suero. La tensión apenas sube: el problema no es de volumen.' },
            { hechos: ['via'], texto: 'Pasa el suero. Sin cambios.' }
        ],
        rcp: { vida: -25, texto: 'Le das una descarga estando consciente. Grita y empeora.',
               nota: { id: 'rcp', tipo: 'mal', puntos: -150, texto: 'Desfibrilar a un paciente consciente y con pulso.' } }
    },

    guia: [
        { haz: ['exploracion', 'pulmon'], texto: 'Se ahoga y está en shock. No hay tiempo para pruebas: ausculta ya.' },
        { haz: ['exploracion', 'cuello'], texto: 'Un pulmón no suena. Mira el cuello: yugulares y tráquea.' },
        { haz: ['tratamientos', 'oxigeno'], texto: 'Es un neumotórax a tensión. Pon oxígeno mientras preparas la aguja.' },
        { haz: ['tratamientos', 'aguja', 'd2'], texto: 'Saca el aire con la aguja, en el lado que no suena: el derecho.' },
        { haz: ['tratamientos', 'drenaje', 'd5'], texto: 'La aguja solo gana tiempo. Coloca el tubo de drenaje.' },
        { haz: ['pruebas', 'rx', 'torax'], texto: 'Ahora sí: radiografía para ver si el tubo está bien puesto.' },
        { haz: ['tratamientos', 'paracetamol'], texto: 'El tubo duele. Ponle morfina o paracetamol en vena.' },
        { cerrar: ['neumotorax-tension', 'planta'], texto: 'Está estable. Decide qué tiene y dónde ingresa.' }
    ],

    claves: [
        { id: 'auscultar', puntos: 60, texto: 'Auscultar los pulmones antes de tratar' },
        { id: 'signos', puntos: 40, texto: 'Buscar timpanismo, yugulares ingurgitadas o desviación de la tráquea' },
        { id: 'oxigeno', puntos: 50, texto: 'Poner oxígeno' },
        { id: 'descomprimir', puntos: 180, texto: 'Descomprimir con aguja en el lado derecho, sin esperar pruebas' },
        { id: 'drenar', puntos: 110, texto: 'Colocar después un tubo de drenaje' },
        { id: 'rx-control', puntos: 40, texto: 'Pedir una radiografía de control tras el drenaje' },
        { id: 'analgesia', puntos: 20, texto: 'Tratar el dolor una vez estable' }
    ],

    diagnosticos: [
        { id: 'neumotorax-tension', nombre: 'Neumotórax a tensión' },
        { id: 'tep', nombre: 'Tromboembolismo pulmonar masivo' },
        { id: 'taponamiento', nombre: 'Taponamiento cardíaco' },
        { id: 'asma', nombre: 'Crisis asmática grave' },
        { id: 'infarto', nombre: 'Infarto agudo de miocardio' },
        { id: 'neumonia', nombre: 'Neumonía' },
        { id: 'ansiedad', nombre: 'Crisis de ansiedad' }
    ],

    destinos: {
        planta: { bien: true, si: drenado, texto: 'Ingresa en planta con el drenaje vigilado por cirugía torácica.',
                  mal: 'En planta y sin drenaje, el aire vuelve a acumularse.' },
        uci: { bien: true, si: drenado, texto: 'La UCI es prudente, aunque con el drenaje y estable le bastaba la planta.',
               mal: 'Aunque vaya a la UCI, primero había que drenarlo.' },
        observacion: { mal: 'Con un drenaje torácico necesita ingresar, no quedarse unas horas.' },
        alta: { mal: 'Mandarlo a casa así es peligroso: puede repetirse en cuestión de horas.' },
        quirofano: { mal: 'De entrada se trata con drenaje. La cirugía se plantea si no se resuelve o se repite.' }
    },

    explicacion: [
        'Un paciente joven, alto, delgado y fumador, con dolor y ahogo de golpe, hace pensar en un neumotórax espontáneo.',
        'Lo que lo convierte en una emergencia es la tensión: el aire entra en la pleura y no sale, empuja el mediastino y la sangre deja de volver al corazón. Por eso cae la tensión arterial.',
        'Con el murmullo abolido en un lado, timpanismo y shock, se trata sin esperar la radiografía. La aguja se puede poner en el 2º espacio (línea medioclavicular) o en el 4º-5º (línea axilar), y siempre va seguida de un tubo de drenaje.'
    ],
    fuentes: [
        { nombre: 'Manual MSD: neumotórax a tensión', url: 'https://www.msdmanuals.com/es/professional/lesiones-y-envenenamientos/traumatismo-tor%C3%A1cico/neumot%C3%B3rax-a-tensi%C3%B3n' },
        { nombre: 'Manual MSD: toracostomía con aguja', url: 'https://www.msdmanuals.com/es/professional/trastornos-pulmonares/c%C3%B3mo-hacer-procedimientos-pulmonares/c%C3%B3mo-hacer-una-toracostom%C3%ADa-con-aguja' }
    ]
};
