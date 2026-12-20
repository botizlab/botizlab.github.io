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

/** Lo siguiente importante que aún no se ha hecho: { tipo, accion, opcion }, o null. */
export function falta(e) {
    const ids = new Set(e.caso.claves.map((c) => c.id).filter((id) => !e.notas.has(id)));
    for (const tipo of e.caso.triaje === 1 ? ORDEN_URGENTE : ORDEN) for (const accion of CATALOGO[tipo]) {
        const reglas = [].concat(e.caso[tipo]?.[accion.id] || []);
        for (const r of reglas) {
            if (r.nota?.tipo !== 'bien' || !ids.has(r.nota.id)) continue;
            const opcion = r.opcion ? [].concat(r.opcion)[0] : null;
            // Solo si al hacerlo ahora contestaría esta regla y no otra
            if (reglas.find((x) => (!x.opcion || [].concat(x.opcion).includes(opcion)) && cumple(x.si, e)) === r) return { tipo, accion, opcion };
        }
    }
    return null;
}

/** Lo que aconseja. Del tratamiento solo dice dónde buscar: lo demás es cosa tuya. */
export function consejo(e) {
    const f = falta(e);
    if (!f) return 'Ya tienes todo lo importante. Mira en la libreta qué encaja mejor y decide sin miedo.';
    const { tipo, accion, opcion } = f;
    const donde = accion.opciones?.find((o) => o.id === opcion)?.nombre;
    if (tipo === 'preguntas') return `Yo preguntaría esto: «${accion.nombre}»`;
    if (tipo === 'exploracion') return `Yo exploraría un poco más. En «${accion.grupo}», toca «${accion.nombre}».`;
    if (tipo === 'pruebas') return `Yo pediría una prueba: ${accion.nombre.toLowerCase().replace(/^tc/, 'TC')}${donde ? `, ${donde.toLowerCase()}` : ''}.`;
    return `Ya puedes tratar. Busca en «${accion.grupo}», y si dudas, mira en el manual para qué sirve cada cosa.`;
}
