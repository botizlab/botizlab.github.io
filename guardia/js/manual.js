/**
 * El manual: qué es cada hallazgo, a qué enfermedades apunta, y cuándo se pide
 * o se da cada cosa. Solo datos; las cuentas están en pistas.js y la pantalla,
 * en libro.js.
 *
 * Los pesos no son probabilidades: son un orden razonable para quien empieza.
 */

/** Por grupos: [nombre del grupo, 'id Nombre' por línea]. */
const GRUPOS = [
    ['Constantes', `
fiebre Fiebre
sin-fiebre Sin fiebre
taquicardia Pulso rápido
pulso-lento Pulso lento
hipotension Tensión baja
hipertension Tensión muy alta
sat-baja Poco oxígeno en sangre
respira-rapido Respira deprisa`],
    ['Cómo empezó', `
subito Empezó de golpe
dias Desde hace días
semanas Desde hace semanas
intermitente Antes le iba y le venía
contagio Alguien cercano está igual
varios En casa están todos mal
golpe Un golpe o una torcedura
esfuerzo Un mal gesto con peso
sin-golpe Sin ningún golpe`],
    ['Respirar', `
ahogo Le falta el aire
sin-ahogo No se ahoga
tos Tos
sin-tos Sin tos
mocos Mocos y estornudos
esputo Moco amarillo o verde
hemoptisis Sangre al toser
sibilancias Pitidos al auscultar
ronquidos Ronquidos que cambian al toser
crepitantes Crepitantes en un punto
crepitantes2 Crepitantes en los dos lados
menos-aire Un lado entra menos aire
abolido En un lado no se oye nada
matidez Un lado suena a lleno
timpanismo Un lado suena a hueco
timpanismo2 Los dos lados suenan a hueco
pulmon-limpio Pulmones limpios`],
    ['Pecho', `
opresivo Le aprieta el pecho
irradiado Se va al brazo o a la mandíbula
pleuritico Pincha al respirar hondo
postural Mejora al echarse hacia delante
desgarro Desgarro que va a la espalda
palpitaciones Nota el corazón a saltos
tumbado Tumbado se ahoga
yugulares Venas del cuello hinchadas
traquea Tráquea desviada
cuello-normal Cuello normal
roce Roce al auscultar el corazón
soplo Soplo
corazon-ok Corazón normal al auscultar
pulsos Pulso distinto en cada brazo`],
    ['Garganta', `
garganta Dolor de garganta
placas Placas en las amígdalas
sin-placas Garganta roja, sin placas
lengua-fresa Lengua de fresa
uvula Campanilla desviada
trismo No abre bien la boca
llagas Llagas en la boca
hinchazon Labios o garganta hinchados
ganglios-delante Ganglios delante
ganglios-detras Ganglios también detrás
oido Dolor de oído`],
    ['Abdomen y orina', `
dolor-bajo Duele la parte baja
dolor-lado Duele mucho un lado
dolor-costillas Duele bajo las costillas
peritoneo Duele más al soltar
hombro Y también el hombro
vomitos Vómitos o náuseas
diarrea Diarrea
escozor Escuece al orinar
colico En oleadas, hacia la ingle
golpe-renal Duele al golpear la espalda
renal-ok La espalda no duele
bazo Bazo grande`],
    ['Embarazo', `
embarazo Embarazo
no-embarazo Test de embarazo negativo
retraso Retraso de la regla
sangrado Sangrado vaginal
quiste Quiste conocido en el ovario`],
    ['Cabeza', `
cefalea Dolor de cabeza
luces Ve luces
luz La luz le molesta
rigidez Nuca rígida
cuello-blando Nuca blanda
confusion Confusión o somnolencia
mareo Mareo
desmayo Se ha desmayado
prodromo Avisó: calor, sudor, vista negra
recupera Se despertó bien enseguida
tension-ok La tensión no cambia de pie
temblor Temblor y sudor frío
debilidad Le fallan las fuerzas
neuro-ok Exploración neurológica normal
fuera-mejor Fuera de casa mejora`],
    ['Piel', `
exantema Manchas o puntitos rojos
aspero Áspero, y se borra al apretar
habones Ronchas que pican
piel-ok Piel sin manchas`],
    ['Huesos y piernas', `
hueso Duele al apretar el hueso
hueso-ok El hueso no duele
tendon Duele al estirar o cargar el tendón
no-apoya No puede apoyar
debajo-maleolo Hinchado bajo el tobillo
pantorrilla Pantorrilla hinchada y caliente
edemas Las dos piernas hinchadas
piernas-ok Piernas normales`],
    ['Lo que arrastra', `
cansancio Mucho cansancio
sudor-noche Suda por la noche
peso Ha perdido peso
asma Asma
epoc EPOC
tabaco Fuma o ha fumado mucho
diabetes Diabetes
quimio Quimioterapia reciente
inmovil Semanas sin moverse
pildora Píldora
corazon Enfermo del corazón
rinon Riñones que fallan
tension-cronica Tensión alta desde hace años
retiene-potasio Toma algo que retiene potasio
alergeno Comió o tocó algo que le da alergia
brasero Brasero, estufa o caldera
familia-ok Nadie en la familia con lo mismo`],
    ['Resultados', `
estrepto-si Estreptococo positivo
estrepto-no Estreptococo negativo
mono-si Mononucleosis positiva
orina-bacterias Orina con bacterias
orina-sangre Sangre en la orina
orina-proteinas Proteínas en la orina
orina-ok Orina normal
azucar-bajo Azúcar bajo
azucar-alto Azúcar alto
azucar-ok Azúcar normal
placa-ok Placa de tórax normal
placa-neumonia Placa con neumonía
placa-cavidad Placa con una cavidad
placa-neumotorax Aire fuera del pulmón
placa-agua Agua en los dos pulmones
mediastino Mediastino ancho
fractura Hueso roto
sin-fractura Sin fractura
ecg-ok Electro normal
ecg-sin-st Electro sin ST elevado
ecg-st ST elevado en una zona
ecg-st-todo ST elevado en casi todas partes
ecg-t Ondas T picudas
troponina-si Troponina alta
troponina-no Troponina negativa
liquido-corazon Líquido alrededor del corazón
liquido-libre Sangre libre en el abdomen
utero-vacio Útero vacío
embarazo-dentro Embarazo dentro del útero
ovario Ovario muy grande
hidronefrosis Riñón dilatado
piedra Se ve una piedra
hematoma-rinon Hematoma alrededor del riñón
trombo-pulmon Trombos en el pulmón
trombo-pierna Trombo en la pierna
venas-ok Venas sin trombos
aorta Aorta con dos canales
bacilos Bacilos en el esputo
co2 Retiene CO₂
sin-cetosis Sin cetonas ni acidosis
potasio Potasio muy alto
cohb Monóxido en sangre
neutrofilos Casi sin neutrófilos
anemia Hemoglobina baja
plaquetas Plaquetas bajas
lcr-bacteria Líquido turbio en la punción`]
];

export const HALLAZGOS = GRUPOS.map(([nombre, texto]) => ({
    nombre, lista: texto.trim().split('\n').map((l) => { const i = l.indexOf(' '); return { id: l.slice(0, i), nombre: l.slice(i + 1) }; })
}));
export const NOMBRE = Object.fromEntries(HALLAZGOS.flatMap((g) => g.lista.map((h) => [h.id, h.nombre])));

/** 'fiebre:2 tos' → { fiebre: 2, tos: 1 } */
const pesos = (t) => Object.fromEntries((t || '').split(' ').filter(Boolean).map((x) => { const [k, v] = x.split(':'); return [k, +v || 1]; }));

/**
 * ids, nombre, zona, lo que encaja, lo que no, cómo es, qué se hace, ojo.
 * El primer id es el del manual; los demás, con los que aparece en los casos.
 */
const E = (ids, nombre, zona, si, no, como, hacer, ojo = '') => {
    const l = ids.split(' ');
    return { id: l[0], ids: l, nombre, zona, si: pesos(si), no: pesos(no), como, hacer, ojo };
};

export const ENFERMEDADES = [
    // ─── Garganta y oído ───
    E('virica catarro', 'Faringitis vírica o catarro', 'Garganta', 'garganta tos:2 mocos:3 sin-placas:2 contagio dias pulmon-limpio estrepto-no', 'placas:2 estrepto-si:4 lengua-fresa:3 neutrofilos:4 quimio:3 sin-tos exantema',
        'Garganta roja con tos, mocos y estornudos. Suele haber alguien cerca igual.', 'Calmar el dolor y explicar que dura una semana. A casa.', 'El antibiótico no le hace nada a un virus.'),
    E('estreptococo', 'Anginas por estreptococo', 'Garganta', 'garganta placas:3 ganglios-delante:2 fiebre:2 sin-tos:2 estrepto-si:4 contagio', 'tos:2 mocos:2 sin-placas:2 estrepto-no:4 mono-si:4 exantema:3 lengua-fresa:3 uvula:3 ganglios-detras',
        'Fiebre, placas, ganglios dolorosos delante y sin tos. Más frecuente entre los 5 y los 15 años.', 'Test rápido. Si es positivo, amoxicilina o penicilina diez días, preguntando antes por alergias. A casa.', 'Cada punto a favor (fiebre, placas, ganglios, sin tos) sube la probabilidad. Con tos y mocos, piensa en un virus.'),
    E('escarlatina', 'Escarlatina', 'Garganta', 'garganta fiebre exantema:3 aspero:3 lengua-fresa:4 placas estrepto-si:2 sin-tos contagio', 'piel-ok:4 estrepto-no:2 habones:3 tos',
        'Unas anginas y, al día siguiente, puntitos rojos ásperos como papel de lija. Lengua de fresa.', 'Amoxicilina diez días. A casa, y sin colegio hasta pasadas 24 horas de tratamiento.', 'Aprieta las manchas: si no se borran, no es escarlatina y es urgente.'),
    E('mono', 'Mononucleosis', 'Garganta', 'garganta fiebre placas cansancio:3 ganglios-detras:3 bazo:4 mono-si:5 dias estrepto-no contagio', 'estrepto-si:3 mocos tos sin-placas',
        'Anginas que no se van, mucho cansancio y ganglios también detrás del cuello. Típica entre los 15 y los 25.', 'Test de mononucleosis. Reposo, analgésicos y un mes sin deporte de contacto. A casa.', 'La amoxicilina le llena el cuerpo de manchas. Y un golpe puede romper el bazo.'),
    E('absceso', 'Absceso junto a la amígdala', 'Garganta', 'garganta fiebre uvula:5 trismo:4 oido:2 dias', 'sin-placas placas sin-fiebre:2',
        'Tras unas anginas, dolor a un solo lado, voz de patata caliente, babeo y la campanilla empujada.', 'Vaciarlo, antibiótico en vena y calmar el dolor.', 'Si respira con ruido o no se puede tumbar, peligra la vía aérea.'),
    E('faringitis', 'Faringitis', 'Garganta', 'garganta:2 fiebre placas:2 sin-placas', 'uvula:4 trismo:3 neutrofilos:4 quimio:3 llagas', '', ''),
    E('epiglotitis', 'Epiglotitis', 'Garganta', 'garganta fiebre ahogo:2 hinchazon', 'sin-ahogo:3 uvula:3 trismo', 'Dolor enorme al tragar con una garganta casi normal, babeo y ruido al respirar.', 'No tocar la garganta. Anestesia, vía aérea y antibiótico.', 'Puede cerrarse en minutos.'),
    E('dental', 'Flemón dental', 'Garganta', 'trismo fiebre oido', 'uvula:3 garganta', 'Dolor en una muela y la mejilla hinchada.', 'Antibiótico y dentista.'),
    E('paperas', 'Paperas', 'Garganta', 'fiebre oido contagio', 'uvula:3 placas', 'Hinchazón delante y debajo de las orejas.', 'Se cura sola. Calmar el dolor.'),
    E('linfoma', 'Linfoma', 'Garganta', 'ganglios-detras semanas sudor-noche:2 peso:2 bazo cansancio', 'mono-si:4 garganta placas', 'Ganglios duros que no duelen, pérdida de peso y sudores de noche.', 'Estudio con calma y biopsia.'),
    E('toxoplasma', 'Toxoplasmosis', 'Garganta', 'ganglios-detras cansancio', 'mono-si:4 placas:2 garganta bazo', 'Ganglios en el cuello, casi sin fiebre. Gatos o carne poco hecha.', 'Serología. En personas sanas se cura sola.'),
    E('sinusitis', 'Sinusitis aguda', 'Garganta', 'mocos:2 cefalea fiebre dias', 'rigidez:4 confusion:3 lcr-bacteria:5', 'Tras un catarro, dolor en la cara que empeora al agacharse.', 'Casi siempre es vírica: calmar el dolor y lavados.'),

    // ─── Pulmón ───
    E('bronquitis', 'Bronquitis aguda', 'Pulmón', 'tos:2 mocos:2 ronquidos:3 sin-ahogo:2 esputo placa-ok:2 dias sin-fiebre', 'crepitantes:3 matidez:3 placa-neumonia:5 placa-cavidad:5 hemoptisis:2 semanas:2 peso:2 sat-baja:2',
        'Un catarro que baja al pecho. Tos durante dos o tres semanas, sin ahogo ni fiebre alta.', 'Explicar cuánto dura y calmar las molestias. A casa.', 'Que el moco sea verde no significa que haga falta antibiótico.'),
    E('neumonia', 'Neumonía', 'Pulmón', 'fiebre:2 tos:2 esputo:2 crepitantes:3 matidez:3 placa-neumonia:5 pleuritico ahogo respira-rapido', 'placa-ok:4 placa-cavidad:3 pulmon-limpio:3 sin-tos:2 sin-fiebre:2 ronquidos sibilancias:2 crepitantes2:2 placa-agua:4 bacilos:5 semanas:2 epoc timpanismo:3 placa-neumotorax:5 trombo-pulmon:5',
        'Fiebre, tos con moco y un punto del pulmón donde suenan crepitantes.', 'Radiografía y antibiótico. Edad, confusión, respiración rápida y tensión baja deciden si se ingresa.', 'En personas mayores puede empezar solo con confusión.'),
    E('tuberculosis', 'Tuberculosis', 'Pulmón', 'tos semanas:4 hemoptisis:3 sudor-noche:3 peso:3 cansancio contagio placa-cavidad:4 bacilos:6 fiebre crepitantes', 'dias:2 placa-ok:3 placa-neumonia sin-tos:2',
        'Tos de más de dos o tres semanas, sudores de noche, pérdida de peso y, a veces, sangre al toser.', 'Mascarilla y aislamiento lo primero. Placa, tres muestras de esputo y cuatro fármacos durante meses.', 'Es de declaración obligatoria: hay que buscar a quien haya convivido.'),
    E('gripe', 'Gripe', 'Pulmón', 'fiebre:2 tos cefalea cansancio contagio subito mocos', 'sin-tos crepitantes:2 placa-neumonia:4 placa-cavidad:4 semanas:3 rigidez:4 lcr-bacteria:5 placas:2 mono-si:4 ganglios-detras:2 bazo:3 fuera-mejor:3 cohb:5 quimio:3 neutrofilos:4 golpe-renal:3 orina-bacterias:3 sin-fiebre:2 hemoptisis:2',
        'Fiebre alta de golpe, dolor de todo el cuerpo y tos seca. En invierno y por oleadas.', 'Reposo, líquidos y bajar la fiebre. A casa, salvo personas frágiles.', 'La aspirina no se da a menores.'),
    E('asma', 'Crisis de asma', 'Pulmón', 'asma:4 sibilancias:3 ahogo:2 sat-baja respira-rapido timpanismo2 tos', 'habones:4 hinchazon:3 alergeno:2 epoc:4 tabaco crepitantes2:3 placa-agua:4 pulmon-limpio:3 sin-ahogo:2 hipotension:2 menos-aire:2 abolido:2 inmovil:2 trombo-pulmon:5',
        'Alguien con asma que pita y se ahoga. Grave si no termina las frases o casi no entra aire.', 'Oxígeno, salbutamol e ipratropio nebulizados y corticoide pronto. Si no responde, magnesio en vena.', 'Un CO₂ normal en quien respira muy deprisa es mala señal: se está agotando.'),
    E('asma-leve', 'Crisis de asma leve', 'Pulmón', 'asma:2 sibilancias:2 sin-ahogo:2', 'sat-baja:4 ahogo:2 respira-rapido co2:3', 'Pita, pero habla con frases enteras y satura bien.', 'Salbutamol inhalado y revisar el tratamiento de fondo.'),
    E('epoc', 'EPOC que empeora', 'Pulmón', 'epoc:5 tabaco:2 sibilancias:2 esputo:2 ahogo:2 co2:3 sat-baja tos timpanismo2', 'asma:3 placa-neumonia:2 crepitantes2:2 placa-agua:4 corazon pulmon-limpio:2',
        'Fumador de años con más ahogo, más tos y el moco de otro color.', 'Oxígeno medido, entre 88 y 92 %, salbutamol, ipratropio, corticoide, y antibiótico si el moco es purulento. Si retiene CO₂ con acidosis, ventilación no invasiva.', 'Con oxígeno a tope puede dejar de respirar.'),
    E('neumotorax', 'Neumotórax', 'Pulmón', 'subito:2 pleuritico:3 menos-aire:3 timpanismo:3 placa-neumotorax:5 cuello-normal ahogo', 'sibilancias:2 crepitantes:3 fiebre:2 pulmon-limpio:4 placa-ok:5 hipotension:2 yugulares:2 traquea:4 trombo-pulmon:5 timpanismo2:3 asma:2 tos inmovil',
        'Pinchazo brusco al respirar, muchas veces en alguien joven, alto y delgado. Un lado entra menos aire.', 'Placa. Si no se ahoga, se puede observar. Si se ahoga, sacar el aire con aguja o drenaje.', 'Nada de aviones hasta que una placa confirme la curación. Bucear se desaconseja para siempre, salvo que se opere.'),
    E('neumotorax-tension', 'Neumotórax a tensión', 'Pulmón', 'subito ahogo abolido:4 timpanismo:3 hipotension:3 yugulares:3 traquea:4 sat-baja taquicardia menos-aire pleuritico placa-neumotorax', 'cuello-normal:4 sin-ahogo:4 fiebre:2 pulmon-limpio:4',
        'Se ahoga, un lado no suena, la tensión cae y la tráquea se desvía al lado contrario.', 'Oxígeno y aguja en el acto, en el lado que no suena. Después, drenaje y placa.', 'No se espera a la radiografía: puede morir en minutos.'),
    E('tep', 'Embolia de pulmón', 'Pulmón', 'subito:2 ahogo:2 pleuritico pulmon-limpio:3 inmovil:3 pildora:2 pantorrilla:4 taquicardia sat-baja trombo-pulmon:6 trombo-pierna:4 placa-ok', 'sibilancias:3 crepitantes:2 crepitantes2:2 placa-neumotorax:5 placa-neumonia:4 placa-cavidad:4 timpanismo:3 abolido:3 sin-ahogo:2 piernas-ok:2 desgarro:2 ecg-st:4 ecg-st-todo:3 postural:2 epoc:2 placa-agua:4 fiebre semanas',
        'Ahogo brusco con los pulmones limpios, en alguien que ha estado sin moverse o toma la píldora. A veces, una pierna hinchada.', 'TC con contraste y heparina. Si la sospecha es alta, la heparina antes que el TC.', 'El dímero D solo sirve para descartar cuando la sospecha es baja.'),
    E('eap', 'Edema agudo de pulmón', 'Pulmón', 'tumbado:4 crepitantes2:4 corazon:2 edemas:2 placa-agua:5 ahogo hipertension yugulares:2 sat-baja', 'pulmon-limpio:4 epoc:2 placa-ok:4 fiebre',
        'Corazón enfermo que no empuja. No puede tumbarse, suena a agua en los dos lados y tiene las piernas hinchadas.', 'Sentar, oxígeno y furosemida en vena. Con la tensión alta, nitroglicerina.', 'El suero lo ahoga más. Busca qué lo ha desencadenado.'),
    E('cancer-pulmon', 'Cáncer de pulmón', 'Pulmón', 'tabaco:3 hemoptisis:2 peso:2 semanas:2 tos', 'bacilos:6 sudor-noche contagio:2 fiebre placa-cavidad', 'Fumador con tos que cambia, sangre al toser y pérdida de peso.', 'Placa, TC y estudio sin demora.'),
    E('ansiedad', 'Crisis de ansiedad', 'Pulmón', 'palpitaciones ahogo temblor pulmon-limpio opresivo respira-rapido', 'sat-baja:4 hipotension:4 fiebre:3 crepitantes:4 crepitantes2:4 sibilancias:4 abolido:4 timpanismo:4 ecg-st:5 ecg-st-todo:5 pantorrilla:4 azucar-bajo:5 habones:4 roce:4 pulsos:4 desgarro:3 yugulares:4 inmovil:2 diabetes:2 placa-neumotorax:5 irradiado:2 asma:2 aorta:5 trombo-pulmon:6 menos-aire:3 corazon:2',
        'Miedo, hormigueo y respiración rápida, con todo lo demás normal.', 'Hablar con calma y acompañar.', 'Es un diagnóstico de descarte: primero, lo peligroso.'),

    // ─── Corazón y circulación ───
    E('iamcest infarto', 'Infarto con ST elevado', 'Corazón', 'opresivo:4 irradiado:4 tabaco ecg-st:6 troponina-si vomitos corazon tension-cronica', 'ecg-ok:3 ecg-sin-st:4 ecg-st-todo:4 pleuritico:2 postural:3 desgarro:2 pulsos:3 roce:3 troponina-no:2 ecg-t:3 timpanismo:4 abolido:4 trombo-pulmon:5 inmovil pulmon-limpio',
        'Peso en el pecho que va al brazo o a la mandíbula, con sudor frío. No cambia al respirar.', 'Electro en menos de diez minutos, aspirina, heparina y hemodinámica ya.', 'No se espera a la troponina si el electro lo enseña.'),
    E('iamsest', 'Infarto sin ST elevado', 'Corazón', 'opresivo:3 irradiado:3 troponina-si:4 ecg-ok ecg-sin-st:2', 'ecg-st:6 troponina-no:3', 'El mismo dolor, con un electro sin ST elevado y la troponina alta.', 'Aspirina, anticoagulación y cateterismo en horas, no en minutos.'),
    E('pericarditis', 'Pericarditis', 'Corazón', 'postural:5 pleuritico:2 roce:5 ecg-st-todo:5 liquido-corazon:2 troponina-no dias', 'irradiado:3 ecg-st:5 desgarro:3 opresivo:2 inmovil:2 pantorrilla:3 trombo-pulmon:5 ecg-ok:2 ecg-sin-st:2 timpanismo:3 menos-aire:2 placa-neumotorax:5 pulsos:3 subito',
        'Pinchazo que empeora tumbado y mejora echándose hacia delante, días después de un catarro. Se oye un roce.', 'Electro y ecografía. Ibuprofeno y colchicina, y un tiempo sin deporte.', 'El ST sube en casi todas las derivaciones, no en una sola zona.'),
    E('diseccion', 'Disección de aorta', 'Corazón', 'desgarro:5 subito:2 pulsos:5 tension-cronica:2 hipertension:2 mediastino:3 aorta:6 soplo:2 ecg-sin-st', 'ecg-st:4 postural:3 roce:2 fiebre:2 irradiado',
        'Dolor máximo desde el primer segundo, como un desgarro, que viaja a la espalda. Pulso o tensión distintos en cada brazo.', 'TC con contraste, morfina y un betabloqueante en vena. Si está en la aorta ascendente, quirófano.', 'Parece un infarto, pero la heparina lo puede matar.'),
    E('reflujo', 'Reflujo', 'Corazón', 'vomitos dolor-costillas', 'irradiado:3 ecg-st:6 ecg-st-todo:5 roce:4 pleuritico:2 postural opresivo', 'Ardor que sube después de comer o al tumbarse.', 'Antiácido y cambios en las comidas.', 'Antes de decir «es el estómago», un electro.'),
    E('taponamiento', 'Taponamiento cardíaco', 'Corazón', 'hipotension:3 yugulares:3 liquido-corazon:5', 'abolido:5 timpanismo:4 traquea:4 menos-aire:3', 'Tensión baja, venas del cuello hinchadas y tonos apagados.', 'Ecografía y vaciar el líquido.'),
    E('tvp', 'Trombosis en la pierna', 'Corazón', 'pantorrilla:4 inmovil:4 sin-golpe:2 trombo-pierna:6 sin-ahogo pildora', 'venas-ok:5 hueso:3 fractura:5 golpe:2 no-apoya', 'Una pantorrilla hinchada, caliente y dolorosa tras semanas sin moverse.', 'Ecografía y heparina. Muchas se tratan en casa.', 'Pregunta siempre si le falta el aire: el trombo puede subir al pulmón.'),
    E('arritmia', 'Desmayo por una arritmia', 'Corazón', 'palpitaciones:4 desmayo corazon:2 soplo:2', 'prodromo:3 ecg-ok:4 corazon-ok:2 familia-ok:2', 'Se desmaya sin avisar, haciendo ejercicio o sentado.', 'Electro, ecocardiograma e ingreso para vigilar.'),
    E('bloqueo', 'Bloqueo del corazón', 'Corazón', 'pulso-lento:3 debilidad mareo desmayo', 'ecg-t:5 potasio:5 retiene-potasio:3 rinon:2 diarrea', 'Pulso lento, mareos y desmayos, en personas mayores.', 'Electro. Puede necesitar un marcapasos.', 'Antes, mira el potasio y los fármacos.'),
    E('hipertension', 'Crisis hipertensiva', 'Corazón', 'hipertension:3 tension-cronica:2 cefalea', 'embarazo:4 orina-proteinas:4 cohb:6 varios:4 brasero:4 fuera-mejor:3', 'Tensión muy alta, con o sin síntomas.', 'Si no daña ningún órgano, se baja despacio y con pastillas.'),

    // ─── Abdomen y riñón ───
    E('cistitis', 'Cistitis', 'Abdomen y riñón', 'escozor:4 dolor-bajo:2 renal-ok:3 orina-bacterias:3 sin-fiebre:2', 'fiebre:3 golpe-renal:4 orina-ok:4 vomitos',
        'Escozor, muchas ganas y poca cantidad. Sin fiebre ni dolor en la espalda.', 'Tira de orina y fosfomicina en una dosis. A casa.', 'En el embarazo, urocultivo antes de tratar y otro después.'),
    E('pielonefritis pielo', 'Pielonefritis', 'Abdomen y riñón', 'fiebre:3 golpe-renal:4 orina-bacterias:2 escozor vomitos', 'renal-ok:4 sin-fiebre:3 orina-ok:4 quimio neutrofilos:3 piedra:4 colico:2 orina-sangre',
        'La infección ha llegado al riñón: fiebre con tiritona y dolor al golpear la espalda.', 'Orina, cultivo y antibiótico, en vena si vomita o está mal.', 'Con diabetes o embarazo, más vigilancia.'),
    E('colico', 'Cólico del riñón', 'Abdomen y riñón', 'colico:5 golpe-renal:2 orina-sangre:3 hidronefrosis:4 piedra:6 subito vomitos sin-fiebre', 'fiebre:3 orina-bacterias:3 renal-ok:3 peritoneo:3 golpe:3 desgarro:3 embarazo:2 ovario:4 escozor hematoma-rinon:5 orina-ok:3 pulsos:4 aorta:5',
        'Dolor en oleadas desde la espalda a la ingle. No puede estarse quieto. Sangre en la orina.', 'Ibuprofeno, orina y ecografía. La mayoría expulsan la piedra en casa.', 'Cólico con fiebre es una urgencia: hay que desatascar.'),
    E('apendicitis', 'Apendicitis', 'Abdomen y riñón', 'dolor-lado peritoneo:2 vomitos fiebre dolor-bajo', 'embarazo:2 ovario:5 intermitente:2 utero-vacio:4 subito liquido-libre:2 hombro:2 colico:3 piedra:5 quiste:2 orina-sangre:2 golpe-renal:2 retraso:2', 'Dolor que empieza en el ombligo, baja a la derecha y empeora al moverse.', 'Analítica, ecografía y cirugía.', 'Antes, test de embarazo en toda mujer en edad fértil.'),
    E('gastroenteritis', 'Gastroenteritis', 'Abdomen y riñón', 'diarrea:4 vomitos:2 contagio', 'ecg-t:4 potasio:4 peritoneo:3 subito ovario:4 debilidad:2 pulso-lento:2 embarazo utero-vacio:4 cohb:5 fuera-mejor:3 brasero:3 varios dolor-lado', 'Vómitos y diarrea, a menudo con alguien igual cerca.', 'Beber poco a poco. A casa.', 'Dolor de cabeza y vómitos en toda la casa no es el estómago: piensa en el monóxido.'),
    E('colecistitis', 'Colecistitis', 'Abdomen y riñón', 'dolor-costillas:3 fiebre:2 vomitos', 'embarazo:2 hipertension:3 orina-proteinas:4 luces:4 edemas:2', 'Dolor bajo las costillas derechas, tras comer, con fiebre.', 'Ecografía, antibiótico y cirugía.'),
    E('diverticulitis', 'Diverticulitis', 'Abdomen y riñón', 'dolor-lado fiebre:2 dolor-bajo', 'colico:3 piedra:5 sin-fiebre:2 orina-sangre:2', 'Como una apendicitis, pero a la izquierda y en mayores de 50.', 'TC y antibiótico.'),
    E('testicular', 'Torsión de testículo', 'Abdomen y riñón', 'subito vomitos dolor-bajo', 'piedra:5 orina-sangre:3 hidronefrosis:4 colico:2 golpe-renal:3', 'Dolor brusco en un testículo, que está alto y duro.', 'Cirugía en menos de seis horas.'),
    E('lumbalgia', 'Dolor de espalda muscular', 'Abdomen y riñón', 'esfuerzo:2', 'orina-sangre:3 colico:3 piedra:5 hidronefrosis:4 vomitos:2 golpe-renal:2', 'Duele al moverse y mejora quieto.', 'Analgésicos y seguir activo.'),
    E('rinon', 'Riñón roto por un golpe', 'Abdomen y riñón', 'golpe:3 golpe-renal:3 orina-sangre:4 hematoma-rinon:6', 'orina-ok:4', 'Golpe en el costado y orina roja.', 'Suero, morfina, analítica y TC. Casi siempre se cura sin operar, pero vigilado.', 'La ecografía puede no ver lo que sangra ahí detrás.'),
    E('higado', 'Hígado roto por un golpe', 'Abdomen y riñón', 'golpe:2 liquido-libre:4 hombro dolor-costillas:2', 'orina-sangre:3 hematoma-rinon:6 golpe-renal:2', 'Golpe bajo las costillas derechas y sangre en el abdomen.', 'TC si está estable. Si no, quirófano.'),
    E('bazo', 'Bazo roto', 'Abdomen y riñón', 'golpe:2 liquido-libre:4 hombro:2 hipotension', 'orina-sangre:3 hematoma-rinon:6 golpe-renal:2', 'Golpe bajo las costillas izquierdas y dolor en el hombro.', 'TC si está estable. Si no, quirófano.', 'Con mononucleosis se rompe con muy poco.'),
    E('costillas', 'Costillas rotas sin más', 'Abdomen y riñón', 'golpe:2 pleuritico:2 pulmon-limpio', 'orina-sangre:4 hematoma-rinon:6 golpe-renal:2', 'Duele al tocar la costilla y al respirar.', 'Calmar bien el dolor para que respire hondo.'),
    E('contusion', 'Un golpe sin importancia', 'Abdomen y riñón', 'golpe', 'orina-sangre:5 hematoma-rinon:6 hipotension:4 taquicardia:2 golpe-renal:2', 'Moratón y nada más: constantes, orina y exploración normales.', 'Frío y analgésicos.'),

    // ─── Embarazo y ginecología ───
    E('ectopico', 'Embarazo fuera del útero', 'Embarazo', 'retraso:3 embarazo:3 sangrado:2 dolor-lado:2 peritoneo:2 hombro:3 hipotension:2 utero-vacio:6 liquido-libre:4 subito', 'no-embarazo:6 embarazo-dentro:6 renal-ok escozor:2 orina-bacterias:2',
        'Retraso, dolor a un lado y sangrado. Si se rompe, la tensión cae y duele el hombro.', 'Test de embarazo y ecografía. Roto: suero, sangre y quirófano.', 'La píldora y el DIU fallan: se pregunta y se comprueba.'),
    E('aborto', 'Amenaza de aborto', 'Embarazo', 'embarazo:2 sangrado:4 dolor-bajo retraso', 'utero-vacio:2 liquido-libre:4 embarazo-dentro escozor:3 orina-bacterias:3 hombro:3 peritoneo:3 hipotension:2', 'Sangrado y dolor tipo regla al principio del embarazo.', 'Ecografía y grupo sanguíneo.'),
    E('torsion', 'Torsión de ovario', 'Embarazo', 'subito:2 intermitente:4 dolor-lado:3 vomitos:2 quiste:3 ovario:6 no-embarazo:2', 'embarazo:2 utero-vacio:3 liquido-libre:3 hombro:3 fiebre',
        'Dolor brusco a un lado con vómitos, a veces con avisos días antes. Suele haber un quiste.', 'Test de embarazo, ecografía y quirófano cuanto antes.', 'Que llegue sangre en el Doppler no la descarta.'),
    E('epi', 'Infección de las trompas', 'Embarazo', 'dolor-bajo:2 fiebre:3', 'subito:3 sin-fiebre:2 ovario:5 utero-vacio:4 liquido-libre:3 embarazo:2 vomitos', 'Dolor bajo a los dos lados, fiebre y flujo raro.', 'Antibiótico para varias bacterias a la vez.'),
    E('vaginitis', 'Vaginitis', 'Embarazo', 'escozor', 'orina-bacterias:4 dolor-bajo', 'Picor y flujo distinto. Escuece por fuera.', 'Tratamiento local según la causa.'),
    E('preeclampsia', 'Preeclampsia', 'Embarazo', 'embarazo:3 hipertension:3 cefalea:2 luces:3 dolor-costillas:2 edemas:2 orina-proteinas:4 plaquetas:3 embarazo-dentro', 'no-embarazo:6 orina-ok:3',
        'A partir de la semana 20: tensión alta y proteínas en la orina. Grave si ve luces, le duele la cabeza o bajo las costillas.', 'Labetalol para bajar de 160/110, magnesio para evitar convulsiones e ingreso. La cura es el parto.', 'Primero estabilizarla, y después decidir el parto.'),

    // ─── Cabeza ───
    E('meningitis-b', 'Meningitis bacteriana', 'Cabeza', 'fiebre:2 cefalea:2 rigidez:4 confusion:3 luz:2 vomitos lcr-bacteria:6 oido subito', 'cuello-blando:4 sin-fiebre:3',
        'Fiebre, dolor de cabeza y nuca rígida, con sueño o confusión.', 'Hemocultivos, corticoide y antibiótico antes de una hora. Punción lumbar si no hay motivo para esperar.', 'Un TC innecesario retrasa el antibiótico.'),
    E('meningitis-v', 'Meningitis vírica', 'Cabeza', 'fiebre cefalea:2 rigidez:2 luz', 'confusion:3 lcr-bacteria:6', 'Igual, pero está despierto y el líquido es claro.', 'Calmar el dolor y vigilar.', 'Hasta tener el líquido, se trata como bacteriana.'),
    E('meningococo', 'Sepsis por meningococo', 'Cabeza', 'fiebre exantema hipotension:3 confusion:3 rigidez:2', 'aspero:4 lengua-fresa:4 piel-ok:3 neuro-ok:3 cuello-blando:2 estrepto-si:3', 'Fiebre y manchas que NO se borran al apretar.', 'Antibiótico ya, sin esperar a nada.', 'Cada minuto cuenta.'),
    E('encefalitis', 'Encefalitis por herpes', 'Cabeza', 'fiebre confusion:3 cefalea', 'lcr-bacteria:6 rigidez', 'Fiebre con cambios de conducta o convulsiones.', 'Punción lumbar y aciclovir sin esperar.'),
    E('hsa', 'Hemorragia subaracnoidea', 'Cabeza', 'cefalea:2 subito:3 rigidez:2 vomitos', 'fiebre:3 lcr-bacteria:6 orina-proteinas:4 embarazo luces dias', 'El peor dolor de cabeza de su vida, en un segundo.', 'TC de cráneo y neurocirugía.'),
    E('migrana', 'Migraña', 'Cabeza', 'cefalea:2 luz:2 luces:2 vomitos intermitente:2 neuro-ok', 'fiebre:4 rigidez:5 lcr-bacteria:6 confusion:3 hipertension:3 orina-proteinas:5 cohb:6 varios:4 brasero:3 fuera-mejor:3 edemas:3 embarazo', 'Dolor a un lado que late, con náuseas y molestia a la luz. Le ha pasado antes.', 'Analgésico pronto y un cuarto a oscuras.', 'Si es la primera vez o distinta, no la des por hecha.'),
    E('tensional', 'Dolor de cabeza por tensión', 'Cabeza', 'cefalea:2 neuro-ok', 'luces:3 hipertension:4 orina-proteinas:5 vomitos edemas:3 plaquetas:4 embarazo', 'Como una cinta que aprieta, sin náuseas.', 'Analgésico y descanso.'),
    E('ictus', 'Ictus', 'Cabeza', 'debilidad:2 confusion:2 subito:2', 'neuro-ok:5 ecg-t:4 potasio:4 azucar-bajo:5 varios:4 cohb:6 prodromo:3 recupera:3 fiebre', 'De golpe, se tuerce la boca, falla un brazo o no le salen las palabras.', 'TC ya. Hay tratamiento en las primeras horas.', 'Antes, mira el azúcar: una bajada lo imita.'),
    E('epilepsia', 'Crisis epiléptica', 'Cabeza', 'desmayo:2 confusion:2 temblor', 'recupera:4 prodromo:3 azucar-bajo:5 neuro-ok diabetes', 'Sacudidas, lengua mordida y un buen rato de confusión al despertar.', 'Proteger, mirar el azúcar y, si no cede en 5 minutos, benzodiacepina.'),
    E('vasovagal', 'Desmayo común', 'Cabeza', 'desmayo:2 prodromo:4 recupera:3 corazon-ok:2 ecg-ok:2 familia-ok:2', 'habones:4 hinchazon:4 alergeno:3 sibilancias:4 palpitaciones:2 ahogo:3 soplo:3', 'De pie, con calor o al ver sangre. Avisa con sudor y la vista negra, y se despierta bien.', 'Electro y tensión tumbado y de pie. Si todo es normal, a casa.', 'Si cae sin avisar o haciendo deporte, no es esto.'),
    E('ortostatica', 'Bajada de tensión al levantarse', 'Cabeza', 'desmayo mareo:2 hipotension', 'tension-ok:4 prodromo', 'Se marea justo al ponerse de pie.', 'Tensión tumbado y de pie. Beber y revisar los fármacos.'),
    E('vertigo', 'Vértigo', 'Cabeza', 'mareo:3 vomitos', 'cefalea:2 cohb:6 varios:4 brasero:4 fuera-mejor:3', 'Todo da vueltas al mover la cabeza.', 'Maniobras y calmar las náuseas.'),
    E('monoxido', 'Intoxicación por monóxido', 'Cabeza', 'cefalea:2 mareo:2 vomitos varios:4 brasero:4 fuera-mejor:4 cohb:6 sin-fiebre neuro-ok', 'fiebre:3',
        'Dolor de cabeza y náuseas en toda la casa, en invierno y con un brasero o una caldera. Fuera mejora.', 'Oxígeno a tope ya. Se confirma con la gasometría.', 'El monitor marca 98 % y miente. Que nadie vuelva a esa casa.'),

    // ─── Infecciones, alergia y piel ───
    E('neutropenia', 'Fiebre sin defensas', 'Infecciones y alergia', 'fiebre:2 quimio:5 neutrofilos:6 llagas:2 pulmon-limpio sin-tos', '',
        'Fiebre en los días siguientes a la quimioterapia. Puede parecer que está bien.', 'Hemocultivos y antibiótico potente antes de una hora, sin esperar resultados. Ingreso.', 'Sin defensas no hay pus ni placa que avise.'),
    E('reaccion', 'Fiebre por la quimioterapia', 'Infecciones y alergia', 'quimio fiebre', 'neutrofilos:5 llagas:2', 'Alguna quimio da fiebre en las primeras horas.', 'Solo se acepta después de descartar una infección.'),
    E('anafilaxia', 'Anafilaxia', 'Infecciones y alergia', 'habones:4 alergeno:4 hinchazon:4 ahogo:2 hipotension:3 sibilancias subito vomitos mareo', 'piel-ok:3 fiebre:2 asma dias:2',
        'Ronchas más ahogo o tensión baja, minutos después de comer, de un fármaco o de una picadura.', 'Adrenalina en el muslo, lo primero. Tumbar, oxígeno y suero. Observación varias horas.', 'Antihistamínico y corticoide van después y no la sustituyen.'),
    E('urticaria', 'Urticaria', 'Infecciones y alergia', 'habones:3 alergeno', 'hipotension:4 ahogo:4 sibilancias:4 hinchazon:3 sat-baja:4 fiebre:3 aspero:4 exantema:2 garganta:2 lengua-fresa:4', 'Ronchas que pican y cambian de sitio, y nada más.', 'Antihistamínico.', 'Si aparece ahogo o mareo, ya es anafilaxia.'),
    E('sarampion', 'Sarampión', 'Infecciones y alergia', 'fiebre exantema:2 tos:2 mocos:2 contagio', 'sin-tos:3 aspero:3 lengua-fresa:3 estrepto-si:3', 'Tos, mocos y ojos rojos, y a los días manchas que empiezan en la cara.', 'Aislar y avisar a salud pública.'),
    E('celulitis', 'Infección de la piel', 'Infecciones y alergia', 'pantorrilla fiebre:2 exantema', 'trombo-pierna:5 inmovil sin-fiebre:2', 'Piel roja, caliente y con bordes, con fiebre.', 'Antibiótico y marcar el borde para ver si avanza.'),
    E('placa', 'Problema con la placa de la operación', 'Infecciones y alergia', 'fiebre', 'trombo-pierna:5 sin-fractura:3 pantorrilla', 'Dolor, calor y líquido en la cicatriz.', 'Radiografía y traumatología.'),

    // ─── Huesos y músculos ───
    E('muscular', 'Dolor muscular', 'Huesos y músculos', 'esfuerzo:2 pulmon-limpio placa-ok', 'menos-aire:4 placa-neumotorax:6 timpanismo:4 subito ahogo:2', 'Duele al tocar un punto y al moverse.', 'Calor o frío y analgésicos.'),
    E('tendinopatia', 'Tendón sobrecargado', 'Huesos y músculos', 'tendon:4 esfuerzo:3 semanas:2 sin-fractura:2 hueso-ok:2', 'fractura:5 hueso:4 fiebre:3', 'Duele al hacer fuerza, semanas después de pasarse con la carga.', 'Dejar lo que duele y volver a cargar poco a poco.', 'El reposo total no lo cura.'),
    E('escafoides', 'Fractura de escafoides', 'Huesos y músculos', 'golpe:3 hueso:3 fractura:4', 'hueso-ok:4 sin-fractura:2 esfuerzo semanas', 'Caída con la mano abierta y dolor en la base del pulgar.', 'Placa e inmovilizar, aunque la primera salga normal.', 'La primera radiografía puede no verla.'),
    E('tunel', 'Túnel carpiano', 'Huesos y músculos', 'semanas', 'tendon:2 esfuerzo', 'Hormigueo en pulgar, índice y medio, sobre todo de noche.', 'Férula nocturna.'),
    E('quervain', 'Tendinitis de De Quervain', 'Huesos y músculos', 'semanas tendon:2', 'hueso-ok esfuerzo', 'Duele el borde del pulgar al girar la muñeca.', 'Férula y reposo del pulgar.'),
    E('ganglion', 'Ganglión', 'Huesos y músculos', 'semanas', 'esfuerzo tendon:2', 'Un bulto redondo que casi no duele.', 'Nada, si no molesta.'),
    E('artritis', 'Infección de la articulación', 'Huesos y músculos', 'fiebre:4', 'semanas:3 sin-fiebre:3 esfuerzo:2 tendon:2', 'Articulación roja, caliente e imposible de mover, con fiebre.', 'Pinchar el líquido, antibiótico y cirugía.'),
    E('esguince', 'Esguince de tobillo', 'Huesos y músculos', 'golpe:2 debajo-maleolo:4 hueso-ok:4 sin-fractura:3', 'hueso:4 no-apoya:4 fractura:6 pantorrilla:2', 'Torcedura hacia dentro e hinchazón bajo el tobillo. Puede apoyar.', 'Frío, analgésico y moverlo pronto.', 'Si duele el hueso o no da cuatro pasos, placa.'),
    E('maleolo', 'Fractura del tobillo', 'Huesos y músculos', 'golpe hueso:3 no-apoya:3 fractura:4', 'hueso-ok:5 sin-fractura:5', 'Duele el hueso y no puede apoyar.', 'Radiografía, férula y traumatología.'),
    E('metatarso', 'Fractura del pie', 'Huesos y músculos', 'golpe hueso:2 fractura:2', 'hueso-ok:5 sin-fractura:5', 'Duele el borde de fuera del pie.', 'Radiografía y férula.'),
    E('perone', 'Peroné roto', 'Huesos y músculos', 'golpe:2 hueso:4 no-apoya:3 fractura:6 venas-ok', 'sin-fractura:5 hueso-ok:5', 'El pie clavado y el cuerpo girando. Duele el hueso por fuera y hacia arriba.', 'Radiografía, férula, y cirugía si está desplazado.', 'Parece un esguince que no mejora.'),
    E('aquiles', 'Rotura del tendón de Aquiles', 'Huesos y músculos', 'golpe', 'hueso:3 hueso-ok debajo-maleolo:2 fractura:5 sin-fractura', 'Una pedrada en el talón, y no puede ponerse de puntillas.', 'Ecografía, bota o cirugía.'),
    E('gemelo', 'Rotura del gemelo', 'Huesos y músculos', 'pantorrilla:2 golpe', 'hueso:3 fractura:5 sin-golpe:3 trombo-pierna:5 inmovil', 'Un tirón en plena carrera y un moratón en la pantorrilla.', 'Frío, compresión y ejercicios progresivos.'),
    E('luxacion', 'Luxación de tobillo', 'Huesos y músculos', 'golpe', 'hueso-ok:4 sin-fractura:4', 'El pie mira donde no debe.', 'Recolocar cuanto antes.'),
    E('compartimental', 'Síndrome compartimental', 'Huesos y músculos', 'pantorrilla golpe', 'inmovil trombo-pierna:5 sin-golpe:2 fractura:2 no-apoya hueso', 'Dolor desproporcionado que empeora al estirar los dedos.', 'Cirugía urgente para abrir.'),
    E('refractura', 'Otra fractura', 'Huesos y músculos', 'golpe:2 hueso:3', 'sin-golpe:3 trombo-pierna:5 sin-fractura:5', 'Nuevo golpe sobre un hueso que estaba soldando.', 'Radiografía.'),

    // ─── Sangre y metabolismo ───
    E('hipoglucemia', 'Azúcar bajo', 'Sangre y metabolismo', 'temblor:3 diabetes:3 azucar-bajo:6 confusion taquicardia', 'azucar-ok:5 azucar-alto:6 prodromo ecg-t:4 potasio:4',
        'Temblor, sudor frío, hambre y confusión, sobre todo en quien se pone insulina.', 'Glucemia en el dedo. Si traga, azúcar por boca y repetir a los 15 minutos. Si no, glucosa en vena o glucagón.', 'Con cualquier persona confusa, mira el azúcar.'),
    E('cetoacidosis', 'Cetoacidosis diabética', 'Sangre y metabolismo', 'diabetes:2 azucar-alto:3 vomitos:2 confusion respira-rapido', 'azucar-bajo:6 sin-cetosis:6 orina-bacterias golpe-renal:2', 'Azúcar alto, mucha sed, vómitos y respiración profunda.', 'Suero, insulina en vena y vigilar el potasio.'),
    E('hiperpotasemia', 'Potasio muy alto', 'Sangre y metabolismo', 'debilidad:2 rinon:3 retiene-potasio:4 pulso-lento:2 palpitaciones ecg-t:5 potasio:6 diarrea', 'ecg-ok:3',
        'Riñón enfermo y fármacos que retienen potasio. Flojera y pulso lento.', 'Electro ya. Calcio para proteger el corazón, insulina con glucosa y salbutamol, y después sacarlo del cuerpo.', 'Las T picudas avisan de una parada: no esperes al laboratorio.'),
    E('alcohol', 'Intoxicación por alcohol', 'Sangre y metabolismo', 'confusion vomitos', 'azucar-bajo:6 diabetes:3 temblor', 'Huele a alcohol, habla mal y se tambalea.', 'Mirar el azúcar, proteger y vigilar.', 'Es lo último que se piensa, no lo primero.')
];

/** Cuándo sirve cada prueba, y cuándo no. Los ids son los del catálogo. */
export const PRUEBAS = {
    estrepto: ['Dolor de garganta con fiebre, placas o ganglios, y sin tos.', 'Con tos, mocos y sin placas casi siempre es un virus: sobra.'],
    glucemia: ['Cualquier persona confusa, que tiembla, que convulsiona o con diabetes.', ''],
    ecg: ['Dolor de pecho, desmayo, palpitaciones o riñones que fallan. En menos de diez minutos.', ''],
    esputo: ['Tos de semanas, sangre al toser o una cavidad en la placa.', 'En una bronquitis normal no aporta nada.'],
    rx: ['Tórax: fiebre con crepitantes, ahogo o dolor al respirar. Huesos: si duele al apretarlos o no puede apoyar.', 'Irradia. No la pidas «por si acaso» ni en alguien a punto de pararse.'],
    eco: ['Pulmón, corazón, abdomen, útero o venas. No irradia y tarda dos minutos.', 'Ve mal lo que hay detrás, como el riñón.'],
    tc: ['Embolia, aorta, golpes fuertes con el paciente estable, o una piedra que no se ve.', 'Irradia mucho y tarda 25 minutos. Nunca con alguien inestable.'],
    analitica: ['Enfermos graves, riñón, sangrados o antes de operar.', 'En un catarro no cambia nada.'],
    troponina: ['Dolor de pecho con un electro que no lo aclara.', 'Si el electro ya enseña el infarto, no se espera.'],
    dimero: ['Descartar un trombo cuando la sospecha es baja.', 'Sale alto por mil motivos. Con sospecha alta, directamente la imagen.'],
    gasometria: ['Quien respira mal, retiene CO₂, o puede tener monóxido o cetoacidosis.', 'Duele. Si satura bien y respira bien, no hace falta.'],
    mono: ['Anginas que no se van, mucho cansancio y ganglios detrás.', 'En la primera semana puede salir negativo.'],
    hemocultivos: ['Fiebre en enfermos graves o sin defensas, antes del antibiótico.', ''],
    orina: ['Escozor, dolor en el costado, o tensión alta en el embarazo.', ''],
    urocultivo: ['Embarazo, pielonefritis o infecciones que vuelven. Antes del antibiótico.', 'En una cistitis simple no hace falta.'],
    gestacion: ['Toda mujer en edad fértil con dolor de barriga, sangrado o antes de irradiar.', ''],
    lumbar: ['Fiebre con nuca rígida.', 'Si hay signos de presión alta en la cabeza, antes un TC. Y el antibiótico no espera.']
};

/** Cuándo se da cada cosa, y con qué hay que tener cuidado. */
export const TRATAMIENTOS = {
    paracetamolO: ['Dolor o fiebre, casi para cualquiera.', 'Con el hígado enfermo, menos dosis.'],
    ibuprofeno: ['Dolor con inflamación: esguinces, cólico renal, pericarditis.', 'No en el embarazo avanzado, ni con úlcera, el riñón fallando o el corazón flojo.'],
    amoxicilina: ['Estreptococo, escarlatina y algunas neumonías.', 'Pregunta por alergia a la penicilina. A los virus no les hace nada.'],
    fosfomicina: ['Cistitis. Un solo sobre.', 'Si hay fiebre, no basta.'],
    azucar: ['Azúcar bajo en alguien despierto que traga.', 'Si está dormido se atraganta: vena o glucagón.'],
    colchicina: ['Pericarditis y gota.', 'Da diarrea.'],
    frio: ['Torceduras y golpes recientes.', ''],
    vendaje: ['Fracturas y torceduras que no pueden apoyar.', 'Mucho tiempo quieto debilita.'],
    muletas: ['Cuando no puede o no debe apoyar.', ''],
    rehab: ['Tendones y esguinces, en cuanto se pueda.', ''],
    sindeporte: ['Mononucleosis y pericarditis.', ''],
    consejos: ['Siempre viene bien. Y si va a casa sin tratamiento, es el tratamiento.', ''],
    tumbar: ['Anafilaxia, mareos y tensión baja.', 'No en quien se ahoga tumbado.'],
    aislar: ['Tuberculosis y otras infecciones que van por el aire.', ''],
    oxigeno: ['Saturación baja, o monóxido de carbono.', 'En la EPOC puede frenar la respiración: usa el controlado.'],
    venturi: ['EPOC que retiene CO₂. Objetivo: 88-92 %.', 'En otros se queda corto.'],
    salbutamol: ['Pitidos por asma o EPOC. También baja el potasio.', 'Acelera el corazón.'],
    ipratropio: ['Asma grave y EPOC, junto al salbutamol.', ''],
    vni: ['EPOC con CO₂ alto y sangre ácida. Edema de pulmón que no mejora.', 'No si está inconsciente o vomita.'],
    magnesio: ['Asma que no responde, y preeclampsia grave.', 'Vigila los reflejos y la respiración.'],
    suero: ['Deshidratación, sangrado, infección grave o anafilaxia.', 'Ahoga a quien tiene agua en los pulmones.'],
    sangre: ['Hemorragia con tensión baja o hemoglobina muy baja.', ''],
    calcio: ['Potasio alto con cambios en el electro.', 'No baja el potasio: solo protege el corazón.'],
    insulinaglucosa: ['Potasio alto: lo mete en las células.', 'Vigila el azúcar unas horas.'],
    paracetamol: ['Dolor o fiebre, si vomita o no puede tragar.', ''],
    morfina: ['Dolor fuerte: infarto, huesos rotos, abdomen.', 'Frena la respiración. No en quien se ahoga ni retiene CO₂.'],
    antibiotico: ['Infección grave: meningitis, fiebre sin defensas, pielonefritis.', 'Antes, hemocultivos si no retrasan. Y pregunta por alergias.'],
    corticoide: ['Asma, EPOC y meningitis. En la anafilaxia, después.', 'Tarda horas en hacer efecto.'],
    crema: ['Eccemas y picaduras.', 'No cura infecciones.'],
    antituberculosos: ['Tuberculosis, tras recoger el esputo.', 'Mira antes el hígado.'],
    aas: ['Infarto. Masticada y cuanto antes.', 'Nunca en niños con fiebre. Tampoco si puede ser la aorta.'],
    nitro: ['Dolor de infarto, o edema de pulmón con la tensión alta.', 'No con la tensión baja ni si toma fármacos para la impotencia.'],
    heparina: ['Embolia, trombosis e infarto.', 'No si sangra, si puede ser la aorta o antes de operar.'],
    betabloqueante: ['Disección de aorta y tensión muy alta en el embarazo.', 'No con asma, pulso lento o edema de pulmón.'],
    furosemida: ['Edema de pulmón.', 'No si está deshidratado. Tampoco por unas piernas hinchadas sin más.'],
    adrenalina: ['Anafilaxia, en el muslo. Se puede repetir a los 5 minutos.', ''],
    antihistaminico: ['Ronchas y picor.', 'En la anafilaxia no salva: primero, adrenalina.'],
    insulina: ['Azúcar muy alto con cetonas.', 'Si el azúcar es normal, lo hunde.'],
    glucagon: ['Azúcar bajo en alguien dormido y sin vía.', ''],
    ansiolitico: ['Convulsiones que no paran.', 'Duerme y frena la respiración. Quien se ahoga no está nervioso: se ahoga.'],
    aguja: ['Neumotórax a tensión. En el lado que no suena.', 'En cualquier otro caso, pincha un pulmón sano.'],
    drenaje: ['Después de la aguja, o en un neumotórax que ahoga.', ''],
    puncion: ['Un absceso que se puede vaciar.', ''],
    sonda: ['No puede orinar, o hay que medir lo que orina.', ''],
    rcp: ['Parada cardíaca.', 'Jamás en alguien despierto.']
};

/** Lo normal en reposo. Los niños van más deprisa. */
export const CONSTANTES = [
    ['Pulso', '60 a 100 por minuto', 'Rápido: fiebre, dolor, sangrado, miedo. Lento: deportistas, fármacos o un bloqueo. De 6 a 12 años, hasta 110 o 120.'],
    ['Tensión', 'Alrededor de 120/80', 'Por debajo de 90 de máxima, hay que correr. Por encima de 180/110, buscar si está dañando algo.'],
    ['SatO₂', '95 % o más', 'Por debajo de 92 %, oxígeno. En la EPOC basta con 88-92 %. Con monóxido, el aparato se equivoca.'],
    ['Respiración', '12 a 20 por minuto', 'Más de 25, se está esforzando. Menos de 10, se está durmiendo o agotando. En niños, hasta 25.'],
    ['Temperatura', '36 a 37,5 °C', 'Desde 38, fiebre. Por debajo de 35, hipotermia.']
];
