/**
 * Lo que se hace en cada enfermedad, con los mismos nombres que los botones de
 * la consulta. El manual lo cuenta con frases; aquí está para poder tocarlo y
 * que te lleve a su sitio.
 *
 * `P` preguntar, `X` explorar, `L` pruebas, `T` tratar y `D` adónde va. Con `.zona` si hay que
 * elegir dónde, y con `/` cuando vale una u otra. Lo que va detrás es cuándo: si
 * no pone nada, se hace siempre. pruebas/libreta.test.mjs lo compara con lo que
 * pide cada paciente.
 */
import { buscarAccion } from './catalogo.js';

const CALMANTE = 'T paracetamolO/ibuprofeno';
const ALERGIAS = 'P alergias antes del antibiótico';

const TEXTO = `
virica: ${CALMANTE} | T consejos | D alta
estreptococo: L estrepto | ${ALERGIAS} | T amoxicilina si el test sale positivo | ${CALMANTE} | D alta
escarlatina: L estrepto | ${ALERGIAS} | T amoxicilina | ${CALMANTE} | D alta
mono: L mono | L estrepto si tiene placas, para descartarlo | ${CALMANTE} | T sindeporte | D alta
absceso: ${ALERGIAS} | T antibiotico | T puncion | T paracetamol | D observacion
epiglotitis: T oxigeno | T antibiotico | D uci
dental: ${ALERGIAS} | T amoxicilina | ${CALMANTE} | D alta
paperas: ${CALMANTE} | T consejos | D alta
linfoma: L analitica | L rx.torax | D planta
toxoplasma: L analitica | T consejos | D alta
sinusitis: ${CALMANTE} | T consejos | D alta
bronquitis: ${CALMANTE} | T consejos | D alta
neumonia: L rx.torax | ${ALERGIAS} | T amoxicilina | ${CALMANTE} | D alta
tuberculosis: T aislar lo primero | L rx.torax | L esputo | T antituberculosos | D planta
gripe: ${CALMANTE} | T consejos | D alta
asma: T oxigeno | T salbutamol | T ipratropio | T corticoide | L gasometria | T magnesio si no responde a lo demás | D planta/uci
asma-leve: T salbutamol | T consejos | D alta
epoc: T venturi | T salbutamol | T ipratropio | T corticoide | L gasometria | T antibiotico/amoxicilina si el moco se ha vuelto verde | T vni si retiene CO₂ y la sangre está ácida | D planta/uci
neumotorax: L rx.torax | T paracetamolO/ibuprofeno/paracetamol | T consejos | T drenaje si se ahoga | D alta | D observacion si no se queda tranquilo
neumotorax-tension: T oxigeno | T aguja en el lado que no suena | T drenaje después de la aguja, en el mismo lado | T paracetamol/morfina cuando ya respire mejor | L rx.torax al final, para comprobarlo | D planta/uci
tep: T oxigeno | T heparina | L tc.torax | D planta
eap: T oxigeno | T furosemida | T nitro si la tensión está alta | L ecg | L rx.torax | D planta/uci
cancer-pulmon: L rx.torax | L tc.torax | D planta
ansiedad: L ecg para descartar lo peligroso | T calma | T consejos | D alta
iamcest: L ecg | T aas | T heparina | T nitro si la tensión no está baja | T morfina si le duele mucho | D hemodinamica
iamsest: L ecg | L troponina | T aas | T heparina | D hemodinamica
pericarditis: L ecg | L troponina | L eco.corazon | T ibuprofeno | T colchicina | T sindeporte si hace deporte | T consejos | D alta | D observacion si algo te preocupa
diseccion: L ecg | T morfina | T betabloqueante | L tc.torax | D quirofano
reflujo: L ecg para no confundirlo con un infarto | T consejos | D alta
taponamiento: L eco.corazon | D uci
tvp: L eco.piernas | T heparina | T consejos | D alta
arritmia: L ecg | L analitica | D planta
bloqueo: L ecg | L analitica | D uci
hipertension: L ecg | L analitica | D alta
cistitis: L orina | T fosfomicina | L urocultivo si está embarazada o le pasa a menudo | D alta
pielonefritis: L orina | L urocultivo antes del antibiótico | L glucemia si tiene diabetes | L gasometria si tiene diabetes y vomita | ${ALERGIAS} | T antibiotico | T paracetamol/paracetamolO | D planta
colico: L orina | T aine si le duele mucho o vomita | T ibuprofeno si le basta algo por boca | L eco.rinon | T consejos | L tc.abdomen si la ecografía no lo aclara | D alta | D observacion si el dolor no se va
apendicitis: L gestacion si puede estar embarazada | L analitica | L eco.abdomen | T paracetamol/aine/morfina | T antibiotico antes de operar | D quirofano
gastroenteritis: T suerooral | T consejos | D alta
colecistitis: L eco.abdomen | T antibiotico | T paracetamol/aine | D quirofano
diverticulitis: L tc.abdomen | T antibiotico | D planta
testicular: T morfina/aine/paracetamol | D quirofano
lumbalgia: T ibuprofeno | T rehab | T consejos | D alta
rinon: T suero | T morfina | L orina | L analitica | L tc.abdomen | D planta/uci
higado: T suero | L tc.abdomen si está estable | T sangre si la tensión no sube | D quirofano
bazo: T suero | L tc.abdomen si está estable | T sangre si la tensión no sube | D quirofano
costillas: L rx.torax | ${CALMANTE} | D alta
contusion: T frio | ${CALMANTE} | D alta
ectopico: L gestacion | L eco.utero | T suero | T sangre | L analitica | D quirofano
aborto: L eco.utero | L analitica | T calma | T consejos | D alta
torsion: L gestacion | L eco.utero | T morfina/paracetamol | D quirofano
epi: L gestacion | ${ALERGIAS} | T antibiotico | T paracetamolO/ibuprofeno/paracetamol | T consejos | D alta
vaginitis: T antifungico si son hongos | D alta
preeclampsia: T betabloqueante | T magnesio | L orina | L analitica | L eco.utero | D planta/uci
meningitis-b: ${ALERGIAS} | L hemocultivos antes del antibiótico | T corticoide | T antibiotico | L lumbar | D planta/uci
meningitis-v: L lumbar | T paracetamol | D planta
meningococo: T antibiotico | L hemocultivos | T suero | D uci
encefalitis: L lumbar | D planta
hsa: L tc.craneo | D uci
migrana: T ibuprofeno/paracetamolO | D alta
tensional: ${CALMANTE} | T consejos | D alta
ictus: L glucemia | L tc.craneo | D uci
epilepsia: L glucemia | T ansiolitico si no cede en 5 minutos | D observacion
vasovagal: L ecg | X tension | T tumbar si aún se marea | T consejos | D alta
ortostatica: X tension | L ecg | T retirar | T consejos | D alta
vertigo: X posicional | T epley | T consejos | D alta
monoxido: T oxigeno | L gasometria | L ecg | D observacion/planta
neutropenia: ${ALERGIAS} | L hemocultivos antes del antibiótico | T antibiotico | L analitica | D planta
reaccion: L analitica | L hemocultivos | D planta
anafilaxia: T adrenalina | T tumbar | T oxigeno | T suero | D observacion/uci
urticaria: T antihistaminico | T consejos | D alta
sarampion: T aislar | T consejos | D alta
celulitis: ${ALERGIAS} | T cefalexina | T consejos | D alta
muscular: ${CALMANTE} | T frio | D alta
tendinopatia: L rx.mano si dudas del hueso | T rehab | ${CALMANTE} | D alta
escafoides: L rx.mano | T vendaje | D alta
tunel: T vendaje | D alta
quervain: T vendaje | T ibuprofeno | D alta
ganglion: T consejos | D alta
artritis: L analitica | T antibiotico | D quirofano
esguince: T frio | T vendaje | ${CALMANTE} | T rehab | L rx.pie si duele el hueso o no puede apoyar | D alta
maleolo: L rx.pie | T vendaje | T muletas | D alta
metatarso: L rx.pie | T vendaje | D alta
perone: L rx.pie | T frio | T vendaje | T paracetamolO/paracetamol/morfina | D planta
aquiles: L eco.piernas | T vendaje | T muletas | D alta
gemelo: L eco.piernas | T frio | T rehab | D alta
luxacion: T morfina | L rx.pie | D planta
compartimental: T morfina | D quirofano
hipoglucemia: L glucemia | T azucar si está despierto y traga | T glucagon si está dormido | T consejos | D alta | D observacion si le puede volver a bajar
cetoacidosis: L glucemia | L cetonas | L gasometria | L analitica | T suero | T insulina | D uci
hiperpotasemia: L ecg | T calcio | T insulinaglucosa | T salbutamol | L analitica/gasometria | D uci
alcohol: L glucemia | T tumbar | D observacion
b12: L analitica | L vitaminas | T b12 | T consejos | D alta
ferropenica: L analitica | L vitaminas | T hierro | T consejos | D alta
pti: L analitica | L frotis | T corticoide | T retirar si toma algo que haga sangrar | D planta
leucemia: L analitica | L frotis | L hemocultivos antes del antibiótico | T antibiotico si tiene fiebre | D planta
resaca: T suerooral | T consejos | D alta
hipotiroidismo: L analitica | D alta
otitis: ${CALMANTE} | T consejos | T amoxicilina solo si tiene menos de dos años, los dos oídos o está muy mal | D alta
otitis-externa: T gotasoido | ${CALMANTE} | T consejos | D alta
epistaxis: T comprimir | T consejos | D alta
varicela: T aislar | T paracetamolO | T consejos | T antiviral desde los 12 años o con las defensas bajas | D alta
zoster: T antiviral | ${CALMANTE} | T consejos | D alta
mano-pie: T paracetamolO | T consejos | D alta
paludismo: L malaria | L glucemia | L analitica | T antipaludico cuando la gota gruesa lo confirme | T paracetamolO/paracetamol | D planta
dengue: L analitica | T paracetamolO | D planta
fa: L ecg | L analitica | T betabloqueante | T heparina | D observacion
hta-cronica: L ecg | L orina | T calma | T consejos | D alta
retencion: T sonda | L orina | T retirar | D alta
estrenimiento: T consejos | D alta
embarazo-normal: L gestacion | T consejos | D alta
hiperemesis: L cetonas | L analitica | T suero | T antiemetico | D planta
candidiasis: T antifungico | T consejos | D alta
gota: L analitica | T ibuprofeno/colchicina | T frio | T consejos | D alta
colles: T paracetamolO/ibuprofeno/paracetamol/aine/morfina | L rx.mano | T vendaje | T consejos | D alta
esguince-mano: T frio | T vendaje | ${CALMANTE} | D alta
hernia: T ibuprofeno | T rehab | D alta
nada: T calma | T consejos | D alta
golpe-calor: T enfriar | T suero | L analitica | D uci
agotamiento: T suerooral | T consejos | D alta
opioides: T oxigeno | T naloxona | T retirar | D observacion`;

const TIPO = { P: 'preguntas', X: 'exploracion', L: 'pruebas', T: 'tratamientos', D: 'destinos' };

/** id de la enfermedad → [{ tipo, una: [{ id, opcion }], cuando }]. En `una`, con hacer cualquiera basta. */
export const PLAN = Object.fromEntries(TEXTO.trim().split('\n').map((l) => {
    const i = l.indexOf(':');
    return [l.slice(0, i), l.slice(i + 1).split('|').map((p) => {
        const [t, ids, ...cuando] = p.trim().split(' '), tipo = TIPO[t];
        return { tipo, cuando: cuando.join(' '), una: ids.split('/').map((x) => { const [id, opcion = null] = x.split('.'); buscarAccion(tipo, id); return { id, opcion }; }) };
    })];
}));
