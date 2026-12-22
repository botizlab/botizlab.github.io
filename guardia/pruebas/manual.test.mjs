/** El manual: que esté completo, y que con lo descubierto apunte a lo que es. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { ENFERMEDADES, HALLAZGOS, NOMBRE, PRUEBAS, TRATAMIENTOS } from '../js/manual.js';
import { alLlegar, descubierto, posibles, enfermedad, hallazgosDe } from '../js/pistas.js';
import { CATALOGO } from '../js/catalogo.js';
import { CASOS } from '../js/casos/indice.js';
import { nuevaPartida, hacer } from '../js/motor.js';
import { solucion } from './soluciones.mjs';

const leer = (n) => { const u = new URL(`../privado/${n}`, import.meta.url); return existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')) : null; };
const TODOS = [...CASOS, ...(leer('paquete.json')?.casos || [])];
const camino = (c) => solucion(c, CASOS)?.[0] || leer('soluciones.json')?.[c.id];

test('todo lo que se menciona existe', () => {
    assert.equal(Object.keys(NOMBRE).length, HALLAZGOS.flatMap((g) => g.lista).length, 'un hallazgo repetido');
    const usados = new Set();
    for (const x of ENFERMEDADES) for (const h of [...Object.keys(x.si), ...Object.keys(x.no)]) { assert.ok(NOMBRE[h], `${x.id}: ${h}`); usados.add(h); }
    for (const c of TODOS) {
        assert.ok(c.pistas, `${c.id} no tiene pistas`);
        for (const d of c.diagnosticos) assert.ok(enfermedad(d.id), `${c.id}: falta ${d.id} en el manual`);
        for (const [k, v] of Object.entries(c.pistas)) {
            const [tipo, id, op] = k.split('.');
            const reglas = [].concat(c[tipo]?.[id] || []);
            assert.ok(reglas.length && (!op || reglas.some((r) => [].concat(r.opcion || []).includes(op))), `${c.id}: ${k} no existe`);
            for (const h of [].concat(v).join(' ').split(' ').filter(Boolean)) assert.ok(NOMBRE[h], `${c.id}: ${h}`);
        }
    }
    for (const a of CATALOGO.pruebas) assert.ok(PRUEBAS[a.id], a.id);
    for (const a of CATALOGO.tratamientos) assert.ok(TRATAMIENTOS[a.id], a.id);
    for (const x of ENFERMEDADES) assert.ok(x.como || x.id === 'faringitis', x.id);
});

for (const c of TODOS) test(`${c.id}: con lo descubierto, el manual apunta a lo que es`, () => {
    const e = nuevaPartida(c);
    const antes = posibles(descubierto(e), c.diagnosticos);
    for (const p of camino(c)) hacer(e, ...p);
    const l = posibles(descubierto(e), c.diagnosticos);
    const ver = l.map((x) => `${x.id} ${x.puntos}`).join(', ') + ' | ' + descubierto(e).join(' ');
    assert.equal(l[0].id, c.diagnostico, ver);
    assert.ok(l[0].puntos - l[1].puntos >= 4, 'muy justo: ' + ver);
    assert.equal(l[0].pega, 'mucho', ver);
    assert.ok(antes[0].encaja < 0.85, 'nada más llegar no se sabe: ' + antes.map((x) => `${x.id} ${x.puntos}`));
});

test('sin hacer nada, solo se sabe lo del monitor; y lo normal también enseña', () => {
    const e = nuevaPartida(CASOS.find((c) => c.id === 'neumonia-leve'));
    assert.deepEqual(descubierto(e), alLlegar(e.caso));
    const r = hacer(e, 'exploracion', 'renal');
    assert.deepEqual(hallazgosDe(e.caso, r), ['renal-ok']);
    assert.ok(descubierto(e).includes('renal-ok'));
});

test('a nadie se le apunta un hallazgo que no puede tener', () => {
    const suyos = { h: ['pildora', 'embarazo', 'retraso', 'regla-abundante', 'flujo', 'cuello-utero', 'ovario', 'utero-vacio'], m: ['testiculo'] };
    for (const c of TODOS) {
        const tiene = Object.values(c.pistas).flat().flatMap((x) => x.split(' '));
        for (const h of suyos[c.sexo]) assert.ok(!tiene.includes(h), `${c.id}: ${NOMBRE[h]}`);
    }
});
