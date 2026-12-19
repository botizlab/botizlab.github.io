import test from 'node:test';
import assert from 'node:assert/strict';
import { CASOS } from '../js/casos/indice.js';
import { EQUIPO } from '../js/catalogo.js';
import { progresoNuevo, fundir, reiniciado, siguiente, apuntar, leFalta } from '../js/recorrido.js';
import { ROPA, saldo, ganadas, abierta, comprar, quedarseLoPuesto, APARATOS, precioAparato, comprarAparato, puedeMejorar, esperando, nivelClinica } from '../js/tienda.js';
import { rango, RANGOS, DIFICIL, MEDALLAS, tituloDe, medallasNuevas } from '../js/carrera.js';
import { fichaLimpia } from '../js/perfil.js';
import { limpio, MEDICO } from '../js/medico.js';
import { avatar } from '../js/avatar.js';

const con = (n, mas = {}) => ({ ...progresoNuevo(), resueltos: CASOS.slice(0, n).map((c) => c.id), mejores: Object.fromEntries(CASOS.slice(0, n).map((c) => [c.id, 900])), ...mas });

test('en cada sección hay dos o tres cosas gratis y el médico de serie no lleva nada de pago', () => {
    for (const [s, l] of Object.entries(ROPA)) {
        const gratis = l.filter((x) => x[2] === 0).length;
        assert.ok(gratis >= 2 && gratis <= 3, s);
        assert.ok(abierta(progresoNuevo(), s, MEDICO.medico[s] ?? null), s);
    }
});

test('todo lo del vestuario se dibuja y llega bien a otra cuenta', () => {
    for (const [s, l] of Object.entries(ROPA)) for (const [v] of l) {
        const m = { ...MEDICO, medico: { ...MEDICO.medico, [s]: v } };
        assert.equal(limpio(m).medico[s], v, `${s} ${v}`);
        const dibujo = avatar(m);
        assert.ok(!/undefined|NaN|=>/.test(dibujo), `${s} ${v}`);
        if (v && v !== MEDICO.medico[s]) assert.notEqual(dibujo, avatar(MEDICO), `${s} ${v} no se nota`);
    }
    assert.ok(!/undefined|=>/.test(avatar(limpio({ medico: { gorro: 'constructor', pin: 'constructor', estampado: 'constructor' } }))));
});

test('comprar gasta, no se compra dos veces ni sin dinero', () => {
    const p = con(10);
    const antes = saldo(p, CASOS);
    assert.ok(comprar(p, CASOS, 'gorro', 'navidad'));
    assert.equal(saldo(p, CASOS), antes - 150);
    assert.ok(!comprar(p, CASOS, 'gorro', 'navidad') && !comprar(p, CASOS, 'gorro', 'nada'));
    assert.ok(!comprar(con(0), CASOS, 'gorro', 'navidad'));
});

test('dos móviles con la misma cuenta no duplican ni pierden', () => {
    const a = con(10, { cambiado: 1 }), b = structuredClone({ ...a, cambiado: 2 });
    comprar(a, CASOS, 'pijama', '#b25c8a');
    comprar(b, CASOS, 'gorro', 'cinta');
    for (const f of [fundir(a, b), fundir(b, a)]) {
        assert.equal(ganadas(f, CASOS), ganadas(a, CASOS));
        assert.ok(abierta(f, 'pijama', '#b25c8a') && abierta(f, 'gorro', 'cinta'));
        assert.equal(saldo(f, CASOS), ganadas(a, CASOS) - 120);
    }
});

test('lo que ya se llevaba sigue siendo suyo, y al empezar de cero la ropa se queda', () => {
    const p = con(10);
    quedarseLoPuesto(p, { ...MEDICO.medico, pijama: '#d9534f' });
    quedarseLoPuesto(p, { ...MEDICO.medico, pijama: '#d9534f' });
    assert.deepEqual(p.regalos, ['pijama:#d9534f']);
    comprar(p, CASOS, 'gorro', 'cinta');
    const cero = reiniciado(p);
    assert.ok(abierta(cero, 'pijama', '#d9534f') && abierta(cero, 'gorro', 'cinta'));
    assert.equal(saldo(cero, CASOS), 0);
});

test('se asciende por curar, y los rangos altos piden pacientes difíciles', () => {
    assert.equal(rango(con(0), CASOS).n, 0);
    const faciles = CASOS.filter((c) => c.dificultad < DIFICIL).map((c) => c.id);
    assert.ok(RANGOS[rango(con(0, { resueltos: faciles }), CASOS).n].dificiles === 0);
    const todo = rango(con(CASOS.length), CASOS);
    assert.equal(todo.n, RANGOS.length - 1, 'con todos curados se llega a lo más alto');
    assert.equal(todo.siguiente, null);
    let antes = 0;
    for (let n = 0; n <= CASOS.length; n++) {
        const r = rango(con(n), CASOS);
        assert.ok(r.n >= antes && r.parte >= 0 && r.parte <= 1 && !/undefined|NaN/.test(r.falta));
        antes = r.n;
    }
});

test('hay tienda para todos los aparatos, y comprar uno lo descuenta una sola vez', () => {
    assert.deepEqual(Object.keys(APARATOS).sort(), Object.keys(EQUIPO).sort());
    const p = con(3), antes = saldo(p, CASOS);
    assert.ok(comprarAparato(p, CASOS, 'orina'));
    assert.equal(saldo(p, CASOS), antes - APARATOS.orina);
    assert.ok(!comprarAparato(p, CASOS, 'orina') && !comprarAparato(p, CASOS, 'constructor'));
    assert.deepEqual(p.equipo, ['orina']);
    const otro = structuredClone({ ...con(3), cambiado: 9 });
    comprarAparato(otro, CASOS, 'orina');
    for (const f of [fundir(p, otro), fundir(otro, p)]) assert.equal(saldo(f, CASOS), antes - APARATOS.orina);
    assert.deepEqual([reiniciado(p).equipo, reiniciado(p).aparatos], [[], {}]);
    // A quien ya tenía máquinas de antes no se le cobran
    assert.equal(saldo(con(3, { equipo: ['rx', 'tc'] }), CASOS), antes);
});

test('nadie se queda atascado, aunque se lo gaste todo en ropa', () => {
    for (const manirroto of [false, true]) {
        const p = progresoNuevo();
        let t = new Date(2026, 11, 23).getTime();
        for (let i = 0; i < CASOS.length; i++) {
            if (manirroto) for (const [s, l] of Object.entries(ROPA)) for (const [v] of l) comprar(p, CASOS, s, v);
            for (let k = 0; puedeMejorar(p, CASOS) && k < 9; k++) {
                const m = Object.keys(APARATOS).find((x) => !p.equipo.includes(x) && precioAparato(p, CASOS, x) <= saldo(p, CASOS));
                assert.ok(comprarAparato(p, CASOS, m));
                assert.ok(saldo(p, CASOS) >= 0);
            }
            const c = siguiente(p, CASOS);
            assert.ok(!p.resueltos.includes(c.id), `sin nadie nuevo con ${i} curados`);
            assert.deepEqual(leFalta(p, c), []);
            apuntar(p, c, 'cerrado', 450, 1, t += 864e5);
        }
        assert.equal(esperando(p, CASOS), 0);
    }
    assert.equal(nivelClinica(progresoNuevo()).n, 0);
    assert.equal(nivelClinica({ equipo: Object.keys(EQUIPO) }).n, 4);
});

test('el título de honor se gana con los pacientes difíciles', () => {
    const f = fichaLimpia({ titulo: 'honoris', medallas: ['primero', 'inventada'] });
    assert.equal(tituloDe(f), null);
    assert.deepEqual(f.medallas, ['primero']);
    assert.equal(tituloDe({ ...f, titulo: 'primero' }).nombre, MEDALLAS[0].nombre);
    assert.equal(tituloDe(fichaLimpia({ apoyo: true })), null, 'no se compra');
    assert.equal(tituloDe(fichaLimpia({ medallas: ['primero', 'honoris'] })).nombre, 'Honoris causa');
    assert.equal(tituloDe(fichaLimpia({ medallas: ['honoris'], titulo: 'ninguno' })), null);
    const dif = CASOS.filter((c) => c.dificultad >= DIFICIL).map((c) => c.id), caso = CASOS.find((c) => c.id === dif[0]);
    const gana = (resueltos) => medallasNuevas(con(0, { resueltos, mejores: Object.fromEntries(resueltos.map((i) => [i, 900])) }), { caso, fin: 'cerrado', puntos: 900, estrellas: 3, hora: 12, casos: CASOS }).some((m) => m.id === 'honoris');
    assert.ok(gana(dif) && !gana(dif.slice(1)));
    for (const malo of [null, 7, { medico: 3, rango: 'x', medallas: 'x', media: {} }]) assert.equal(fichaLimpia(malo).rango, 0);
});
