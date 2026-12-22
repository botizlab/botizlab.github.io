/**
 * El orden de los pacientes, las máquinas y las guías.
 * Si existe guardia/privado/, también juega esos casos enteros.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { CATALOGO, EQUIPO } from '../js/catalogo.js';
import { CASOS, FAMILIAS } from '../js/casos/indice.js';
import { solucion } from './soluciones.mjs';
import { nuevaPartida, hacer, cerrar, puntuar, apariencia, constantes } from '../js/motor.js';
import { progresoNuevo, siguiente, necesita, leFalta, conGuia, pasoDeGuia, apuntar, cola, fundir, reiniciado, conSecuela, jornada, hay } from '../js/recorrido.js';
import { avatar } from '../js/avatar.js';
import { imagen } from '../js/imagenes.js';
import { hayEscena } from '../js/escenas.js';

const leer = (n) => { const u = new URL(`../privado/${n}`, import.meta.url); return existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')) : null; };
const paquete = leer('paquete.json') || { casos: [], equipo: [], medicos: {} };
const soluciones = leer('soluciones.json') || {};
const accion = ([tipo, id]) => CATALOGO[tipo].find((a) => a.id === id);

/** Juega una lista de pasos con las máquinas que haya y devuelve la nota. */
function jugar(c, pasos, destino, equipo) {
    const e = nuevaPartida(c);
    for (const p of pasos) {
        const a = accion(p);
        assert.ok(a, `${c.id}: ${p} no existe`);
        assert.ok(!a.equipo || equipo.includes(a.equipo), `${c.id}: ${p} pide ${a.equipo}, que aún no se tiene`);
        assert.ok(!a.opciones || a.opciones.some((o) => o.id === p[2]), `${c.id}: ${p} sin opción válida`);
        assert.ok(hacer(e, ...p), `${c.id}: se ha acabado antes de ${p}`);
    }
    cerrar(e, c.diagnostico, destino);
    return { e, p: puntuar(e) };
}

test('cada paciente se puede tratar con las máquinas que pide, y no viene antes', () => {
    const p = progresoNuevo();
    for (const c of CASOS) {
        for (const m of leFalta(p, c)) {
            assert.notEqual(siguiente(p, CASOS).id, c.id, `${c.id} viene sin ${m}`);
            p.equipo.push(m);
        }
        assert.equal(siguiente(p, CASOS).id, c.id);
        const [pasos, destino] = solucion(c, CASOS);
        if (c.guia) assert.equal(c.guia.at(-1).cerrar[0], c.diagnostico, c.id);
        const { e, p: nota } = jugar(c, pasos, destino, p.equipo);
        assert.equal(nota.estrellas, 3, `${c.id}: ${JSON.stringify(nota.partes)}`);
        assert.equal(nota.faltan.length, 0, `${c.id}: falta ${nota.faltan.map((f) => f.id)}`);
        if (c.guia) assert.equal(pasoDeGuia(c.guia, e.registro, new Set(['libreta', 'telefono'])), c.guia.at(-1));
        apuntar(p, c, 'cerrado', nota.puntos, nota.estrellas);
        assert.ok(!conGuia(p, c), 'la guía sale solo la primera vez');
    }
    assert.equal(p.racha, CASOS.length);
});

for (const c of paquete.casos) {
    test(`${c.id}: tiene solución, y con ella salen tres estrellas`, () => {
        const equipo = necesita(c);
        const destino = Object.keys(c.destinos).find((d) => c.destinos[d].bien);
        const { p } = jugar(c, soluciones[c.id], destino, equipo);
        assert.equal(p.estrellas, 3, JSON.stringify(p.partes));
        assert.equal(p.faltan.length, 0, p.faltan.map((f) => f.id).join());
        assert.equal(p.errores.length, 0);
    });
    test(`${c.id}: bien escrito y sin nada que se rompa`, () => {
        for (const tipo of ['preguntas', 'exploracion', 'pruebas', 'tratamientos']) {
            for (const id of Object.keys(c[tipo])) assert.ok(accion([tipo, id]), `${tipo}/${id}`);
            for (const a of CATALOGO[tipo]) for (const o of a.opciones || [null]) {
                const e = nuevaPartida(c);
                const r = hacer(e, tipo, a.id, o?.id);
                assert.ok(r.texto, `${tipo}/${a.id}`);
                assert.ok(!/NaN|undefined/.test(imagen(r.imagen) + avatar({ ...c.avatar, edad: c.edad, sexo: c.sexo }, apariencia(e))), `${tipo}/${a.id}`);
                assert.notEqual(e.fin, 'muerte', 'a la gente protegida no se le muere nadie');
            }
        }
        for (const k of c.claves) assert.ok(JSON.stringify([c.preguntas, c.exploracion, c.pruebas, c.tratamientos]).includes(`{"id":"${k.id}","tipo":"bien"}`), k.id);
        assert.ok(c.diagnosticos.some((d) => d.id === c.diagnostico));
        for (const d of CATALOGO.destinos) assert.ok(c.destinos[d.id], `falta decir qué pasa con ${d.id}`);
    });
}

test('con pacientes propios: la práctica, y desde ahí uno suyo y uno de todos', () => {
    const propios = [1, 2, 3, 4, 5, 6].map((n) => ({ id: `p${n}` }));
    const p = { ...progresoNuevo(), equipo: Object.keys(EQUIPO) };
    const antes = cola(p, CASOS, propios).map((c) => c.id);
    assert.deepEqual(cola(p, CASOS, propios).map((c) => c.id), antes, 'el orden no cambia');
    assert.deepEqual(cola(fundir(p, null), CASOS, propios).map((c) => c.id), antes);
    assert.equal(antes[0], CASOS[0].id);
    for (let i = 1; i <= 12; i++) assert.equal(/^p\d$/.test(antes[i]), i % 2 === 1, antes.join());
    assert.equal(new Set(antes).size, CASOS.length + 6);
    const ordenes = new Set(Array.from({ length: 30 }, () => cola(progresoNuevo(), CASOS, propios).map((c) => c.id).join()));
    assert.ok(ordenes.size > 20, 'el orden tiene que ser al azar');
});

test('barajado o no, el caso guiado va antes que los que se le parecen, y los difíciles al final', () => {
    for (let n = 0; n < 60; n++) {
        const l = cola(progresoNuevo(), CASOS, [{ id: 'x' }]).filter((c) => c.id !== 'x');
        for (const f of FAMILIAS) assert.deepEqual(l.filter((c) => c.familia === f.id).map((c) => c.id), f.casos.map((c) => c.id));
        for (let i = 1; i < l.length; i++) assert.ok(l[i].nivel >= l[i - 1].nivel);
    }
});

test('quien no salió bien no vuelve mientras quede alguien nuevo', () => {
    const p = { ...progresoNuevo(), equipo: Object.keys(EQUIPO) };
    apuntar(p, CASOS[0], 'relevo', 0, 0);
    const vistos = [];
    for (let i = 0; i < CASOS.length; i++) {
        if (i === 4) {
            const rep = p.reputacion, c = siguiente(p, CASOS);
            apuntar(p, c, 'saltado', 0, 0);
            assert.equal(p.reputacion, rep - 50);
            assert.equal(p.racha, 0);
            vistos.push(c.id);
            continue;
        }
        const c = siguiente(p, CASOS); vistos.push(c.id); apuntar(p, c, 'cerrado', 900, 3);
    }
    assert.deepEqual(vistos, [...CASOS.slice(1), CASOS[0]].map((c) => c.id));
    assert.equal(siguiente(p, CASOS).id, CASOS[5].id, 'el saltado es el único que falta');
});

test('los suyos salen todos primero, intercalados y sin repetir a nadie, se falle a quien se falle', () => {
    const propios = [...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `p${n}`, ultimo: n === 3, propio: true, estrena: ['tc'] })), ...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `v${n}`, vuelve: `p${n}`, propio: true, estrena: ['ecg'] }))];
    for (const modo of ['', 'sencillo', 'avanzado']) for (let vez = 0; vez < 20; vez++) {
        const p = { ...progresoNuevo(), modo }, vistos = [];
        for (let i = 0; i < 25; i++) {
            const c = siguiente(p, CASOS, propios);
            vistos.push(c.id);
            const fin = ['cerrado', 'cerrado', 'saltado', 'relevo', 'enfado'][(i * 7 + vez) % 5];
            apuntar(p, c, fin, 900, fin === 'cerrado' ? 3 : 0);
        }
        const salen = vistos.join();
        assert.equal(new Set(vistos).size, 25, salen);
        vistos.forEach((id, i) => assert.equal(/^[pv]\d$/.test(id), i % 2 === 1, salen));
        assert.ok(vistos.slice(0, 13).filter((id) => /^p/.test(id)).length === 6 && vistos[11] === 'p3', salen);
    }
    // Quien ya llevaba muchos de los demás también empieza a alternar
    const q = progresoNuevo();
    for (const c of CASOS.filter((x) => !necesita(x).length).slice(0, 9)) apuntar(q, c, 'cerrado', 900, 3);
    const l = Array.from({ length: 6 }, () => { const c = siguiente(q, CASOS, propios); apuntar(q, c, 'cerrado', 900, 3); return !!c.propio; });
    assert.deepEqual(l, [true, false, true, false, true, false]);
});

test('la jornada cuenta los de hoy y los días seguidos', () => {
    const p = progresoNuevo(), DIA = 864e5, t = new Date(2026, 11, 23, 12).getTime();
    apuntar(p, CASOS[0], 'cerrado', 900, 3, t);
    apuntar(p, CASOS[1], 'cerrado', 900, 3, t + 1000);
    assert.deepEqual([p.hoy.n, p.hoy.dias], [2, 1]);
    apuntar(p, CASOS[2], 'saltado', 0, 0, t + 2000);
    assert.equal(p.hoy.n, 2, 'saltar no cuenta');
    apuntar(p, CASOS[2], 'cerrado', 900, 3, t + DIA);
    assert.deepEqual([p.hoy.n, p.hoy.dias], [1, 2]);
    assert.equal(jornada(p, t + 3 * DIA).dias, 0, 'si se falta un día, se pierde');
});

test('si alguien se va con otro médico, baja la reputación y no cuenta su nota', () => {
    const p = progresoNuevo();
    apuntar(p, CASOS[0], 'cerrado', 900, 3);
    assert.equal(apuntar(p, CASOS[1], 'enfado', 120, 0), 0);
    assert.equal(p.reputacion, 850);
    assert.ok(p.pendientes.includes(CASOS[1].id) && !(CASOS[1].id in p.mejores));
});

test('repetir un caso solo suma lo que se mejora', () => {
    const p = progresoNuevo();
    assert.equal(apuntar(p, CASOS[0], 'cerrado', 700, 2), 700);
    assert.equal(apuntar(p, CASOS[0], 'cerrado', 500, 1), 0);
    assert.equal(apuntar(p, CASOS[0], 'cerrado', 900, 3), 200);
    assert.equal(p.reputacion, 900);
});

test('al juntar dos móviles no se pierde nada ni se suma dos veces', () => {
    const p = { ...progresoNuevo(), cambiado: 5, reputacion: 1650, mejores: { a: 900, b: 800 }, resueltos: ['a', 'b'], pendientes: ['c'], equipo: ['rx'], orden: ['x', 'y'] };
    const q = { ...progresoNuevo(), cambiado: 9, reputacion: 1700, mejores: { a: 1000, c: 700 }, resueltos: ['a', 'c'], pendientes: ['b'], equipo: ['orina'] };
    for (const r of [fundir(p, q), fundir(q, p)]) {
        assert.deepEqual(r.mejores, { a: 1000, b: 800, c: 700 });
        assert.equal(r.reputacion, 2500);
        assert.deepEqual(r.resueltos.sort(), ['a', 'b', 'c']);
        assert.deepEqual(r.pendientes, []);
        assert.deepEqual(r.equipo.sort(), ['orina', 'rx']);
        assert.deepEqual(r.orden, ['x', 'y']);
    }
    assert.deepEqual(fundir(p, p), p);
    assert.deepEqual(fundir(p, null), p);
    assert.equal(fundir(null, null).reputacion, 0);
});

test('cada acción tiene su escena y su máquina existe', () => {
    for (const tipo of ['exploracion', 'pruebas', 'tratamientos']) for (const a of CATALOGO[tipo]) {
        if (a.escena) assert.ok(hayEscena(a.escena), `${a.id}: escena ${a.escena}`);
        if (a.equipo) assert.ok(EQUIPO[a.equipo], `${a.id}: equipo ${a.equipo}`);
    }
});

test('nada de la carpeta privada se nombra en el código público', () => {
    const publico = ['app', 'recorrido', 'cuenta', 'acceso', 'medico', 'avatar', 'escenas', 'motor', 'catalogo'].map((f) => {
        const u = new URL(`../js/${f}.js`, import.meta.url);
        return existsSync(u) ? readFileSync(u, 'utf8') : '';
    }).join('\n').replaceAll('Carlos, el doctor Botiz', ''); // quien lo ha hecho, que sí quiere salir
    for (const n of [...paquete.casos, ...Object.values(paquete.medicos)].map((x) => x.nombre)) {
        assert.ok(!new RegExp(`\\b${n}\\b`).test(publico), `aparece un nombre real: ${n}`);
    }
    for (const c of [...CASOS]) assert.ok(constantes(nuevaPartida(c)).fc > 40);
});

test('reiniciar borra el progreso, y otra copia vieja no lo resucita', () => {
    const viejo = { ...progresoNuevo(), medico: { sexo: 'm' }, resueltos: ['a'], mejores: { a: 900 }, reputacion: 900, equipo: ['rx'], cambiado: 5 };
    const cero = { ...reiniciado(viejo, 100), cambiado: 100 };
    assert.deepEqual([cero.resueltos, cero.reputacion, cero.equipo, cero.mejores], [[], 0, [], {}]);
    assert.deepEqual(cero.medico, { sexo: 'm' });
    // Aunque el otro aparato haya jugado después sin enterarse
    const otro = { ...viejo, resueltos: ['a', 'b'], cambiado: 200 };
    for (const f of [fundir(cero, otro), fundir(otro, cero)]) assert.deepEqual(f.resueltos, []);
    // Y lo que se juegue desde ahí sí se junta
    const sigue = { ...cero, resueltos: ['b'], mejores: { b: 700 }, reputacion: 700, cambiado: 300 };
    assert.deepEqual(fundir(cero, sigue).resueltos, ['b']);
    assert.deepEqual(fundir(null, sigue).resueltos, ['b']);
    assert.ok(reiniciado(cero, 50).reinicio > cero.reinicio, 'un reloj atrasado no lo estropea');
});

test('el que va último cierra los suyos, y quien vuelve lo hace después de conocer a todos', () => {
    const propios = [...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `p${n}`, ultimo: n === 3, propio: true })), ...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `v${n}`, vuelve: `p${n}`, estrena: ['ecg'] }))];
    for (let i = 0; i < 40; i++) {
        const ids = cola(progresoNuevo(), CASOS, propios).map((c) => c.id);
        assert.equal(ids[11], 'p3');
        assert.equal(ids.length, new Set(ids).size);
        assert.equal(ids.length, CASOS.length + 12);
        for (let k = 1; k <= 6; k++) assert.ok(ids.indexOf(`v${k}`) > ids.indexOf('p3'));
    }
    // Entera, fallando a uno a propósito: ese caso se queda para el final
    const p = { ...progresoNuevo(), equipo: Object.keys(EQUIPO) }, vistos = [];
    for (let i = 0; i < CASOS.length + 13; i++) {
        const c = siguiente(p, CASOS, propios);
        if (c.vuelve) assert.ok(propios.slice(0, 6).every((x) => vistos.includes(x.id)), `${c.id} llega antes que otro amigo`);
        const falla = c.id === 'p1' && !vistos.includes('p1');
        vistos.push(c.id);
        apuntar(p, c, 'cerrado', falla ? 100 : 900, falla ? 0 : 3);
    }
    assert.equal(p.resueltos.length, CASOS.length + 12);
    assert.equal(vistos.lastIndexOf('p1'), vistos.length - 1);
    // Sin aparatos para casi nadie, el último sigue esperando a los demás
    const q = progresoNuevo();
    for (let i = 0; i < 8; i++) {
        const c = siguiente(q, CASOS, propios);
        if (c.id === 'p3') assert.equal(['p1', 'p2', 'p4', 'p5', 'p6'].filter((x) => !q.resueltos.includes(x)).length, 0);
        apuntar(q, c, 'cerrado', 900, 3);
    }
    assert.ok(conSecuela({ ...progresoNuevo(), mejores: { p1: 700 } }, propios[6]));
    assert.ok(!conSecuela({ ...progresoNuevo(), mejores: { p1: 900 } }, propios[6]));
    assert.ok(nuevaPartida(CASOS[0], true).hechos.has('secuela'));
});

test('en el modo sencillo vienen todos sin comprar nada y siempre hay con qué atenderlos', () => {
    const p = { ...progresoNuevo(), modo: 'sencillo' }, propios = paquete.casos, todos = [...CASOS, ...propios];
    const maquinas = () => Object.keys(EQUIPO).filter((m) => hay(p, m, todos));
    assert.deepEqual(maquinas(), [], 'el primer día no hay máquinas que estorben');
    let antes = 0;
    for (let i = 0; i < todos.length; i++) {
        const c = siguiente(p, CASOS, propios);
        assert.ok(!p.resueltos.includes(c.id), `${c.id} se repite con gente por venir`);
        for (const m of necesita(c)) assert.ok(hay(p, m, todos, c), `${c.id}: falta ${m}`);
        apuntar(p, c, 'cerrado', 900, 3);
        assert.ok(maquinas().length >= antes);
        antes = maquinas().length;
    }
    assert.equal(p.resueltos.length, todos.length);
    assert.deepEqual(p.equipo, [], 'nada de esto se queda comprado');
    p.modo = 'avanzado';
    assert.deepEqual(maquinas(), [], 'en el avanzado hay que comprarlas');
});

test('el modo se conserva al reiniciar y al juntar dos copias', () => {
    assert.equal(reiniciado({ ...progresoNuevo(), modo: 'avanzado' }).modo, 'avanzado');
    assert.equal(fundir({ ...progresoNuevo(), modo: 'sencillo', cambiado: 1 }, { ...progresoNuevo(), cambiado: 2 }).modo, 'sencillo');
    assert.equal(fundir({ ...progresoNuevo(), modo: 'sencillo', cambiado: 1 }, { ...progresoNuevo(), modo: 'avanzado', cambiado: 2 }).modo, 'avanzado');
});
