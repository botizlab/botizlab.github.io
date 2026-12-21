/**
 * La página de un regalo. La dirección trae detrás de la almohadilla
 * `<id>.<llave>`: con la llave se lee para quién es, y con la contraseña, la
 * carta. Sin las dos cosas, lo que hay publicado no se puede leer.
 */
import { abrirCofre } from '../guardia/js/cofre.js';
import { avatar } from '../guardia/js/avatar.js';
import { BOTIZ } from '../guardia/js/botiz.js';
import * as sonido from '../guardia/js/sonido.js';
import { pintarFondo, CAJA, ALTAVOZ, nevar } from './dibujos.js';
import { caja as cajita } from './musica.js';
import { contar, enStories, confeti, paseDeGuardia, recuerdo } from './historia.js?v=8';

const $ = (id) => document.getElementById(id);
const ms = (n) => new Promise((r) => setTimeout(r, n));
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const [id, llave] = location.hash.slice(1).split('.');
const deTexto = (t) => Uint8Array.from(atob(t), (x) => x.charCodeAt(0));
/** Solo la cabeza, para ponerla al lado de lo que dice. */
const CARA = (a) => avatar(GORRO(a), { expresion: 'alivio' }).replace('viewBox="0 0 320 400"', 'viewBox="62 8 196 196"');
const GORRO = (a) => ({ ...a, medico: { ...a.medico, gorro: 'navidad' } });

$('fondo').innerHTML = pintarFondo();
$('caja').innerHTML = CAJA;
$('musica').innerHTML = ALTAVOZ;
nevar($('nieve'), quieto);
const musica = cajita();

let fuera = null;
async function cargar() {
    if (!/^[\w-]{4,20}$/.test(id) || !llave) return 'Este enlace no está entero. Escanea otra vez el código que venía con el regalo.';
    let r;
    try { r = await fetch(`${id}.bin`, { cache: 'no-cache' }); } catch { return 'No hay conexión. Prueba otra vez en un momento.'; }
    fuera = r.ok ? await abrirCofre(await r.arrayBuffer(), llave) : null;
    return fuera ? '' : 'Este regalo aún no está listo, o el código no se ha leído bien.';
}
const problema = await cargar();
$('hola').textContent = problema ? 'Vaya' : `Hola, ${fuera.nombre}`;
$('sub').textContent = problema || 'Carlos te ha dejado algo aquí dentro.';
$('form').hidden = !!problema;
if (fuera) {
    document.title = `Un regalo para ${fuera.nombre}`;
    $('pista').hidden = !fuera.pista;
}

$('pista').addEventListener('click', () => { $('fallo').textContent = ''; $('pista').replaceWith(Object.assign(document.createElement('p'), { textContent: `Pista: ${fuera.pista}`, className: 'la-pista' })); });

$('form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if ($('abrir').disabled) return;
    $('fallo').textContent = '';
    if (!$('clave').value.trim()) { $('fallo').textContent = 'Escribe la contraseña.'; return; }
    sonido.despertar();
    musica.despertar();
    $('abrir').disabled = true;
    $('abrir').textContent = '…';
    const carta = await abrirCofre(deTexto(fuera.dentro), llave, $('clave').value);
    $('abrir').disabled = false;
    $('abrir').textContent = 'Abrir';
    if (carta) { await alaPantalla(); return abrir(carta); }
    $('fallo').textContent = 'Esa no es. El lazo no se mueve.';
    musica.no();
    $('caja').classList.remove('mal');
    void $('caja').offsetWidth;
    $('caja').classList.add('mal');
    $('clave').select();
});

/*
 * Antes de empezar, a pantalla completa: un botón que hay que tocar (el navegador
 * solo deja ponerla al tocar algo). Si a mitad se sale, vuelve a pedirla. El
 * iPhone no deja a una página ponerse a pantalla completa: ahí el botón solo empieza.
 */
const raiz = document.documentElement;
const puedeLlena = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const enLlena = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function ponerLlena() {
    // Si el navegador ni la pone ni dice que no, a los dos segundos se sigue igual
    try { return Promise.race([Promise.resolve((raiz.requestFullscreen || raiz.webkitRequestFullscreen).call(raiz, { navigationUI: 'hide' })).catch(() => {}), ms(2000)]); }
    catch { return Promise.resolve(); }
}
const ICONO_LLENA = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 18V6h12M30 6h12v12M42 30v12H30M18 42H6V30" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let capa = null, empezado = false;
function alaPantalla(volver = false) {
    if (capa) return Promise.resolve();
    const llena = puedeLlena();
    capa = Object.assign(document.createElement('div'), { className: 'llena' });
    capa.setAttribute('role', 'dialog');
    capa.setAttribute('aria-modal', 'true');
    const titulo = Object.assign(document.createElement('h2'), {
        textContent: !llena ? 'Sube el volumen y empezamos' : volver ? 'Vuelve a pantalla completa para seguir' : 'Antes de empezar, ponlo a pantalla completa'
    });
    capa.setAttribute('aria-label', titulo.textContent);
    const boton = Object.assign(document.createElement('button'), { type: 'button', className: 'boton' });
    boton.innerHTML = llena ? ICONO_LLENA : '';
    boton.append(llena ? (volver ? 'Volver a pantalla completa' : 'Pantalla completa') : 'Empezar');
    capa.append(titulo, boton);
    document.body.append(capa);
    boton.focus();
    return new Promise((listo) => boton.addEventListener('click', async () => {
        if (llena) await ponerLlena();
        capa.remove();
        capa = null;
        empezado = true;
        listo();
    }, { once: true }));
}
for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, () => {
    if (!empezado || enLlena()) return;
    for (const v of document.querySelectorAll('video')) v.pause();
    alaPantalla(true);
});

async function abrir(carta) {
    $('clave').blur();
    $('form').hidden = true;
    $('sub').textContent = '';
    $('musica').hidden = false;
    musica.abrir();
    if (!quieto) {
        $('caja').classList.add('abre');
        await ms(1500);
        const b = document.createElement('i');
        b.className = 'blanco';
        document.body.append(b);
        b.addEventListener('animationend', () => b.remove());
        await ms(720);
    }
    // La luz de los personajes está en la página del juego
    try {
        const juego = new DOMParser().parseFromString(await (await fetch('/guardia/')).text(), 'text/html');
        document.body.prepend(document.importNode(juego.querySelector('body > svg'), true));
    } catch { /* sin volumen, pero se ven */ }
    $('pareja').innerHTML = avatar(GORRO(BOTIZ), { expresion: 'alivio' }) + (carta.medico ? avatar(GORRO(carta.medico), { expresion: 'alivio' }) : '');
    $('titulo').textContent = carta.titulo || `Para ${fuera.nombre}`;
    $('firma').textContent = carta.firma || 'Carlos';
    $('textoJuego').textContent = carta.juego || '';
    if (carta.historia) return contarla(carta);
    const parrafos = carta.mensaje.map((t) => Object.assign(document.createElement('p'), { textContent: t }));
    $('mensaje').replaceChildren(...parrafos);
    $('juego').hidden = !carta.juego;
    $('cerrado').hidden = true;
    $('abierto').hidden = false;
    scrollTo(0, 0);
    $('carta').focus({ preventScroll: true });
    musica.fondo();
    leer([...parrafos, $('firma'), $('juego')]);
}

const CUENTA = 850;   // ms por número de la cuenta atrás (el css usa lo mismo)

/** Una pizarra de clase de fondo, con dibujos de tiza. */
function pizarra() {
    const p = document.createElement('div');
    p.className = 'pizarra';
    p.setAttribute('aria-hidden', 'true');
    p.innerHTML = `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
<text x="26" y="70" transform="rotate(-8 26 70)" class="tiza">classmate</text>
<text x="210" y="760" transform="rotate(-5 210 760)" class="tiza">5, 4, 3, 2, 1...</text>
<path d="M330 60 l-28 44 h16 l-24 38 h18 l-26 40 h88 l-26 -40 h18 l-24 -38 h16 z M330 182 v16"/><path d="M330 44 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z"/>
<g transform="translate(52 560)"><ellipse cx="0" cy="0" rx="24" ry="32"/><ellipse cx="0" cy="8" rx="14" ry="20"/><circle cx="-7" cy="-14" r="1.5"/><circle cx="7" cy="-14" r="1.5"/><path d="M-5 -6 l5 5 5 -5z M-14 -26 q14 -26 30 -12 l6 -4 M-16 -24 h30"/><circle cx="23" cy="-40" r="4"/><path d="M-10 32 l-6 6 M10 32 l6 6"/></g>
<g transform="translate(345 470)"><circle r="28"/><path d="M-28 0 q28 -14 56 0 M-8 -27 q20 22 2 54 M10 -26 q-26 14 -18 50"/></g>
<path d="M80 300 l2 6 6 0 -5 4 2 6 -5 -4 -5 4 2 -6 -5 -4 6 0z M300 330 l1.5 4 4 0 -3 3 1 4 -3.5 -2.5 -3.5 2.5 1 -4 -3 -3 4 0z M120 690 l1.5 4 4 0 -3 3 1 4 -3.5 -2.5 -3.5 2.5 1 -4 -3 -3 4 0z"/>
</g></svg>`;
    return p;
}

/** Un gimnasio de noche, con mancuernas de adorno y letreros de neón. */
function gimnasio(letreros = []) {
    const p = document.createElement('div');
    p.className = 'gimnasio';
    p.setAttribute('aria-hidden', 'true');
    const pesa = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 -${y} V-14" stroke="#c9b27a" stroke-width="1.5"/><rect x="-22" y="-8" width="6" height="16" rx="2" fill="#5b6b78"/><rect x="-16" y="-12" width="7" height="24" rx="2" fill="${c}"/><rect x="-9" y="-2.5" width="18" height="5" fill="#b8c2ca"/><rect x="9" y="-12" width="7" height="24" rx="2" fill="${c}"/><rect x="16" y="-8" width="6" height="16" rx="2" fill="#5b6b78"/><path d="M0 -10 l-7 -6 v8z M0 -10 l7 -6 v8z" fill="#f2b705"/></g>`;
    p.innerHTML = `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
<defs><filter id="neon" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<path d="M-10 12 Q100 40 200 14 T410 16" fill="none" stroke="#2b9a57" stroke-width="5" stroke-linecap="round"/>
${pesa(48, 70, '#d8343f')}${pesa(140, 104, '#2b9a57')}${pesa(262, 86, '#d8343f')}${pesa(352, 120, '#2b9a57')}
<g filter="url(#neon)" font-family="Patrick Hand, sans-serif" font-size="44" text-anchor="middle"><text x="110" y="700" fill="#ff7ab6" transform="rotate(-6 110 700)" class="neon"></text><text x="290" y="760" fill="#6fdcff" transform="rotate(-6 290 760)" class="neon dos"></text></g>
<g transform="translate(340 560)" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3"><circle r="26"/><path d="M0 -26 v-8 M-6 -36 h12 M0 0 l10 -12"/></g>
<g transform="translate(46 500)" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="3"><path d="M-12 -14 a12 12 0 0 1 24 0"/><path d="M-20 0 a20 18 0 1 0 40 0 a20 18 0 1 0 -40 0"/><path d="M-22 -16 q8 -26 30 -18 l2 10z" fill="rgba(216,52,63,.5)"/></g>
</svg>`;
    // Los letreros vienen dentro del regalo cifrado, no en el código
    p.querySelectorAll('.neon').forEach((t, i) => { t.textContent = letreros[i] || ''; });
    return p;
}

const FONDOS = { cuaderno: pizarra, gym: gimnasio };

/** En vez de una carta, la historia del chat en stories: portada, hojas y, al final, el juego. */
function contarla(carta) {
    const portada = document.createElement('section'), titulo = $('titulo'), firma = $('firma');
    portada.className = 'portada';
    if (carta.tema) document.body.classList.add(`tema-${carta.tema}`);
    if (FONDOS[carta.tema]) document.body.prepend(FONDOS[carta.tema](carta.letreros));
    titulo.textContent = carta.titulo || `¡Feliz Navidad, ${fuera.nombre}!`;
    firma.textContent = carta.firma || 'Carlos';
    portada.append($('pareja'), titulo);
    const hojas = contar(carta.historia, { C: CARA(BOTIZ), X: CARA(carta.medico) }, { C: 'Carlos', X: fuera.nombre });
    hojas.at(-1).append(firma);
    const pase = carta.juego ? [paseDeGuardia({ texto: carta.juego, acceso: carta.acceso, cara: CARA(carta.medico), nombre: fuera.nombre, caja: CAJA, enlace: '/guardia/', cuenta: carta.cuenta })] : [];
    $('cerrado').hidden = true;
    $('abierto').hidden = true;
    const intro = carta.intro ? [recuerdo({ ...carta.intro, titulo: 'Navidad 2025', texto: 'Antes de nada… ¿te acuerdas?' })] : [];
    const video = intro[0]?.querySelector('video');
    video?.addEventListener('play', () => musica.bajar(true));
    for (const e of ['pause', 'ended']) video?.addEventListener(e, () => musica.bajar(false));
    const todo = [...intro, portada, ...hojas, ...pase];
    const caja = enStories(todo, (i) => {
        const aqui = todo[i];
        if (aqui.dataset.abrir === '1') { aqui.dataset.abrir = 'ya'; setTimeout(() => aqui.querySelector('.mirar')?.click(), 1400); }
        if (video && aqui !== intro[0]) video.pause();
        if (aqui === intro[0] && !aqui.dataset.visto) { aqui.dataset.visto = '1'; setTimeout(() => video.play().catch(() => {}), 700); }
        if (aqui === portada) setTimeout(() => confeti({ x: 0.5, y: 0.45 }, 90), 500);
        if (aqui.matches('.final')) setTimeout(() => { confeti({ x: 0.5, y: 0.62 }, 160); musica.abrir(); }, 900 + 1500 * (+aqui.style.getPropertyValue('--frases') - 1));
        if (aqui.matches('.pase-final') && !aqui.matches('.abierto, .contando')) {
            const abre = () => {
                aqui.classList.add('abierto');
                aqui.querySelector('.caja').classList.add('abre');
                setTimeout(() => { confeti({ x: 0.5, y: 0.4 }, 180); musica.abrir(); }, 2000);
            };
            const pasos = +aqui.style.getPropertyValue('--pasos');
            if (!pasos || quieto) return abre();
            aqui.classList.add('contando');
            setTimeout(abre, CUENTA * (pasos + 1));
        }
    });
    caja.focus({ preventScroll: true });
    musica.fondo();
}

/** Sale párrafo a párrafo, con mi voz del juego. Al tocar la carta, sale entera. */
async function leer(trozos) {
    if (quieto) return;
    let entera = false;
    for (const t of trozos) t.classList.add('aun');
    $('carta').addEventListener('click', () => { entera = true; sonido.callar(); for (const t of trozos) t.classList.remove('aun'); }, { once: true });
    await ms(1100);
    for (const t of trozos) {
        if (entera) return;
        t.classList.remove('aun');
        const dura = t.matches('#mensaje p') && musica.suena() ? sonido.voz(t.textContent, { ...BOTIZ, nombre: 'Carlos' }) || 0 : 0;
        await ms(Math.max(dura * 1000, 500 + t.textContent.length * 22) + 350);
    }
}

$('musica').addEventListener('click', () => {
    const si = musica.alternar();
    if (!si) sonido.callar();
    $('musica').setAttribute('aria-pressed', String(si));
});
document.addEventListener('visibilitychange', () => { musica.dormir(document.hidden); sonido.dormir(document.hidden); });
