/**
 * Las dos tiendas, la ropa y los aparatos, y cuántas tiritas quedan.
 *
 * Las tiritas son la moneda del juego. No se guarda cuántas hay: salen de lo
 * que se ha hecho menos lo que se ha comprado, y así dos móviles con la misma
 * cuenta nunca las cuentan dos veces.
 *
 * El pelo, la piel y el cuerpo son de cada cual y están siempre abiertos.
 * Nada se compra con dinero de verdad.
 */
import { estrellasDe, rango } from './carrera.js';
import { porCurar, leFalta } from './recorrido.js';

/** Sección → [valor, nombre, precio]. Lo que cuesta 0 lo tiene todo el mundo. */
export const ROPA = {
    pijama: [['#2f9e83', 'Verde', 0], ['#4f8fd6', 'Azul', 0], ['#24406b', 'Marino', 0], ['#b25c8a', 'Frambuesa', 60], ['#7d63b8', 'Morado', 60], ['#d9534f', 'Rojo', 60],
        ['#3c4a54', 'Grafito', 60], ['#f2a7c3', 'Rosa chicle', 80], ['#f5b62f', 'Mostaza', 80]],
    estampado: [[null, 'Liso', 0], ['rayas', 'Rayas', 0], ['lunares', 'Lunares', 0], ['corazones', 'Corazones', 90], ['estrellas', 'Estrellas', 90], ['tiritas', 'Tiritas', 120],
        ['huesos', 'Huesos', 120], ['copos', 'Copos de nieve', 250]],
    bata: [['#ffffff', 'Blanca', 0], ['#dcecf7', 'Celeste', 0], ['#fbe3ec', 'Rosa', 60], ['#e3f3e6', 'Menta', 60], ['#fff2cc', 'Vainilla', 60], ['#ded6f5', 'Lila', 60], ['#46545e', 'Negra', 350]],
    fonendo: [['#e5383b', 'Rojo', 0], ['#2f80d0', 'Azul', 0], ['#3c4a54', 'Negro', 0], ['#e77fb0', 'Rosa', 50], ['#2f9e83', 'Verde', 50], ['#7d63b8', 'Morado', 50], ['#d9a520', 'Dorado', 500]],
    gorro: [[null, 'Sin gorro', 0], ['quirofano', 'Gorro de quirófano', 0], ['cinta', 'Diadema con lazo', 60], ['dibujos', 'Gorro con dibujos', 120], ['navidad', 'Gorro de Navidad', 150], ['reno', 'Cuernos de reno', 300], ['birrete', 'Birrete', 600], ['corona', 'Corona de laurel', 1200]],
    pin: [[null, 'Sin chapa', 0], ['tirita', 'Tirita', 0], ['corazon', 'Corazón', 0], ['estrella', 'Estrella', 60], ['huella', 'Huella', 80], ['copo', 'Copo de nieve', 80]]
};

const ficha = (seccion, valor) => `${seccion}:${valor}`;
const PRECIO = new Map(Object.entries(ROPA).flatMap(([s, l]) => l.map(([v, , precio]) => [ficha(s, v), precio])));

/** Lo ganado: por paciente, medalla y rango, más los extras de repetir y del objetivo del día. */
export function ganadas(p, casos) {
    const pacientes = p.resueltos.reduce((s, id) => s + 20 + 5 * estrellasDe(p.mejores[id] || 0), 0);
    return pacientes + 20 * p.medallas.length + 40 * rango(p, casos).n + p.extra;
}
export const saldo = (p, casos) => Math.max(0, ganadas(p, casos) - p.ropa.reduce((s, x) => s + (PRECIO.get(x) || 0), 0) - Object.values(p.aparatos).reduce((s, n) => s + n, 0));

/** ¿Se la puede poner? Lo comprado, lo regalado y lo que cuesta 0. */
export const abierta = (p, seccion, valor) => {
    const x = ficha(seccion, valor);
    return PRECIO.get(x) === 0 || p.ropa.includes(x) || p.regalos.includes(x);
};

/** Devuelve false si no le llega. */
export function comprar(p, casos, seccion, valor) {
    const x = ficha(seccion, valor), precio = PRECIO.get(x);
    if (precio === undefined || abierta(p, seccion, valor)) return false;
    if (saldo(p, casos) < precio) return false;
    p.ropa.push(x);
    return true;
}

/** Lo que ya llevaba puesto antes de que hubiera tienda es suyo. */
export function quedarseLoPuesto(p, medico) {
    for (const s of Object.keys(ROPA)) {
        const v = medico?.[s] ?? null;
        if (PRECIO.has(ficha(s, v)) && !abierta(p, s, v)) p.regalos.push(ficha(s, v));
    }
}

// ═══════════════════ Aparatos ═══════════════════

/** Lo que cuesta cada uno, del más barato al más caro. */
export const APARATOS = { orina: 40, rx: 60, via: 60, criticos: 80, ecg: 80, laboratorio: 90, eco: 100, tc: 140 };

/**
 * Nadie se queda atascado: si ya no puede venir nadie nuevo, el hospital paga
 * lo que falte de lo que hace falta para el paciente más barato de atender.
 */
function ayuda(p, casos) {
    const faltas = porCurar(p, casos).map((c) => leFalta(p, c));
    if (faltas.some((f) => !f.length)) return [];
    const suma = (f) => f.reduce((s, m) => s + APARATOS[m], 0);
    return faltas.sort((a, b) => suma(a) - suma(b))[0] || [];
}
/** Lo que le cuesta a esta persona ahora mismo. */
export const precioAparato = (p, casos, m) => (ayuda(p, casos).includes(m) ? Math.min(APARATOS[m], saldo(p, casos)) : APARATOS[m]);

/** Cuántos pacientes más podrían venir solo con comprar este. */
export const abriria = (p, casos, m) => porCurar(p, casos).filter((c) => leFalta(p, c).join() === m).length;
/** Cuántos esperan a que haya con qué atenderlos. */
export const esperando = (p, casos) => porCurar(p, casos).filter((c) => leFalta(p, c).length).length;
/** ¿Hay algo que pueda pagar ya y que traiga a alguien? */
export const puedeMejorar = (p, casos) => Object.keys(APARATOS).some((m) => !p.equipo.includes(m) && precioAparato(p, casos, m) <= saldo(p, casos) && (abriria(p, casos, m) || ayuda(p, casos).includes(m)));

export function comprarAparato(p, casos, m) {
    if (!Object.hasOwn(APARATOS, m) || p.equipo.includes(m)) return false;
    const precio = precioAparato(p, casos, m);
    if (saldo(p, casos) < precio) return false;
    p.equipo.push(m);
    p.aparatos[m] = precio;
    return true;
}

const NIVELES = [[0, 'Consultorio'], [2, 'Centro de salud'], [4, 'Clínica'], [6, 'Hospital comarcal'], [8, 'Hospital universitario']];
/** En qué se va convirtiendo, según lo que tenga. `n` va de 0 a 4. */
export function nivelClinica(p) {
    const n = NIVELES.findLastIndex(([min]) => p.equipo.length >= min);
    return { n, nombre: NIVELES[n][1] };
}

/** Los extras de este paciente: repetir bien a uno ya curado, y cumplir el objetivo del día. */
export const extraPor = ({ repetido, objetivo }) => (repetido ? 3 : 0) + (objetivo ? 15 : 0);

export const TIRITA = '<svg class="tirita" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-35 12 12)"><rect x="1.500" y="7" width="21" height="10" rx="5" fill="#f3b98d" stroke="#b9774a" stroke-width="1.500"/><rect x="8" y="7.800" width="8" height="8.400" rx="1.500" fill="#fde3cd"/><g fill="#b9774a"><circle cx="10.500" cy="10.500" r=".9"/><circle cx="13.500" cy="10.500" r=".9"/><circle cx="10.500" cy="13.500" r=".9"/><circle cx="13.500" cy="13.500" r=".9"/></g></g></svg>';
