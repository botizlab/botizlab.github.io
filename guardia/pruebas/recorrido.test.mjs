/**
 * El orden de los pacientes, las máquinas y las guías.
 * Si existe guardia/privado/, también juega esos casos enteros.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { CATALOGO, EQUIPO } from '../js/catalogo.js';
import { CASOS } from '../js/casos/indice.js';
import { nuevaPartida, hacer, cerrar, puntuar, apariencia, constantes } from '../js/motor.js';
import { progresoNuevo, siguiente, materialNuevo, conGuia, pasoDeGuia, apuntar, cola, fundir, reiniciado, conSecuela } from '../js/recorrido.js';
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
        assert.ok(!a.equipo || equipo.includes(a.equipo), `${c.id}: ${p} pide ${a.equipo}, que aún no ha llegado`);
        assert.ok(!a.opciones || a.opciones.some((o) => o.id === p[2]), `${c.id}: ${p} sin opción válida`);
        assert.ok(hacer(e, ...p), `${c.id}: se ha acabado antes de ${p}`);
    }
    cerrar(e, c.diagnostico, destino);
    return { e, p: puntuar(e) };
}

test('siguiendo las guías se llega al final con tres estrellas y sin usar nada bloqueado', () => {
    const p = progresoNuevo();
    for (const c of CASOS) {
        assert.equal(siguiente(p, CASOS).id, c.id);
        p.equipo.push(...materialNuevo(p, c));
        if (c.guia) {
            const fin = c.guia.at(-1).cerrar;
            assert.equal(fin[0], c.diagnostico, c.id);
            const { e, p: nota } = jugar(c, c.guia.filter((g) => g.haz).map((g) => g.haz), fin[1], p.equipo);
            assert.equal(nota.estrellas, 3, `${c.id}: ${JSON.stringify(nota.partes)}`);
            assert.equal(nota.faltan.length, 0, `${c.id}: falta ${nota.faltan.map((f) => f.id)}`);
            assert.equal(pasoDeGuia(c.guia, e.registro), c.guia.at(-1));
            apuntar(p, c, 'cerrado', nota.puntos, nota.estrellas);
            assert.ok(!conGuia(p, c), 'la guía sale solo la primera vez');
        } else apuntar(p, c, 'cerrado', 900, 3);
    }
});

for (const c of paquete.casos) {
    test(`${c.id}: tiene solución, y con ella salen tres estrellas`, () => {
        // Quien vuelve lo hace después del neumotórax, que trae lo de críticos
        const equipo = ['orina', 'rx', ...paquete.equipo, ...(c.vuelve ? ['criticos', ...(c.estrena || [])] : [])];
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

test('los casos de la cuenta van después de las prácticas, en un orden que no cambia', () => {
    const propios = [1, 2, 3, 4, 5, 6].map((n) => ({ id: `p${n}` }));
    const p = progresoNuevo();
    const antes = cola(p, CASOS, propios).map((c) => c.id);
    assert.deepEqual(cola(p, CASOS, propios).map((c) => c.id), antes);
    const n = CASOS.filter((c) => c.practicas).length;
    assert.deepEqual(antes.slice(n, n + 6).sort(), propios.map((c) => c.id));
    const ordenes = new Set(Array.from({ length: 30 }, () => cola(progresoNuevo(), CASOS, propios).map((c) => c.id).join()));
    assert.ok(ordenes.size > 5, 'el orden tiene que ser al azar');
    assert.deepEqual(materialNuevo(p, propios[2], propios, ['eco', 'tc']), ['eco', 'tc'], 'el material llega junto, para no dar pistas');
});

test('una práctica fallada se repite; otro caso fallado o saltado vuelve al final', () => {
    const p = progresoNuevo();
    apuntar(p, CASOS[0], 'relevo', 0, 0);
    assert.equal(siguiente(p, CASOS).id, CASOS[0].id);
    for (const c of CASOS.filter((x) => x.practicas)) apuntar(p, c, 'cerrado', 900, 3);
    const propios = [{ id: 'a' }, { id: 'b' }];
    const primero = siguiente(p, CASOS, propios);
    const rep = p.reputacion;
    apuntar(p, primero, 'saltado', 0, 0);
    assert.equal(p.reputacion, rep - 50);
    assert.notEqual(siguiente(p, CASOS, propios).id, primero.id);
    for (const c of [...propios, ...CASOS]) if (c.id !== primero.id) apuntar(p, c, 'cerrado', 900, 3);
    assert.equal(siguiente(p, CASOS, propios).id, primero.id);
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
    }).join('\n');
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

test('el que va último va último, y quien vuelve lo hace después, repartido y solo si se curó', () => {
    const propios = [...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `p${n}`, ultimo: n === 3 })), ...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `v${n}`, vuelve: `p${n}`, estrena: ['ecg'] }))];
    const n = CASOS.filter((c) => c.practicas).length;
    for (let i = 0; i < 40; i++) {
        const p = progresoNuevo();
        const ids = cola(p, CASOS, propios).map((c) => c.id);
        assert.equal(ids[n + 5], 'p3');
        assert.equal(ids.length, new Set(ids).size);
        assert.equal(ids.length, CASOS.length + 12);
        for (let k = 1; k < ids.length; k++) assert.ok(!(ids[k][0] === 'v' && ids[k - 1][0] === 'v' && k < n + 6 + (CASOS.length - n)), 'dos regresos seguidos');
        for (let k = 1; k <= 6; k++) assert.ok(ids.indexOf(`v${k}`) > ids.indexOf('p3'));
    }
    // Entera, fallando a uno a propósito: su regreso espera
    const p = progresoNuevo(), vistos = [];
    for (let i = 0; i < CASOS.length + 11; i++) {
        const c = siguiente(p, CASOS, propios);
        if (c.vuelve) assert.ok(p.resueltos.includes(c.vuelve), `${c.id} llega antes de curarse`);
        vistos.push(c.id);
        apuntar(p, c, 'cerrado', c.id === 'p1' && vistos.filter((x) => x === 'p1').length === 1 ? 100 : 900, c.id === 'p1' && vistos.filter((x) => x === 'p1').length === 1 ? 0 : 3);
    }
    assert.ok(vistos.indexOf('v1') === -1 || vistos.lastIndexOf('p1') < vistos.indexOf('v1'));
    assert.deepEqual(materialNuevo(progresoNuevo(), propios[6], propios, ['tc']), ['ecg']);
    assert.ok(conSecuela({ ...progresoNuevo(), mejores: { p1: 700 } }, propios[6]));
    assert.ok(!conSecuela({ ...progresoNuevo(), mejores: { p1: 900 } }, propios[6]));
    assert.ok(nuevaPartida(CASOS[0], true).hechos.has('secuela'));
});
