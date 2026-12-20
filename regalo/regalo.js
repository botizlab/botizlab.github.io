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
import { contar, alAsomar } from './historia.js';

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
    if (carta) return abrir(carta);
    $('fallo').textContent = 'Esa no es. El lazo no se mueve.';
    musica.no();
    $('caja').classList.remove('mal');
    void $('caja').offsetWidth;
    $('caja').classList.add('mal');
    $('clave').select();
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

/** En vez de una carta, la historia del chat; el juego queda al final. */
function contarla(carta) {
    const escenas = contar(carta.historia, { C: CARA(BOTIZ), X: CARA(carta.medico) }, { C: 'Carlos', X: fuera.nombre });
    $('abierto').classList.add('con-historia');
    $('mensaje').replaceChildren(...(carta.mensaje || []).map((t) => Object.assign(document.createElement('p'), { textContent: t })));
    $('carta').after(...escenas);
    (escenas.at(-1).matches('.final') ? escenas.at(-1) : $('carta')).append($('firma'));
    $('textoJuego').textContent = carta.juego || '';
    $('juego').hidden = !carta.juego;
    $('cerrado').hidden = true;
    $('abierto').hidden = false;
    scrollTo(0, 0);
    $('carta').focus({ preventScroll: true });
    musica.fondo();
    alAsomar([...escenas, $('juego')]);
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
