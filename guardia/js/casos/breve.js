/**
 * Atajos para escribir un paciente en pocas líneas. No hacen nada más: lo que
 * sale es un caso igual que los escritos a mano.
 */
import { avatarAlAzar } from '../avatar.js';
import { PISTAS } from '../pistas.js';
import { buscarAccion, viene } from '../catalogo.js';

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

// ═══════════════════ Pacientes en pocas líneas ═══════════════════

const TIPO = { P: 'preguntas', X: 'exploracion', L: 'pruebas', T: 'tratamientos' };
const PEOR = [128, 92, 54, 91, 28, 37.8];
const MUJER = /(madre|mujer|novia|hija|hermana|abuela|amiga|vecina|compañera|nieta|profesora|jefa)$/;
const trozos = (t) => t.trim().split(/\s*\|\s*/);
const ROPAS = ['#c9a0c8', '#8fb8de', '#e0a458', '#7fae8e', '#d98880', '#7f8fa6', '#b0a08a', '#6f9ab0'];

/** Azar que sale siempre igual para el mismo nombre. */
function azarDe(texto) {
    let s = 7;
    for (const l of texto) s = (s * 31 + l.codePointAt(0)) % 2147483647;
    const sigue = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    sigue(); sigue();
    return sigue;
}
/** La cara de alguien: al azar según su nombre, salvo lo que se diga en `av`. */
const cara = (clave, edad, sexo, av = {}) => ({ ...avatarAlAzar(azarDe(clave), { edad, sexo }), embarazo: false, ...av });
const acompana = (clave, [nombre, edad, av]) => {
    const azar = azarDe(clave + nombre), sexo = MUJER.test(nombre) ? 'm' : 'h';
    return { nombre, avatar: { ...cara(clave + nombre, edad, sexo), ropa: { color: ROPAS[Math.floor(azar() * ROPAS.length)] }, ...av } };
};
export const llano = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

/**
 * Una respuesta se escribe como 'texto' o [texto, nota, pistas, más]: `nota` es
 * el id de una clave o una nota entera; `pistas`, lo que se aprende; `más`, lo
 * que haga falta de la regla (si, vida, hechos, imagen…). Varias respuestas,
 * según el momento, son una lista de listas.
 */
function reglas(c, letra, grupo) {
    const tipo = TIPO[letra], salen = {};
    for (const [clave, v] of Object.entries(grupo || {})) {
        const [id, opcion] = clave.split('.');
        const lista = typeof v === 'string' ? [[v]] : Array.isArray(v[0]) ? v : [v];
        const suyas = lista.map(([texto, nota, , mas]) => ({
            texto, ...(opcion ? { opcion } : {}), ...(nota ? { nota: typeof nota === 'string' ? bien(nota) : nota } : {}),
            ...(letra === 'T' && typeof nota === 'string' ? { hechos: [id] } : {}), ...mas
        }));
        salen[id] = [...(salen[id] || []), ...suyas];
        const pistas = lista.map(([, , p]) => p || '');
        if (pistas.some(Boolean)) c.pistas[`${tipo}.${clave}`] = pistas.length > 1 ? pistas : pistas[0];
    }
    c[tipo] = salen;
}

const NO = {
    alta: { alta: '', observacion: 'No hay nada que vigilar aquí: puede seguir en casa.', planta: 'Esto se lleva en casa, no hace falta una cama.' },
    observacion: { alta: 'Es pronto para irse a casa: hay que ver cómo evoluciona unas horas.', planta: 'Unas horas de observación bastan.' },
    planta: { alta: 'Se va a casa sin lo que necesita.', observacion: 'Necesita más que unas horas de observación.' },
    uci: { alta: 'Así no puede irse a casa.', observacion: 'En observación no se le puede vigilar tan de cerca.', planta: 'En planta no se le puede vigilar tan de cerca.' },
    quirofano: { alta: 'Se va a casa con algo que hay que operar ya.', observacion: 'Esperar aquí solo empeora las cosas: hay que operar.', planta: 'No puede esperar en planta: hay que operar ya.' }
};

/**
 * Un paciente nuevo. Además de lo de siempre: `n` nombre, `llega`, `dice`, `av`
 * cara, `fam` [quién, edad], `c` constantes al llegar, `det` lo que empeora por
 * minuto, `mejora` [condición, constantes], `va` [destino, condición, texto],
 * `no` lo que pasa con otros destinos, `por` la explicación y `sol` el camino bueno.
 */
export function nuevo(x) {
    const { n, llega, dice, av, fam, c, peor = PEOR, det = 0, mejora, ap = [], va, no = {}, por, sol, P, X, L, T, dif, dx, dxs, ideal, ...resto } = x;
    const base = {
        vida: 88, ...resto, nombre: n, llegada: llega, saludo: dice, dificultad: dif, tiempoIdeal: ideal, diagnostico: dx, diagnosticos: dxs, explicacion: por, pistas: {}, sol,
        avatar: cara(x.id, x.edad, x.sexo, av),
        fases: [fase(null, det, c, peor), ...(mejora ? [fase(mejora[0], mejora[2] ?? -0.6, mejora[1] || c, peor)] : [])],
        apariencia: ap,
        destinos: { ...Object.fromEntries(Object.entries(NO[va[0]]).map(([k, mal]) => [k, { mal }])), ...Object.fromEntries(Object.entries(no).map(([k, mal]) => [k, { mal }])), [va[0]]: { bien: true, si: va[1], texto: va[2], mal: va[3] || 'Todavía falta algo importante antes de eso.' } }
    };
    if (fam) base.familiar = acompana(x.id, fam);
    for (const [letra, grupo] of [['P', P], ['X', X], ['L', L], ['T', T]]) reglas(base, letra, grupo);
    base.claves = trozos(base.claves).map((t) => { const [, id, puntos, texto] = t.match(/^(\S+) (\d+) (.+)$/); return [id, +puntos, texto]; });
    base.diagnosticos = trozos(dxs).map((t) => { const [, id, nombre] = t.match(/^(\S+) (.+)$/); return [id, nombre]; });
    return deSerie(caso(base));
}

/** Lo que se contesta a cualquiera sin que sea una pregunta de más. */
function deSerie(c) {
    const { preguntas: p, pruebas: l } = c;
    if (c.sexo === 'm' && c.edad > 12 && c.edad < 53) {
        c.preguntas = { embarazo: { texto: 'Hace dos semanas. Embarazada no estoy, seguro.' }, ...p };
        c.pruebas = { gestacion: { texto: 'Negativo.', imagen: { tipo: 'test', nombre: 'Embarazo' }, nota: reg('gestacion', 0, 'Test de embarazo: prudente en edad fértil.') }, ...l };
        if (!l.gestacion) c.pistas = { 'pruebas.gestacion': 'no-embarazo', ...c.pistas };
    } else if (c.familiar && c.edad < 11) {
        const dice = (t) => ({ texto: `${c.familiar.nombre}: «${t}»` });
        c.preguntas = { antecedentes: dice('Nada importante. Y las vacunas, al día.'), medicacion: dice('No toma nada.'), alergias: dice('Que sepamos, a nada.'), ...p };
    }
    return c;
}

/**
 * Otra persona con el mismo problema: cambia quién es, lo que cuenta y lo que
 * haga falta. Lo que se diga en P, X, L o T sustituye solo el texto, y la regla
 * sigue siendo la misma. Sin guía: ya se ha aprendido con la primera.
 */
export function variante(base, x) {
    const { n, edad, sexo = base.sexo, llega, dice, av, fam, dif, c, triaje } = x;
    const clave = x.id || `${base.id}-${llano(n)}`;
    const { guia, estrena, familiar, pistas, ...resto } = base;
    const v = {
        ...resto, id: clave, nombre: n, edad, sexo, base: base.base || base.id,
        ...(llega ? { llegada: llega } : {}), ...(dice ? { saludo: dice } : {}), ...(dif ? { dificultad: dif } : {}), ...(triaje ? { triaje } : {}),
        avatar: cara(clave, edad, sexo, av),
        ...(c ? { fases: base.fases.map((f, i) => (i ? f : { ...f, mejor: ct(c) })) } : {}),
        pistas: { ...(pistas || PISTAS[base.id]), ...x.pistas }
    };
    if (estrena) v.estrena = estrena;
    if (fam) v.familiar = acompana(clave, fam);
    for (const [letra, tipo] of Object.entries(TIPO)) {
        if (!x[letra]) continue;
        v[tipo] = { ...v[tipo] };
        for (const [k, texto] of Object.entries(x[letra])) {
            const [id, opcion] = k.split('.');
            const suyas = [].concat(v[tipo][id] || { texto: '' });
            const i = opcion ? suyas.findIndex((r) => [].concat(r.opcion || []).includes(opcion)) : 0;
            if (i < 0) throw new Error(`${clave}: ${k} no está en ${base.id}`);
            // Una lista cambia el texto de cada momento: antes y después del tratamiento, por ejemplo
            v[tipo][id] = suyas.map((r, j) => (Array.isArray(texto) ? { ...r, texto: texto[j] ?? r.texto } : j === i ? { ...r, texto } : r));
        }
    }
    // Lo que contaba quien acompañaba a la primera lo cuenta ahora quien viene con esta
    const antes = base.familiar?.nombre;
    if (antes && antes !== v.familiar?.nombre) v.preguntas = Object.fromEntries(Object.entries(v.preguntas).map(([k, l]) => [k, [].concat(l).map((r) => {
        if (!r.texto.startsWith(`${antes}: «`)) return r;
        if (!v.familiar) throw new Error(`${clave}: «${k}» lo contaba ${antes}`);
        return { ...r, texto: r.texto.replace(antes, v.familiar.nombre) };
    })]));
    // Los textos que nombran a la primera persona, o a quien la acompañaba, hablan ahora de esta
    const abajo = (t) => t[0].toLowerCase() + t.slice(1);
    const pares = [...(x.cambia || []), [base.nombre, n], ...(antes && v.familiar ? [[antes, v.familiar.nombre], [abajo(antes), abajo(v.familiar.nombre)]] : [])];
    for (const k of ['exploracion', 'pruebas', 'tratamientos', 'destinos', 'explicacion', 'claves', 'fases']) v[k] = cambiar(v[k], pares);
    return deSerie(sinLoQueNoViene(v));
}

/** A los 64 no se pregunta por un embarazo: fuera lo que a esta persona no se le puede hacer, y lo que puntuaba. */
function sinLoQueNoViene(v) {
    for (const tipo of Object.values(TIPO)) for (const id of Object.keys(v[tipo])) {
        if (viene(buscarAccion(tipo, id), v)) continue;
        const { [id]: _, ...quedan } = v[tipo];
        v[tipo] = quedan;
        v.pistas = Object.fromEntries(Object.entries(v.pistas).filter(([k]) => !`${k}.`.startsWith(`${tipo}.${id}.`)));
    }
    const ganan = new Set(Object.values(TIPO).flatMap((t) => Object.values(v[t]).flat().flatMap((r) => (r.nota?.tipo === 'bien' ? [r.nota.id] : []))));
    v.claves = v.claves.filter((k) => ganan.has(k.id));
    return v;
}

/** Cambia unas palabras por otras, enteras, en todos los textos de dentro. */
function cambiar(o, pares) {
    if (typeof o === 'string') return pares.reduce((t, [a, b]) => t.replace(new RegExp(`(?<![\\p{L}])${a}(?![\\p{L}])`, 'gu'), b), o);
    if (Array.isArray(o)) return o.map((y) => cambiar(y, pares));
    if (o && typeof o === 'object' && Object.getPrototypeOf(o) === Object.prototype) return Object.fromEntries(Object.entries(o).map(([k, y]) => [k, cambiar(y, pares)]));
    return o;
}

// ─── De dónde sale lo que se cuenta ───
export const msd = (tema, ruta) => [`Manual MSD: ${tema}`, encodeURI(MSD + ruta)];
export const nice = (tema, codigo) => [`Guía NICE: ${tema}`, `https://www.nice.org.uk/guidance/${codigo}/chapter/Recommendations`];
export const aafp = (tema, numero) => [`American Family Physician: ${tema}`, `https://www.aafp.org/pubs/afp/issues/${numero}.html`];
