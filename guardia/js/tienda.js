/**
 * El vestuario: qué ropa hay, cuánto cuesta y cuántas tiritas quedan.
 *
 * Las tiritas son la moneda del juego. No se guarda cuántas hay: salen de lo
 * que se ha hecho menos lo que se ha comprado, y así dos móviles con la misma
 * cuenta nunca las cuentan dos veces.
 *
 * Solo se paga por ropa. El pelo, la piel y el cuerpo son de cada cual y están
 * siempre abiertos, y nada de aquí da puntos.
 */
import { estrellasDe, rango } from './carrera.js';

/** El enlace de pago de Stripe. Vacío, no se enseña nada de apoyar el juego. */
export const APOYO = '';

/** Sección → [valor, nombre, precio]. Lo que cuesta 0 lo tiene todo el mundo. */
export const ROPA = {
    pijama: [['#2f9e83', 'Verde', 0], ['#4f8fd6', 'Azul', 0], ['#24406b', 'Marino', 0], ['#b25c8a', 'Frambuesa', 60], ['#7d63b8', 'Morado', 60], ['#d9534f', 'Rojo', 60],
        ['#3c4a54', 'Grafito', 60], ['#f2a7c3', 'Rosa chicle', 80], ['#f5b62f', 'Mostaza', 80]],
    estampado: [[null, 'Liso', 0], ['rayas', 'Rayas', 0], ['lunares', 'Lunares', 0], ['corazones', 'Corazones', 90], ['estrellas', 'Estrellas', 90], ['tiritas', 'Tiritas', 120],
        ['huesos', 'Huesos', 120], ['copos', 'Copos de nieve', 150]],
    bata: [['#ffffff', 'Blanca', 0], ['#dcecf7', 'Celeste', 0], ['#fbe3ec', 'Rosa', 60], ['#e3f3e6', 'Menta', 60], ['#fff2cc', 'Vainilla', 60], ['#ded6f5', 'Lila', 60], ['#46545e', 'Negra', 120]],
    fonendo: [['#e5383b', 'Rojo', 0], ['#2f80d0', 'Azul', 0], ['#3c4a54', 'Negro', 0], ['#e77fb0', 'Rosa', 50], ['#2f9e83', 'Verde', 50], ['#7d63b8', 'Morado', 50], ['#d9a520', 'Dorado', 150]],
    gorro: [[null, 'Sin gorro', 0], ['quirofano', 'Gorro de quirófano', 0], ['cinta', 'Diadema con lazo', 60], ['dibujos', 'Gorro con dibujos', 120], ['navidad', 'Gorro de Navidad', 150], ['birrete', 'Birrete', 250]],
    pin: [[null, 'Sin chapa', 0], ['tirita', 'Tirita', 0], ['corazon', 'Corazón', 0], ['estrella', 'Estrella', 60], ['huella', 'Huella', 80], ['copo', 'Copo de nieve', 80]]
};

const ficha = (seccion, valor) => `${seccion}:${valor}`;
const PRECIO = new Map(Object.entries(ROPA).flatMap(([s, l]) => l.map(([v, , precio]) => [ficha(s, v), precio])));

/** Lo ganado: por paciente, medalla y rango, más los extras de repetir y del objetivo del día. */
export function ganadas(p, casos) {
    const pacientes = p.resueltos.reduce((s, id) => s + 10 + 5 * estrellasDe(p.mejores[id] || 0), 0);
    return pacientes + 20 * p.medallas.length + 40 * rango(p, casos).n + p.extra;
}
export const saldo = (p, casos) => Math.max(0, ganadas(p, casos) - p.ropa.reduce((s, x) => s + (PRECIO.get(x) || 0), 0));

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

/** Los extras de este paciente: repetir bien a uno ya curado, y cumplir el objetivo del día. */
export const extraPor = ({ repetido, objetivo }) => (repetido ? 3 : 0) + (objetivo ? 15 : 0);

export const TIRITA = '<svg class="tirita" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-35 12 12)"><rect x="1.500" y="7" width="21" height="10" rx="5" fill="#f3b98d" stroke="#b9774a" stroke-width="1.500"/><rect x="8" y="7.800" width="8" height="8.400" rx="1.500" fill="#fde3cd"/><g fill="#b9774a"><circle cx="10.500" cy="10.500" r=".9"/><circle cx="13.500" cy="10.500" r=".9"/><circle cx="10.500" cy="13.500" r=".9"/><circle cx="13.500" cy="13.500" r=".9"/></g></g></svg>';
