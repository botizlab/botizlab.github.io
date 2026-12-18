/**
 * En qué orden llegan los pacientes y qué máquinas hay ya en el hospital.
 *
 * Primero, las prácticas: tres casos fáciles y guiados. Después, los de la
 * cuenta, si los hay, en un orden al azar que ya no cambia. Luego, el resto.
 * Una máquina nueva llega con el paciente que la necesita, y ese día hay guía.
 */

export const progresoNuevo = () => ({
    reputacion: 0,
    mejores: {},       // id del caso → mejor puntuación
    resueltos: [],     // los que ya han salido bien
    pendientes: [],    // saltados o fallados: volverán al final
    guiados: [],       // casos cuya guía ya se ha usado
    equipo: [],        // máquinas desbloqueadas
    orden: [],         // el orden al azar de los de la cuenta
    ultimo: null,
    medico: null,
    reinicio: 0,       // la última vez que se empezó de cero
    cambiado: 0        // cuándo, para saber qué copia es la más nueva
});

/** De cero. Se queda el médico, que no es progreso. */
export const reiniciado = (p, ahora = Date.now()) => ({ ...progresoNuevo(), medico: p.medico, reinicio: Math.max(ahora, (p.reinicio || 0) + 1) });

export function barajar(lista, azar = Math.random) {
    const l = [...lista];
    for (let i = l.length - 1; i > 0; i--) {
        const j = Math.floor(azar() * (i + 1));
        [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
}

/**
 * Junta dos copias del progreso, la de este navegador y la de la cuenta, sin
 * perder nada de ninguna. Lo que no se puede sumar sale de la más nueva.
 * Si una se ha reiniciado después, manda entera: lo borrado no vuelve.
 */
export function fundir(a, b) {
    const [ra, rb] = [a, b].map((p) => p?.reinicio || 0);
    if (ra !== rb) return { ...progresoNuevo(), ...(ra > rb ? a : b) };
    const [nueva, vieja] = [a, b].map((p) => ({ ...progresoNuevo(), ...p })).sort((x, y) => y.cambiado - x.cambiado);
    const unir = (k) => [...new Set([...vieja[k], ...nueva[k]])];
    const suma = (m) => Object.values(m).reduce((s, n) => s + n, 0);
    const mejores = { ...vieja.mejores };
    for (const [id, n] of Object.entries(nueva.mejores)) mejores[id] = Math.max(n, mejores[id] || 0);
    const resueltos = unir('resueltos');
    return {
        ...nueva,
        mejores, resueltos,
        pendientes: unir('pendientes').filter((id) => !resueltos.includes(id)),
        guiados: unir('guiados'),
        equipo: unir('equipo'),
        orden: nueva.orden.length ? nueva.orden : vieja.orden,
        medico: nueva.medico || vieja.medico,
        reputacion: nueva.reputacion + suma(mejores) - suma(nueva.mejores)
    };
}

/**
 * Todos los casos, en el orden en que le tocan a esta persona. Los de la
 * cuenta van al azar, salvo el que lleve `ultimo`. Los que llevan `vuelve` son
 * gente que regresa con otro problema: se reparten entre el resto.
 */
export function cola(p, casos, propios = []) {
    const primeros = propios.filter((c) => !c.vuelve);
    const ids = primeros.map((c) => c.id);
    if (p.orden.length !== ids.length || ids.some((id) => !p.orden.includes(id))) p.orden = barajar(ids);
    const visitas = p.orden.map((id) => primeros.find((c) => c.id === id)).sort((a, b) => !!a.ultimo - !!b.ultimo);
    const regresos = visitas.flatMap((v) => propios.filter((c) => c.vuelve === v.id));
    const resto = casos.filter((c) => !c.practicas).flatMap((c, i) => (i % 2 ? [c, ...regresos.splice(0, 1)] : [c]));
    return [...casos.filter((c) => c.practicas), ...visitas, ...resto, ...regresos];
}

/** Un regreso no llega hasta que la primera visita salió bien. */
const puedeVenir = (p, c) => !c.vuelve || p.resueltos.includes(c.vuelve);

export function siguiente(p, casos, propios = [], azar = Math.random) {
    const todos = cola(p, casos, propios).filter((c) => puedeVenir(p, c));
    const falta = (c) => !p.resueltos.includes(c.id);
    const nuevo = todos.find((c) => falta(c) && !p.pendientes.includes(c.id)) || todos.find((c) => falta(c) && c.id !== p.ultimo) || todos.find(falta);
    if (nuevo) return nuevo;
    const otros = todos.filter((c) => c.id !== p.ultimo);
    return otros[Math.floor(azar() * otros.length)] || todos[0];
}

/** ¿Le quedó algo de la otra vez? Solo si no se trató del todo bien. */
export const conSecuela = (p, caso) => !!caso.vuelve && (p.mejores[caso.vuelve] || 0) < 850;

/** Las máquinas que llegan con este paciente y que aún no tenía. */
export function materialNuevo(p, caso, propios = [], equipoPropio = []) {
    // Con los de la cuenta llega todo de golpe: una a una, darían la pista
    const trae = propios.some((c) => c.id === caso.id) && !caso.vuelve ? equipoPropio : caso.estrena || [];
    return trae.filter((m) => !p.equipo.includes(m));
}

export const conGuia = (p, caso) => !!caso.guia && !p.guiados.includes(caso.id);

/** El primer paso de la guía que falta por hacer. */
export function pasoDeGuia(guia, registro) {
    return guia.find((g) => g.cerrar || !registro.some((r) =>
        r.tipo === g.haz[0] && r.id === g.haz[1] && (!g.haz[2] || r.opcion === g.haz[2])));
}

/** Apunta cómo ha acabado un caso. Devuelve cuánto sube la reputación. */
export function apuntar(p, caso, fin, puntos, estrellas) {
    p.ultimo = caso.id;
    const bien = fin === 'cerrado' && estrellas >= 1;
    const quitar = (l) => l.filter((id) => id !== caso.id);
    p.pendientes = quitar(p.pendientes);
    if (fin === 'cerrado' && !p.guiados.includes(caso.id)) p.guiados.push(caso.id);
    if (bien) p.resueltos = [...quitar(p.resueltos), caso.id];
    // Las prácticas se repiten hasta que salen; el resto deja pasar al siguiente
    else if (!caso.practicas && !p.resueltos.includes(caso.id)) p.pendientes.push(caso.id);
    const sube = Math.max(0, puntos - (p.mejores[caso.id] || 0));
    if (sube) p.mejores[caso.id] = puntos;
    p.reputacion = Math.max(0, p.reputacion + (fin === 'saltado' ? -50 : sube));
    return sube;
}
