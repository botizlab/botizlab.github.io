/**
 * Los pacientes que vienen después de cada caso guiado, sin ayuda: con buenas
 * decisiones salen bien, y las trampas de cada uno se pagan.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CASOS, FAMILIAS } from '../js/casos/indice.js';
import { CATALOGO, buscarAccion, viene } from '../js/catalogo.js';
import { nuevaPartida, hacer, cerrar, puntuar, constantes, oscilar, apariencia, humor, protegido } from '../js/motor.js';
import { imagen } from '../js/imagenes.js';
import { avatar } from '../js/avatar.js';
import { SOLUCIONES, solucion } from './soluciones.mjs';

const caso = (id) => CASOS.find((c) => c.id === id);
const jugar = (id, pasos) => {
    const e = nuevaPartida(caso(id));
    for (const p of pasos) assert.ok(hacer(e, ...p), `${id}: se acaba antes de ${p}`);
    return e;
};
const X = (id) => ['exploracion', id], T = (id, o) => ['tratamientos', id, o], L = (id, o) => ['pruebas', id, o];

for (const { id } of CASOS) {
    const [pasos, destino] = solucion(caso(id), CASOS);
    test(`${id}: bien llevado, tres estrellas`, () => {
        const e = jugar(id, pasos);
        for (const [tipo, a] of pasos) assert.ok(viene(buscarAccion(tipo, a), caso(id)), `${a} no sale con esta persona`);
        assert.equal(e.fin, null);
        cerrar(e, caso(id).diagnostico, destino);
        const p = puntuar(e);
        assert.deepEqual(p.faltan.map((f) => f.id), []);
        assert.deepEqual(p.errores.map((f) => f.id), []);
        assert.equal(p.estrellas, 3, JSON.stringify(p.partes));
        assert.equal(humor(e), 'tranquilo');
    });
    test(`${id}: ninguna acción rompe el dibujo`, () => {
        const c = caso(id);
        for (const tipo of ['exploracion', 'pruebas', 'tratamientos']) for (const a of CATALOGO[tipo]) for (const o of a.opciones || [null]) {
            const e = nuevaPartida(c), r = hacer(e, tipo, a.id, o?.id);
            assert.ok(!/NaN|undefined/.test(imagen(r.imagen) + avatar({ ...c.avatar, edad: c.edad, sexo: c.sexo }, apariencia(e))), `${tipo}/${a.id}`);
        }
        assert.ok(c.fuentes.length >= 2);
        for (const d of CATALOGO.destinos) assert.ok(c.destinos[d.id] || c.guia || caso(c.base)?.guia, `falta decir qué pasa con ${d.id}`);
    });
}

const TRAMPAS = [
    ['faringitis-virica', [T('amoxicilina')], 'amoxicilina'],
    ['faringitis-virica', [T('aas')], 'aas'],
    ['escarlatina', [T('crema')], 'crema'],
    ['cistitis-embarazo', [T('fosfomicina'), L('urocultivo')], 'cultivo-tarde'],
    ['cistitis-embarazo', [L('tc', 'abdomen')], 'tc'],
    ['bronquitis-aguda', [T('amoxicilina')], 'amoxicilina'],
    ['tuberculosis', [T('antituberculosos')], 'sin-esputo'],
    ['neumotorax-leve', [T('drenaje', 'i5')], 'drenaje'],
    ['neumotorax-leve', [T('aguja', 'd2')], 'lado'],
    ['epoc-agudizada', [T('oxigeno')], 'mucho-oxigeno'],
    ['anafilaxia', [T('antihistaminico')], 'antihistaminico-antes'],
    ['edema-pulmon', [T('suero')], 'suero'],
    ['hiperpotasemia', [T('insulina')], 'insulina-sola'],
    ['torsion-ovario', [L('tc', 'abdomen')], 'tc'],
    ['preeclampsia', [T('ibuprofeno')], 'ibuprofeno'],
    ['diseccion-aorta', [T('heparina')], 'heparina'],
    ['diseccion-aorta', [T('nitro')], 'nitro']
];
for (const [id, pasos, nota] of TRAMPAS) test(`${id}: ${pasos.map((p) => p[1]).join(', ')} se paga (${nota})`, () => {
    const e = jugar(id, pasos);
    assert.ok(e.notas.get(nota)?.puntos < 0, [...e.notas.keys()].join());
});

test('cada familia empieza por un caso con guía y sigue sin ella', () => {
    for (const f of FAMILIAS) {
        if (!f.casos.some((c) => c.guia)) continue; // quien llega suelto no lleva
        assert.ok(f.casos[0].guia, f.id);
        assert.ok(f.casos.slice(1).every((c) => !c.guia), f.id);
    }
    assert.equal(new Set(CASOS.map((c) => c.id)).size, CASOS.length);
    assert.equal(new Set(CASOS.map((c) => c.nombre)).size, CASOS.length, 'dos pacientes con el mismo nombre');
});

test('en los adultos graves, no hacer nada acaba mal; los leves aguantan', () => {
    for (const id of ['epoc-agudizada', 'anafilaxia', 'edema-pulmon', 'hiperpotasemia', 'diseccion-aorta']) {
        const e = nuevaPartida(caso(id));
        for (let i = 0; i < 90 && !e.fin; i++) hacer(e, 'preguntas', 'motivo');
        assert.ok(e.fin, id);
    }
});

// ═══════════════════ Lo que no hacía falta ═══════════════════

const PASTILLAS = ['ibuprofeno', 'colchicina', 'azucar', 'aas', 'amoxicilina', 'ansiolitico', 'antihistaminico', 'antituberculosos'];

test('ocho pastillas al azar antes de la buena se notan en el cuerpo y en la nota', () => {
    const e = nuevaPartida(caso('cistitis'));
    const vida = e.vida;
    for (const p of PASTILLAS) hacer(e, 'tratamientos', p);
    if (!e.fin) { hacer(e, 'tratamientos', 'fosfomicina'); cerrar(e, 'cistitis', 'alta'); }
    const p = puntuar(e);
    assert.ok(e.vida < vida - 30, `vida ${e.vida}`);
    assert.ok(p.puntos < 300, JSON.stringify([p.puntos, p.partes]));
    assert.ok(p.partes.errores < -300, JSON.stringify(p.partes));
    assert.ok(p.estrellas <= 1);
});

test('hacerlo bien pero con el diagnóstico equivocado no pasa de aprobado', () => {
    const [pasos] = SOLUCIONES['bronquitis-aguda'];
    const e = jugar('bronquitis-aguda', pasos);
    cerrar(e, 'asma', 'alta');
    const p = puntuar(e);
    assert.ok(p.partes.actuacion <= 250 && p.partes.diagnostico === 0);
});

test('veinte radiografías: se enfada y se va, o acaba sin puntos', () => {
    const e = nuevaPartida(caso('bronquitis-aguda'));
    let n = 0;
    while (!e.fin && n < 20) { hacer(e, 'pruebas', 'rx', 'torax'); n++; }
    assert.equal(e.fin, 'enfado');
    assert.ok(n > 3 && n < 12, `aguanta ${n}`);
    assert.ok(puntuar(e).puntos < 100);
    assert.equal(puntuar(e).estrellas, 0);
});

test('preguntar cosas que no vienen a cuento baja la nota, pero poco', () => {
    const limpio = jugar('cistitis', [['preguntas', 'motivo']]);
    const cotilla = jugar('cistitis', [['preguntas', 'motivo'], ['preguntas', 'habitos'], ['preguntas', 'viajes'], ['preguntas', 'familia']]);
    for (const e of [limpio, cotilla]) cerrar(e, 'cistitis', 'alta');
    const baja = puntuar(limpio).puntos - puntuar(cotilla).puntos;
    assert.ok(baja > 0 && baja < 120, String(baja));
});

test('antes de irse, avisa tres veces', () => {
    const e = nuevaPartida(caso('bronquitis-aguda'));
    const quejas = [];
    while (!e.fin) { const r = hacer(e, 'pruebas', 'dimero'); if (r.queja) quejas.push(r.queja); }
    assert.equal(e.fin, 'enfado');
    assert.ok(quejas.length >= 2, quejas.join('|'));
});

test('repetir una dosis no vuelve a curar', () => {
    const e = jugar('edema-pulmon', [T('furosemida')]);
    const vida = e.vida;
    hacer(e, 'tratamientos', 'oxigeno');
    hacer(e, 'tratamientos', 'oxigeno');
    hacer(e, 'tratamientos', 'oxigeno');
    assert.ok(e.vida < vida + 10);
});

test('explicar las cosas nunca penaliza', () => {
    const e = jugar('infarto-st', [T('consejos'), T('consejos')]);
    assert.equal(e.sobran.tratamientos, 0);
});

test('el monitor se mueve, sin alejarse de lo que tiene el paciente', () => {
    for (const c of CASOS) {
        const base = constantes(nuevaPartida(c));
        const vistos = new Set();
        for (let t = 0; t < 120; t += 1.5) {
            const v = oscilar(base, t);
            vistos.add(v.fc);
            assert.ok(Math.abs(v.fc - base.fc) <= base.fc * 0.05 + 1 && Math.abs(v.tas - base.tas) <= 5 && Math.abs(v.sat - base.sat) <= 2 && Math.abs(v.temp - base.temp) < 0.2, `${c.id} ${JSON.stringify(v)}`);
        }
        assert.ok(vistos.size >= 3, c.id);
    }
});

test('a la infancia no se le muere nadie, aunque se haga todo mal', () => {
    for (const c of CASOS.filter((x) => protegido(x))) {
        const e = nuevaPartida(c);
        for (let i = 0; i < 60 && !e.fin; i++) hacer(e, 'tratamientos', PASTILLAS[i % 8]);
        assert.ok(['relevo', 'enfado'].includes(e.fin), `${c.id}: ${e.fin}`);
    }
});

test('doscientos pacientes distintos, y quien trae lo mismo no llega seguido', () => {
    assert.equal(CASOS.length, 200);
    const cual = CASOS.map((c) => c.base || c.id);
    cual.forEach((b, i) => { const j = cual.lastIndexOf(b, i - 1); if (i && j >= 0) assert.ok(i - j >= 10, `${CASOS[j].id} y ${CASOS[i].id}`); });
    for (const c of CASOS.filter((x) => x.base)) {
        const b = caso(c.base), texto = JSON.stringify([c.preguntas, c.exploracion, c.pruebas, c.tratamientos, c.destinos, c.explicacion]);
        assert.ok(!new RegExp(`(?<![\\p{L}])${b.nombre}(?![\\p{L}])`, 'u').test(texto), `${c.id} habla de ${b.nombre}`);
        if (b.familiar && b.familiar.nombre !== c.familiar?.nombre) assert.ok(!texto.includes(`${b.familiar.nombre}: «`), `${c.id}: contesta ${b.familiar.nombre}`);
        assert.ok(c.llegada !== b.llegada && c.saludo !== b.saludo, `${c.id} llega igual que ${b.id}`);
    }
});
