/**
 * Lo que es de cada cuenta: su progreso, su médico y, si los tiene, sus casos.
 *
 * Todo se guarda primero en el navegador, y si hay sesión, también en la base
 * de datos. Así se puede jugar sin cuenta y sin conexión, y lo que falte por
 * subir sube la próxima vez. Las funciones del servidor están en
 * servidor/tablas.sql.
 *
 * Los casos propios de una cuenta no están en este repositorio, que es
 * público: vienen de la base de datos. Para probarlos en local sin sesión se
 * leen de guardia/privado/, que git ignora, entrando con ?cuenta=nombre.
 */
import { progresoNuevo, fundir, reiniciado } from './recorrido.js';
import { limpio } from './medico.js';
import { fichaLimpia } from './perfil.js';

const ANONIMA = 'guardia.partida';
const SESION = 'sb-datuqilcshjvapujdool-auth-token';   // donde la guarda Supabase
const enLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
const dePrueba = enLocal ? new URLSearchParams(location.search).get('cuenta') : null;

const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* modo privado */ } };
const olvidar = (k) => { try { localStorage.removeItem(k); } catch { /* modo privado */ } };

/** El mismo objeto siempre: la pantalla lo tiene cogido. */
export const progreso = progresoNuevo();
export const propio = { casos: [], equipo: [], medico: null };
/** Las cuentas que trabajan contigo, si las hay: nombre, dibujo y cómo van. */
export const companeras = [];
/** Las cartas y las peticiones de amistad. */
export const buzon = { cartas: [], solicitudes: [] };
export const sinLeer = () => buzon.cartas.filter((x) => !x.leida).length + buzon.solicitudes.length;
/** null sin sesión. `alDia` dice si ya se ha hablado con el servidor. */
export let cuenta = null;

let clave = ANONIMA;
let estrena = false;

const poner = (p) => Object.assign(progreso, progresoNuevo(), p);
const ponerPropio = (p) => Object.assign(propio, { casos: [], equipo: [], medico: null }, p);
const ponerCompaneras = (l) => companeras.splice(0, Infinity, ...(l || []).map((x) => ({ ...fichaLimpia(x), id: x.id, amistad: x.amistad === true })));
const ponerBuzon = (b) => Object.assign(buzon, { cartas: (b?.cartas || []).map((x) => ({ ...x, medico: limpio(x.medico) })), solicitudes: b?.solicitudes || [] });
const paqueteDe = (id) => `guardia.paquete.${id}`;
const apoyoDe = (id) => `guardia.apoyo.${id}`;

/** Postgres devuelve las claves en otro orden: se comparan ordenadas. */
const texto = (v) => JSON.stringify(v, (_, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort()) : x));

/** El módulo de cuentas de la web. Trae el SDK, así que solo si hace falta. */
const web = () => import('../../js/cuenta.js?v=24');

// ═══════════════════ Abrir y cerrar ═══════════════════

/**
 * Al cargar la página. Solo falla si vuelve de Google y no ha podido entrar.
 * Devuelve 'confirmado' si se llega desde el enlace del correo.
 */
export async function abrir() {
    if (dePrueba) {
        clave = `${ANONIMA}.${dePrueba}`;
        poner(leer(clave));
        try {
            const p = await (await fetch('privado/paquete.json', { cache: 'no-store' })).json();
            if (p.medicos[dePrueba]) ponerPropio({ casos: p.casos, equipo: p.equipo, medico: p.medicos[dePrueba] });
        } catch { /* sin carpeta privada no hay casos propios */ }
        return;
    }
    poner(leer(ANONIMA));
    const vuelveDeGoogle = /access_token=|error=/.test(location.hash + location.search);
    const aviso = vuelveDeGoogle ? await (await web()).recogerGoogle() : null;
    if (!leer(SESION)) return aviso;
    try {
        const s = await (await web()).sesion();
        if (s) await conectar(s);
    } catch { /* sin conexión: se juega sin cuenta */ }
}

async function conectar(s) {
    clave = `${ANONIMA}.${s.user.id}`;
    cuenta = { id: s.user.id, nombre: null, alDia: false, apoyo: leer(apoyoDe(s.user.id)) === true };
    const aqui = leer(clave);
    poner(aqui);
    ponerPropio(leer(paqueteDe(cuenta.id)));
    // Con mala cobertura no se espera más: se empieza con lo de aquí
    await Promise.race([traer(aqui).catch(() => { pendiente = true; }), new Promise((r) => setTimeout(r, 8000))]);
}

/** Junta lo de la cuenta con lo que hubiera en este navegador. */
async function traer(aqui) {
    const quien = cuenta;
    const r = await (await web()).llamar('guardia_cargar');
    if (cuenta !== quien) return;
    cuenta.nombre = r.nombre;
    cuenta.alDia = true;
    ponerApoyo(r.apoyo);
    ponerPropio(r.paquete);
    ponerCompaneras(r.companeras);
    ponerBuzon(r.buzon);
    if (r.paquete) escribir(paqueteDe(cuenta.id), r.paquete);
    else olvidar(paqueteDe(cuenta.id));

    // Cada cuenta va por su lado. Lo jugado sin cuenta no se mezcla nunca solo:
    // a quien la estrena se le pregunta, y a quien trae sus pacientes, ni eso
    estrena = !r.progreso && !aqui && !r.paquete;
    poner(fundir(progreso, r.progreso));
    escribir(clave, progreso);
    if (progreso.cambiado && texto(progreso) !== texto(r.progreso)) subir();
}

function ponerApoyo(si) {
    cuenta.apoyo = si === true;
    escribir(apoyoDe(cuenta.id), cuenta.apoyo);
}
/** ¿Ha llegado ya el pago? Stripe tarda unos segundos en avisar al servidor. */
export async function mirarApoyo() {
    ponerApoyo((await (await web()).llamar('guardia_cargar')).apoyo);
    return cuenta.apoyo;
}

export async function entrar(quien, contrasena) {
    await conectar(await (await web()).entrarConUsuario(quien, contrasena));
}

export async function entrarConGoogle() {
    await (await web()).entrarConGoogle(location.origin + location.pathname);
}

/** Devuelve true si antes hay que confirmar el correo. */
export async function registrar(usuario, correo, contrasena) {
    const r = await (await web()).registrar(correo, contrasena, null, usuario, location.origin + location.pathname);
    if (r.hayQueConfirmar) return true;
    await conectar(r.sesion);
    return false;
}

export async function salir() {
    if (pendiente) await subir();
    clearTimeout(espera);
    pendiente = false;
    await (await web()).salir();
    // Lo que no haya podido subir se queda aquí para cuando vuelva; sus casos, no
    olvidar(paqueteDe(cuenta.id));
    cuenta = null;
    clave = ANONIMA;
    poner(leer(ANONIMA));
    ponerPropio(null);
    ponerCompaneras(null);
    ponerBuzon(null);
}

/** ¿Hay partida sin cuenta que ofrecer a quien acaba de estrenar la suya? */
export const hayPartidaSuelta = () => !!cuenta && estrena && !!leer(ANONIMA)?.resueltos?.length;
export function quedarseLaSuelta(si) {
    estrena = false;
    if (!si) return;
    poner(leer(ANONIMA));
    olvidar(ANONIMA);
    guardar();
}

export async function ponerNombre(nombre) {
    await (await web()).guardarPerfil({ display_name: nombre });
    cuenta.nombre = nombre;
}

export async function verCompaneras() {
    ponerCompaneras(await (await web()).llamar('guardia_companeras'));
    return companeras;
}

export async function verBuzon() {
    ponerBuzon(await (await web()).llamar('guardia_buzon'));
    return buzon;
}
export async function escribirCarta(para, texto) {
    await (await web()).llamar('guardia_escribir', { p_para: para, p_texto: texto });
    await verBuzon();
}
export async function leerCarta(carta) {
    if (carta.leida) return;
    carta.leida = true;
    await (await web()).llamar('guardia_leer_carta', { p_id: carta.id });
}
/** Devuelve 'enviada', 'hecha', 'ya', 'no_existe', 'eres_tu' o 'limite'. */
export const pedirAmistad = async (usuario) => (await web()).llamar('guardia_pedir_amistad', { p_usuario: usuario });
export async function responderAmistad(id, si) {
    await (await web()).llamar('guardia_responder_amistad', { p_otra: id, p_si: si });
    await Promise.all([verBuzon(), verCompaneras()]);
}

export async function ranking() {
    if (pendiente && cuenta) await subir();      // para que salga lo último
    return (await web()).llamar('guardia_ranking', { p_top: 10 });
}

// ═══════════════════ Guardar ═══════════════════

let espera = 0, pendiente = false;

export function guardar() {
    progreso.cambiado = Date.now();
    escribir(clave, progreso);
    if (!cuenta) return;
    pendiente = true;
    clearTimeout(espera);
    espera = setTimeout(subir, 1200);
}

/** Empieza de cero, aquí y en la cuenta. Si la cuenta no contesta, no se toca nada. */
export async function reiniciar() {
    const nuevo = { ...reiniciado(progreso), cambiado: Date.now() };
    if (cuenta) {
        clearTimeout(espera);
        await (await web()).llamar('guardia_guardar', { p_progreso: nuevo });
        pendiente = false;
    }
    poner(nuevo);
    escribir(clave, progreso);
}

async function subir() {
    clearTimeout(espera);
    pendiente = false;
    try {
        // Nunca se sube sin haber leído antes: se machacaría lo de otro móvil
        if (!cuenta.alDia) await traer(progreso);
        await (await web()).llamar('guardia_guardar', { p_progreso: progreso });
    } catch { pendiente = true; }
}

// Al cambiar de app o volver la conexión, lo que falte sube ya
document.addEventListener('visibilitychange', () => { if (cuenta && pendiente) subir(); });
addEventListener('online', () => { if (cuenta && pendiente) subir(); });
