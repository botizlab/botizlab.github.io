/**
 * En qué orden llegan los pacientes y qué máquinas hay ya en el hospital.
 *
 * Van por familias: uno con guía y después dos parecidos, sin ayuda. En las
 * cuentas que traen sus propios pacientes se alternan: uno suyo, uno de todos.
 * Nadie repite mientras quede gente por conocer.
 * Las máquinas se compran (tienda.js), y quien necesite una que aún no hay no
 * viene hasta que esté. En el modo sencillo no hay compras: lo que pide cada
 * paciente aparece cuando llega.
 */
import { buscarAccion } from './catalogo.js';

export const progresoNuevo = () => ({
    reputacion: 0,
    mejores: {},       // id del caso → mejor puntuación
    resueltos: [],     // los que ya han salido bien
    pendientes: [],    // saltados o fallados: solo vuelven cuando no queda nadie nuevo
    modo: '',          // 'sencillo' o 'avanzado'. Solo lo eligen las cuentas con pacientes propios
    guiados: [],       // casos cuya guía ya se ha usado, y lo que Ñeki ha enseñado de la sala
    equipo: [],        // máquinas instaladas
    aparatos: {},      // máquina → las tiritas que costó
    orden: [],         // el orden al azar de los de la cuenta
    semilla: 0,        // y la de los demás, para que salga siempre igual
    visitas: [],       // las últimas: [caso, puntos, cómo acabó, cuándo]
    racha: 0,          // pacientes seguidos que han salido bien
    mejorRacha: 0,
    hoy: { d: '', n: 0, dias: 0 },   // cuántos hoy, y días seguidos de guardia
    medallas: [],
    ropa: [],          // la comprada en el vestuario, como 'gorro:navidad'
    regalos: [],       // la que es suya sin haberla pagado
    extra: 0,          // tiritas de repetir pacientes y del objetivo del día
    titulo: null,      // el que se enseña en el perfil
    rango: 0,          // el que ven los demás. Aquí siempre se calcula
    notas: {},         // id del caso → lo que se ha apuntado a mano
    ultimo: null,
    medico: null,
    reinicio: 0,       // la última vez que se empezó de cero
    cambiado: 0        // cuándo, para saber qué copia es la más nueva
});

const VISITAS = 60;

/** De cero. Se quedan el médico y su ropa, que no son progreso. */
export const reiniciado = (p, ahora = Date.now()) => ({ ...progresoNuevo(), medico: p.medico, modo: p.modo || '', regalos: [...new Set([...(p.regalos || []), ...(p.ropa || [])])], reinicio: Math.max(ahora, (p.reinicio || 0) + 1) });

export function barajar(lista, azar = Math.random) {
    const l = [...lista];
    for (let i = l.length - 1; i > 0; i--) {
        const j = Math.floor(azar() * (i + 1));
        [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
}

/** Azar que, con la misma semilla, sale igual. */
function conSemilla(s) {
    return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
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
    const visitas = [...new Map([...vieja.visitas, ...nueva.visitas].map((v) => [`${v[0]}${v[3]}`, v])).values()].sort((x, y) => x[3] - y[3]).slice(-VISITAS);
    return {
        ...nueva,
        mejores, resueltos, visitas,
        notas: { ...vieja.notas, ...nueva.notas },
        pendientes: unir('pendientes').filter((id) => !resueltos.includes(id)),
        guiados: unir('guiados'),
        equipo: unir('equipo'),
        aparatos: { ...vieja.aparatos, ...nueva.aparatos },
        medallas: unir('medallas'),
        ropa: unir('ropa'),
        regalos: unir('regalos'),
        extra: Math.max(nueva.extra, vieja.extra),
        mejorRacha: Math.max(nueva.mejorRacha, vieja.mejorRacha),
        hoy: [vieja.hoy, nueva.hoy].reduce((x, y) => (y.d > x.d || (y.d === x.d && y.n >= x.n) ? y : x)),
        orden: nueva.orden.length ? nueva.orden : vieja.orden,
        semilla: nueva.semilla || vieja.semilla,
        modo: nueva.modo || vieja.modo,
        medico: nueva.medico || vieja.medico,
        reputacion: nueva.reputacion + suma(mejores) - suma(nueva.mejores)
    };
}

/**
 * Todos los casos, en el orden en que le tocan a esta persona.
 *
 * Sin pacientes propios, tal como vienen. Con ellos: primero la práctica de
 * siempre, y desde ahí uno suyo y uno de los demás. Los demás van barajados por
 * familias, sin salirse de su nivel. El que lleva `ultimo` va el último de los
 * suyos, y los que llevan `vuelve`, gente que regresa con otro problema, detrás.
 */
export function cola(p, casos, propios = []) {
    if (!propios.length) return [...casos];
    const primeros = propios.filter((c) => !c.vuelve);
    const ids = primeros.map((c) => c.id);
    if (p.orden.length !== ids.length || ids.some((id) => !p.orden.includes(id))) p.orden = barajar(ids);
    if (!p.semilla) p.semilla = 1 + Math.floor(Math.random() * 2147483000);
    const visitas = p.orden.map((id) => primeros.find((c) => c.id === id)).sort((a, b) => !!a.ultimo - !!b.ultimo);
    const suyos = [...visitas, ...visitas.flatMap((v) => propios.filter((c) => c.vuelve === v.id))];

    const azar = conSemilla(p.semilla);
    const [practica, ...resto] = casos;
    const niveles = [...new Set(resto.map((c) => c.nivel))];
    const demas = niveles.flatMap((n) => {
        const delNivel = resto.filter((c) => c.nivel === n);
        return barajar([...new Set(delNivel.map((c) => c.familia))], azar).flatMap((f) => delNivel.filter((c) => c.familia === f));
    });
    const todos = [practica];
    while (suyos.length || demas.length) todos.push(...suyos.splice(0, 1), ...demas.splice(0, 1));
    return todos;
}

/** ¿Ya ha pasado por aquí, saliera como saliera? */
const visto = (p, id) => p.resueltos.includes(id) || p.pendientes.includes(id);

/** Un regreso espera a conocer a todos los suyos, y el último de ellos, a los demás. */
const leToca = (p, c, casos) => (!c.vuelve || (visto(p, c.vuelve) && !casos.some((x) => x.propio && !x.vuelve && !visto(p, x.id))))
    && (!c.ultimo || !casos.some((x) => x.propio && !x.ultimo && !x.vuelve && !visto(p, x.id)));

/** Los que quedan por curar y ya podrían llegar, si hubiera con qué atenderlos. */
export const porCurar = (p, casos) => casos.filter((c) => !p.resueltos.includes(c.id) && leToca(p, c, casos));

export const sencillo = (p) => p.modo === 'sencillo';

/** ¿Se puede usar esta máquina? Con un paciente propio, las que pida. En el modo sencillo, las de los que ya han venido y las de quien se atiende. */
export const hay = (p, m, casos, caso) => p.equipo.includes(m) || (!!caso?.propio && necesita(caso).includes(m)) || (sencillo(p) && casos.some((c) => (c === caso || p.resueltos.includes(c.id) || p.pendientes.includes(c.id)) && necesita(c).includes(m)));

/** Lo que falta en la clínica para poder atenderlo. Los propios no esperan a que se compre nada. */
export const leFalta = (p, caso) => (sencillo(p) || caso.propio ? [] : necesita(caso)).filter((m) => !p.equipo.includes(m));

/**
 * Quién llega ahora. Después de uno suyo, uno de los demás, y al revés, aunque
 * se haya empezado antes de que fuera así. Quien no salió bien no vuelve solo
 * hasta que no queda nadie nuevo; antes, se le puede llamar desde su ficha.
 */
export function siguiente(p, casos, propios = [], azar = Math.random) {
    const fila = cola(p, casos, propios);
    const todos = fila.filter((c) => leToca(p, c, fila) && !leFalta(p, c).length);
    const falta = (c) => !p.resueltos.includes(c.id);
    const nuevos = todos.filter((c) => !visto(p, c.id)), suyo = (c) => propios.some((x) => x.id === c.id);
    const tocaSuyo = p.visitas.length > 0 && !propios.some((x) => x.id === p.ultimo);
    const nuevo = nuevos.find((c) => suyo(c) === tocaSuyo) || nuevos[0]
        || todos.find((c) => falta(c) && c.id !== p.ultimo) || todos.find(falta);
    if (nuevo) return nuevo;
    // Nadie nuevo: sigue habiendo guardia, empezando por quien peor quedó
    const otros = todos.filter((c) => c.id !== p.ultimo);
    const flojos = otros.filter((c) => (p.mejores[c.id] || 0) < 850);
    const de = flojos.length ? flojos : otros;
    return de[Math.floor(azar() * de.length)] || todos[0];
}

/** ¿Le quedó algo de la otra vez? Solo si no se trató del todo bien. */
export const conSecuela = (p, caso) => !!caso.vuelve && (p.mejores[caso.vuelve] || 0) < 850;

/** Las máquinas sin las que no se puede llevar bien este caso. Se mira una vez por caso. */
const pide = new WeakMap();
export function necesita(caso) {
    if (pide.has(caso)) return pide.get(caso);
    const equipo = new Set(caso.estrena);
    for (const tipo of ['pruebas', 'tratamientos']) for (const [id, reglas] of Object.entries(caso[tipo] || {})) {
        const maquina = buscarAccion(tipo, id).equipo;
        if (maquina && [].concat(reglas).some((r) => r.nota?.tipo === 'bien')) equipo.add(maquina);
    }
    pide.set(caso, [...equipo]);
    return pide.get(caso);
}

export const conGuia = (p, caso) => !!caso.guia && !p.guiados.includes(caso.id);

/** El primer paso de la guía que falta por hacer. `vistos`: lo que ya se le ha enseñado, como el libro. */
export function pasoDeGuia(guia, registro, vistos = new Set()) {
    return guia.find((g) => g.cerrar || (g.mira ? !vistos.has(g.mira) : !registro.some((r) =>
        r.tipo === g.haz[0] && r.id === g.haz[1] && (!g.haz[2] || r.opcion === g.haz[2]))));
}

const dia = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** Los atendidos hoy y los días seguidos, contando con que ayer también hubiera. */
export function jornada(p, ahora = Date.now()) {
    const hoy = dia(ahora);
    if (p.hoy.d === hoy) return p.hoy;
    const ayer = new Date(ahora);
    ayer.setDate(ayer.getDate() - 1);
    return { d: hoy, n: 0, dias: p.hoy.d === dia(ayer) ? p.hoy.dias : 0 };
}

/** Apunta cómo ha acabado un caso. Devuelve cuánto sube la reputación. */
export function apuntar(p, caso, fin, puntos, estrellas, ahora = Date.now()) {
    p.ultimo = caso.id;
    const bien = fin === 'cerrado' && estrellas >= 1;
    const quitar = (l) => l.filter((id) => id !== caso.id);
    p.pendientes = quitar(p.pendientes);
    if (fin === 'cerrado' && caso.guia && !p.guiados.includes(caso.id)) p.guiados.push(caso.id);
    if (bien) p.resueltos = [...quitar(p.resueltos), caso.id];
    else if (!p.resueltos.includes(caso.id)) p.pendientes.push(caso.id);
    p.visitas = [...p.visitas, [caso.id, puntos, fin, ahora]].slice(-VISITAS);
    p.racha = bien ? p.racha + 1 : 0;
    p.mejorRacha = Math.max(p.mejorRacha, p.racha);
    // Solo cuenta quien se atiende hasta el final: perder a tres en un minuto no es una guardia
    if (fin === 'cerrado') {
        const j = jornada(p, ahora);
        p.hoy = { d: j.d, n: j.n + 1, dias: j.n ? j.dias : j.dias + 1 };
    }
    // Quien se va sin atender, o con otro médico, te quita fama
    const seFue = fin === 'saltado' || fin === 'enfado';
    const sube = seFue ? 0 : Math.max(0, puntos - (p.mejores[caso.id] || 0));
    if (sube) p.mejores[caso.id] = puntos;
    p.reputacion = Math.max(0, p.reputacion + (seFue ? -50 : sube));
    return sube;
}
