/**
 * Prueba las reglas sin navegador:  node --test guardia/pruebas/
 *
 * Las comprobaciones generales recorren TODOS los casos, así que un caso nuevo
 * mal escrito canta aquí antes de que lo vea nadie.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOGO } from '../js/catalogo.js';
import { CASOS } from '../js/casos/indice.js';
import { nuevaPartida, hacer, constantes, cerrar, puntuar, saltar, estado } from '../js/motor.js';
import { avatar, avatarAlAzar } from '../js/avatar.js';

const caso = CASOS.find((c) => c.id === 'neumotorax-tension');
const jugar = (pasos, c = caso) => {
    const e = nuevaPartida(c);
    for (const [tipo, id, op] of pasos) hacer(e, tipo, id, op);
    return e;
};
const BUENO = [
    ['exploracion', 'pulmon'], ['exploracion', 'percusion'], ['tratamientos', 'oxigeno'],
    ['tratamientos', 'aguja', 'd2'], ['tratamientos', 'drenaje', 'd5'],
    ['pruebas', 'rx', 'torax'], ['tratamientos', 'paracetamol']
];

for (const c of CASOS) {
    test(`${c.id}: el caso está bien escrito`, () => {
        for (const tipo of ['preguntas', 'exploracion', 'pruebas', 'tratamientos']) {
            for (const [id, reglas] of Object.entries(c[tipo] || {})) {
                const accion = CATALOGO[tipo].find((a) => a.id === id);
                assert.ok(accion, `${tipo}/${id} no está en el catálogo`);
                for (const r of [].concat(reglas)) {
                    assert.ok(r.texto, `${tipo}/${id} sin texto`);
                    for (const o of [].concat(r.opcion || [])) {
                        assert.ok(accion.opciones?.some((x) => x.id === o), `${tipo}/${id}: opción ${o}`);
                    }
                }
            }
        }
        const notas = ['exploracion', 'pruebas', 'tratamientos', 'preguntas']
            .flatMap((t) => Object.values(c[t] || {}).flat().map((r) => r.nota?.id)).filter(Boolean);
        for (const k of c.claves) assert.ok(notas.includes(k.id), `la clave ${k.id} no se puede conseguir`);
        assert.ok(c.diagnosticos.some((d) => d.id === c.diagnostico));
        for (const id of Object.keys(c.destinos)) assert.ok(CATALOGO.destinos.some((d) => d.id === id));
        assert.ok(Object.values(c.destinos).some((d) => d.bien));
        assert.ok(c.fuentes.length && c.explicacion.length);
    });

    test(`${c.id}: se puede pedir cualquier cosa sin que reviente`, () => {
        for (const tipo of ['preguntas', 'exploracion', 'pruebas', 'tratamientos']) {
            for (const a of CATALOGO[tipo]) {
                for (const o of a.opciones || [null]) {
                    const r = hacer(nuevaPartida(c), tipo, a.id, o?.id);
                    assert.ok(r.texto && !r.texto.includes('undefined'), `${tipo}/${a.id}/${o?.id}`);
                }
            }
        }
    });
}

test('tratarlo bien da tres estrellas y lo deja estable', () => {
    const e = jugar(BUENO);
    assert.equal(e.fin, null);
    assert.equal(estado(e), 'estable');
    const c = constantes(e);
    assert.ok(c.sat >= 94 && c.tas >= 110 && c.fc <= 100, JSON.stringify(c));
    cerrar(e, 'neumotorax-tension', 'planta');
    const p = puntuar(e);
    assert.equal(p.estrellas, 3, JSON.stringify(p.partes));
    assert.equal(p.faltan.length, 0);
});

test('al llegar está en shock y sin oxígeno', () => {
    const c = constantes(nuevaPartida(caso));
    assert.ok(c.tas < 90 && c.sat < 90 && c.fc > 120, JSON.stringify(c));
});

test('la radiografía antes de descomprimir lo empeora; después, es lo correcto', () => {
    const antes = jugar([['pruebas', 'rx', 'torax']]);
    assert.ok(antes.vida < caso.vida - 25);
    assert.ok(antes.notas.has('rx-antes'));
    const despues = jugar(BUENO.slice(0, 5));
    const vida = despues.vida;
    hacer(despues, 'pruebas', 'rx', 'torax');
    assert.ok(despues.vida >= vida);
    assert.ok(despues.notas.has('rx-control'));
});

test('perder el tiempo lo mata, y muerto ya no se puede hacer nada', () => {
    const e = jugar([['pruebas', 'tc', 'torax'], ['pruebas', 'analitica']]);
    assert.equal(e.fin, 'muerte');
    assert.equal(hacer(e, 'tratamientos', 'aguja', 'd2'), null);
    assert.equal(puntuar(e).estrellas, 0);
});

test('pinchar el lado sano es grave y no descomprime', () => {
    const e = jugar([['tratamientos', 'aguja', 'i2']]);
    assert.ok(e.vida < 40);
    assert.ok(!e.hechos.has('aguja'));
});

test('mandarlo a planta sin drenar no cuenta como acierto', () => {
    const e = jugar([['tratamientos', 'aguja', 'd2']]);
    cerrar(e, 'neumotorax-tension', 'planta');
    assert.equal(e.destinoBien, false);
    assert.equal(puntuar(e).partes.salud, 0);
    assert.ok(puntuar(e).estrellas <= 1);
});

test('el electro marca el mismo pulso que el monitor', () => {
    const e = nuevaPartida(caso);
    const r = hacer(e, 'pruebas', 'ecg');
    assert.equal(r.imagen.fc, constantes(e).fc);
});

test('saltar al paciente da cero puntos', () => {
    const e = nuevaPartida(caso);
    saltar(e);
    assert.equal(puntuar(e).puntos, 0);
});

test('mil avatares al azar se dibujan enteros', () => {
    for (let i = 0; i < 1000; i++) {
        const svg = avatar(avatarAlAzar(), { expresion: ['neutro', 'dolor', 'grave', 'alivio', 'miedo', 'dormido'][i % 6], cianosis: 0.4, sudor: true });
        assert.ok(!/NaN|undefined|null/.test(svg), svg.match(/.{60}(NaN|undefined|null).{40}/)?.[0]);
    }
});
