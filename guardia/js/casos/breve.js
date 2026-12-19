/**
 * Atajos para escribir un paciente en pocas líneas. No hacen nada más: lo que
 * sale es un caso igual que los escritos a mano.
 */
const K = ['fc', 'tas', 'tad', 'sat', 'fr', 'temp'];
const ct = (v) => Object.fromEntries(K.map((k, i) => [k, v[i]]));
/** fase(condición, deterioro por minuto, constantes si está bien, si está mal) */
export const fase = (si, deterioro, mejor, peor) => ({ ...(si ? { si } : {}), deterioro, mejor: ct(mejor), peor: ct(peor) });
export const bien = (id) => ({ id, tipo: 'bien' });
export const mal = (id, puntos, texto) => ({ id, tipo: 'mal', puntos: -puntos, texto });
export const reg = (id, puntos, texto) => ({ id, tipo: 'regular', puntos: puntos ? -puntos : 0, texto });
export const MSD = 'https://www.msdmanuals.com/es/professional/';

/** Pone nombre a las listas cortas de claves, diagnósticos y fuentes. */
export const caso = (c) => ({
    ...c,
    claves: c.claves.map(([id, puntos, texto]) => ({ id, puntos, texto })),
    diagnosticos: c.diagnosticos.map(([id, nombre]) => ({ id, nombre })),
    fuentes: c.fuentes.map(([nombre, url]) => ({ nombre, url })),
    destinos: {
        hemodinamica: { mal: 'No es una arteria del corazón lo que está cerrado.' }, uci: { mal: 'La UCI no hace ninguna falta.' },
        quirofano: { mal: 'No hay nada que operar.' }, ...c.destinos
    }
});
