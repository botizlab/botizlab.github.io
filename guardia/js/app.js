/**
 * La pantalla: une el motor, los dibujos y los toques.
 * Aquí no se decide nada médico; eso está en los casos y en motor.js.
 */

import { CASOS } from './casos/indice.js';
import { CATALOGO, EQUIPO, TRIAJE, buscarAccion, viene, queEs, dentroDe } from './catalogo.js';
import { nuevaPartida, hacer, constantes, oscilar, estado, humor, cerrar, saltar, puntuar, quedaNota, sobreDiez, apariencia, protegido } from './motor.js';
import { ZONAS, zonaBuena } from './consecuencias.js';
import { siguiente, conGuia, conSecuela, pasoDeGuia, apuntar, cola, sencillo, hay } from './recorrido.js';
import { progreso, propio, cuenta, muestra, puedeJugar, companeras, buzon, sinLeer, verBuzon, hayPartidaSuelta, guardar, reiniciar, abrir } from './cuenta.js';
import { acceso } from './acceso.js';
import { correo } from './correo.js';
import { ajustes, velocidad, panel, mesaCon, llenar } from './ajustes.js';
import { ramas, frase, quienHabla } from './charla.js';
import { MEDICO, editor } from './medico.js';
import * as muebles from './muebles.js';
import { tutorial, NEKI } from './tutorial.js';
import { BOTIZ, pista } from './botiz.js';
import { TIRITA, saldo, abierta, comprar, comprarAparato, puedeMejorar, quedarseLoPuesto, extraPor } from './tienda.js';
import { perfil, fichaLimpia } from './perfil.js';
import { avatar, alto } from './avatar.js';
import { imagen } from './imagenes.js';
import { representar } from './escenas.js';
import { libro } from './libro.js';
import { descubierto } from './pistas.js';
import { despacho } from './despacho.js';
import { rango, hoy, media, medallasNuevas, OBJETIVO } from './carrera.js';
import * as sonido from './sonido.js';

const $ = (id) => document.getElementById(id);
const quieto = () => ajustes.calma || matchMedia('(prefers-reduced-motion: reduce)').matches;
const capa = $('capa'), hoja = $('hoja');

let e = null;              // la partida
let pestana = 'preguntas';
let ocupado = false;       // hay una escena en marcha
let elegido = { diagnostico: null, destino: null };
let guiando = false;       // hay guía en este paciente
let charlando = false;     // tu médico está haciendo una pregunta
let tema = null;           // la rama de la conversación: null, 'elegir' o un tema
let abiertas = {};         // en las otras pestañas, el grupo abierto
const medico = () => progreso.medico || propio.medico || MEDICO;
const todos = () => [...CASOS, ...propio.casos];
const tiritas = () => saldo(progreso, todos());

// ═══════════════════ Utilidades ═══════════════════

const PANTALLAS = ['despacho', 'llegada', 'consulta', 'final'];
function ver(id) {
    sonido.callar();
    for (const p of PANTALLAS) $(p).hidden = p !== id;
    $(id).scrollTop = 0;
}

/** Crea un elemento. El texto va siempre como texto, nunca como HTML. */
function el(tag, props = {}, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
        if (k === 'html') n.innerHTML = v;
        else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
        else if (k in n && k !== 'list') n[k] = v;
        else n.setAttribute(k, v);
    }
    n.append(...hijos.filter((h) => h != null && h !== false));
    return n;
}

const anos = (n) => (n === 1 ? '1 año' : `${n} años`);
/** Con la paciencia agotada se le nota en la cara, si está para enfadarse. */
const enfadada = () => e && ['harto', 'enfadado'].includes(humor(e));
function aspecto() {
    const a = { ...apariencia(e), ritmo: ritmo() };
    if (enfadada() && !e.caso.familiar && !['grave', 'dormido'].includes(a.expresion)) a.expresion = 'enfado';
    return a;
}
const ritmo = () => Math.max(1.1, 60 / Math.max(constantes(e).fr, 8)).toFixed(2);
const contexto = (extra = {}) => ({ a: persona(), medico: medico(), est: aspecto(), zona: e.caso.zona, familiar: e.caso.familiar?.avatar, ...extra });
const persona = () => ({ ...e.caso.avatar, edad: e.caso.edad, sexo: e.caso.sexo });

// ═══════════════════ Tu sala ═══════════════════

let proximo = null;     // quien espera en la puerta. Se decide una vez
const quienEspera = () => (proximo ??= siguiente(progreso, CASOS, propio.casos));
const mesa = despacho({ el, abrirHoja, hoja, progreso, guardar, proximo: quienEspera, casos: () => cola(progreso, CASOS, propio.casos), atender: (c) => { hoja.close(); sonido.efecto('toque'); llega(c); }, icono: (m) => ICONO_EQUIPO[m], comprar: instalar, ranking: () => cuentas.ranking() });

/** Un aparato nuevo para la clínica. */
function instalar(m) {
    if (!comprarAparato(progreso, todos(), m)) return false;
    proximo = null;
    guardar();
    sala();
    sonido.efecto('ascenso');
    confeti();
    return true;
}

const pon = (id, html) => { $(id).firstElementChild.innerHTML = html; };

/** Donde estás al abrir el juego y entre paciente y paciente. */
function sala() {
    parar();
    e = null;
    // Quien trae sus propios pacientes empieza sin ordenador ni compras, hasta que quiera
    if (propio.casos.length && !progreso.modo) progreso.modo = 'sencillo';
    ponerRango();
    const facil = sencillo(progreso), movil = mesaCon() === 'movil', d = hoy(progreso), yo = medico();

    $('btnCuenta').textContent = muestra ? `Prueba: ${muestra}` : cuenta ? cuenta.nombre || 'Tu cuenta' : 'Entrar';
    $('btnPlaca').textContent = rango(progreso, todos()).nombre;
    $('btnPlaca').hidden = facil;
    const ventana = $('dVentana').querySelector('svg');
    ventana?.remove();
    $('dVentana').insertAdjacentHTML('afterbegin', muebles.ventana(new Date().getHours()));
    pon('btnMedico', muebles.armario(yo));
    $('btnMedico').lastElementChild.innerHTML = facil ? 'Armario' : `Armario ${TIRITA}${tiritas().toLocaleString('es')}`;
    $('btnMedico').setAttribute('aria-label', facil ? 'Armario: cambiar tu aspecto' : `Armario: cambiar tu aspecto. Tienes ${tiritas()} tiritas`);
    pon('btnCarrera', muebles.corcho(progreso.medallas, `${Math.min(d.n, OBJETIVO)}/${OBJETIVO}`));
    pon('btnRanking', muebles.trofeo());
    pon('btnCompaneras', muebles.foto(companeras));
    pon('btnLlamar', muebles.telefono());
    pon('btnLibro', muebles.manual());
    pon('btnCorreo', muebles.sobre());
    pon('btnPacientes', muebles.pantalla(movil ? 'movil' : 'pc'));
    $('dTaza').innerHTML = muebles.taza();
    $('dHoja').innerHTML = muebles.hoja(yo);

    const mejora = !facil && puedeMejorar(progreso, todos()), parado = mesa.atascado();
    $('nombreMesa').textContent = parado || mejora ? 'Mejora tu clínica' : movil ? 'Móvil' : 'Ordenador';
    $('globoClinica').hidden = !parado && !mejora;
    $('btnPacientes').hidden = $('btnCarrera').hidden = $('btnRanking').hidden = facil;
    $('btnModo').hidden = !facil;
    $('despacho').classList.toggle('facil', facil);
    $('btnCompaneras').hidden = !cuenta;
    $('nombreGente').textContent = cartas.titulo();

    const q = mesa.quienEs();
    $('btnEmpezar').style.setProperty('--triaje', q.color);
    $('hojaTitulo').textContent = progreso.visitas.length ? 'Siguiente paciente' : 'Tu primer paciente';
    $('hojaTexto').textContent = parado ? `${q.texto}. Para que venga gente nueva, mejora tu clínica.` : q.texto;
    pintarGlobo();
    mirarCorreo();
    ver('despacho');
    sonido.musica(true);
    setTimeout(presentar, 350);
}

/** Con ordenador, compras y medallas, o solo con pacientes. Lo curado vale en los dos. */
function cambiarModo(avanzado) {
    progreso.modo = avanzado ? 'avanzado' : 'sencillo';
    proximo = null;
    guardar();
    sala();
}
$('btnModo').addEventListener('click', () => {
    sonido.efecto('toque');
    abrirHoja(
        el('h3', { textContent: '¿Pasar al modo avanzado?' }),
        el('p', { className: 'resultado', textContent: 'Tendrás ordenador, una clínica que mejorar comprando aparatos, medallas y ranking. Algunos pacientes no podrán venir hasta que tengas con qué atenderlos.' }),
        el('p', { className: 'resultado', textContent: 'Tus pacientes curados se quedan, y puedes volver cuando quieras desde Ajustes.' }),
        el('button', { type: 'button', className: 'boton', textContent: 'Pasar al modo avanzado', onclick: () => { hoja.close(); cambiarModo(true); } }),
        el('button', { type: 'button', className: 'boton claro', textContent: 'Ahora no', onclick: () => hoja.close() })
    );
});

// ─── Ñeki te enseña la sala ───

const tour = tutorial({ el, raiz: $('despacho'), sonido });
const SALA = 'sala', SALA_AVANZADA = 'sala-avanzada', LIBRETA = 'libreta';      // se apuntan en `guiados`, con las guías de los casos

/** Solo lo que aún no se ha visto: quien pasa al modo avanzado no repite lo de antes. */
function presentar(todo = false) {
    if (!puedeJugar() || $('despacho').hidden || hoja.open || $('burbuja').open || tour.abierto()) return;
    const facil = sencillo(progreso), vista = (id) => todo !== true && progreso.guiados.includes(id);
    const pasos = [
        ...(vista(SALA) ? [] : [
            { texto: `Hola${cuenta?.nombre || muestra ? `, ${cuenta?.nombre || muestra}` : ''}. Soy Ñeki, enfermera de urgencias. Esta es tu sala, y te la enseño en un momento.` },
            { que: $('btnMedico'), texto: 'En el armario cambias tu aspecto: el pelo, la bata, los gorros. En el espejo ves cómo te queda.' },
            { que: $('btnLlamar'), texto: 'Si te atascas con algún paciente, llama por teléfono. Vendrá el doctor Botiz a ayudarte, para que no se te muera el paciente. ¡Aunque sé que no necesitas ayuda! :)' },
            { que: $('btnLibro'), texto: 'Este es tu manual. Aquí tienes todos tus apuntes del año para no cagarla, aunque sé que lo harás perfecto. En la consulta tendrás además una libreta: ahí están tus misiones con cada paciente, y se van tachando solas.' }]),
        ...(facil || vista(SALA_AVANZADA) ? [] : [
            { que: $('btnPacientes'), texto: `Aquí está el ${mesaCon() === 'movil' ? 'móvil' : 'ordenador'}: todo médico cualificado necesita uno. En él verás a tus pacientes y tu clínica, y también podrás comprar el material médico que te haga falta.` },
            { que: $('btnMedico').lastElementChild, texto: 'Se compran con tiritas, que ganas curando. También valen para la ropa del armario.' },
            { que: $('btnCarrera'), texto: 'En el corcho ves tu rango, tus medallas y el objetivo de hoy.' }])
    ];
    if (!pasos.length) return;
    pasos.push({ que: $('btnEmpezar'), texto: progreso.visitas.length ? 'Y en la hoja, como siempre, tu siguiente paciente.' : 'Y esta hoja es tu primer paciente. Tócala cuando quieras empezar.' });
    tour.empezar(pasos, () => {
        const nuevos = [SALA, !facil && SALA_AVANZADA].filter((x) => x && !progreso.guiados.includes(x));
        if (!nuevos.length) return;
        progreso.guiados.push(...nuevos);
        guardar();
    });
}
// Si al llegar había una carta o un aviso abierto, se espera a que se cierre
for (const x of [hoja, $('burbuja')]) x.addEventListener('close', () => setTimeout(presentar, 120));

$('btnLlamar').addEventListener('click', () => {
    sonido.efecto('toque');
    abrirHoja(
        el('h3', { textContent: 'Teléfono' }),
        el('p', { className: 'resultado', textContent: 'En la consulta, si no sabes cómo seguir, llama. Vendrá Carlos, el doctor Botiz, que es el jefe de la guardia, y te dirá cuál es el siguiente paso. Eso sí, cada pista baja la nota: con una casi no se nota, y si te lo dice todo, te quedas con un cero.' }),
        el('button', { type: 'button', className: 'boton', textContent: 'Que Ñeki me enseñe la sala', onclick: () => { hoja.close(); presentar(true); } }),
        el('button', { type: 'button', className: 'boton claro', textContent: 'Volver', onclick: () => hoja.close() })
    );
});

/** El rango que ven los demás se guarda con el progreso, porque el servidor no sabe de casos. */
function ponerRango() {
    const { n } = rango(progreso, todos());
    if (progreso.rango === n) return;
    progreso.rango = n;
    guardar();
}

// ─── Perfiles ───

const perfiles = perfil({ el, burbuja: $('burbuja'), sonido });
const verPerfil = (f, acciones) => perfiles.abrir(f, { acciones });
function miPerfil() {
    const r = rango(progreso, todos());
    perfiles.abrir({
        ...fichaLimpia({ nombre: cuenta?.nombre || 'Tu médico', rango: r.n, reputacion: progreso.reputacion, resueltos: progreso.resueltos.length, media: media(progreso) || 0,
            racha: progreso.mejorRacha, medallas: progreso.medallas, titulo: progreso.titulo }),
        medico: medico()
    }, { elegir: (t) => { progreso.titulo = t; guardar(); }, acciones: [['Cambiar el médico', () => elegirMedico(sala)]] });
}

function pintarGlobo() {
    const n = cuenta ? sinLeer() : 0;
    $('globo').hidden = !n;
    $('globo').textContent = n;
    $('btnCorreo').setAttribute('aria-label', n ? `Correo, ${n} sin leer` : 'Correo');
}

/** Al volver a la sala se mira si ha llegado algo, sin abusar. */
let mirado = Date.now();
function mirarCorreo() {
    if (!cuenta?.alDia || Date.now() - mirado < 45000) return;
    mirado = Date.now();
    verBuzon().then(pintarGlobo).catch(() => { /* sin conexión, otra vez será */ });
}

/** El reloj de la ventana, con la hora de verdad. */
function ponerHora() {
    const [h, m] = new Date().toTimeString().split(':');
    $('hora').replaceChildren(h, el('i', { textContent: ':' }), m);
}
ponerHora();
setInterval(ponerHora, 5000);
// Los navegadores no dejan sonar nada hasta el primer toque
addEventListener('pointerdown', sonido.despertar, { once: true });
// Con ratón, un toquecito al pasar por encima de cada botón
addEventListener('pointerover', (ev) => {
    const b = ev.target.closest?.('button, a, .opcion');
    if (ev.pointerType === 'mouse' && b && !b.disabled && !b.contains(ev.relatedTarget)) sonido.efecto('pasar');
});

function elegirMedico(alTerminar) {
    const todo = !!propio.casos.length;      // su vestuario ya viene entero
    quedarseLoPuesto(progreso, medico().medico);
    const tienda = {
        todo, saldo: tiritas,
        abierta: (s, v) => todo || abierta(progreso, s, v),
        comprar: (s, v) => { const si = comprar(progreso, todos(), s, v); if (si) { sonido.efecto('ascenso'); confeti(); } return si; }
    };
    abrirHoja(
        el('h3', { textContent: 'Tu médico' }),
        editor(el, medico(), (m) => { progreso.medico = m; guardar(); sonido.efecto('toque'); }, tienda),
        el('button', { type: 'button', className: 'boton', textContent: 'Listo', onclick: () => { hoja.close(); alTerminar(); } })
    );
}
$('btnMedico').addEventListener('click', () => { sonido.efecto('toque'); elegirMedico(sala); });

$('btnPacientes').addEventListener('click', () => { sonido.efecto('toque'); mesa.ordenador($('globoClinica').hidden ? 'pacientes' : 'clinica'); });
$('btnPlaca').addEventListener('click', () => miPerfil());
$('btnCarrera').addEventListener('click', () => { sonido.efecto('toque'); mesa.medallas(); });
$('btnEmpezar').addEventListener('click', () => { llenar(); sonido.despertar(); sonido.efecto('toque'); llega(quienEspera()); });

// ═══════════════════ Llegada ═══════════════════

async function llega(caso) {
    if (!puedeJugar()) return cuentas.abrir();
    sonido.musica(false);
    const secuela = conSecuela(progreso, caso);
    e = nuevaPartida(caso, secuela, Math.random);
    elegido = { diagnostico: null, destino: null };
    pestana = 'preguntas';
    tema = null;
    abiertas = {};
    guiando = ajustes.lola && conGuia(progreso, caso);
    e.vistos = new Set();       // lo que Ñeki ya ha enseñado: el manual, el teléfono
    const t = TRIAJE[caso.triaje];
    const claro = caso.triaje === 3 || caso.triaje === 2;

    for (const n of [$('pulsera'), $('chapa')]) {
        n.style.setProperty('--triaje', t.color);
        n.toggleAttribute('data-claro', claro);
    }
    $('llTriaje').textContent = t.nombre;
    $('llTexto').textContent = t.texto;
    $('llNombre').textContent = caso.nombre;
    $('llDatos').textContent = `${anos(caso.edad)}\nDificultad: ${caso.dificultad} de 10`;
    $('llMotivo').textContent = [caso.llegada, caso.recuerdo?.[secuela ? 'mal' : 'bien']].filter(Boolean).join(' ');
    $('llFoto').innerHTML = avatar(persona(), aspecto());

    await escena('llegada', 'Entra un paciente');
    ver('llegada');
    $('btnAtender').focus({ preventScroll: true });
}

// ═══════════════════ La guía ═══════════════════

$('guiaFoto').innerHTML = avatar(NEKI, { expresion: 'alivio' }, { texto: 'Ñeki, enfermera' });

const paso = () => (guiando && e && !e.fin ? pasoDeGuia(e.caso.guia, e.registro, e.vistos) : null);
/** Lo que hay que señalar en pantalla: lo que dice Ñeki, lo que se ha tocado en la libreta o lo que ha dicho el doctor Botiz. */
const senal = () => (e && !e.fin && e.marca) || paso() || (e && !e.fin ? e.pista : null);
const toca = (tipo, id) => { const p = senal(); return !!p?.haz && p.haz[0] === tipo && p.haz[1] === id; };

function pintarGuia() {
    const p = paso();
    pintarLibreta();
    $('guia').hidden = !p;
    if (p) $('guiaTexto').textContent = p.texto;
    $('guiaVale').hidden = !p?.mira;
    $('telefono').classList.toggle('toca', p?.mira === 'telefono');
    document.querySelector('.accion.toca')?.scrollIntoView({ block: 'nearest' });
}

const tengo = (a) => !a.equipo || hay(progreso, a.equipo, todos(), e.caso);
const manual = libro({
    el, abrirHoja, hoja, historia: verHistoria, partida: () => (e && !e.fin ? e : null), elegido: () => elegido,
    dibujoDe: (tipo) => ICONOS_PESTANA[tipo],
    puede: (tipo, id) => tengo(buscarAccion(tipo, id)),
    preguntar: (mision) => { hoja.close(); llamar(mision); },
    /** Del papel al botón: se cierra la libreta con su pestaña y su grupo abiertos, y el botón iluminado. */
    llevar(tipo, id = null, opcion = null) {
        sonido.efecto('toque');
        hoja.close();
        const decide = tipo === 'cerrar' || tipo === 'destinos';
        pestana = decide ? 'cerrar' : tipo;
        tema = null;
        e.marca = !id ? null : decide ? { cerrar: [id] } : { haz: [tipo, id, opcion] };
        if (!decide && tipo !== 'preguntas') abiertas[tipo] = id ? buscarAccion(tipo, id).grupo : null;
        pintarBandeja();
        document.querySelector('.accion.toca')?.scrollIntoView({ block: 'nearest' });
    }
});

/** La libreta de la escena: sus renglones se tachan con cada misión. */
function pintarLibreta() {
    if (!e || e.fin) return;
    const n = claves(), total = e.caso.claves.length, b = $('librito');
    b.firstElementChild.innerHTML = muebles.libreta(n, total);
    $('libritoCuenta').textContent = `Libreta ${n}/${total}`;
    b.setAttribute('aria-label', `Abrir la libreta: ${n} de ${total} misiones`);
    // Hasta que se abre por primera vez, llama la atención
    b.classList.toggle('toca', paso()?.mira === 'libreta' || (!guiando && !progreso.guiados.includes(LIBRETA)));
}
function abrirLibro(donde) {
    if (ocupado || charlando) return;
    sonido.efecto('toque');
    if (e && !e.fin && donde !== 'constantes') {
        e.vistos.add('libreta');
        if (!progreso.guiados.includes(LIBRETA)) { progreso.guiados.push(LIBRETA); guardar(); }
        hoja.addEventListener('close', () => { if (e && !e.fin) pintarGuia(); }, { once: true });
    }
    manual.abrir(donde);
}
/** Si te atascas: el doctor Botiz dice cuál es el siguiente paso, y cada pista baja la nota. */
function llamar(mision = null) {
    if (ocupado || charlando || e.fin) return;
    sonido.efecto('toque');
    // Con Ñeki al lado no cuesta nada, y repetir lo que ya ha dicho, tampoco
    const p = pista(e, mision);
    if (paso() || e.pistas.has(p.clave)) return dicePista(p);
    const queda = sobreDiez(quedaNota(e, e.pistas.size + 1) * 1000);
    abrirHoja(
        el('h3', { textContent: '¿Llamar al doctor Botiz?' }),
        el('p', { className: 'resultado', textContent: 'Te dirá justo lo que toca hacer ahora, pero te baja la nota.' }),
        el('p', { className: 'precio-pista' }, 'Nota máxima: ', el('s', { textContent: sobreDiez(quedaNota(e) * 1000) }), el('b', { textContent: queda })),
        el('button', { type: 'button', className: 'boton', textContent: 'Llamar', autofocus: true, onclick: () => { hoja.close(); dicePista(p); } }),
        el('button', { type: 'button', className: 'boton claro', textContent: 'Seguir sin ayuda', onclick: () => hoja.close() })
    );
}
async function dicePista(p) {
    const partida = e, gratis = !!paso();
    // La escena, solo la primera vez con cada paciente
    if (!e.llamadas) await escena('telefono', 'Llamas al doctor Botiz');
    if (e !== partida || e.fin) return;
    if (!gratis) { e.llamadas = (e.llamadas || 0) + 1; e.pistas.add(p.clave); e.pista = p; e.marca = null; }
    e.vistos.add('telefono');
    // Se abre la pestaña que toca, con lo que hay que tocar iluminado
    const donde = p.cerrar ? 'cerrar' : p.haz[0];
    if (!gratis) { pestana = donde; if (p.haz && donde !== 'preguntas') abiertas[donde] = buscarAccion(donde, p.haz[1]).grupo; }
    pintarBandeja();
    abrirHoja(
        el('div', { className: 'botiz-dice' }, el('i', { className: 'guia-foto', html: avatar(BOTIZ, { expresion: 'alivio' }, { texto: BOTIZ.nombre }) }),
            el('p', {}, el('b', { textContent: `${BOTIZ.nombre}, ${BOTIZ.cargo.toLowerCase()}` }), p.texto)),
        !gratis && el('p', { className: 'tiempo', textContent: `Pistas: ${e.pistas.size}. Nota máxima: ${sobreDiez(quedaNota(e) * 1000)}.` }),
        el('button', { type: 'button', className: 'boton', textContent: 'Entendido', autofocus: true, onclick: () => hoja.close() })
    );
    sonido.voz(p.texto, { ...BOTIZ, nombre: BOTIZ.nombre });
}
$('telefono').innerHTML = muebles.telefono();
$('librito').addEventListener('click', (ev) => { ev.stopPropagation(); abrirLibro(); });
$('telefono').addEventListener('click', (ev) => { ev.stopPropagation(); llamar(); });
$('guiaVale').addEventListener('click', () => { sonido.efecto('toque'); e.vistos.add(paso().mira); pintarBandeja(); });
$('btnLibro').addEventListener('click', () => abrirLibro());
$('monitor').addEventListener('click', () => abrirLibro('constantes'));
$('monitor').addEventListener('keydown', (ev) => { if (ev.key === 'Enter') abrirLibro('constantes'); });

$('btnAtender').addEventListener('click', () => {
    llenar();
    $('chapa').textContent = TRIAJE[e.caso.triaje].nombre;
    $('coNombre').textContent = `${e.caso.nombre}, ${e.caso.edad}`;
    ver('consulta');
    pintarPestanas();
    pintarBandeja();
    $('familiar').hidden = !e.caso.familiar;
    pintarFamiliar();
    entraMedico();
    Object.assign(mostradas, constantes(e));
    alertas.clear();
    pintarPaciente();
    pintarAnimo();
    decir(e.caso.saludo);
    arrancar();
});

// ═══════════════════ Monitor ═══════════════════

const onda = $('onda'), lapiz = onda.getContext('2d');
let cuadro = 0, fase = 0, antes = 0, x = 0, yAntes = 40;
const mostradas = { fc: 80 };   // lo que marca ahora, camino de lo que toca
const alertas = new Set();
let reloj = 0, toma = 0;

/** La forma de un latido, de 0 a 1. */
function pulso(f) {
    const g = (c, a, h) => h * Math.exp(-(((f - c) / a) ** 2));
    return g(0.14, 0.03, 5) + g(0.26, 0.012, -5) + g(0.3, 0.014, 34) + g(0.34, 0.014, -11) + g(0.55, 0.05, 8);
}

function arrancar() {
    parar();
    antes = performance.now();
    toma = 0;
    x = 0;
    lapiz.clearRect(0, 0, onda.width, onda.height);
    cuadro = requestAnimationFrame(latir);
}
function parar() { cancelAnimationFrame(cuadro); cuadro = 0; }

function latir(ahora) {
    const dt = Math.min(0.05, Math.max(0, ahora - antes) / 1000);
    antes = ahora;
    reloj += dt;
    if (reloj >= toma) { toma = reloj + 0.8; pintarMonitor(); }
    const fc = mostradas.fc;
    const previa = fase;
    fase = (fase + dt * fc / 60) % 1;
    if (fc && !ocupado && previa < 0.3 && fase >= 0.3) sonido.latido(mostradas.sat);

    const paso = dt * 150;
    const y = 46 - (fc ? pulso(fase) : 0);
    lapiz.clearRect(x, 0, paso + 26, onda.height);
    lapiz.strokeStyle = '#5dff9b';
    lapiz.lineWidth = 3;
    lapiz.lineJoin = 'round';
    lapiz.beginPath();
    lapiz.moveTo(x, yAntes);
    lapiz.lineTo(x + paso, y);
    lapiz.stroke();
    yAntes = y;
    x += paso;
    if (x > onda.width) x = 0;
    cuadro = requestAnimationFrame(latir);
}

/** Fuera de aquí, el aparato pita. */
const LIMITES = {
    vFc: (c, peque) => c.fc > (peque ? 140 : 120) || c.fc < 45,
    vTa: (c, peque) => c.tas < (peque ? 80 : 90) || c.tas > 180,
    vSat: (c) => c.sat < 90,
    vFr: (c, peque) => c.fr > (peque ? 38 : 30) || c.fr < 9,
    vTemp: (c) => c.temp >= 39 || c.temp < 35
};
const DE = { vFc: 'fc', vTa: 'tas', vSat: 'sat', vFr: 'fr', vTemp: 'temp' };

/** Los números no saltan: van poco a poco hacia lo que toca, y bailan un poco. */
function pintarMonitor() {
    if (!e) return;
    const va = constantes(e), peque = e.caso.edad < 12;
    for (const k of Object.keys(va)) {
        const falta = va[k] - mostradas[k];
        mostradas[k] = e.fin || Math.abs(falta) < (k === 'temp' ? 0.1 : 1) ? va[k] : mostradas[k] + falta * 0.3;
    }
    const c = oscilar(mostradas, reloj);
    $('vFc').textContent = c.fc;
    $('vTa').textContent = `${c.tas}/${c.tad}`;
    $('vSat').textContent = `${c.sat} %`;
    $('vFr').textContent = c.fr;
    $('vTemp').textContent = `${c.temp.toFixed(1).replace('.', ',')}°`;
    for (const [id, fuera] of Object.entries(LIMITES)) {
        const caja = $(id).parentElement, si = fuera(mostradas, peque), falta = va[DE[id]] - mostradas[DE[id]];
        if (si && !alertas.has(id) && !ocupado) sonido.efecto('alarma');
        alertas[si ? 'add' : 'delete'](id);
        caja.classList.toggle('alerta', si);
        // Una flecha mientras sube o baja
        caja.dataset.va = Math.abs(falta) < (id === 'vTemp' ? 0.2 : 2) ? '' : falta > 0 ? 'sube' : 'baja';
    }
}

const CARAS = { tranquilo: ['Con paciencia', 'M8 14.500q4 3.500 8 0'], molesto: ['Empieza a cansarse', 'M8 15.500h8'], harto: ['Se está hartando', 'M8 16.500q4-3 8 0'], enfadado: ['A punto de irse', 'M8 17q4-4.500 8 0M6.500 7l4 2M17.500 7l-4 2'] };
function pintarAnimo() {
    const h = humor(e), [texto, boca] = CARAS[h], caja = $('animo');
    const baja = +caja.dataset.p - e.paciencia;
    caja.dataset.p = e.paciencia;
    caja.dataset.humor = h;
    caja.title = texto;
    caja.style.setProperty('--v', `${Math.round(e.paciencia)}%`);
    caja.firstElementChild.innerHTML = `<svg viewBox="0 0 24 24" role="img" aria-label="${texto}"><circle cx="12" cy="12" r="10.500" fill="var(--c)" stroke="#34444e" stroke-width="2"/><circle cx="8.500" cy="10.500" r="1.500" fill="#34444e"/><circle cx="15.500" cy="10.500" r="1.500" fill="#34444e"/><path d="${boca}" stroke="#34444e" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`;
    caja.classList.remove('baja');
    if (baja > 3) { void caja.offsetWidth; caja.classList.add('baja'); }
    pintarFamiliar();
}
function pintarFamiliar() {
    const f = e.caso.familiar;
    $('familiar').style.height = f ? `${alto(f.avatar) * 94}%` : '';
    $('familiar').innerHTML = f ? avatar(f.avatar, { expresion: enfadada() ? 'enfado' : 'neutro' }, { texto: f.nombre }) : '';
}

function pintarPaciente(hablando = false) {
    pintarMonitor();
    $('reloj').textContent = `${e.minuto} min`;
    const textos = { estable: 'estable', grave: 'grave', critico: 'crítico', parada: 'en parada' };
    $('paciente').style.height = `${alto(persona()) * 100}%`;
    $('paciente').innerHTML = avatar(persona(), { ...aspecto(), hablando }, { texto: `${e.caso.nombre}, ${textos[estado(e)]}` });
}

let callar = 0;
/** Alguien dice algo: el paciente, quien le acompaña o tu médico. Al tocar, se quita. */
function decir(texto, quien = 'paciente') {
    const b = $('bocadillo');
    b.dataset.quien = quien;
    b.replaceChildren(...(quien === 'familiar' ? [el('b', { textContent: e.caso.familiar.nombre })] : []), texto, el('small', { 'aria-hidden': 'true', textContent: 'toca para continuar' }));
    b.classList.remove('nuevo');
    void b.offsetWidth;
    b.classList.add('nuevo');
    pintarPaciente(quien === 'paciente');
    const otros = { familiar: $('familiar'), medico: $('doctora') };
    for (const [k, caja] of Object.entries(otros)) caja.firstElementChild?.classList.toggle('hablando', k === quien);
    const voces = { paciente: { ...e.caso }, familiar: e.caso.familiar && { ...e.caso.familiar.avatar, nombre: e.caso.familiar.nombre }, medico: { ...medico(), nombre: 'medico' } };
    const animo = quien === 'medico' ? '' : enfadada() ? 'enfado' : quien === 'paciente' && ['grave', 'dormido'].includes(apariencia(e).expresion) ? 'flojo' : '';
    const dura = sonido.voz(texto, voces[quien], animo);
    clearTimeout(callar);
    callar = setTimeout(() => document.querySelectorAll('.cama .hablando').forEach((n) => n.classList.remove('hablando')), dura * 1000 + 150);
}

/** Tu médico está siempre en la consulta; aquí solo le cambia la cara. */
function entraMedico(expresion = 'neutro') {
    $('doctora').style.height = `${alto(medico()) * 92}%`;
    $('doctora').innerHTML = avatar(medico(), { expresion }, { texto: 'Tu médico' });
}

let seguirYa = null;
const tocarEscena = () => { sonido.callar(); if (seguirYa) seguirYa(); else $('bocadillo').textContent = ''; };
$('cama').addEventListener('click', tocarEscena);
addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !$('consulta').hidden && !hoja.open) tocarEscena(); });

/** Tu médico hace la pregunta, y después le contestan. Tocando la escena se adelanta. */
async function preguntar(id, texto) {
    const partida = e;
    charlando = true;
    $('consulta').classList.add('esperando');
    entraMedico();
    decir(texto, 'medico');
    await new Promise((listo) => { seguirYa = listo; setTimeout(listo, 700 + texto.length * 28); });
    seguirYa = null;
    charlando = false;
    $('consulta').classList.remove('esperando');
    if (e === partida && !e.fin) ejecutar('preguntas', id);
}

// ═══════════════════ Acciones ═══════════════════

const icono = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONO_EQUIPO = {
    orina: icono('<path d="M7 3h10l-1 17H8zM7.500 10h9"/>'),
    rx: icono('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 6v12M8 9q4-2 8 0M8 12.500q4-2 8 0M8.500 16q3.500-2 7 0"/>'),
    criticos: icono('<path d="M3 12h4l2-6 4 12 2.500-6H21"/>'),
    via: icono('<path d="M8 3h8v8l-3 3h-2l-3-3zM12 14v7M8 7h8"/>'),
    laboratorio: icono('<path d="M8 3v13a3 3 0 0 0 6 0V3M6 3h10M8 10h6"/><path d="M19 12v6"/>'),
    eco: icono('<path d="M12 3L3 18q9 5 18 0zM7.500 14q4.500 2 9 0"/>'),
    tc: icono('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>'),
    ecg: icono('<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>')
};
const PESTANAS = [
    ['preguntas', 'Preguntar', icono('<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>')],
    ['exploracion', 'Explorar', icono('<path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v3a5 5 0 0 0 9 0v-2"/><circle cx="19" cy="11.500" r="2"/>')],
    ['pruebas', 'Pruebas', icono('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9"/>')],
    ['tratamientos', 'Tratar', icono('<rect x="2.500" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M9 9l6 6"/>')],
    ['cerrar', 'Decidir', icono('<path d="M6 4h12v17H6zM9 2h6v4H9zM9 13l2 2 4-4"/>')]
];

const ICONOS_PESTANA = Object.fromEntries(PESTANAS.map(([id, , svg]) => [id, svg]));

function pintarPestanas() {
    const p = senal(), aqui = p && (p.cerrar ? 'cerrar' : p.haz?.[0]);
    $('pestanas').replaceChildren(...PESTANAS.map(([id, nombre, svg]) =>
        el('button', {
            type: 'button', role: 'tab', 'aria-selected': String(id === pestana), className: id === aqui ? 'toca' : '',
            html: `${svg}<span>${nombre}</span>`,
            onclick: () => { if (charlando) return; e.marca = null; pestana = id; sonido.efecto('toque'); pintarPestanas(); pintarBandeja(); $('bandeja').scrollTop = 0; }
        })));
}

const hecha = (tipo, id) => e.registro.some((r) => r.tipo === tipo && r.id === id);

function filaAccion(tipo, a, nombre = a.nombre) {
    return el('button', { type: 'button', className: 'accion' + (hecha(tipo, a.id) ? ' hecha' : '') + (toca(tipo, a.id) ? ' toca' : ''), onclick: () => pulsar(tipo, a, nombre) },
        el('div', { className: 'que' }, el('span', { textContent: nombre }), queEs(tipo, a.id) && el('em', { textContent: queEs(tipo, a.id) })), el('small', { textContent: `${a.min} min` }));
}
const filaRama = (nombre, dentro, toca, onclick) => el('button', { type: 'button', className: 'accion rama' + (toca ? ' toca' : ''), onclick: () => { sonido.efecto('toque'); onclick(); pintarBandeja(); } },
    el('span', { textContent: nombre }), dentro && el('small', { textContent: dentro }));

function pintarBandeja() {
    const b = $('bandeja');
    b.scrollTop = 0;
    pintarPestanas();
    if (pestana === 'cerrar') { pintarCierre(b); return pintarGuia(); }
    const posibles = CATALOGO[pestana].filter((a) => viene(a, e.caso));
    if (pestana === 'preguntas') { pintarCharla(b, posibles); return pintarGuia(); }

    const acciones = posibles.filter(tengo);
    const faltan = [...new Set(posibles.filter((a) => !acciones.includes(a)).map((a) => EQUIPO[a.equipo].nombre))];
    const candado = faltan.length > 0 && !sencillo(progreso) && el('p', { className: 'candado' },
        el('i', { html: icono('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>') }),
        el('span', { textContent: `Todavía no tienes: ${faltan.join(', ')}. Se compran en tu sala, en ${mesaCon() === 'movil' ? 'el móvil' : 'el ordenador'}.` }));

    // Primero el grupo y luego la acción. Con cuatro o menos no hace falta
    const grupos = [...new Set(acciones.map((a) => a.grupo))];
    const abierto = grupos.includes(abiertas[pestana]) ? abiertas[pestana] : null;
    const ahi = (g) => acciones.some((a) => a.grupo === g && toca(pestana, a.id));
    const filas = acciones.length <= 4 ? acciones.map((a) => filaAccion(pestana, a))
        : !abierto ? grupos.map((g) => filaRama(g, dentroDe(g, acciones.map((a) => a.id)), ahi(g), () => { abiertas[pestana] = g; }))
            : [...acciones.filter((a) => a.grupo === abierto).map((a) => filaAccion(pestana, a)),
                filaRama('Volver', '', !ahi(abierto) && grupos.some(ahi), () => { abiertas[pestana] = null; })];
    filas.at(-1).classList.toggle('atras', !!abierto && acciones.length > 4);
    b.replaceChildren(...[abierto && acciones.length > 4 && el('h3', { textContent: abierto }), el('div', { className: 'lista' + (!abierto && acciones.length > 4 ? ' ramas' : '') }, ...filas), candado].filter(Boolean));
    pintarGuia();
}

/** Las preguntas no salen en lista: cada respuesta abre las que vienen después. */
function pintarCharla(b, posibles) {
    const hechas = e.registro.filter((r) => r.tipo === 'preguntas').map((r) => r.id);
    const haz = senal()?.haz;
    const pide = haz?.[0] === 'preguntas' ? haz[1] : null;
    const r = ramas({ hechas, posibles: posibles.map((a) => a.id), tema: tema === 'elegir' ? null : tema, pide, repetir: Array.isArray(e.caso.preguntas.motivo) });
    const acciones = r.preguntas.map((id) => posibles.find((a) => a.id === id));

    if (!acciones.length && !r.temas.length) {
        return b.replaceChildren(el('p', { className: 'resultado', textContent: 'Ya se lo has preguntado todo. Toca explorar, pedir pruebas o tratar.' }));
    }
    if (tema === 'elegir' || !acciones.length) {
        return b.replaceChildren(
            el('h3', { textContent: '¿De qué quieres hablar?' }),
            el('div', { className: 'lista' }, ...r.temas.map((t) => filaRama(t.nombre, '', t.preguntas.includes(pide), () => { tema = t.id; }))));
    }
    b.replaceChildren(el('div', { className: 'lista charla' },
        ...acciones.map((a) => filaAccion('preguntas', a, frase(a, hechas))),
        r.cambiar && filaRama('Cambiar de tema', '', false, () => { tema = 'elegir'; })));
}

async function pulsar(tipo, a, nombre) {
    if (ocupado || charlando || e.fin) return;
    sonido.efecto('toque');
    if (tipo === 'preguntas') return preguntar(a.id, nombre);
    if (!a.opciones) return ejecutar(tipo, a.id);

    const letras = 'ABCDEFGH';
    const mapa = a.mapa && el('div', { html:
        `<svg class="mapa" viewBox="40 170 240 150" role="img" aria-label="Tórax con los puntos marcados">${avatar(persona(), {}, { suelto: true })}${a.opciones.map((o, i) =>
            `<g><circle cx="${o.x}" cy="${o.y}" r="12" fill="#dc3a40" stroke="#fff" stroke-width="3"/><text x="${o.x}" y="${o.y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${letras[i]}</text></g>`).join('')}</svg>` });
    abrirHoja(
        el('h3', { textContent: a.pide }),
        el('p', { className: 'tiempo', textContent: `${a.nombre}, ${a.min} min` }),
        mapa,
        el('div', { className: 'lista' }, ...a.opciones.map((o, i) =>
            el('button', { type: 'button', className: 'accion' + (toca(tipo, a.id) && senal().haz[2] === o.id ? ' toca' : ''), onclick: () => { hoja.close(); ejecutar(tipo, a.id, o.id); } },
                a.mapa ? el('span', { className: 'letra', textContent: letras[i] }) : null,
                el('span', { textContent: o.nombre })))),
        el('button', { type: 'button', className: 'boton claro', textContent: 'Cancelar', onclick: () => hoja.close() })
    );
}

async function ejecutar(tipo, id, opcion = null) {
    if (ocupado || e.fin) return;
    const antesDe = contexto();          // la escena enseña cómo estaba
    const vidaAntes = e.vida, yaHechas = new Set(e.notas.keys());
    const r = hacer(e, tipo, id, opcion);
    const cumplida = e.caso.claves.find((k) => e.notas.has(k.id) && !yaHechas.has(k.id)), dato = !!cumplida;
    if (e.pista?.haz?.[0] === tipo && e.pista.haz[1] === id) e.pista = null;
    e.marca = null;
    pintarAnimo();

    if (tipo === 'preguntas') {
        const { quien, dice } = quienHabla(r.texto);
        tema = null;
        if (quien && e.caso.familiar) decir(dice, 'familiar');
        else decir(r.texto);
        pintarBandeja();
        if (dato) misionCumplida(cumplida);
        if (r.muerte) return muere();
        const partida = e, n = e.registro.length;
        if (r.queja) setTimeout(() => { if (e === partida && e.registro.length === n && !e.fin && !charlando) quejarse(r.queja); }, 1500 + r.texto.length * 35);
        return;
    }
    const exito = e.vida > vidaAntes;
    await escena(r.escena, r.titulo, { ...antesDe, opcion, exito });
    if (r.muerte) return muere();

    $('bocadillo').textContent = '';
    entraMedico(tipo === 'tratamientos' && exito ? 'alivio' : 'neutro');
    pintarPaciente();
    pintarBandeja();
    const sienta = tipo === 'tratamientos' && !dato && !exito && e.vida < vidaAntes - 2;
    if (tipo === 'tratamientos') sonido.efecto(exito ? 'bien' : sienta ? 'mal' : '');
    const n = e.registro.length;
    // Con retraso: si venía de elegir la zona, esa hoja aún se está cerrando
    setTimeout(() => hoja.addEventListener('close', () => {
        if (!e || e.fin || e.registro.length !== n) return;
        if (dato) misionCumplida(cumplida);
        if (r.queja) quejarse(r.queja);
    }, { once: true }), 50);
    abrirHoja(
        el('h3', { textContent: r.titulo }),
        el('p', { className: 'tiempo', textContent: `${r.minutos} min. Llevas ${r.minuto}.` }),
        r.imagen && el('figure', { html: imagen(r.imagen) }),
        el('p', { className: 'resultado', textContent: r.texto }),
        el('button', { type: 'button', className: 'boton', textContent: 'Seguir', autofocus: true, onclick: () => hoja.close() })
    );
}

/** Cuántas cosas importantes se llevan hechas. */
const claves = () => e.caso.claves.filter((k) => e.notas.has(k.id)).length;

/** Se arranca un papel de la libreta, con la misión ya tachada. */
function misionCumplida(k) {
    const c = $('clave');
    c.replaceChildren(el('small', { textContent: `Misión cumplida: ${claves()} de ${e.caso.claves.length}` }), el('s', { textContent: k.texto }));
    $('librito').classList.remove('salta');
    void $('librito').offsetWidth;
    $('librito').classList.add('salta');
    c.hidden = false;
    c.classList.remove('sale');
    void c.offsetWidth;
    c.classList.add('sale');
    sonido.efecto('clave');
}

function quejarse(texto) {
    const f = !!e.caso.familiar;
    if (!f && ['grave', 'dormido'].includes(apariencia(e).expresion)) return;
    decir(texto, f ? 'familiar' : 'paciente');
    sonido.efecto('mal');
}

async function escena(tipo, titulo, ctx = contexto()) {
    ocupado = true;
    // Lo que pasa en la cama se ve en la cama; las idas y venidas, a toda pantalla
    const enBox = !$('consulta').hidden && !['morgue', 'traslado', 'alta', 'ingreso', 'llegada', 'desplome', 'ataud', 'operado', 'seLoLleva'].includes(tipo);
    const b = document.querySelector('.box');
    capa.style.cssText = enBox ? `right:auto;bottom:auto;width:${b.offsetWidth}px;height:${b.offsetHeight}px` : '';
    $('consulta').classList.toggle('esperando', enBox);
    try { await representar(capa, tipo, ctx, { titulo, alEmpezar: sonido.efecto, velocidad: velocidad(), medico: avatar(medico(), { expresion: 'alivio' }) }); }
    finally { ocupado = false; $('consulta').classList.remove('esperando'); }
}

function abrirHoja(...hijos) {
    hoja.className = 'hoja';
    hoja.replaceChildren(el('div', { className: 'hoja-dentro' }, ...hijos));
    if (!hoja.open) hoja.showModal();
    hoja.scrollTop = 0;
}
hoja.addEventListener('click', (ev) => { if (ev.target === hoja) hoja.close(); });

$('btnHistoria').addEventListener('click', verHistoria);
function verHistoria() {
    abrirHoja(
        el('h3', { textContent: 'Historia clínica' }),
        e.registro.length
            ? el('ul', { className: 'historia' }, ...e.registro.map((r) =>
                el('li', {}, el('time', { textContent: `${r.minuto} min` }),
                    el('div', {}, el('b', { textContent: r.titulo }), r.texto))))
            : el('p', { className: 'resultado', textContent: 'Todavía no has hecho nada. Aquí irá quedando todo.' }),
        el('button', { type: 'button', className: 'boton', textContent: 'Volver', onclick: () => hoja.close() })
    );
}

// ═══════════════════ Cerrar el caso ═══════════════════

function pintarCierre(b) {
    const buenas = senal()?.cerrar || [];
    const grupo = (nombre, lista) => el('div', { className: 'lista' }, ...lista.map((o) =>
        el('label', { className: 'accion opcion' + (buenas.includes(o.id) ? ' toca' : '') },
            el('input', { type: 'radio', name: nombre, value: o.id, checked: elegido[nombre] === o.id,
                onchange: () => { elegido[nombre] = o.id; pintarLibreta(); boton.disabled = !(elegido.diagnostico && elegido.destino); } }),
            el('span', { textContent: o.nombre }))));
    // Por orden alfabético: en el fichero del caso el bueno va el primero
    const diagnosticos = [...e.caso.diagnosticos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    const boton = el('button', { type: 'button', className: 'boton', textContent: 'Cerrar el caso', disabled: !(elegido.diagnostico && elegido.destino), onclick: () => cerrarCaso() });
    b.replaceChildren(
        el('h3', { textContent: '¿Qué tiene?' }), grupo('diagnostico', diagnosticos),
        el('h3', { textContent: '¿Adónde va?' }), grupo('destino', CATALOGO.destinos),
        boton,
        ...(guiando ? [] : [el('button', { type: 'button', className: 'saltar', textContent: 'Saltar paciente', onclick: pedirSaltar })])
    );
}

/** A quirófano no se manda a nadie sin decir qué hay que operar. */
function pedirZona() {
    const puesta = senal()?.cerrar && !e.marca ? zonaBuena(e.caso) : null;
    abrirHoja(
        el('h3', { textContent: '¿Qué le operan?' }),
        el('p', { className: 'resultado', textContent: 'Piénsalo bien: una operación no se deshace.' }),
        el('div', { className: 'lista' }, ...ZONAS.map((z) => el('button', { type: 'button', className: 'accion' + (z.id === puesta ? ' toca' : ''), onclick: () => { hoja.close(); cerrarCaso(z.id); } }, el('span', { textContent: z.nombre })))),
        el('button', { type: 'button', className: 'boton claro', textContent: 'Cancelar', onclick: () => hoja.close() })
    );
}

async function cerrarCaso(zona = null) {
    if (ocupado) return;
    if (elegido.destino === 'quirofano' && !zona) return pedirZona();
    const d = buscarAccion('destinos', elegido.destino);
    const ctx = contexto({ letrero: { planta: 'PLANTA', uci: 'UCI', observacion: 'OBSERV.', quirofano: 'QUIRÓFANO', hemodinamica: 'HEMODIN.' }[d.id] });
    cerrar(e, elegido.diagnostico, elegido.destino, zona);
    parar();
    if (e.desenlace) {
        await escena(d.escena, d.nombre, ctx);
        return muere();
    }
    await escena(d.escena, d.nombre, ctx);
    fichaFinal();
}

/** Los niños y la gente protegida no van a la morgue ni en broma: se trasladan a otro hospital. */
function pedirSaltar() {
    const fuera = protegido(e.caso);
    abrirHoja(
        el('h3', { textContent: `¿Saltar a ${e.caso.nombre}?` }),
        el('p', { className: 'resultado', textContent: fuera
            ? 'Se irá a otro hospital y perderás 50 de reputación.'
            : 'Se echará una siesta y acabará en la morgue. Perderás 50 de reputación.' }),
        el('button', { type: 'button', className: 'boton peligro', textContent: 'Saltar paciente', onclick: async () => {
            hoja.close();
            const ctx = contexto();
            saltar(e);
            parar();
            await escena(fuera ? 'traslado' : 'morgue', fuera ? 'A otro hospital' : 'Una siestecita…', ctx);
            apuntar(progreso, e.caso, 'saltado', 0, 0);
            guardar();
            proximo = null;
            sala();
        } }),
        el('button', { type: 'button', className: 'boton claro', textContent: 'Seguir atendiendo', onclick: () => hoja.close() })
    );
}

/** Lo que grita quien acompaña, o lo que se ve si ha venido solo. */
const SE_DICE = {
    desplome: ['¡¿Pero qué le has dado?!', 'se desploma'],
    ataud: ['¡Ay, ay, ay! ¡¿Qué has hecho?!', 'se queda en el sitio'],
    operado: ['¡¿Quién os ha dicho que le operaseis de eso?!', 'se despierta con una cicatriz que no necesitaba'],
    seLoLleva: ['¡Eso a los niños no se les da! ¡Nos vamos!', 'se va'],
    vuelve: ['', 'vuelve en ambulancia unas horas después']
};
async function desenlace() {
    const { tipo, zona } = e.desenlace, [grita, pasa] = SE_DICE[tipo], f = e.caso.familiar, partida = e;
    const titulo = f && grita ? `${f.nombre}: «${grita}»` : `${e.caso.nombre} ${pasa}`;
    // El grito llega cuando asoma, no antes
    if (velocidad() && grita) setTimeout(() => { if (e === partida && ocupado) sonido.voz(grita, f ? { ...f.avatar, nombre: f.nombre } : e.caso, tipo === 'ataud' ? 'susto' : 'enfado'); }, (tipo === 'operado' ? 4400 : tipo === 'seLoLleva' ? 300 : 1900) * velocidad());
    await escena(tipo === 'vuelve' ? 'llegada' : tipo, titulo, contexto({ zona }));
    sonido.callar();
}

async function muere() {
    pintarPaciente();
    parar();
    if (e.desenlace) await desenlace();
    else if (e.fin === 'enfado') {
        const quien = e.caso.familiar ? e.caso.familiar.nombre : e.caso.nombre;
        await escena(estado(e) === 'estable' ? 'alta' : 'traslado', `${quien} ha pedido otro médico`, contexto());
    } else if (e.fin === 'relevo') await escena('traslado', 'Se lo llevan a otro hospital', contexto());
    else await escena('parada', `${e.caso.nombre} ha entrado en parada`, contexto());
    fichaFinal();
}

// ═══════════════════ Ficha final ═══════════════════

const ESTRELLA = (llena) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.400l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.9z" fill="${llena ? '#ffc233' : '#fff'}" stroke="${llena ? '#e09a00' : '#a9bac3'}" stroke-width="2" stroke-linejoin="round"/></svg>`;
const SI = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#2b9a57"/><path d="M6.500 12.500l3.500 3.500 7.500-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const NO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#e5383b"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
const FALTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#fff" stroke="#55666f" stroke-width="2.500" stroke-dasharray="4 3"/></svg>';

function fichaFinal() {
    const c = e.caso, p = puntuar(e);
    const muerto = e.fin !== 'cerrado';
    const antes = { pendiente: progreso.pendientes.includes(c.id), curado: progreso.resueltos.includes(c.id), tiritas: tiritas(), rango: rango(progreso, todos()), hoy: hoy(progreso), reputacion: progreso.reputacion };
    const sube = apuntar(progreso, c, e.fin, p.puntos, p.estrellas);
    const nuevas = medallasNuevas(progreso, { caso: c, fin: e.fin, puntos: p.puntos, estrellas: p.estrellas, antes: antes.pendiente, ayuda: !!e.llamadas, guiado: guiando, hora: new Date().getHours(), casos: todos() });
    progreso.extra += extraPor({ repetido: antes.curado && e.fin === 'cerrado' && p.estrellas >= 1 && !sube, objetivo: !antes.hoy.hecho && hoy(progreso).hecho });
    progreso.rango = rango(progreso, todos()).n;
    guardar();
    proximo = null;
    const nombreDe = (id) => c.diagnosticos.find((d) => d.id === id)?.nombre;
    const acierta = e.diagnostico === c.diagnostico;
    const TITULOS = { desplome: 'acaba en críticos por tu culpa', ataud: 'no ha salido de esta', operado: 'tiene una cicatriz que no necesitaba', seLoLleva: 'se va a otro hospital', vuelve: 'ha vuelto mucho peor' };
    const titulo = e.desenlace ? `${c.nombre} ${TITULOS[e.desenlace.tipo]}` : e.fin === 'enfado' ? `${c.nombre} se va con otro médico` : e.fin === 'muerte' ? `${c.nombre} ha muerto` : muerto ? `Otro hospital se encarga de ${c.nombre}` : !e.destinoBien ? `${c.nombre} sigue en peligro` : p.estrellas === 3 ? `${c.nombre} se recupera` : `${c.nombre} sale adelante`;
    const lista = (svg, textos) => el('ul', { className: 'puntosLista' }, ...textos.map((t) =>
        el('li', {}, el('span', { html: svg }), el('span', { textContent: t }))));
    const veces = (n) => (n.veces > 1 ? `${n.texto} (${n.veces} veces)` : n.texto);
    const bloque = (titulo, svg, textos) => (textos.length ? [el('h3', { textContent: titulo }), lista(svg, textos)] : []);

    const resolucion = muerto ? [] : [
        el('h3', { textContent: 'Tu decisión' }),
        el('ul', { className: 'puntosLista' },
            el('li', {}, el('span', { html: acierta ? SI : NO }), el('span', { textContent: acierta
                ? `Diagnóstico correcto: ${nombreDe(c.diagnostico).toLowerCase()}.`
                : `Dijiste ${nombreDe(e.diagnostico).toLowerCase()}. Era ${nombreDe(c.diagnostico).toLowerCase()}.` })),
            el('li', {}, el('span', { html: e.destinoBien ? SI : NO }), el('span', { textContent: e.destinoTexto })))
    ];
    const MAX = { actuacion: 500, diagnostico: 200, destino: 100, rapidez: 100, salud: 100 };
    const NOMBRE = { actuacion: 'Actuación', diagnostico: 'Diagnóstico', destino: 'Destino', rapidez: 'Rapidez', salud: 'Paciente' };

    const boton = (texto, onclick, clase = '') => el('button', { type: 'button', className: `boton ${clase}`, textContent: texto, onclick });
    const sigue = mesa.atascado() ? ['Mejorar tu clínica', () => { sala(); mesa.ordenador('clinica'); }] : ['Siguiente paciente', () => llega(quienEspera())];
    const salidas = el('div', { className: 'botones' },
        ...(muerto ? [boton('Reintentar', () => llega(c)), boton(...sigue, 'claro')]
            : [boton(...sigue), boton('Repetir este paciente', () => llega(c), 'claro')]),
        boton('Volver a tu sala', sala, 'claro'));
    const SALVADO = { desplome: 'En críticos le salvan.', vuelve: 'Esta vez sí que ingresa.', seLoLleva: 'Pierdes 50 puntos de reputación.' };
    const porque = e.desenlace ? [e.desenlace.motivo, SALVADO[e.desenlace.tipo]].filter(Boolean).join(' ') : { muerte: `Se paró a los ${e.minuto} minutos.`, relevo: 'Empeoró tanto que hubo que pedir ayuda.', enfado: 'Se cansó de pruebas, medicinas y preguntas que no hacían falta. Pierdes 50 puntos de reputación.' }[e.fin];

    $('final').replaceChildren(
        el('header', { className: 'final-cab' + (muerto ? ' perdido' : '') },
            el('div', { style: 'flex:0 0 auto;padding:0;align-self:flex-end', html: avatar(persona(), aspecto()) }),
            el('div', {},
                muerto && el('p', { className: 'has-perdido', textContent: 'Has perdido' }),
                el('h2', { textContent: titulo }),
                el('div', { className: 'estrellas', role: 'img', 'aria-label': `${p.estrellas} de 3 estrellas`, html: [1, 2, 3].map((i) => ESTRELLA(i <= p.estrellas)).join('') }),
                muerto ? el('p', { textContent: porque }) : el('p', { className: 'puntos' }, el('span', { textContent: `${p.puntos} puntos` }), el('small', { textContent: `Nota ${sobreDiez(p.puntos)}` }))),
            el('div', { className: 'final-medico', html: avatar(medico(), { expresion: p.estrellas >= 2 ? 'alivio' : 'neutro' }, { texto: 'Tu médico' }) })),
        el('div', { className: 'final-cuerpo' },
            !sencillo(progreso) && premios(antes, sube, nuevas, muerto),
            ...(muerto ? [salidas, el('h3', { textContent: 'Qué tenía' }), el('p', { textContent: `${nombreDe(c.diagnostico)}.` })] : resolucion),
            ...bloque('Bien hecho', SI, p.bien.map((k) => k.texto)),
            ...bloque('Lo que le perjudicó', NO, p.errores.filter((n) => n.tipo === 'mal').map(veces)),
            ...bloque('Te faltó', FALTA, p.faltan.map((k) => k.texto)),
            ...bloque('A tener en cuenta', FALTA, p.regulares.map(veces)),
            el('h3', { textContent: 'Por qué' }),
            ...c.explicacion.map((t) => el('p', { textContent: t })),
            ...(muerto ? [] : [
                el('h3', { textContent: 'Puntos' }),
                el('dl', { className: 'partes' }, ...Object.keys(MAX).map((k) =>
                    el('div', {}, el('dt', { textContent: NOMBRE[k] }), el('i', { style: `--v:${p.partes[k] / MAX[k] * 100}%` }), el('dd', { textContent: `${p.partes[k]}/${MAX[k]}` }))),
                    p.partes.errores < 0 && el('div', { className: 'resta' }, el('dt', { textContent: 'Errores' }), el('i', { style: `--v:${Math.min(100, -p.partes.errores / 5)}%` }), el('dd', { textContent: `−${-p.partes.errores}` })),
                    p.partes.ayuda < 0 && el('div', { className: 'resta' }, el('dt', { textContent: 'Pistas' }), el('i', { style: `--v:${Math.min(100, -p.partes.ayuda / 10)}%` }), el('dd', { textContent: `−${-p.partes.ayuda}` }))),
                p.pistas > 0 && el('p', { className: 'nota-baja', textContent: p.pistas > c.claves.length ? 'El doctor Botiz te ha dicho todos los pasos: la nota es suya.' : `Has pedido ${p.pistas === 1 ? 'una pista' : `${p.pistas} pistas`} al doctor Botiz.` }),
                !acierta && el('p', { className: 'nota-baja', textContent: 'Sin acertar lo que tenía, la actuación cuenta la mitad.' })].filter(Boolean)),
            el('h3', { textContent: 'Para repasar' }),
            el('div', { className: 'fuentes' }, ...c.fuentes.map((f) => el('div', {}, el('a', { href: f.url, target: '_blank', rel: 'noopener', textContent: f.nombre })))),
            !muerto && salidas)
    );
    ver('final');
    if (muerto) sonido.efecto('perder');
    else contar(p);
    const ahora = rango(progreso, todos());
    if (ahora.n > antes.rango.n && !sencillo(progreso)) setTimeout(() => { if (!$('final').hidden && !hoja.open) ascender(ahora); }, quieto() ? 200 : 2200);
}

/** Lo que te llevas: puntos, racha, objetivo del día y medallas. */
function premios(antes, sube, nuevas, muerto) {
    const r = rango(progreso, todos()), d = hoy(progreso), gana = tiritas() - antes.tiritas;
    const cambio = progreso.reputacion - antes.reputacion;
    const linea = (texto, dato) => el('li', {}, el('span', { textContent: texto }), el('b', { textContent: dato }));
    return el('section', { className: 'premios' },
        el('div', { className: 'placa-medico' }, el('span', { textContent: r.nombre }), mesa.barra(r.parte),
            el('small', { textContent: r.falta || 'Lo más alto que se puede llegar' })),
        el('ul', {},
            linea('Reputación', cambio > 0 ? `+${cambio}` : cambio < 0 ? `−${-cambio}` : sube === 0 && !muerto ? 'Igual: no superas tu mejor nota' : 'Igual'),
            gana > 0 && el('li', {}, el('span', { textContent: 'Tiritas' }), el('b', { className: 'monedas', html: `${TIRITA}+${gana}` })),
            progreso.racha > 1 && linea('Curados seguidos', progreso.racha),
            linea('Objetivo de hoy', d.hecho ? (antes.hoy.hecho ? 'Hecho' : '¡Conseguido!') : `${d.n} de ${OBJETIVO}`)),
        nuevas.length > 0 && el('ul', { className: 'medallas nuevas' }, ...nuevas.map((m) => mesa.medalla(m, true))));
}

/** La nota sube contando y las estrellas caen una a una. */
function contar(p) {
    const caja = $('final').querySelector('.puntos span'), estrellas = [...$('final').querySelectorAll('.estrellas svg')];
    if (quieto()) return sonido.efecto(p.estrellas >= 2 ? 'bien' : 'mal');
    const t0 = performance.now(), dura = 1100;
    const paso = (t) => {
        const f = Math.min(1, Math.max(0, t - t0) / dura);   // el primer cuadro puede ir con la hora de antes
        caja.textContent = `${Math.round(p.puntos * (1 - (1 - f) ** 3))} puntos`;
        if (f < 1 && caja.isConnected) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
    estrellas.slice(0, p.estrellas).forEach((s, i) => {
        s.style.animation = `estrella .5s ${0.5 + i * 0.35}s cubic-bezier(.3, 1.8, .5, 1) backwards`;
        setTimeout(() => { if (s.isConnected) sonido.efecto(`estrella${i + 1}`); }, 500 + i * 350);
    });
    if (!p.estrellas) sonido.efecto('mal');
    if (p.estrellas === 3) setTimeout(confeti, 1400);
}

function confeti() {
    if (quieto()) return;
    const c = el('div', { className: 'confeti', 'aria-hidden': 'true', html: Array.from({ length: 44 }, (_, i) =>
        `<i style="left:${Math.random() * 100}%;background:${['#2fb9e6', '#ffc233', '#dc3a40', '#2b9a57', '#7d63b8'][i % 5]};animation-delay:${Math.random() * 0.6}s;--x:${Math.round(Math.random() * 120 - 60)}px;--g:${Math.round(Math.random() * 900)}deg"></i>`).join('') });
    (hoja.open ? hoja : $('app')).append(c);
    setTimeout(() => c.remove(), 3800);
}

function ascender(r) {
    abrirHoja(
        el('div', { className: 'ascenso' },
            el('p', { textContent: 'Te ascienden a' }),
            el('h3', { textContent: r.nombre }),
            el('div', { className: 'medico-foto', html: avatar(medico(), { expresion: 'alivio' }, { texto: 'Tu médico' }) })),
        el('button', { type: 'button', className: 'boton', textContent: 'Seguir', onclick: () => hoja.close() })
    );
    sonido.efecto('ascenso');
    confeti();
}

document.addEventListener('visibilitychange', () => {
    sonido.dormir(document.hidden);
    if (document.hidden) parar();
    else if (e && !e.fin && !$('consulta').hidden) arrancar();
});

// ═══════════════════ Cuenta y arranque ═══════════════════

const cartas = correo({ el, abrirHoja, hoja, alCambiar: pintarGlobo, verPerfil });
const cuentas = acceso({ el, abrirHoja, hoja, alCambiar: () => { sala(); recibir(); }, verPerfil, miPerfil });

/** Lo que espera a quien acaba de entrar, de una en una cosa. */
function recibir() {
    if (!puedeJugar()) return cuentas.abrir();
    if (!cuenta?.alDia) return hoja.close();
    if (!cuenta.nombre) return cuentas.pedirNombre();
    if (hayPartidaSuelta()) return cuentas.ofrecerSuelta();
    // A quien aún no ha visto a nadie, la carta que tenga sin leer se le abre sola
    const tarjeta = buzon.cartas.find((x) => !x.leida && (x.especial || !progreso.resueltos.length));
    if (tarjeta) return cartas.abrir(tarjeta);
    hoja.close();
}
const menu = panel({
    el, abrirHoja, hoja, conCuenta: () => !!cuenta, jugando: puedeJugar, abrirCuenta: () => (muestra ? laPrueba() : cuentas.abrir()), salir: sala, alCambiarMesa: () => { if (!$('despacho').hidden) sala(); },
    reiniciar: async () => { await reiniciar(); proximo = null; sala(); },
    modo: { puede: () => propio.casos.length > 0, avanzado: () => !sencillo(progreso), poner: (si) => { cambiarModo(si); } }
});
$('btnAjustes').addEventListener('click', () => { sonido.despertar(); menu.abrir(); });
$('btnPausa').addEventListener('click', () => { if (!ocupado) menu.abrir(true); });
$('btnCuenta').addEventListener('click', () => (muestra ? laPrueba() : cuentas.abrir()));
/** Sin cuenta, la sala se ve pero no se toca: todo lleva a entrar. */
$('despacho').addEventListener('click', (ev) => {
    if (puedeJugar() || !ev.target.closest('button') || ev.target.closest('#btnAjustes, #btnCuenta')) return;
    ev.stopPropagation();
    sonido.despertar();
    sonido.efecto('toque');
    cuentas.abrir();
}, true);
function laPrueba(texto = 'Nada de lo que hagas aquí se guarda en su cuenta ni sale en el ranking.') {
    abrirHoja(
        el('h3', { textContent: `Partida de prueba de ${muestra}` }),
        el('p', { className: 'resultado', textContent: texto }),
        el('a', { className: 'boton', href: `prueba/#${JSON.parse(localStorage.getItem('guardia.muestra')).llave}`, textContent: 'Empezar de cero o cambiar de persona' }),
        el('button', { type: 'button', className: 'boton claro', textContent: 'Seguir', onclick: () => hoja.close() })
    );
}
$('btnRanking').addEventListener('click', cuentas.ranking);
$('btnCompaneras').addEventListener('click', cartas.gente);
$('btnCorreo').addEventListener('click', () => { sonido.efecto('toque'); if (cuenta) cartas.buzon(); else if (muestra) laPrueba('Aquí verá tus cartas y las de sus amistades. En la prueba no hay correo, porque no hay cuenta.'); else cuentas.abrir('Para mandar cartas hace falta una cuenta: así sabemos a quién llevárselas.'); });

try {
    const aviso = await abrir();
    sala();
    if (aviso && !puedeJugar()) cuentas.abrir(aviso);
    else recibir();
} catch (err) {
    sala();
    cuentas.abrir(err.message);
}
$('btnEmpezar').disabled = false;
