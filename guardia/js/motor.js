/**
 * El motor: las reglas del juego, sin nada de pantalla.
 *
 * No toca el DOM a propósito. Así los casos se pueden probar con Node
 * (guardia/pruebas/) sin abrir un navegador, que es la única forma de saber
 * que treinta casos siguen teniendo solución después de cada cambio.
 *
 * El tiempo solo corre cuando haces algo. Pensar es gratis: esto es para
 * aprender, no para ver quién toca más deprisa.
 */

import { buscarAccion } from './catalogo.js';

const limitar = (n, min, max) => Math.min(max, Math.max(min, n));

/**
 * ¿Se cumple la condición de una regla?
 *
 * Puede ser una función, o un texto con lo que tiene que haber pasado:
 * 'via !drenaje vida<40'. Con textos el caso es solo datos, y puede venir de
 * la base de datos sin ejecutar nada que llegue de fuera.
 */
export function cumple(si, e) {
    if (!si) return true;
    if (typeof si === 'function') return si(e);
    return si.split(' ').every((t) => {
        const v = t.match(/^vida([<>])(\d+)$/);
        if (v) return v[1] === '<' ? e.vida < +v[2] : e.vida > +v[2];
        return t[0] === '!' ? !e.hechos.has(t.slice(1)) : e.hechos.has(t);
    });
}

/** Cómo se ve ahora. Si es una lista, se van sumando las que se cumplen. */
export function apariencia(e) {
    const a = e.caso.apariencia;
    const est = typeof a === 'function' ? a(e)
        : Object.assign({}, ...(a || []).filter((x) => cumple(x.si, e)), { si: undefined });
    if (e.fin === 'muerte') est.expresion = 'dormido';
    return est;
}

/** A los niños y a la gente protegida no se les muere nadie: llega un relevo. */
export const protegido = (caso) => caso.edad < 16 || !!caso.protegido;

/** `secuela`: vuelve otro día y la primera vez no quedó bien del todo. */
export function nuevaPartida(caso, secuela = false) {
    return {
        caso,
        minuto: 0,
        vida: caso.vida,
        hechos: new Set(secuela ? ['secuela'] : []), // lo que ya ha pasado: 'oxigeno', 'drenaje'…
        notas: new Map(),      // lo que saldrá en la ficha final, sin repetir
        registro: [],          // la historia clínica, en orden
        fin: null              // null | 'muerte' | 'relevo' | 'cerrado' | 'saltado'
    };
}

/** La fase que toca según lo que se haya hecho. La última que encaje gana. */
function fase(e) {
    return [...e.caso.fases].reverse().find((f) => cumple(f.si, e)) || e.caso.fases[0];
}

/** Las constantes del monitor. Salen de la fase y de lo mal que esté. */
export function constantes(e) {
    if (e.fin === 'muerte') return { fc: 0, tas: 0, tad: 0, sat: 0, fr: 0, temp: 36 };
    const f = fase(e);
    const g = 1 - limitar(e.vida, 0, 100) / 100;
    const c = {};
    for (const k of ['fc', 'tas', 'tad', 'sat', 'fr', 'temp']) {
        const v = f.mejor[k] + (f.peor[k] - f.mejor[k]) * g;
        c[k] = k === 'temp' ? Math.round(v * 10) / 10 : Math.round(v);
    }
    if (e.hechos.has('oxigeno')) c.sat += 4;
    c.sat = limitar(c.sat, 40, 99);
    return c;
}

export function estado(e) {
    if (e.fin === 'muerte') return 'parada';
    if (e.vida >= 80) return 'estable';
    if (e.vida >= 55) return 'grave';
    return 'critico';
}

function pasarTiempo(e, minutos) {
    e.minuto += minutos;
    e.vida = limitar(e.vida - fase(e).deterioro * minutos, 0, 100);
}

function anotar(e, nota) {
    if (nota && !e.notas.has(nota.id)) e.notas.set(nota.id, nota);
}

/**
 * Hace una acción y cuenta qué ha pasado.
 *
 * Cada caso define solo lo que le importa. Lo demás responde con el valor
 * normal del catálogo, así que se puede pedir cualquier cosa a cualquiera.
 */
export function hacer(e, tipo, id, opcion = null) {
    if (e.fin) return null;
    const accion = buscarAccion(tipo, id);
    const reglas = [].concat(e.caso[tipo]?.[id] || []);
    const regla = reglas.find((r) =>
        (!r.opcion || [].concat(r.opcion).includes(opcion)) && cumple(r.si, e));

    const r = regla || porDefecto(e, tipo, accion, opcion);
    const minutos = r.minutos ?? accion.min;

    pasarTiempo(e, minutos);
    if (r.vida) e.vida = limitar(e.vida + r.vida, 0, 100);
    for (const h of r.hechos || []) e.hechos.add(h);
    anotar(e, r.nota);

    // El electro sale con el mismo pulso que marca el monitor
    const dibujo = r.imagen?.tipo === 'ecg' ? { ...r.imagen, fc: constantes(e).fc } : r.imagen;

    const nombreOpcion = accion.opciones?.find((o) => o.id === opcion)?.nombre;
    const salida = {
        tipo, id, opcion, minutos,
        titulo: nombreOpcion ? `${accion.nombre}: ${nombreOpcion.toLowerCase()}` : accion.nombre,
        texto: r.texto,
        imagen: dibujo || null,
        escena: r.escena || accion.escena || null,
        minuto: e.minuto
    };
    e.registro.push(salida);

    if (e.vida <= 0) e.fin = protegido(e.caso) ? 'relevo' : 'muerte';
    salida.muerte = !!e.fin;
    return salida;
}

function porDefecto(e, tipo, accion, opcion) {
    const suyo = accion.opciones?.find((o) => o.id === opcion);
    const base = { texto: suyo?.normal || accion.normal, imagen: accion.imagen };
    if (tipo === 'tratamientos') {
        base.nota = {
            id: `sobra-${accion.id}`, tipo: 'mal', puntos: -15,
            texto: `${accion.nombre}: aquí no estaba indicado.`
        };
    } else if (tipo === 'pruebas') {
        base.nota = {
            id: `sobra-${accion.id}`, tipo: 'regular', puntos: -5,
            texto: `${accion.nombre}: aquí no aportaba nada y costaba tiempo.`
        };
    }
    return base;
}

/** Último paso: diagnóstico y destino. */
export function cerrar(e, diagnostico, destino) {
    if (e.fin) return;
    e.fin = 'cerrado';
    e.diagnostico = diagnostico;
    e.destino = destino;
    const regla = e.caso.destinos[destino];
    // Mandar a casa a quien todavía está inestable es peor que no acertar
    e.destinoBien = !!regla?.bien && cumple(regla.si, e);
    e.destinoTexto = e.destinoBien ? regla.texto : (regla?.mal || 'No era el destino adecuado para este paciente.');
}

export function saltar(e) {
    e.fin = 'saltado';
}

/** La nota, sobre 1000, y de dónde sale. */
export function puntuar(e) {
    const claves = e.caso.claves;
    const total = claves.reduce((s, c) => s + c.puntos, 0);
    const notas = [...e.notas.values()];
    const bien = claves.filter((c) => e.notas.has(c.id));
    const faltan = claves.filter((c) => !e.notas.has(c.id));
    const errores = notas.filter((n) => n.puntos < 0);

    const suma = bien.reduce((s, c) => s + c.puntos, 0) + errores.reduce((s, n) => s + n.puntos, 0);
    const actuacion = Math.round(500 * limitar(suma / total, 0, 1));
    const vivo = e.fin === 'cerrado';
    const diagnostico = vivo && e.diagnostico === e.caso.diagnostico ? 200 : 0;
    const destino = vivo && e.destinoBien ? 100 : 0;
    const rapidez = vivo ? Math.round(100 * limitar(1 - (e.minuto - e.caso.tiempoIdeal) / e.caso.tiempoIdeal, 0, 1)) : 0;
    // Estable ahora, pero mandado donde no debe: no cuenta como paciente a salvo
    const salud = vivo && e.destinoBien ? Math.round(e.vida) : 0;

    let puntos = actuacion + diagnostico + destino + rapidez + salud;
    if (e.fin === 'muerte' || e.fin === 'relevo') puntos = Math.round(actuacion * 0.3);
    if (e.fin === 'saltado') puntos = 0;

    const estrellas = !vivo ? 0 : puntos >= 850 && e.destinoBien ? 3 : puntos >= 600 && e.destinoBien ? 2 : puntos >= 350 ? 1 : 0;
    return {
        puntos, estrellas, bien, faltan, errores,
        regulares: notas.filter((n) => n.tipo === 'regular'),
        partes: { actuacion, diagnostico, destino, rapidez, salud }
    };
}
