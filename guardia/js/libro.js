/**
 * En tu sala es el manual. En la consulta es la libreta, con tres separadores:
 * las misiones, que se tachan solas; qué puede ser, con lo que se ha apuntado;
 * y el manual de siempre. Los datos están en manual.js, plan.js y libreta.js.
 *
 * Son tres pasos como mucho: el manual, un apartado con todo a la vista, y la
 * página. Al volver se sigue donde se estaba.
 */
import { HALLAZGOS, NOMBRE, ENFERMEDADES, PRUEBAS, TRATAMIENTOS, CONSTANTES } from './manual.js';
import { CATALOGO, buscarAccion, queEs } from './catalogo.js';
import { PLAN } from './plan.js';
import { misiones, porDonde, PESTANA } from './libreta.js';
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

/**
 * `ui`: el, abrirHoja, hoja, historia() con todo lo hecho, partida(), la que esté en marcha,
 * llevar(tipo, id, opción), que deja delante del botón, puede(tipo, id), si hay material,
 * preguntar(misión) al doctor Botiz, dibujoDe(pestaña) y elegido(), lo marcado en «Decidir».
 */
export function libro({ el, abrirHoja, hoja, historia, partida, llevar, puede, preguntar, dibujoDe, elegido }) {
    let separador = 'misiones';
    const marcas = new Set();           // lo marcado a mano, sin paciente delante
    const opciones = () => ENFERMEDADES.filter((x) => x.como).map(({ id, nombre }) => ({ id, nombre }));
    let busca = '';
    let camino = [];                    // las páginas por las que se ha pasado, y por dónde iba cada una
    const abiertos = new Set();         // los grupos desplegados

    const boton = (texto, onclick, clase = '') => el('button', { type: 'button', className: `boton ${clase}`, textContent: texto, onclick });
    const ficha = (h) => el('span', { className: 'ficha', textContent: NOMBRE[h] });
    const fichas = (l) => el('div', { className: 'fichas' }, ...l.map(ficha));
    const cabeza = (titulo) => el('header', {},
        camino.length > 1 && el('button', { type: 'button', className: 'cerrar-libro atras', 'aria-label': 'Volver', html: dibujo('<path d="M15 5l-7 7 7 7"/>'), onclick: volver }),
        el('h3', { textContent: titulo }),
        el('button', { type: 'button', className: 'cerrar-libro', 'aria-label': 'Cerrar', textContent: '✕', onclick: () => hoja.close() }));

    const ir = (pagina) => {
        if (camino.length) camino.at(-1).y = hoja.scrollTop;
        camino.push({ pagina, y: 0 });
        pagina();
    };
    const volver = () => { camino.pop(); const { pagina, y } = camino.at(-1); pagina(); hoja.scrollTop = y; };
    const pintar = (titulo, ...dentro) => {
        abrirHoja(el('div', { className: 'libro' }, cabeza(titulo), ...dentro.filter(Boolean)));
        hoja.classList.toggle('libreta', !!partida());
    };
    const fila = (texto, alTocar, detalle = '') => el('button', { type: 'button', className: 'accion rama', onclick: alTocar }, el('span', { textContent: texto }), detalle && el('small', { textContent: detalle }));
    const lista = (...filas) => el('div', { className: 'lista' }, ...filas);
    /** Un grupo que se despliega sin cambiar de página. */
    const grupo = (nombre, dentro, cuantos = 0) => el('details', { className: 'grupo', open: abiertos.has(nombre), ontoggle: (ev) => abiertos[ev.currentTarget.open ? 'add' : 'delete'](nombre) },
        el('summary', {}, el('span', { textContent: nombre }), el('b', { textContent: cuantos || '', hidden: !cuantos })), dentro);

    function abrir(donde) {
        busca = '';
        camino = [];
        abiertos.clear();
        if (donde !== 'constantes') separador = 'misiones';
        ir(partida() ? libreta : inicio);
        if (donde === 'constantes') ir(constantes);
    }

    // ─── La libreta de la consulta ───

    const SEPARADORES = [['misiones', 'Misiones'], ['sospechas', 'Qué puede ser'], ['manual', 'Manual']];
    function libreta() {
        const e = partida(), que = { misiones: hojaMisiones, sospechas: paciente, manual: apuntes }[separador];
        pintar(`Libreta: ${e.caso.nombre}`,
            el('nav', { className: 'separadores', role: 'tablist' }, ...SEPARADORES.map(([id, nombre]) =>
                el('button', { type: 'button', role: 'tab', 'aria-selected': String(id === separador), className: `s-${id}`, textContent: nombre, onclick: () => { separador = id; libreta(); } }))),
            ...[].concat(que(e)));
    }

    function hojaMisiones(e) {
        const l = misiones(e), sigue = porDonde(e), hechas = l.filter((x) => x.hecha).length;
        const capitulo = (tipo, filas, fin) => el('section', { className: 'capitulo' + (fin ? ' fin' : '') },
            el('button', { type: 'button', className: 'cap-titulo' + (sigue.tipo === tipo ? ' sigue' : ''), onclick: () => llevar(tipo) },
                el('i', { html: dibujoDe(tipo) }), el('span', { textContent: PESTANA[tipo] }), el('small', { textContent: 'Ir' })),
            el('ul', { className: 'misiones' }, ...filas));
        const fila = (x) => el('li', { className: x.hecha ? 'hecha' : x.dicha ? 'dicha' : 'secreta' },
            x.hecha ? el('span', { className: 'mision' }, el('s', { textContent: x.texto }))
                : el('button', { type: 'button', className: 'mision', 'aria-label': x.dicha ? x.texto : 'Misión secreta', textContent: x.dicha ? x.texto : '??????', onclick: () => (x.dicha ? llevar(...x.haz) : ir(() => secreta(x))) }));
        const tipos = [...new Set(l.map((x) => x.tipo))], pone = elegido();
        const decide = (listo, texto) => el('li', { className: listo ? 'hecha' : 'dicha' }, listo ? el('span', { className: 'mision' }, el('s', { textContent: texto })) : el('button', { type: 'button', className: 'mision', textContent: texto, onclick: () => llevar('cerrar') }));
        return [
            el('p', { className: 'sigue-por' }, el('b', { textContent: `${hechas} de ${l.length}` }), el('span', { textContent: sigue.texto })),
            ...tipos.map((t) => { const f = l.filter((x) => x.tipo === t); return capitulo(t, f.map(fila), f.every((x) => x.hecha)); }),
            capitulo('cerrar', [decide(!!pone.diagnostico, 'Decir qué tiene'), decide(!!pone.destino, 'Decir adónde va')], !!pone.diagnostico && !!pone.destino)
        ];
    }

    /** Una misión tapada: dónde está y, si no sale, a quién preguntar. */
    const secreta = (x) => pintar('Misión secreta',
        el('p', { textContent: `Está en «${PESTANA[x.tipo]}». Se destapa sola cuando la haces.` }),
        ['pruebas', 'tratamientos'].includes(x.tipo) && el('p', { textContent: 'Si no sabes cuál es, abre «Qué puede ser», toca la enfermedad que más encaje y mira qué se hace.' }),
        boton(`Ir a ${PESTANA[x.tipo]}`, () => llevar(x.tipo)),
        ['pruebas', 'tratamientos'].includes(x.tipo) && boton('Ver qué puede ser', () => { separador = 'sospechas'; volver(); }, 'claro'),
        boton('Preguntar al doctor Botiz', () => preguntar(x.id), 'claro'));

    /** Los pasos de una enfermedad, con el nombre del botón. En la consulta, cada uno lleva a él. */
    function pasos(id) {
        const plan = PLAN[id], e = partida();
        if (!plan) return [];
        const hecho = (tipo, y) => (tipo === 'destinos' ? !!e && elegido().destino === y.id : !!e?.registro.some((r) => r.tipo === tipo && r.id === y.id));
        return [el('p', { className: 'tiempo', textContent: e ? 'Toca un paso y te lleva a su botón.' : 'Toca un paso para ver para qué sirve.' }),
            el('ul', { className: 'misiones pasos' }, ...plan.map(({ tipo, una, cuando }) => el('li', { className: una.some((y) => hecho(tipo, y)) ? 'hecha' : 'dicha' },
                el('div', {}, ...una.map((y, i) => {
                    const a = buscarAccion(tipo, y.id), zona = a.opciones?.find((o) => o.id === y.opcion)?.nombre, hay = e ? puede(tipo, y.id) : tipo in TEXTOS;
                    const nombre = zona ? `${a.nombre}: ${zona.toLowerCase()}` : a.nombre;
                    return el('button', { type: 'button', className: 'mision', disabled: !hay, onclick: () => (e ? llevar(tipo, y.id, y.opcion) : tipo in TEXTOS && ir(() => accion(tipo, a))) },
                        i > 0 && el('em', { textContent: 'o ' }), hecho(tipo, y) ? el('s', { textContent: nombre }) : nombre,
                        el('small', { textContent: hay || !e ? [PESTANA[tipo], tipo === 'destinos' ? 'adónde va' : a.grupo].filter(Boolean).join(' › ') : 'Todavía no tienes el material' }));
                }), cuando && el('small', { className: 'cuando-paso', textContent: cuando[0].toUpperCase() + cuando.slice(1) + '.' })))))];
    }

    // ─── El manual: buscar, o un apartado ───

    const inicio = () => { pintar('Manual', ...apuntes()); };
    function apuntes() {
        const e = partida();
        const APARTADOS = [
            !e && ['sintomas', '¿Qué puede ser?', 'Marca síntomas y te digo qué encaja', sintomas],
            ['enfermedades', 'Enfermedades', 'Cómo es cada una y qué se hace', enfermedades],
            ['pruebas', 'Pruebas', 'Cuándo se pide cada una', () => acciones('pruebas', 'Pruebas', 'Toca una para ver cuándo se pide.')],
            ['tratamientos', 'Tratamientos', 'Cuándo se da cada uno', () => acciones('tratamientos', 'Tratamientos', 'Toca uno para ver cuándo se da.')],
            ['constantes', 'Constantes', 'Lo normal de pulso, tensión, oxígeno…', constantes]].filter(Boolean);
        const apartados = el('div', { className: 'lista' }, ...APARTADOS.map(([id, nombre, para, pagina]) =>
            el('button', { type: 'button', className: 'accion rama apartado', onclick: () => ir(pagina) }, el('i', { html: ICONOS[id] }), el('span', {}, el('b', { textContent: nombre }), el('small', { textContent: para })))));
        const salen = el('div', { 'aria-live': 'polite' });
        const campo = el('input', { type: 'search', className: 'campo', placeholder: 'Busca: fiebre, anemia, ibuprofeno…', 'aria-label': 'Buscar en el manual', autocomplete: 'off', spellcheck: false, value: busca, oninput: () => { busca = campo.value; mirar(); } });
        const mirar = () => {
            const hay = encontrar(busca);
            apartados.hidden = !!hay;
            salen.replaceChildren(...(hay ? [hay.length ? lista(...hay) : el('p', { className: 'resultado', textContent: 'No sale nada con eso. Prueba con una palabra más corta.' })] : []));
        };
        mirar();
        return [campo, salen, apartados];
    }

    /** Lo que se sabe de quien está en la camilla, apuntado solo. */
    function paciente(e) {
        const s = descubierto(e), l = s.length ? posibles(s, e.caso.diagnosticos) : [], duda = siguientePista(l, s);
        const encajan = l.filter((x) => x.pega !== 'no').slice(0, 3);
        return el('section', { className: 'tu-paciente' },
            el('h4', { textContent: `Lo que sabes de ${e.caso.nombre}` }),
            s.length ? fichas(s) : el('p', { textContent: 'Todavía nada. Pregunta, explora o pide una prueba: se apunta solo.' }),
            ...(!e.registro.length || !encajan.length ? [el('h4', { textContent: 'Qué puede ser' }), el('div', { className: 'posibles' }, ...['', '', ''].map(() => el('div', { className: 'posible tapado' }, el('b', { textContent: '??????' })))), el('p', { className: 'tiempo', textContent: 'Se destapan en cuanto sepas algo de lo que le pasa.' })] : [el('h4', { textContent: 'Qué puede ser' }), el('p', { className: 'tiempo', textContent: 'Toca una para ver cómo es y qué hay que hacer.' }), el('div', { className: 'posibles' }, ...encajan.map(encaja))]),
            e.registro.length > 0 && duda.length > 0 && el('div', { className: 'duda' }, el('b', { textContent: 'Para salir de dudas, mira si tiene:' }), fichas(duda)),
            e.registro.length > 0 && boton('Ver todo lo que has hecho', historia, 'claro'));
    }

    /** Filas con lo que encaja, o null si aún no se ha escrito nada. */
    function encontrar(texto) {
        const t = llano(texto.trim());
        if (t.length < 2) return null;
        const nota = (nombre, resto = '') => { const n = llano(nombre); return n.startsWith(t) ? 4 : n.includes(` ${t}`) ? 3 : n.includes(t) ? 2 : llano(resto).includes(t) ? 1 : 0; };
        const de = (tipo, clase) => CATALOGO[tipo].map((a) => [nota(a.nombre, queEs(tipo, a.id)), a.nombre, clase, () => accion(tipo, a)]);
        return [
            ...ENFERMEDADES.filter((x) => x.como).map((x) => [nota(x.nombre, x.como), x.nombre, 'Enfermedad', () => pagina(x.id)]),
            ...HALLAZGOS.flatMap((g) => g.lista).map((h) => [nota(h.nombre), h.nombre, 'Síntoma o dato', () => dato(h)]),
            ...de('pruebas', 'Prueba'), ...de('tratamientos', 'Tratamiento')
        ].filter((x) => x[0]).sort((a, b) => b[0] - a[0] || a[1].length - b[1].length).slice(0, 10).map(([, nombre, clase, p]) => fila(nombre, () => ir(p), clase));
    }

    // ─── Enfermedades ───

    const enfermedades = () => pintar('Enfermedades',
        el('p', { textContent: 'Abre una zona y toca una para ver cómo es y qué se hace.' }),
        ...[...new Set(ENFERMEDADES.map((x) => x.zona))].map((z) => grupo(z, lista(...ENFERMEDADES.filter((x) => x.zona === z && x.como)
            .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map((x) => fila(x.nombre, () => ir(() => pagina(x.id))))))));

    function pagina(id, nombre) {
        const x = enfermedad(id);
        const trozo = (t, texto) => (texto ? [el('h4', { textContent: t }), el('p', { textContent: texto })] : []);
        const lo = (t, pesos, clase) => { const l = Object.keys(pesos).sort((a, b) => pesos[b] - pesos[a]).slice(0, 6); return l.length ? [el('h4', { textContent: t }), el('div', { className: `fichas ${clase}` }, ...l.map(ficha))] : []; };
        pintar(nombre || x.nombre,
            ...trozo('Cómo suele ser', x.como),
            ...trozo('Qué se hace', x.hacer),
            ...pasos(x.id),
            x.ojo && el('p', { className: 'ojo' }, el('b', { textContent: 'Ojo. ' }), x.ojo),
            ...lo('Suele tener', x.si, 'si'), ...lo('Si tiene esto, piensa en otra cosa', x.no, 'no'),
            el('a', { className: 'enlace', href: buscarEnMSD(x.nombre), target: '_blank', rel: 'noopener', textContent: 'Leer más en el Manual MSD' }));
    }

    /** Un síntoma suelto: en qué enfermedades pesa más. */
    const dato = (h) => {
        const l = ENFERMEDADES.filter((x) => x.como && x.si[h.id]).sort((a, b) => b.si[h.id] - a.si[h.id]).slice(0, 6);
        pintar(h.nombre, l.length ? el('p', { textContent: 'Se ve sobre todo en:' }) : el('p', { textContent: 'Por sí solo no apunta a nada.' }), l.length > 0 && lista(...l.map((x) => fila(x.nombre, () => ir(() => pagina(x.id))))));
    };

    // ─── ¿Qué puede ser? Marcar síntomas a mano ───

    /** Lo que encaja va arriba, siempre a la vista, y cambia con cada marca. */
    function sintomas() {
        const sale = el('div', { className: 'encajan', 'aria-live': 'polite' });
        const mirar = () => {
            const l = marcas.size ? posibles([...marcas], opciones()).filter((x) => x.puntos > 1).slice(0, 3) : [];
            sale.replaceChildren(...(l.length
                ? [el('b', { textContent: 'Lo que más encaja' }), el('div', { className: 'fichas' }, ...l.map((x) => el('button', { type: 'button', className: 'ficha', textContent: x.nombre, onclick: () => ir(() => pagina(x.id)) }))), el('button', { type: 'button', className: 'enlace-libro', textContent: 'Quitar las marcas', onclick: () => { marcas.clear(); sintomas(); } })]
                : [el('b', { textContent: marcas.size ? 'Con eso aún no se sabe. Marca algo más.' : 'Marca lo que tiene y aquí saldrá qué puede ser.' })]));
        };
        pintar('¿Qué puede ser?', sale, ...HALLAZGOS.map((g) => {
            const cuantos = () => g.lista.filter((h) => marcas.has(h.id)).length;
            const caja = grupo(g.nombre, el('div', { className: 'fichas' }, ...g.lista.map((h) => el('label', { className: 'ficha elegir' },
                el('input', { type: 'checkbox', checked: marcas.has(h.id), onchange: (ev) => {
                    marcas[ev.target.checked ? 'add' : 'delete'](h.id);
                    const n = caja.querySelector('summary b');
                    n.textContent = cuantos() || '';
                    n.hidden = !cuantos();
                    mirar();
                } }),
                el('span', { textContent: h.nombre })))), cuantos());
            return caja;
        }));
        mirar();
    }

    // ─── Pruebas, tratamientos y constantes ───

    const TEXTOS = { pruebas: PRUEBAS, tratamientos: TRATAMIENTOS };
    const acciones = (tipo, titulo, para) => pintar(titulo, el('p', { textContent: para }),
        ...[...new Set(CATALOGO[tipo].map((a) => a.grupo))].map((g) => grupo(g, lista(...CATALOGO[tipo].filter((a) => a.grupo === g).map((a) => fila(a.nombre, () => ir(() => accion(tipo, a))))))));
    function accion(tipo, a) {
        const [cuando, ojo] = TEXTOS[tipo][a.id];
        const e = partida(), es = queEs(tipo, a.id);
        pintar(a.nombre, es && el('p', { textContent: `${es}.` }), el('h4', { textContent: tipo === 'pruebas' ? 'Cuándo se pide' : 'Cuándo se da' }), el('p', { textContent: cuando }), ojo && el('p', { className: 'ojo' }, el('b', { textContent: 'Ojo. ' }), ojo),
            el('h4', { textContent: 'Dónde está' }), el('p', { textContent: `En «${PESTANA[tipo]}», en «${a.grupo}».${e && !puede(tipo, a.id) ? ' Todavía no tienes el material.' : ''}` }),
            e && puede(tipo, a.id) && boton('Llévame', () => llevar(tipo, a.id)));
    }
    const constantes = () => pintar('Constantes',
        el('p', { textContent: 'Lo normal en alguien adulto y en reposo.' }),
        el('dl', { className: 'cuando' }, ...CONSTANTES.map(([n, v, t]) => el('div', {}, el('dt', { textContent: `${n}: ${v}` }), el('dd', { textContent: t })))),
        el('p', { className: 'aviso-juego', textContent: 'Es un juego para repasar. No sirve para tratar a nadie de verdad.' }));

    const encaja = (x) => el('button', { type: 'button', className: `posible ${x.pega}`, onclick: () => ir(() => pagina(x.id, x.nombre)) },
        el('b', { textContent: x.nombre }), el('small', { textContent: PEGA[x.pega] }),
        el('i', { className: 'barrita', style: `--v:${Math.round(x.encaja * 100)}%` }),
        x.favor.length > 0 && el('span', { textContent: `Porque tiene: ${nombres(x.favor.slice(0, 3)).join(', ').toLowerCase()}.` }));

    /** Lo que más separa a las dos primeras y aún no se ha mirado. */
    function siguientePista(l, s) {
        const dos = l.filter((x) => x.pega !== 'no').slice(0, 2).map((x) => enfermedad(x.id)).filter(Boolean);
        if (dos.length < 2) return [];
        const peso = (h) => Math.abs((dos[0].si[h] || 0) - (dos[0].no[h] || 0) - (dos[1].si[h] || 0) + (dos[1].no[h] || 0));
        return [...new Set(dos.flatMap((x) => Object.keys(x.si)))].filter((h) => !s.includes(h) && peso(h) >= 3).sort((a, b) => peso(b) - peso(a)).slice(0, 4);
    }

    return { abrir };
}
