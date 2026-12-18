/**
 * El correo y la gente conocida: leer cartas, escribirlas, y pedir o aceptar
 * amistades. Lo que se puede hacer lo decide el servidor; aquí solo se enseña.
 */
import * as c from './cuenta.js';
import { avatar } from './avatar.js';

const LARGO = 1000;
const fecha = (d) => new Date(d).toLocaleDateString('es', { day: 'numeric', month: 'short' });
const curados = (n) => (n ? `${n} ${n === 1 ? 'paciente curado' : 'pacientes curados'}` : 'Aún no ha curado a nadie');

/** `ui` trae lo de la pantalla: el, abrirHoja, hoja y alCambiar. */
export function correo({ el, abrirHoja, hoja, alCambiar }) {
    const boton = (texto, onclick, clase = '') => el('button', { type: 'button', className: `boton ${clase}`, textContent: texto, onclick });
    const cara = (m) => el('i', { className: 'cara', html: avatar(m, { expresion: 'alivio' }) });
    const volver = (a = () => hoja.close()) => boton('Volver', a, 'claro');
    const nota = (texto) => el('p', { className: 'resultado', textContent: texto });

    /** Un botón que se bloquea mientras espera y enseña el fallo en `fallo`. */
    const esperar = (b, fallo, hacer) => async (ev) => {
        ev?.preventDefault();
        fallo.textContent = '';
        b.disabled = true;
        try { await hacer(); } catch (err) { fallo.textContent = err.message; }
        b.disabled = false;
    };
    const aviso = () => el('p', { className: 'form-aviso', role: 'alert' });

    // ─── Cartas ───

    function buzon() {
        const caja = el('div', { className: 'lista buzon' });
        const pintar = () => {
            const { cartas, solicitudes } = c.buzon;
            caja.replaceChildren(
                ...solicitudes.map(solicitud),
                ...cartas.map((x) => el('button', { type: 'button', className: 'accion sobre' + (x.leida ? '' : ' nueva'), onclick: () => abrir(x) },
                    cara(x.medico),
                    el('span', {}, el('b', { textContent: x.mia ? `Para ${x.nombre}` : x.nombre }), el('small', { textContent: x.texto })),
                    el('time', { textContent: fecha(x.creada) }))),
                ...(cartas.length || solicitudes.length ? [] : [nota('No tienes cartas todavía.')]));
        };
        pintar();
        abrirHoja(el('h3', { textContent: 'Correo' }), caja, boton('Escribir una carta', aQuien), volver());
        c.verBuzon().then(() => { pintar(); alCambiar(); }).catch(() => { /* sin conexión: se queda lo último */ });
    }

    function solicitud(s) {
        const fallo = aviso();
        const responder = (si) => esperar(aceptar, fallo, async () => { await c.responderAmistad(s.id, si); buzon(); });
        const aceptar = boton('Aceptar', () => responder(true)());
        return el('div', { className: 'solicitud' },
            el('p', {}, el('b', { textContent: s.nombre }), ' quiere ser tu amistad. Podréis escribiros y ver cómo vais.'),
            el('div', {}, aceptar, boton('No', () => responder(false)(), 'claro')), fallo);
    }

    /** La tarjeta. La de bienvenida se abre sola la primera vez. */
    function abrir(x) {
        c.leerCarta(x).then(alCambiar).catch(() => { x.leida = false; });
        abrirHoja(
            el('article', { className: 'carta' + (x.especial ? ' especial' : '') },
                el('header', {}, cara(x.medico), el('div', {}, el('h3', { textContent: x.mia ? `Para ${x.nombre}` : `De ${x.nombre}` }), el('time', { textContent: fecha(x.creada) }))),
                el('p', { textContent: x.texto })),
            !x.mia && x.contestar && boton('Contestar', () => escribir(x.con, x.nombre)),
            volver(x.especial ? undefined : buzon)
        );
    }

    function aQuien() {
        abrirHoja(
            el('h3', { textContent: '¿A quién escribes?' }),
            c.companeras.length
                ? el('div', { className: 'lista' }, ...c.companeras.map((x) => el('button', { type: 'button', className: 'accion sobre', onclick: () => escribir(x.id, x.nombre) }, cara(x.medico), el('span', { textContent: x.nombre }))))
                : nota('Todavía no tienes a nadie. Añade a alguien con su usuario.'),
            boton('Añadir a alguien', anadir, c.companeras.length ? 'claro' : ''),
            volver(buzon)
        );
    }

    function escribir(id, nombre) {
        const fallo = aviso();
        const quedan = el('small', { textContent: `Hasta ${LARGO} letras` });
        const texto = el('textarea', { className: 'campo', maxLength: LARGO, rows: 8, 'aria-label': `Carta para ${nombre}`, oninput: () => { quedan.textContent = `${texto.value.length} de ${LARGO}`; } });
        const b = el('button', { type: 'submit', className: 'boton', textContent: 'Enviar' });
        abrirHoja(
            el('h3', { textContent: `Carta para ${nombre}` }),
            el('form', { className: 'form', onsubmit: esperar(b, fallo, async () => {
                if (!texto.value.trim()) throw new Error('La carta está vacía.');
                await c.escribirCarta(id, texto.value);
                buzon();
            }) }, texto, quedan, fallo, b),
            volver(buzon)
        );
        texto.focus();
    }

    // ─── Gente ───

    function gente() {
        const lista = el('div', { className: 'lista' });
        const pintar = () => lista.replaceChildren(...(c.companeras.length ? c.companeras.map((x) =>
            el('button', { type: 'button', className: 'accion sobre', onclick: () => persona(x) },
                cara(x.medico),
                el('span', {}, el('b', { textContent: x.nombre }), el('small', { textContent: curados(x.resueltos) })),
                el('data', { textContent: x.reputacion.toLocaleString('es') }))) : [nota('Añade a alguien con su usuario y, cuando acepte, os veréis aquí.')]));
        pintar();
        abrirHoja(el('h3', { textContent: titulo() }), lista, boton('Añadir a alguien', anadir), volver());
        c.verCompaneras().then(pintar).catch(() => { /* sin conexión: se queda lo último */ });
    }
    const titulo = () => (c.companeras.some((x) => !x.amistad) ? 'Compañeras' : 'Amistades');

    function persona(x) {
        const fallo = aviso();
        const dejar = x.amistad && boton('Dejar la amistad', () => esperar(dejar, fallo, async () => { await c.responderAmistad(x.id, false); alCambiar(); gente(); })(), 'claro');
        abrirHoja(
            el('div', { className: 'medico-foto', html: avatar(x.medico, { expresion: 'alivio' }) }),
            el('h3', { className: 'persona', textContent: x.nombre }),
            nota(`${curados(x.resueltos)}. ${x.reputacion.toLocaleString('es')} puntos.`),
            boton('Escribir una carta', () => escribir(x.id, x.nombre)), dejar, fallo, volver(gente)
        );
    }

    const DICE = {
        enviada: 'Petición enviada. Os veréis cuando la acepte en su correo.', hecha: 'Ya está: también te lo había pedido.', ya: 'Ya os veis.',
        no_existe: 'No hay nadie con ese usuario.', eres_tu: 'Ese usuario es el tuyo.', limite: 'Has enviado muchas peticiones hoy. Prueba mañana.'
    };
    function anadir() {
        const fallo = aviso();
        const usuario = el('input', { className: 'campo', id: 'c-amistad', autocapitalize: 'none', spellcheck: false, autocomplete: 'off', maxLength: 40 });
        const b = el('button', { type: 'submit', className: 'boton', textContent: 'Enviar petición' });
        abrirHoja(
            el('h3', { textContent: 'Añadir a alguien' }),
            el('form', { className: 'form', onsubmit: esperar(b, fallo, async () => {
                if (!usuario.value.trim()) throw new Error('Escribe su usuario.');
                const r = await c.pedirAmistad(usuario.value);
                if (r === 'hecha') await c.verCompaneras();
                fallo.textContent = DICE[r];
                fallo.classList.toggle('bien', r === 'enviada' || r === 'hecha');
            }) },
            el('div', { className: 'campo-caja' }, el('label', { for: 'c-amistad', textContent: 'Su usuario' }), usuario, el('small', { textContent: 'Cuando acepte, podréis escribiros y ver cómo vais.' })), fallo, b),
            volver(gente)
        );
    }

    return { buzon, abrir, gente, titulo };
}
