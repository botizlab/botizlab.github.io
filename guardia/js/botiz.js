import { CATALOGO } from './catalogo.js';
import { cumple } from './motor.js';

/**
 * El doctor Botiz, jefe de la guardia. Es a quien se llama cuando uno se atasca,
 * y es Carlos, que hizo el juego: por eso lleva su cara.
 */
export const BOTIZ = {
    nombre: 'Doctor Botiz', cargo: 'Jefe de la guardia',
    sexo: 'h', edad: 22, complexion: 'medio', piel: '#f2cdb0', pelo: { estilo: 'tazon', color: '#2b1f1b' }, barba: 'sombra', cejas: 'gruesas', ojos: '#5d6f68',
    medico: { pijama: '#24406b', bata: '#ffffff', fonendo: '#e5383b' }
};

const ORDEN = ['preguntas', 'exploracion', 'pruebas', 'tratamientos'];
/** Con alguien muy grave no se empieza por la charla. */
const ORDEN_URGENTE = ['exploracion', 'tratamientos', 'preguntas', 'pruebas'];

/** Lo siguiente importante que aún no se ha hecho: { tipo, accion, opcion }, o null. `solo`: que sea esa y no otra. */
export function falta(e, solo = null) {
    const ids = new Set(e.caso.claves.map((c) => c.id).filter((id) => !e.notas.has(id) && (!solo || id === solo)));
    for (const tipo of e.caso.triaje === 1 ? ORDEN_URGENTE : ORDEN) for (const accion of CATALOGO[tipo]) {
        const reglas = [].concat(e.caso[tipo]?.[accion.id] || []);
        for (const r of reglas) {
            if (r.nota?.tipo !== 'bien' || !ids.has(r.nota.id)) continue;
            const opcion = r.opcion ? [].concat(r.opcion)[0] : null;
            // Solo si al hacerlo ahora contestaría esta regla y no otra
            if (reglas.find((x) => (!x.opcion || [].concat(x.opcion).includes(opcion)) && cumple(x.si, e)) === r) return { tipo, accion, opcion, nota: r.nota.id };
        }
    }
    return null;
}

/**
 * El siguiente paso, dicho con todas las letras: { clave, texto } y, para
 * señalarlo en pantalla, `haz` [tipo, acción, opción] o `cerrar` [qué tiene, adónde va].
 */
export function pista(e, solo = null) {
    // Si esa todavía no se puede hacer, la que toque antes
    const f = (solo && falta(e, solo)) || falta(e);
    if (!f) {
        const c = e.caso, destino = Object.keys(c.destinos).find((d) => c.destinos[d].bien);
        const dx = c.diagnosticos.find((d) => d.id === c.diagnostico).nombre, adonde = CATALOGO.destinos.find((d) => d.id === destino).nombre;
        return { clave: 'cierre', cerrar: [c.diagnostico, destino], texto: `Ya lo tienes todo. Ve a «Decidir»: es ${enFrase(dx)}. Destino: ${enFrase(adonde)}.` };
    }
    const { tipo, accion, opcion, nota } = f;
    const donde = accion.opciones?.find((o) => o.id === opcion)?.nombre, haz = [tipo, accion.id, opcion];
    const que = `«${accion.nombre}»${donde ? `, en «${donde}»` : ''}`;
    const texto = tipo === 'preguntas' ? `Pregúntale: ${que}`
        : tipo === 'exploracion' ? `Ahora explora. En «${accion.grupo}», toca ${que}.`
            : tipo === 'pruebas' ? `Pide una prueba. En «${accion.grupo}», toca ${que}.`
                : `Toca tratar. En «${accion.grupo}», elige ${que}.`;
    // Por lo que se consigue y no por lo que se toca: repetir una prueba es otra pista
    return { clave: `paso/${nota}`, haz, texto };
}

/** En mitad de una frase va en minúscula, menos las siglas. */
const enFrase = (t) => (/^\p{Lu}{2}/u.test(t) ? t : t[0].toLowerCase() + t.slice(1));
