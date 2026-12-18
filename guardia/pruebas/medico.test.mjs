import test from 'node:test';
import assert from 'node:assert/strict';
import { limpio, MEDICO } from '../js/medico.js';
import { avatar } from '../js/avatar.js';

test('el médico de otra cuenta no puede meter código en la página', () => {
    const malo = '"><img src=x onerror=alert(1)>';
    const m = limpio({ sexo: malo, piel: malo, ojos: malo, cejas: malo, barba: malo, gafas: malo, complexion: malo,
        pelo: { estilo: malo, color: [malo] }, medico: { pijama: malo, bata: malo, fonendo: malo }, ropa: { texto: malo }, pendiente: malo });
    assert.ok(!avatar(m).includes('<img') && !JSON.stringify(m).includes('onerror'));
    for (const nada of [null, undefined, 7, 'x', [], { pelo: null, medico: 3 }]) assert.ok(avatar(limpio(nada)).startsWith('<svg'));
});

test('un médico normal pasa tal cual', () => {
    const { pelo, medico, piel } = limpio(MEDICO);
    assert.deepEqual({ pelo, medico, piel }, { pelo: MEDICO.pelo, medico: MEDICO.medico, piel: MEDICO.piel });
});
