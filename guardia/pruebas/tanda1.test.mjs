/**
 * Los siete pacientes de la primera tanda: con buenas decisiones salen bien,
 * y las trampas de cada uno se pagan.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CASOS } from '../js/casos/indice.js';
import { nuevaPartida, hacer, cerrar, puntuar, constantes } from '../js/motor.js';

const caso = (id) => CASOS.find((c) => c.id === id);
const P = (id) => ['preguntas', id], X = (id) => ['exploracion', id], T = (id, o) => ['tratamientos', id, o], L = (id, o) => ['pruebas', id, o];
const jugar = (id, pasos, dx, destino) => {
    const e = nuevaPartida(caso(id));
    for (const p of pasos) assert.ok(hacer(e, ...p), `${id}: se acaba antes de ${p}`);
    if (destino) cerrar(e, dx, destino);
    return e;
};

/** Los que no llevan guía: el camino bueno, entero. */
const BUENOS = {
    'meningitis-bacteriana': [[P('otros'), P('alergias'), X('cuello'), X('neuro'), X('piel'), L('hemocultivos'), L('lumbar'), T('corticoide'), T('antibiotico')], 'planta'],
    'monoxido-carbono': [[P('otros'), T('oxigeno'), X('neuro'), L('gasometria'), L('ecg')], 'observacion'],
    'neutropenia-febril': [[P('antecedentes'), P('alergias'), X('garganta'), L('hemocultivos'), T('antibiotico'), L('analitica')], 'planta']
};

for (const [id, [pasos, destino]] of Object.entries(BUENOS)) {
    test(`${id}: bien llevado, tres estrellas`, () => {
        const c = caso(id), p = puntuar(jugar(id, pasos, c.diagnostico, destino));
        assert.equal(p.faltan.length, 0, p.faltan.map((f) => f.id).join());
        assert.equal(p.estrellas, 3, JSON.stringify(p.partes));
        assert.equal(p.errores.length, 0);
    });
}

/** [caso, lo que se hace, la nota que tiene que salir] */
const TRAMPAS = [
    ['crisis-asmatica', [T('ansiolitico')], 'ansiolitico'],
    ['crisis-asmatica', [T('morfina')], 'morfina'],
    ['infarto-st', [L('troponina'), L('ecg')], 'ecg-tarde'],
    ['infarto-st', [L('ecg'), L('tc', 'torax')], 'tc'],
    ['ectopico-roto', [L('tc', 'abdomen')], 'tc'],
    ['ectopico-roto', [T('heparina')], 'heparina'],
    ['embolia-pulmonar', [L('dimero')], 'dimero'],
    ['embolia-pulmonar', [T('ansiolitico')], 'ansiolitico'],
    ['meningitis-bacteriana', [L('tc', 'craneo')], 'tc'],
    ['meningitis-bacteriana', [T('antibiotico'), L('hemocultivos')], 'hemo-tarde'],
    ['meningitis-bacteriana', [L('tc', 'craneo'), L('tc', 'torax'), L('analitica'), T('antibiotico')], 'antibiotico-tarde'],
    ['monoxido-carbono', [L('tc', 'craneo')], 'tc'],
    ['neutropenia-febril', [T('amoxicilina')], 'amoxicilina'],
    ['neutropenia-febril', [L('tc', 'torax'), L('tc', 'craneo'), L('analitica'), T('antibiotico')], 'antibiotico-tarde']
];
for (const [id, pasos, nota] of TRAMPAS) {
    test(`${id}: ${pasos.map((p) => p[1]).join(', ')} se paga (${nota})`, () => {
        const e = jugar(id, pasos);
        assert.ok(e.notas.get(nota)?.puntos < 0, [...e.notas.keys()].join());
    });
}

test('a casa, ninguno de los siete', () => {
    for (const c of CASOS.slice(4)) {
        const e = jugar(c.id, [], null);
        cerrar(e, c.diagnostico, 'alta');
        assert.equal(e.destinoBien, false, c.id);
        assert.ok(puntuar(e).estrellas <= 1, c.id);
    }
});

test('acertar sin hacer nada no da estrellas de sobra', () => {
    for (const c of CASOS.slice(4)) for (const d of Object.keys(c.destinos)) {
        const e = nuevaPartida(c);
        cerrar(e, c.diagnostico, d);
        assert.ok(puntuar(e).estrellas <= 1, `${c.id}/${d}`);
    }
});

test('cada uno llega con las constantes que dice su historia', () => {
    const v = (id) => constantes(nuevaPartida(caso(id)));
    const asma = v('crisis-asmatica');
    assert.ok(asma.sat < 92 && asma.fr >= 25 && asma.fc > 110, JSON.stringify(asma));
    const im = v('infarto-st');
    assert.ok(im.sat >= 94 && im.tas > 110, JSON.stringify(im));
    const ect = v('ectopico-roto');
    assert.ok(ect.tas < 90 && ect.fc > 110, JSON.stringify(ect));
    const tep = v('embolia-pulmonar');
    assert.ok(tep.fc > 100 && tep.sat < 92 && tep.tas >= 100, JSON.stringify(tep));
    const men = v('meningitis-bacteriana');
    assert.ok(men.temp > 38.5 && men.tas > 95, JSON.stringify(men));
    // El monitor miente: marca bien, y sigue marcando bien aunque empeore
    const co = nuevaPartida(caso('monoxido-carbono'));
    assert.ok(constantes(co).sat >= 97);
    co.vida = 20;
    assert.ok(constantes(co).sat >= 95);
    const neu = v('neutropenia-febril');
    assert.ok(neu.temp > 38 && neu.tas >= 100, JSON.stringify(neu));
});

test('cada paciente nuevo lleva dos fuentes médicas o más, con enlace', () => {
    for (const c of CASOS.slice(4)) {
        assert.ok(c.fuentes.length >= 2, c.id);
        for (const f of c.fuentes) assert.match(f.url, /^https:\/\//, c.id);
    }
});
