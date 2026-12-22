/**
 * Las misiones de la libreta. Cada paciente tiene unas cuantas cosas
 * importantes que hacer: aquí se reparten por pestañas, tapadas hasta que se
 * hacen o hasta que el doctor Botiz las cuenta.
 */
import { CATALOGO } from './catalogo.js';

const TIPOS = ['preguntas', 'exploracion', 'pruebas', 'tratamientos'];
export const PESTANA = { preguntas: 'Preguntar', exploracion: 'Explorar', pruebas: 'Pruebas', tratamientos: 'Tratar', cerrar: 'Decidir', destinos: 'Decidir' };

/** Con qué botón se cumple cada cosa. Se mira una vez por caso. */
const mapas = new WeakMap();
function botones(caso) {
    if (mapas.has(caso)) return mapas.get(caso);
    const m = new Map();
    for (const tipo of TIPOS) for (const { id } of CATALOGO[tipo]) for (const r of [].concat(caso[tipo]?.[id] || [])) {
        if (r.nota?.tipo === 'bien' && !m.has(r.nota.id)) m.set(r.nota.id, { tipo, id, opcion: [].concat(r.opcion || [])[0] || null });
    }
    mapas.set(caso, m);
    return m;
}

/** [{ id, texto, tipo, haz, hecha, dicha }], en el orden de las pestañas. */
export function misiones(e) {
    const m = botones(e.caso);
    return e.caso.claves.map((c) => {
        const b = m.get(c.id);
        return { id: c.id, texto: c.texto, tipo: b.tipo, haz: [b.tipo, b.id, b.opcion], hecha: e.notas.has(c.id), dicha: e.pistas.has(`paso/${c.id}`) };
    }).sort((a, b) => TIPOS.indexOf(a.tipo) - TIPOS.indexOf(b.tipo));
}

/** Por dónde seguir, sin decir qué: la pestaña y una frase. */
export function porDonde(e) {
    const quedan = misiones(e).filter((x) => !x.hecha);
    if (!quedan.length) return { tipo: 'cerrar', texto: 'Ya lo tienes todo. Di qué tiene y adónde va.' };
    // A quien está muy grave se le atiende antes de charlar
    const orden = e.caso.triaje === 1 ? ['exploracion', 'tratamientos', 'preguntas', 'pruebas'] : TIPOS;
    const tipo = orden.find((t) => quedan.some((x) => x.tipo === t)), n = quedan.filter((x) => x.tipo === tipo).length;
    if (!e.registro.length) return { tipo, texto: tipo === 'preguntas' ? 'Empieza por hablar: pregúntale qué le pasa.' : 'Está muy grave. Mira cómo está y actúa rápido.' };
    const que = { preguntas: ['algo por preguntar', 'cosas por preguntar'], exploracion: ['algo por explorar', 'cosas por explorar'], pruebas: ['una prueba por pedir', 'pruebas por pedir'], tratamientos: ['algo por darle', 'cosas por darle'] }[tipo];
    return { tipo, texto: n === 1 ? `Te queda ${que[0]}.` : `Te quedan ${n} ${que[1]}.` };
}
