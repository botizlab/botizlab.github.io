/**
 * Tu carrera: el rango, las medallas y el objetivo del día.
 * Todo sale del progreso guardado; aquí no se guarda nada por su cuenta.
 */
import { jornada } from './recorrido.js';
import { TRIAJE } from './catalogo.js';

/** Un paciente cuenta como difícil desde esta dificultad, de 1 a 10. */
export const DIFICIL = 5;

/** Cuántos pacientes hay que curar, y cuántos de ellos difíciles, para cada rango. */
export const RANGOS = [
    [0, 0, 'Estudiante en prácticas'],
    [3, 0, 'Residente de primer año'],
    [10, 0, 'Residente de segundo año'],
    [20, 3, 'Residente de tercer año'],
    [35, 10, 'Residente de cuarto año'],
    [55, 20, 'Especialista en urgencias'],
    [80, 32, 'Jefatura de sección'],
    [110, 45, 'Jefatura de servicio'],
    [150, 60, 'Dirección médica'],
    [200, 80, 'Leyenda del hospital']
].map(([casos, dificiles, nombre]) => ({ casos, dificiles, nombre }));

const pacientes = (n) => (n === 1 ? 'un paciente' : `${n} pacientes`);
export const requisito = (r) => (r.casos ? `${pacientes(r.casos)}${r.dificiles ? `, ${r.dificiles} ${r.dificiles === 1 ? 'difícil' : 'difíciles'}` : ''}` : 'Al empezar');

/** El rango, lo que falta para el siguiente y cuánto llevas de él, de 0 a 1. */
export function rango(p, casos) {
    const curados = p.resueltos.length;
    const dificiles = casos.filter((c) => c.dificultad >= DIFICIL && p.resueltos.includes(c.id)).length;
    const n = RANGOS.findLastIndex((r) => curados >= r.casos && dificiles >= r.dificiles);
    const ahora = RANGOS[n], sig = RANGOS[n + 1];
    if (!sig) return { n, nombre: ahora.nombre, siguiente: null, falta: '', parte: 1 };
    const fc = Math.max(0, sig.casos - curados), fd = Math.max(0, sig.dificiles - dificiles);
    const falta = fd >= fc
        ? `${fd === 1 ? 'Te falta un paciente difícil' : `Te faltan ${fd} pacientes difíciles`}`
        : `${fc === 1 ? 'Te falta' : 'Te faltan'} ${pacientes(fc)}${fd ? `, ${fd === 1 ? 'uno difícil' : `${fd} difíciles`}` : ''}`;
    const total = sig.casos - ahora.casos + sig.dificiles - ahora.dificiles;
    return { n, nombre: ahora.nombre, siguiente: sig.nombre, falta: `${falta} para ${/^(Jef|Dir)/.test(sig.nombre) ? 'llegar a' : 'ser'} ${sig.nombre.toLowerCase()}`, parte: Math.min(1, Math.max(0, 1 - (fc + fd) / total)) };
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
    ['veinticinco', 'Ya te conocen', 'Cura a veinticinco pacientes.'],
    ['cincuenta', 'Medio centenar', 'Cura a cincuenta pacientes.'],
    ['cien', 'Cien vidas', 'Cura a cien pacientes.'],
    ['vuelta', 'Segunda oportunidad', 'Cura a alguien que no salió bien la primera vez.'],
    ['solo', 'Sin chuleta', 'Tres estrellas sin llamar al doctor Botiz ni seguir la guía.'],
    ['doble', 'Doblando turno', 'Atiende a cinco en un día.'],
    ['dias3', 'Ya eres de la casa', 'Haz guardia tres días seguidos.'],
    ['noche', 'Guardia de noche', 'Cura a alguien entre las doce y las seis.'],
    ['honoris', 'Honoris causa', `Cura a todos los pacientes difíciles, los de dificultad ${DIFICIL} o más.`],
    ['todos', 'Sala de espera vacía', 'Cura a todos los pacientes.']
].map(([id, nombre, como]) => ({ id, nombre, como, especial: id === 'honoris' }));

/**
 * Las medallas que acaba de ganar. Se llama después de `apuntar`.
 * `c`: caso, fin, puntos, estrellas, casos (todos), antes (¿estaba pendiente?),
 * ayuda (¿ha llamado a Botiz?) y hora.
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
        veinticinco: p.resueltos.length >= 25,
        cincuenta: p.resueltos.length >= 50,
        cien: p.resueltos.length >= 100,
        vuelta: bien && c.antes,
        solo: c.estrellas === 3 && !c.ayuda && !c.guiado,
        doble: p.hoy.n >= 5,
        dias3: p.hoy.dias >= 3,
        noche: bien && c.hora < 6,
        honoris: c.casos.every((x) => x.dificultad < DIFICIL || p.resueltos.includes(x.id)),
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

// ═══════════════════ Títulos ═══════════════════

/** Los que puede llevar: uno por medalla, con el de honor delante. */
export const titulosDe = (f) => MEDALLAS.filter((m) => f.medallas.includes(m.id)).sort((a, b) => b.especial - a.especial);

/** El que lleva. Quien tiene el de honor y no ha elegido, lleva ese. */
export const tituloDe = (f) => titulosDe(f).find((t) => t.id === (f.titulo || 'honoris')) || null;

export const dibujoMedalla = (si) => `<svg viewBox="0 0 48 56" aria-hidden="true"><g stroke="#34444e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M12 2L24 26L36 2Z" fill="${si ? '#dc3a40' : '#c5d1d7'}"/><circle cx="24" cy="36" r="16" fill="${si ? '#ffc233' : '#e4ebee'}"/></g>${si ? '<path d="M24 26l3 6.500 7 .8-5.200 4.700 1.400 7L24 41.500 17.800 45l1.400-7L14 33.300l7-.8z" fill="#fff"/>' : ''}</svg>`;
