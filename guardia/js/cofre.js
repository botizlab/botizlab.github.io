/**
 * Un cofre: datos cifrados que se pueden dejar en una web pública.
 *
 * Solo se abre con su llave, que no está en ningún archivo: va en el enlace,
 * detrás de la almohadilla, y esa parte el navegador no se la manda a nadie.
 * Además puede pedir una contraseña. Sirve igual en el navegador y en Node.
 */
const VUELTAS = 600000;      // para que probar contraseñas a lo bruto salga carísimo
const TIRA = new TextEncoder(), LEE = new TextDecoder();

export const aTexto = (b) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const llaveNueva = () => aTexto(crypto.getRandomValues(new Uint8Array(16)));
/** Que no falle por una mayúscula, una tilde o un espacio de más. */
export const sencilla = (c) => String(c || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

async function llave(secreto, contrasena, sal) {
    const base = await crypto.subtle.importKey('raw', TIRA.encode(`${secreto}\n${sencilla(contrasena)}`), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: VUELTAS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/** Sal (16 bytes), número de un solo uso (12) y lo cifrado, todo seguido. */
export async function guardarEn(valor, secreto, contrasena = '') {
    const sal = crypto.getRandomValues(new Uint8Array(16)), uno = crypto.getRandomValues(new Uint8Array(12));
    const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: uno }, await llave(secreto, contrasena, sal), TIRA.encode(JSON.stringify(valor))));
    const todo = new Uint8Array(28 + c.length);
    todo.set(sal); todo.set(uno, 16); todo.set(c, 28);
    return todo;
}

/** null si la llave o la contraseña no son. */
export async function abrirCofre(bytes, secreto, contrasena = '') {
    const b = new Uint8Array(bytes);
    const k = await llave(secreto, contrasena, b.slice(0, 16));
    try { return JSON.parse(LEE.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(16, 28) }, k, b.slice(28)))); }
    catch { return null; }
}
