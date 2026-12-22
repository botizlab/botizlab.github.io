/** La libreta: que lo que dice que hay que hacer se encuentre, y valga, en la consulta. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { CASOS } from '../js/casos/indice.js';
import { CATALOGO, QUE_ES, buscarAccion, dentroDe, viene } from '../js/catalogo.js';
import { PLAN } from '../js/plan.js';
import { misiones, porDonde } from '../js/libreta.js';
import { pista } from '../js/botiz.js';
import { enfermedad } from '../js/pistas.js';
import { nuevaPartida, hacer } from '../js/motor.js';
import { solucion } from './soluciones.mjs';

const leer = (n) => { const u = new URL(`../privado/${n}`, import.meta.url); return existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')) : null; };
const TODOS = [...CASOS, ...(leer('paquete.json')?.casos || [])];
const camino = (c) => leer('soluciones.json')?.[c.id] || solucion(c, CASOS)[0];

test('cada prueba o tratamiento importante sale en la hoja de su enfermedad', () => {
    for (const c of TODOS) {
        const plan = PLAN[enfermedad(c.diagnostico).id];
        assert.ok(plan, `${c.id}: sin pasos`);
        for (const k of c.claves) {
            const sirve = ['pruebas', 'tratamientos'].flatMap((t) => Object.entries(c[t] || {}).filter(([, r]) => [].concat(r).some((x) => x.nota?.tipo === 'bien' && x.nota.id === k.id)).map(([id]) => `${t} ${id}`));
            if (sirve.length) assert.ok(plan.some((p) => p.una.some((y) => sirve.includes(`${p.tipo} ${y.id}`))), `${c.id}: la hoja no dice «${k.texto}» (${sirve})`);
        }
    }
});

test('seguir la hoja de la enfermedad no hace daño', () => {
    for (const c of TODOS) for (const p of PLAN[enfermedad(c.diagnostico).id]) for (const y of p.cuando ? [] : p.una) {
        const a = buscarAccion(p.tipo, y.id), reglas = [].concat(c[p.tipo]?.[y.id] || []);
        if (['preguntas', 'exploracion', 'destinos'].includes(p.tipo) || a.nuncaSobra) continue;
        assert.ok(viene(a, c), `${c.id}: ${a.nombre} no le toca`);
        assert.ok(reglas.length, `${c.id}: ${a.nombre} contaría como de más`);
        assert.ok(reglas.some((r) => r.nota?.tipo !== 'mal'), `${c.id}: ${a.nombre} le perjudica`);
    }
});

test('la hoja dice bien adónde va, y siempre al final', () => {
    for (const [id, plan] of Object.entries(PLAN)) assert.equal(plan.at(-1).tipo, 'destinos', id);
    for (const c of TODOS) for (const p of PLAN[enfermedad(c.diagnostico).id]) if (p.tipo === 'destinos' && !p.cuando) {
        for (const y of p.una) assert.ok(c.destinos[y.id]?.bien, `${c.id}: no va a ${y.id}`);
    }
});

test('las misiones empiezan tapadas y se tachan todas por el buen camino', () => {
    for (const c of TODOS) {
        const e = nuevaPartida(c);
        assert.equal(misiones(e).length, c.claves.length);
        assert.ok(misiones(e).every((x) => !x.hecha && !x.dicha && x.haz[1]), c.id);
        assert.notEqual(porDonde(e).tipo, 'cerrar');
        for (const p of camino(c)) hacer(e, ...p);
        assert.deepEqual(misiones(e).filter((x) => !x.hecha).map((x) => x.id), [], c.id);
        assert.equal(porDonde(e).tipo, 'cerrar');
    }
});

test('preguntar por una misión habla de esa, y se queda destapada', () => {
    const e = nuevaPartida(CASOS.find((c) => c.id === 'infarto-st'));
    const m = misiones(e).find((x) => x.haz[1] === 'aas'), p = pista(e, m.id);
    assert.deepEqual(p.haz.slice(0, 2), ['tratamientos', 'aas']);
    e.pistas.add(p.clave);
    assert.ok(misiones(e).find((x) => x.id === m.id).dicha);
});

test('los nombres se entienden y las explicaciones son de cosas que existen', () => {
    for (const [tipo, l] of Object.entries(QUE_ES)) for (const id of Object.keys(l)) assert.ok(buscarAccion(tipo, id));
    for (const tipo of ['exploracion', 'pruebas', 'tratamientos']) for (const g of new Set(CATALOGO[tipo].map((a) => a.grupo))) assert.ok(dentroDe(g, CATALOGO[tipo].map((a) => a.id)), `${g}: no dice qué hay dentro`);
    assert.match(buscarAccion('tratamientos', 'morfina').nombre, /^Morfina/);
    assert.match(buscarAccion('tratamientos', 'aas').nombre, /^Aspirina/);
});
