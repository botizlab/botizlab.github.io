import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASOS } from '../js/casos/indice.js';
import { nuevaPartida, hacer, cerrar, puntuar, quedaNota } from '../js/motor.js';
import { CATALOGO } from '../js/catalogo.js';
import { zonaBuena, ZONAS } from '../js/consecuencias.js';
import { pista } from '../js/botiz.js';
import { silabas, timbre } from '../js/sonido.js';
import { solucion } from './soluciones.mjs';

const caso = (id) => CASOS.find((c) => c.id === id);
const mala = () => 0, suerte = () => 0.9999;
const una = (id, tipo, accion, azar, opcion) => { const e = nuevaPartida(caso(id), false, azar); hacer(e, tipo, accion, opcion); return e; };

test('una pastilla del corazón a una niña con fiebre acaba la partida', () => {
    for (const azar of [mala, suerte, () => 0.5]) {
        const e = una('faringitis-estreptococo', 'tratamientos', 'nitro', azar);
        assert.equal(e.fin, 'relevo');
        assert.equal(e.desenlace.tipo, 'desplome');
        assert.equal(puntuar(e).estrellas, 0);
    }
    assert.ok(['desplome', 'seLoLleva'].includes(una('faringitis-estreptococo', 'tratamientos', 'aas', mala).desenlace.tipo));
});

test('el ataúd no sale con la infancia, ni con embarazadas, ni con gente protegida', () => {
    for (const c of CASOS.filter((x) => x.edad < 16 || x.asignatura === 'Obstetricia')) for (const a of CATALOGO.tratamientos) {
        const e = nuevaPartida(c, false, mala);
        hacer(e, 'tratamientos', a.id, a.opciones?.[0].id);
        assert.notEqual(e.desenlace?.tipo, 'ataud', `${c.id} ${a.id}`);
    }
    const e = nuevaPartida({ ...caso('epoc-agudizada'), protegido: true }, false, mala);
    hacer(e, 'tratamientos', 'oxigeno');
    assert.equal(e.desenlace.tipo, 'desplome');
});

test('hacerlo bien no acaba mal nunca, por mala suerte que haya', () => {
    for (const c of CASOS) {
        const [pasos, destino] = solucion(c, CASOS);
        const e = nuevaPartida(c, false, mala);
        for (const p of pasos) hacer(e, ...p);
        assert.equal(e.desenlace, null, c.id);
        cerrar(e, c.diagnostico, destino, destino === 'quirofano' ? zonaBuena(c) : null);
        assert.equal(e.desenlace, null, c.id);
        assert.equal(puntuar(e).estrellas, 3, c.id);
    }
});

test('lo que no hace daño no desploma a nadie', () => {
    for (const id of ['amoxicilina', 'paracetamolO', 'hierro', 'b12', 'frio', 'vendaje', 'consejos']) assert.equal(una('esguince-tobillo', 'tratamientos', id, mala).desenlace, null, id);
});

test('operar donde no es, u operar a quien no toca, se paga', () => {
    for (const z of ZONAS) {
        const e = nuevaPartida(caso('nino-sano'), false, mala);
        cerrar(e, 'x', 'quirofano', z.id);
        assert.equal(e.desenlace.tipo, 'operado');
        assert.equal(puntuar(e).estrellas, 0);
    }
    const e = nuevaPartida(caso('esguince-tobillo'), false, mala);
    cerrar(e, 'x', 'quirofano', 'cabeza');
    assert.equal(e.desenlace.tipo, 'ataud');
    for (const c of CASOS.filter((x) => x.destinos.quirofano?.bien)) assert.ok(zonaBuena(c), c.id);
});

test('mandar a casa a quien era de UCI: vuelve en ambulancia', () => {
    const e = nuevaPartida(CASOS.find((c) => c.destinos.uci?.bien && !c.destinos.alta?.bien), false, suerte);
    cerrar(e, e.caso.diagnostico, 'alta');
    assert.equal(e.desenlace.tipo, 'vuelve');
});

test('siguiendo las pistas se cura a todo el mundo, pero la nota es un cero', () => {
    for (const c of CASOS) {
        const e = nuevaPartida(c, false, mala);
        for (let n = 0; n < 30; n++) {
            const p = pista(e);
            e.pistas.add(p.clave);
            if (p.cerrar) { cerrar(e, ...p.cerrar, p.cerrar[1] === 'quirofano' ? zonaBuena(c) : null); break; }
            hacer(e, ...p.haz);
        }
        assert.equal(e.fin, 'cerrado', c.id);
        assert.equal(e.desenlace, null, c.id);
        assert.ok(puntuar(e).puntos < 60, `${c.id}: ${puntuar(e).puntos}`);
        assert.equal(puntuar(e).estrellas, 0, c.id);
    }
});

test('una pista suelta casi no se nota, y cada una pesa más', () => {
    const e = nuevaPartida(caso('faringitis-estreptococo'));
    assert.equal(quedaNota(e, 0), 1);
    assert.ok(quedaNota(e, 1) > 0.85);
    for (let n = 1; n <= 8; n++) assert.ok(quedaNota(e, n) < quedaNota(e, n - 1));
    assert.equal(quedaNota(e, 8), 0);
});

test('cada cual tiene su voz', () => {
    const t = (edad, sexo, nombre = 'Ana') => timbre({ edad, sexo, nombre }).tono;
    assert.ok(t(6, 'h') > t(30, 'm') && t(30, 'm') > t(30, 'h'));
    assert.notEqual(t(30, 'm', 'Ana'), t(30, 'm', 'Luz'));
    assert.deepEqual(silabas('¿Qué tal?').map((x) => x.vocal), ['u', 'a']);
    assert.ok(silabas('a '.repeat(500)).length <= 26);
});
