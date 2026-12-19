/**
 * El librito de la esquina: lo que sabes del paciente, qué podría ser, y el
 * manual entero para consultarlo. Los datos están en manual.js.
 */
import { HALLAZGOS, NOMBRE, ENFERMEDADES, PRUEBAS, TRATAMIENTOS, CONSTANTES } from './manual.js';
import { CATALOGO } from './catalogo.js';
import { descubierto, posibles, enfermedad, nombres } from './pistas.js';

const PEGA = { mucho: 'Encaja mucho', algo: 'Encaja algo', poco: 'Encaja poco', no: 'No encaja' };
const buscarEnMSD = (n) => `https://www.msdmanuals.com/es/professional/searchresults?query=${encodeURIComponent(n)}`;

/** `ui`: el, abrirHoja, hoja, ajustes, ponerAyuda(sí) y partida(), la que esté en marcha. */
export function libro({ el, abrirHoja, hoja, ajustes, ponerAyuda, partida }) {
    const sueltas = new Set();          // lo marcado a mano sin paciente delante
    let seccion = 'paciente';
    let abierto = null;                 // el grupo de síntomas o la zona desplegada

    const marcas = () => { const e = partida(); return e ? (e.marcas ??= new Set()) : sueltas; };
    const solas = () => { const e = partida(); return e && ajustes.ayuda ? descubierto(e) : []; };
    const sabido = () => [...new Set([...solas(), ...marcas()])];
    const opciones = () => partida()?.caso.diagnosticos || ENFERMEDADES.filter((x) => x.como).map(({ id, nombre }) => ({ id, nombre }));

    const boton = (texto, onclick, clase = '') => el('button', { type: 'button', className: `boton ${clase}`, textContent: texto, onclick });
    const ficha = (h) => el('span', { className: 'ficha', textContent: NOMBRE[h] });

    const SECCIONES = [['paciente', 'Este paciente'], ['sintomas', 'Síntomas'], ['enfermedades', 'Enfermedades'], ['pruebas', 'Pruebas'], ['tratamientos', 'Tratamientos'], ['constantes', 'Constantes']];

    function abrir(donde) {
        const hay = !!partida();
        if (donde) seccion = donde;
        if (!hay && seccion === 'paciente') seccion = 'sintomas';
        const pinta = { paciente, sintomas, enfermedades, pruebas, tratamientos, constantes }[seccion];
        abrirHoja(
            el('div', { className: 'libro' },
                el('header', {}, el('h3', { textContent: 'Manual de bolsillo' }), el('button', { type: 'button', className: 'cerrar-libro', 'aria-label': 'Cerrar el manual', textContent: '✕', onclick: () => hoja.close() })),
                el('nav', { className: 'marcapaginas', role: 'tablist' }, ...SECCIONES.filter(([id]) => hay || id !== 'paciente').map(([id, nombre]) =>
                    el('button', { type: 'button', role: 'tab', 'aria-selected': String(id === seccion), textContent: nombre, onclick: () => { abierto = null; abrir(id); } }))),
                ...pinta().filter(Boolean))
        );
        hoja.querySelector('.marcapaginas [aria-selected=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }

    // ─── Este paciente ───

    function paciente() {
        const s = sabido(), auto = solas();
        const l = s.length ? posibles(s, opciones()) : [];
        const duda = siguientePista(l, s);
        return [
            el('label', { className: 'ajuste ayuda' },
                el('span', {}, 'Ayuda', el('small', { textContent: 'Apunta sola lo que vayas descubriendo y tacha lo que no puede ser.' })),
                el('input', { type: 'checkbox', role: 'switch', checked: !!ajustes.ayuda, onchange: (ev) => { ponerAyuda(ev.target.checked); abrir('paciente'); } })),
            el('h4', { textContent: 'Lo que sabes' }),
            s.length
                ? el('div', { className: 'fichas' }, ...s.map((h) => (auto.includes(h) ? ficha(h)
                    : el('button', { type: 'button', className: 'ficha mia', 'aria-label': `Quitar ${NOMBRE[h]}`, textContent: `${NOMBRE[h]} ✕`, onclick: () => { marcas().delete(h); abrir('paciente'); } }))))
                : el('p', { textContent: ajustes.ayuda ? 'Todavía nada. Pregunta, explora o pide una prueba.' : 'Marca en «Síntomas» lo que vayas descubriendo, o enciende la ayuda.' }),
            el('button', { type: 'button', className: 'enlace-libro', textContent: 'Marcar algo a mano', onclick: () => abrir('sintomas') }),
            ...(l.length ? [el('h4', { textContent: 'Qué podría ser' }), el('div', { className: 'posibles' }, ...l.map(fila))] : []),
            duda.length > 0 && el('div', { className: 'duda' }, el('b', { textContent: 'Para salir de dudas, mira si tiene:' }), el('div', { className: 'fichas' }, ...duda.map(ficha)))
        ];
    }

    const fila = (x) => el('button', { type: 'button', className: `posible ${x.pega}`, onclick: () => pagina(x.id, x.nombre) },
        el('b', { textContent: x.nombre }), el('small', { textContent: PEGA[x.pega] }),
        el('i', { className: 'barrita', style: `--v:${Math.round(x.encaja * 100)}%` }),
        (x.favor.length > 0 || x.contra.length > 0) && el('span', { textContent: [
            x.favor.length && `A favor: ${nombres(x.favor.slice(0, 4)).join(', ').toLowerCase()}.`,
            x.contra.length && `En contra: ${nombres(x.contra.slice(0, 3)).join(', ').toLowerCase()}.`].filter(Boolean).join(' ') }));

    /** Lo que más separa a las dos primeras y aún no se ha mirado. */
    function siguientePista(l, s) {
        const dos = l.filter((x) => x.pega !== 'no').slice(0, 2).map((x) => enfermedad(x.id)).filter(Boolean);
        if (dos.length < 2) return [];
        const peso = (h) => Math.abs((dos[0].si[h] || 0) - (dos[0].no[h] || 0) - (dos[1].si[h] || 0) + (dos[1].no[h] || 0));
        return [...new Set(dos.flatMap((x) => Object.keys(x.si)))].filter((h) => !s.includes(h) && peso(h) >= 3).sort((a, b) => peso(b) - peso(a)).slice(0, 4);
    }

    // ─── Síntomas ───

    function sintomas() {
        const auto = solas(), s = sabido();
        const l = !partida() && s.length ? posibles(s, opciones()).filter((x) => x.puntos > 1).slice(0, 5) : [];
        return [
            el('p', { textContent: partida() ? 'Marca lo que sepas del paciente. Con la ayuda encendida, se marca solo.' : 'Marca síntomas y mira a qué se parecen.' }),
            l.length > 0 && el('div', { className: 'posibles' }, ...l.map(fila)),
            ...HALLAZGOS.map((g) => {
                const n = g.lista.filter((h) => s.includes(h.id)).length;
                return desplegable(g.nombre, n ? String(n) : '', () => el('div', { className: 'fichas' }, ...g.lista.map((h) => el('label', { className: 'ficha elegir' + (auto.includes(h.id) ? ' sola' : '') },
                    el('input', { type: 'checkbox', checked: s.includes(h.id), disabled: auto.includes(h.id), onchange: (ev) => { marcas()[ev.target.checked ? 'add' : 'delete'](h.id); const y = hoja.scrollTop; abierto = g.nombre; abrir('sintomas'); hoja.scrollTop = y; } }),
                    el('span', { textContent: h.nombre })))));
            })
        ];
    }

    const desplegable = (titulo, cuenta, dentro) => {
        const d = el('details', { className: 'grupo', open: abierto === titulo, ontoggle: () => { if (d.open) abierto = titulo; } },
            el('summary', {}, el('span', { textContent: titulo }), cuenta && el('b', { textContent: cuenta })), dentro());
        return d;
    };

    // ─── Enfermedades ───

    const enfermedades = () => [...new Set(ENFERMEDADES.map((x) => x.zona))].map((z) =>
        desplegable(z, '', () => el('div', { className: 'lista' }, ...ENFERMEDADES.filter((x) => x.zona === z && x.como).map((x) =>
            el('button', { type: 'button', className: 'accion rama', onclick: () => pagina(x.id) }, el('span', { textContent: x.nombre })))))
    );

    function pagina(id, nombre) {
        const x = enfermedad(id);
        const de = seccion;
        const trozo = (t, texto) => (texto ? [el('h4', { textContent: t }), el('p', { textContent: texto })] : []);
        const lista = (t, pesos, clase) => { const l = Object.keys(pesos).sort((a, b) => pesos[b] - pesos[a]).slice(0, 8); return l.length ? [el('h4', { textContent: t }), el('div', { className: `fichas ${clase}` }, ...l.map(ficha))] : []; };
        abrirHoja(
            el('div', { className: 'libro' },
                el('h3', { textContent: nombre || x.nombre }),
                ...trozo('Cómo suele ser', x.como),
                ...lista('Apunta a esto', x.si, 'si'),
                ...lista('Lo hace raro', x.no, 'no'),
                ...trozo('Qué se hace', x.hacer),
                x.ojo && el('p', { className: 'ojo' }, el('b', { textContent: 'Ojo. ' }), x.ojo),
                el('a', { className: 'enlace', href: buscarEnMSD(x.nombre), target: '_blank', rel: 'noopener', textContent: 'Buscarlo en el Manual MSD' })),
            boton('Volver', () => abrir(de), 'claro')
        );
    }

    // ─── Pruebas, tratamientos y constantes ───

    const porGrupos = (tipo, textos) => [...new Set(CATALOGO[tipo].map((a) => a.grupo))].map((g) =>
        desplegable(g, '', () => el('dl', { className: 'cuando' }, ...CATALOGO[tipo].filter((a) => a.grupo === g).map((a) => el('div', {},
            el('dt', { textContent: a.nombre }), el('dd', { textContent: textos[a.id][0] }), textos[a.id][1] && el('dd', { className: 'ojo', textContent: textos[a.id][1] }))))));
    const pruebas = () => [el('p', { textContent: 'Una prueba se pide si el resultado va a cambiar lo que haces. Si no, solo cuesta tiempo, molestias o radiación.' }), ...porGrupos('pruebas', PRUEBAS)];
    const tratamientos = () => [el('p', { textContent: 'Para qué sirve cada cosa, y cuándo hace daño. Lo que sobra también tiene efectos.' }), ...porGrupos('tratamientos', TRATAMIENTOS)];
    const constantes = () => [
        el('p', { textContent: 'Lo normal en alguien adulto y en reposo. Los números del monitor se mueven un poco todo el rato: importa la tendencia.' }),
        el('dl', { className: 'cuando' }, ...CONSTANTES.map(([n, v, t]) => el('div', {}, el('dt', { textContent: `${n}: ${v}` }), el('dd', { textContent: t })))),
        el('p', { className: 'aviso-juego', textContent: 'Es un juego para repasar. No sirve para tratar a nadie de verdad.' })
    ];

    /** Lo que se lee en la franja de encima de las pestañas, con la ayuda puesta. */
    function resumen() {
        const e = partida();
        if (!e || !ajustes.ayuda) return null;
        const s = sabido();
        const l = posibles(s, opciones()).filter((x) => x.pega === 'mucho' || x.pega === 'algo').slice(0, 2);
        return { n: s.length, texto: e.registro.length && l.length ? `Podría ser: ${l.map((x) => x.nombre.toLowerCase()).join(' o ')}.` : 'El libro va apuntando lo que descubras.' };
    }

    return { abrir, resumen };
}
