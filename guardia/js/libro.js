/**
 * El manual de la esquina, para buscar y consultar, y la libreta, que apunta
 * sola lo que se descubre del paciente y dice qué podría ser. Los datos están
 * en manual.js.
 *
 * El manual enseña una cosa cada vez: un buscador, cinco apartados, una lista
 * y, al final, la página. Siempre se puede volver al paso de antes.
 */
import { HALLAZGOS, NOMBRE, ENFERMEDADES, PRUEBAS, TRATAMIENTOS, CONSTANTES } from './manual.js';
import { CATALOGO } from './catalogo.js';
import { descubierto, posibles, enfermedad, nombres } from './pistas.js';

const PEGA = { mucho: 'Encaja mucho', algo: 'Encaja algo', poco: 'Encaja poco', no: 'No encaja' };
const buscarEnMSD = (n) => `https://www.msdmanuals.com/es/professional/searchresults?query=${encodeURIComponent(n)}`;
const llano = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const dibujo = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONOS = {
    sintomas: dibujo('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.600 2.600 0 1 1 3.600 2.400c-.8.400-1.100.9-1.100 1.800M12 17v.2"/>'),
    enfermedades: dibujo('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M12 7v4M10 9h4"/>'),
    pruebas: dibujo('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9"/>'),
    tratamientos: dibujo('<rect x="2.500" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M9 9l6 6"/>'),
    constantes: dibujo('<path d="M3 12h4l2-6 4 12 2.500-6H21"/>')
};

/** `ui`: el, abrirHoja, hoja, historia() con todo lo hecho y partida(), la que esté en marcha. */
export function libro({ el, abrirHoja, hoja, historia, partida }) {
    const sueltas = new Set();          // lo marcado a mano sin paciente delante
    const marcas = () => { const e = partida(); return e ? (e.marcas ??= new Set()) : sueltas; };
    const opciones = () => ENFERMEDADES.filter((x) => x.como).map(({ id, nombre }) => ({ id, nombre }));
    let nota = '';                      // lo que dice Ñeki la primera vez
    let busca = '';
    let camino = [];                    // las páginas por las que se ha pasado, para volver

    const boton = (texto, onclick, clase = '') => el('button', { type: 'button', className: `boton ${clase}`, textContent: texto, onclick });
    const ficha = (h) => el('span', { className: 'ficha', textContent: NOMBRE[h] });
    const cabeza = (titulo) => el('header', {},
        camino.length > 1 && el('button', { type: 'button', className: 'cerrar-libro atras', 'aria-label': 'Volver', html: dibujo('<path d="M15 5l-7 7 7 7"/>'), onclick: volver }),
        el('h3', { textContent: titulo }),
        el('button', { type: 'button', className: 'cerrar-libro', 'aria-label': 'Cerrar', textContent: '✕', onclick: () => hoja.close() }));

    const ir = (pagina) => { camino.push(pagina); pagina(); };
    const volver = () => { camino.pop(); camino.at(-1)(); };
    const pintar = (titulo, ...dentro) => abrirHoja(el('div', { className: 'libro' }, cabeza(titulo), ...dentro.filter(Boolean)));
    const fila = (texto, alTocar, detalle = '') => el('button', { type: 'button', className: 'accion rama', onclick: alTocar }, el('span', { textContent: texto }), detalle && el('small', { textContent: detalle }));
    const lista = (...filas) => el('div', { className: 'lista' }, ...filas);

    function abrir(donde, explica = '') {
        nota = explica;
        busca = '';
        camino = [];
        ir(inicio);
        if (donde === 'constantes') ir(constantes);
    }

    // ─── La portada: buscar, o elegir apartado ───

    function inicio() {
        const APARTADOS = [['sintomas', '¿Qué puede ser?', sintomas], ['enfermedades', 'Enfermedades', zonas], ['pruebas', 'Pruebas', () => grupos('pruebas', 'Pruebas')],
            ['tratamientos', 'Tratamientos', () => grupos('tratamientos', 'Tratamientos')], ['constantes', 'Constantes', constantes]];
        const apartados = el('div', { className: 'apartados' }, ...APARTADOS.map(([id, nombre, pagina]) =>
            el('button', { type: 'button', html: `${ICONOS[id]}<span>${nombre}</span>`, onclick: () => ir(pagina) })));
        const salen = el('div', { 'aria-live': 'polite' });
        const campo = el('input', { type: 'search', className: 'campo', placeholder: 'Busca: fiebre, anemia, ibuprofeno…', 'aria-label': 'Buscar en el manual', autocomplete: 'off', spellcheck: false, value: busca, oninput: () => { busca = campo.value; mirar(); } });
        const mirar = () => {
            const hay = encontrar(busca);
            apartados.hidden = !!hay;
            salen.replaceChildren(...(hay ? [hay.length ? lista(...hay) : el('p', { className: 'resultado', textContent: 'No sale nada con eso. Prueba con una palabra más corta.' })] : []));
        };
        pintar('Manual', nota && el('p', { className: 'duda', textContent: nota }), campo, apartados, salen);
        mirar();
    }

    /** Filas con lo que encaja, o null si aún no se ha escrito nada. */
    function encontrar(texto) {
        const t = llano(texto.trim());
        if (t.length < 2) return null;
        const nota = (nombre, resto = '') => { const n = llano(nombre); return n.startsWith(t) ? 4 : n.includes(` ${t}`) ? 3 : n.includes(t) ? 2 : llano(resto).includes(t) ? 1 : 0; };
        const de = (tipo, clase) => CATALOGO[tipo].map((a) => [nota(a.nombre), a.nombre, clase, () => accion(tipo, a)]);
        return [
            ...ENFERMEDADES.filter((x) => x.como).map((x) => [nota(x.nombre, x.como), x.nombre, 'Enfermedad', () => pagina(x.id)]),
            ...HALLAZGOS.flatMap((g) => g.lista).map((h) => [nota(h.nombre), h.nombre, 'Síntoma o dato', () => dato(h)]),
            ...de('pruebas', 'Prueba'), ...de('tratamientos', 'Tratamiento')
        ].filter((x) => x[0]).sort((a, b) => b[0] - a[0] || a[1].length - b[1].length).slice(0, 10).map(([, nombre, clase, p]) => fila(nombre, () => ir(p), clase));
    }

    // ─── Enfermedades ───

    const zonas = () => pintar('Enfermedades', lista(...[...new Set(ENFERMEDADES.map((x) => x.zona))].map((z) => fila(z, () => ir(() => zona(z))))));
    const zona = (z) => pintar(z, lista(...ENFERMEDADES.filter((x) => x.zona === z && x.como).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map((x) => fila(x.nombre, () => ir(() => pagina(x.id))))));

    function pagina(id, nombre) {
        const x = enfermedad(id);
        const trozo = (t, texto) => (texto ? [el('h4', { textContent: t }), el('p', { textContent: texto })] : []);
        const fichas = (t, pesos, clase) => { const l = Object.keys(pesos).sort((a, b) => pesos[b] - pesos[a]).slice(0, 6); return l.length ? [el('h4', { textContent: t }), el('div', { className: `fichas ${clase}` }, ...l.map(ficha))] : []; };
        pintar(nombre || x.nombre,
            ...trozo('Cómo suele ser', x.como),
            ...trozo('Qué se hace', x.hacer),
            x.ojo && el('p', { className: 'ojo' }, el('b', { textContent: 'Ojo. ' }), x.ojo),
            el('details', { className: 'grupo' }, el('summary', {}, el('span', { textContent: 'Síntomas a favor y en contra' })), el('div', {}, ...fichas('Apunta a esto', x.si, 'si'), ...fichas('Lo hace raro', x.no, 'no'))),
            el('a', { className: 'enlace', href: buscarEnMSD(x.nombre), target: '_blank', rel: 'noopener', textContent: 'Buscarlo en el Manual MSD' }));
    }

    /** Un síntoma suelto: en qué enfermedades pesa más. */
    const dato = (h) => {
        const l = ENFERMEDADES.filter((x) => x.como && x.si[h.id]).sort((a, b) => b.si[h.id] - a.si[h.id]).slice(0, 6);
        pintar(h.nombre, l.length ? el('p', { textContent: 'Se ve sobre todo en:' }) : el('p', { textContent: 'Por sí solo no apunta a nada.' }), l.length > 0 && lista(...l.map((x) => fila(x.nombre, () => ir(() => pagina(x.id))))));
    };

    // ─── ¿Qué puede ser? Marcar síntomas a mano ───

    function sintomas() {
        const s = [...marcas()];
        const l = s.length ? posibles(s, opciones()).filter((x) => x.puntos > 1).slice(0, 3) : [];
        pintar('¿Qué puede ser?',
            !s.length && el('p', { textContent: 'Elige una zona y marca lo que sepas del paciente.' }),
            s.length > 0 && el('div', { className: 'fichas' }, ...s.map((h) => el('button', { type: 'button', className: 'ficha quitar', 'aria-label': `Quitar ${NOMBRE[h]}`, textContent: NOMBRE[h], onclick: () => { marcas().delete(h); sintomas(); } }))),
            l.length > 0 && el('div', { className: 'posibles' }, ...l.map((x) => encaja(x, false))),
            lista(...HALLAZGOS.map((g) => { const n = g.lista.filter((h) => s.includes(h.id)).length; return fila(g.nombre, () => ir(() => marcar(g)), n ? `${n} marcado${n === 1 ? '' : 's'}` : ''); })));
    }
    const marcar = (g) => pintar(g.nombre,
        el('div', { className: 'fichas' }, ...g.lista.map((h) => el('label', { className: 'ficha elegir' },
            el('input', { type: 'checkbox', checked: marcas().has(h.id), onchange: (ev) => marcas()[ev.target.checked ? 'add' : 'delete'](h.id) }),
            el('span', { textContent: h.nombre })))),
        boton('Ver qué puede ser', volver));

    // ─── Pruebas, tratamientos y constantes ───

    const TEXTOS = { pruebas: PRUEBAS, tratamientos: TRATAMIENTOS };
    const grupos = (tipo, titulo) => pintar(titulo, lista(...[...new Set(CATALOGO[tipo].map((a) => a.grupo))].map((g) => fila(g, () => ir(() => grupo(tipo, g))))));
    const grupo = (tipo, g) => pintar(g, lista(...CATALOGO[tipo].filter((a) => a.grupo === g).map((a) => fila(a.nombre, () => ir(() => accion(tipo, a))))));
    function accion(tipo, a) {
        const [cuando, ojo] = TEXTOS[tipo][a.id];
        pintar(a.nombre, el('h4', { textContent: 'Cuándo' }), el('p', { textContent: cuando }), ojo && el('p', { className: 'ojo' }, el('b', { textContent: 'Ojo. ' }), ojo));
    }
    const constantes = () => pintar('Constantes',
        el('p', { textContent: 'Lo normal en alguien adulto y en reposo.' }),
        el('dl', { className: 'cuando' }, ...CONSTANTES.map(([n, v, t]) => el('div', {}, el('dt', { textContent: `${n}: ${v}` }), el('dd', { textContent: t })))),
        el('p', { className: 'aviso-juego', textContent: 'Es un juego para repasar. No sirve para tratar a nadie de verdad.' }));

    // ─── La libreta ───

    /** `dice`: lo que aconseja el doctor Botiz, si se le ha llamado. */
    function libreta(dice = null) {
        const e = partida(), s = descubierto(e);
        const l = s.length ? posibles(s, e.caso.diagnosticos) : [];
        const duda = siguientePista(l, s);
        camino = [libreta];
        abrirHoja(
            dice && el('div', { className: 'botiz-dice' }, el('i', { className: 'guia-foto', html: dice.cara }), el('p', {}, el('b', { textContent: dice.nombre }), dice.texto)),
            el('div', { className: 'libro libreta' },
                cabeza(`${e.caso.nombre}, ${e.caso.edad} ${e.caso.edad === 1 ? 'año' : 'años'}`),
                el('h4', { textContent: 'Lo que has visto' }),
                s.length ? el('div', { className: 'fichas' }, ...s.map(ficha)) : el('p', { textContent: 'Todavía nada. Pregunta, explora o pide una prueba.' }),
                ...(l.length ? [el('h4', { textContent: 'Qué podría ser' }), el('div', { className: 'posibles' }, ...l.map((x, i) => encaja(x, i < 2)))] : []),
                duda.length > 0 && el('div', { className: 'duda' }, el('b', { textContent: 'Para salir de dudas, mira si tiene:' }), el('div', { className: 'fichas' }, ...duda.map(ficha)))),
            boton('Seguir', () => hoja.close()),
            e.registro.length > 0 && boton('Todo lo que has hecho', historia, 'claro')
        );
    }

    const encaja = (x, detalle) => el('button', { type: 'button', className: `posible ${x.pega}`, onclick: () => ir(() => pagina(x.id, x.nombre)) },
        el('b', { textContent: x.nombre }), el('small', { textContent: PEGA[x.pega] }),
        el('i', { className: 'barrita', style: `--v:${Math.round(x.encaja * 100)}%` }),
        detalle && (x.favor.length > 0 || x.contra.length > 0) && el('span', { textContent: [
            x.favor.length && `A favor: ${nombres(x.favor.slice(0, 4)).join(', ').toLowerCase()}.`,
            x.contra.length && `En contra: ${nombres(x.contra.slice(0, 3)).join(', ').toLowerCase()}.`].filter(Boolean).join(' ') }));

    /** Lo que más separa a las dos primeras y aún no se ha mirado. */
    function siguientePista(l, s) {
        const dos = l.filter((x) => x.pega !== 'no').slice(0, 2).map((x) => enfermedad(x.id)).filter(Boolean);
        if (dos.length < 2) return [];
        const peso = (h) => Math.abs((dos[0].si[h] || 0) - (dos[0].no[h] || 0) - (dos[1].si[h] || 0) + (dos[1].no[h] || 0));
        return [...new Set(dos.flatMap((x) => Object.keys(x.si)))].filter((h) => !s.includes(h) && peso(h) >= 3).sort((a, b) => peso(b) - peso(a)).slice(0, 4);
    }

    /** Lo que se lee en la franja de encima de las pestañas. */
    function resumen() {
        const e = partida();
        if (!e) return null;
        const l = posibles(descubierto(e), e.caso.diagnosticos).filter((x) => x.pega === 'mucho' || x.pega === 'algo').slice(0, 2);
        return e.registro.length && l.length ? `Podría ser: ${l.map((x) => x.nombre.toLowerCase()).join(' o ')}.` : 'Tu libreta va apuntando lo que descubras.';
    }

    return { abrir, libreta, resumen };
}
