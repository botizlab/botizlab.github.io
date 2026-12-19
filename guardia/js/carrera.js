/**
 * Tu carrera: el rango, las medallas y el objetivo del día.
 * Todo sale del progreso guardado; aquí no se guarda nada por su cuenta.
 */
import { jornada } from './recorrido.js';
import { TRIAJE } from './catalogo.js';

export const RANGOS = [
    [0, 'Estudiante en prácticas'],
    [1800, 'Residente de primer año'],
    [4500, 'Residente de segundo año'],
    [8000, 'Residente de tercer año'],
    [12000, 'Residente de cuarto año'],
    [16500, 'Especialista en urgencias'],
    [20500, 'Jefatura de urgencias']
];

/** El rango, lo que falta para el siguiente y cuánto llevas de él, de 0 a 1. */
export function rango(reputacion) {
    const i = RANGOS.findLastIndex(([desde]) => reputacion >= desde);
    const [desde, nombre] = RANGOS[i];
    const sig = RANGOS[i + 1];
    return { n: i, nombre, siguiente: sig?.[1] || null, faltan: sig ? sig[0] - reputacion : 0, parte: sig ? (reputacion - desde) / (sig[0] - desde) : 1 };
}

export const OBJETIVO = 3;
/** Lo de hoy: cuántos llevas y cuántos días seguidos. */
export const hoy = (p, ahora) => { const j = jornada(p, ahora); return { n: j.n, dias: j.dias, hecho: j.n >= OBJETIVO }; };

export const MEDALLAS = [
    ['primero', 'Primera guardia', 'Cura a tu primer paciente.'],
    ['tres', 'Sobresaliente', 'Consigue tres estrellas.'],
    ['casi', 'De libro', 'Saca 950 puntos o más con un paciente.'],
    ['rojo', 'Sangre fría', 'Salva a alguien con pulsera roja.'],
    ['racha5', 'En racha', 'Cura a cinco seguidos.'],
    ['racha10', 'Imparable', 'Cura a diez seguidos.'],
    ['vuelta', 'Segunda oportunidad', 'Cura a alguien que no salió bien la primera vez.'],
    ['solo', 'Sin chuleta', 'Tres estrellas con la ayuda del libro quitada.'],
    ['doble', 'Doblando turno', 'Atiende a cinco en un día.'],
    ['dias3', 'Ya eres de la casa', 'Haz guardia tres días seguidos.'],
    ['noche', 'Guardia de noche', 'Cura a alguien entre las doce y las seis.'],
    ['todos', 'Sala de espera vacía', 'Cura a todos los pacientes.']
].map(([id, nombre, como]) => ({ id, nombre, como }));

/**
 * Las medallas que acaba de ganar. Se llama después de `apuntar`.
 * `c`: caso, fin, puntos, estrellas, casos (todos), antes (¿estaba pendiente?),
 * ayuda (¿la tenía puesta?) y hora.
 */
export function medallasNuevas(p, c) {
    const bien = c.fin === 'cerrado' && c.estrellas >= 1;
    const gana = {
        primero: bien,
        tres: c.estrellas === 3,
        casi: bien && c.puntos >= 950,
        rojo: bien && c.caso.triaje === 1,
        racha5: p.racha >= 5,
        racha10: p.racha >= 10,
        vuelta: bien && c.antes,
        solo: c.estrellas === 3 && !c.ayuda && !c.guiado,
        doble: p.hoy.n >= 5,
        dias3: p.hoy.dias >= 3,
        noche: bien && c.hora < 6,
        todos: c.casos.every((x) => p.resueltos.includes(x.id))
    };
    const nuevas = MEDALLAS.filter((m) => gana[m.id] && !p.medallas.includes(m.id));
    p.medallas.push(...nuevas.map((m) => m.id));
    return nuevas;
}

/** Las estrellas que corresponden a una nota guardada. */
export const estrellasDe = (puntos) => (puntos >= 850 ? 3 : puntos >= 600 ? 2 : puntos >= 350 ? 1 : 0);

/** La nota media de lo curado, sobre diez. null si aún no hay nada. */
export function media(p) {
    const l = p.resueltos.map((id) => p.mejores[id] || 0);
    return l.length ? l.reduce((a, b) => a + b, 0) / l.length : null;
}

export const pulsera = (caso) => `${TRIAJE[caso.triaje].nombre}: ${TRIAJE[caso.triaje].texto.toLowerCase()}`;
