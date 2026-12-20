import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guardarEn, abrirCofre, llaveNueva, sencilla } from '../js/cofre.js';

test('un cofre se abre con su llave y su contraseña, y sin una de las dos no', async () => {
    const llave = llaveNueva(), b = await guardarEn({ hola: 'ñandú' }, llave, 'Copo de Nieve');
    assert.deepEqual(await abrirCofre(b, llave, ' copo  de nieve'), { hola: 'ñandú' });
    assert.equal(await abrirCofre(b, llave, 'copo'), null);
    assert.equal(await abrirCofre(b, llave), null);
    assert.equal(await abrirCofre(b, llaveNueva(), 'copo de nieve'), null);
});

test('la contraseña perdona mayúsculas, tildes y espacios', () => {
    assert.equal(sencilla('  Ñoño   CAFÉ '), 'nono cafe');
});

test('lo que se publica de la partida de prueba no se puede leer', () => {
    const t = readFileSync(new URL('../prueba/datos.bin', import.meta.url), 'latin1');
    for (const x of ['carmen', 'Carmen', 'nombre', 'casos', 'diagnostico']) assert.ok(!t.includes(x), x);
});
