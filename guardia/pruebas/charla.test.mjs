import test from 'node:test';
import assert from 'node:assert/strict';
import { ramas, quienHabla, TEMAS } from '../js/charla.js';
import { CATALOGO } from '../js/catalogo.js';
import { CASOS } from '../js/casos/indice.js';

const todas = CATALOGO.preguntas.map((a) => a.id);

test('se empieza por una sola pregunta', () => {
    assert.deepEqual(ramas({ hechas: [], posibles: todas }).preguntas, ['motivo']);
});

test('nunca salen más de cuatro, y se puede llegar a todas', () => {
    for (let n = 0; n < 300; n++) {
        const posibles = n % 2 ? todas : todas.filter((id) => id !== 'embarazo');
        const hechas = [];
        let tema = null;
        for (let i = 0; i < 80 && hechas.length < posibles.length; i++) {
            const r = ramas({ hechas, posibles, tema });
            assert.ok(r.preguntas.length <= 4 && new Set(r.preguntas).size === r.preguntas.length);
            assert.ok(r.preguntas.length || r.temas.length, 'siempre hay por dónde seguir');
            assert.ok(r.preguntas.every((id) => !hechas.includes(id)));
            if (r.preguntas.length && Math.random() < 0.7) { hechas.push(r.preguntas[Math.floor(Math.random() * r.preguntas.length)]); tema = null; }
            else if (r.temas.length) tema = r.temas[Math.floor(Math.random() * r.temas.length)].id;
        }
        assert.equal(hechas.length, posibles.length);
    }
});

test('lo que pide la guía siempre está a la vista', () => {
    for (const pide of todas) for (const ultima of todas) for (const tema of [null, ...TEMAS.map((t) => t.id)]) {
        if (pide === ultima) continue;
        assert.ok(ramas({ hechas: ['motivo', ultima], posibles: todas, tema, pide }).preguntas.includes(pide));
    }
});

test('quien acompaña habla con su voz', () => {
    assert.deepEqual(quienHabla('Su madre: «Nada todavía».'), { quien: 'Su madre', dice: 'Nada todavía' });
    assert.deepEqual(quienHabla('Me duele.'), { quien: null, dice: 'Me duele.' });
    for (const c of CASOS) for (const r of Object.values(c.preguntas).flat()) {
        const { quien } = quienHabla(r.texto);
        if (quien) assert.equal(quien, c.familiar?.nombre, `${c.id} necesita a ${quien}`);
    }
});

test('cada grupo de acciones cabe en la pantalla', () => {
    for (const tipo of ['exploracion', 'pruebas', 'tratamientos']) {
        const grupos = Map.groupBy ? Map.groupBy(CATALOGO[tipo], (a) => a.grupo) : new Map();
        for (const [g, l] of grupos) assert.ok(g && l.length <= 6, `${tipo}: ${g}`);
        assert.ok(grupos.size <= 11);
    }
});
