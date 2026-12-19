/** Tu médico: los colores y peinados que se pueden elegir. */
import { avatar } from './avatar.js';
import { ROPA, TIRITA } from './tienda.js';

export const MEDICO = {
    sexo: 'm', edad: 24, complexion: 'medio', piel: 1, gafas: false,
    pelo: { estilo: 'coleta', color: '#5d3a22' },
    medico: { pijama: '#2f9e83', bata: '#ffffff', fonendo: '#e5383b', estampado: null, gorro: null, pin: null }
};

const hex = (v, d) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : d);
const palabra = (v, d) => (typeof v === 'string' && /^[a-z]{2,15}$/.test(v) ? v : d);

/**
 * Un médico que viene de otra cuenta. El dibujo acaba dentro de la página, así
 * que solo pasa lo que tiene forma de color o de opción conocida.
 */
export function limpio(m) {
    m = m && typeof m === 'object' ? m : {};
    return {
        sexo: m.sexo === 'h' ? 'h' : 'm',
        edad: 24,
        complexion: palabra(m.complexion, 'medio'),
        piel: hex(m.piel, [0, 1, 2, 3, 4, 5].includes(m.piel) ? m.piel : 1),
        ojos: hex(m.ojos, undefined),
        cejas: palabra(m.cejas, undefined),
        barba: palabra(m.barba, null),
        gafas: m.gafas === true,
        pelo: { estilo: palabra(m.pelo?.estilo, 'coleta'), color: hex(m.pelo?.color, MEDICO.pelo.color) },
        medico: { pijama: hex(m.medico?.pijama, '#2f9e83'), bata: hex(m.medico?.bata, '#ffffff'), fonendo: hex(m.medico?.fonendo, '#e5383b'),
            estampado: palabra(m.medico?.estampado, null), gorro: palabra(m.medico?.gorro, null), pin: palabra(m.medico?.pin, null) }
    };
}

const PIEL = ['#fbe0cf', '#f3c9a9', '#e5b088', '#c98d62', '#96613f', '#633d28'];
const PELO = ['#1f1a1a', '#3d2820', '#7a4b2b', '#b98a4e', '#b5472a', '#b4b9bf', '#d46a9f'];
const ESTILOS = {
    m: ['coleta', 'liso', 'melena', 'mono', 'rizado', 'afro', 'panuelo', 'tazon', 'ladeado', 'ondulado', 'trenzas', 'flequillo', 'rapado', 'calvo'],
    h: ['corto', 'raya', 'degradado', 'tazon', 'ladeado', 'ondulado', 'alborotado', 'revuelto', 'rizado', 'afro', 'rapado', 'coronilla', 'calvo', 'mono', 'liso']
};
const BARBAS = [null, 'sombra', 'bigote', 'perilla', 'llena'];
const CUERPOS = ['delgado', 'medio', 'robusto', 'musculoso'];
const NOMBRE = {
    coleta: 'Coleta', liso: 'Liso largo', melena: 'Melena', mono: 'Moño', rizado: 'Rizado', afro: 'Afro', panuelo: 'Pañuelo',
    trenzas: 'Trenzas', flequillo: 'Flequillo recto', tazon: 'Flequillo', ladeado: 'De lado', ondulado: 'Ondulado', rapado: 'Rapado', calvo: 'Sin pelo',
    corto: 'Corto', raya: 'Con raya', degradado: 'Degradado', alborotado: 'Alborotado', revuelto: 'De punta', coronilla: 'Con entradas',
    sombra: 'Barba de dos días', bigote: 'Bigote', perilla: 'Perilla', llena: 'Barba', null: 'Sin barba',
    delgado: 'Delgado', medio: 'Medio', robusto: 'Robusto', musculoso: 'Fuerte', m: 'Chica', h: 'Chico'
};

/** De chica a chico, o al revés: cambia el peinado si el suyo no está en la lista. */
function cambiarSexo(m, v) {
    m.sexo = v;
    if (v === 'm') m.barba = null;
    if (!ESTILOS[v].includes(m.pelo.estilo)) m.pelo.estilo = ESTILOS[v][0];
}

/** Las piezas del vestuario: se ponen en `medico`, y las que no son suyas enseñan el precio. */
const prenda = (titulo, seccion, tipo) => [titulo, () => ROPA[seccion].map((x) => x[0]), (m) => m.medico[seccion] ?? null, (m, v) => { m.medico[seccion] = v; }, tipo, seccion];

/** Cada apartado dice qué valores hay, cómo se lee el puesto y cómo se aplica uno. */
const PERSONAJE = [
    ['Personaje', () => ['m', 'h'], (m) => m.sexo, cambiarSexo, 'peinado'],
    ['Pelo', (m) => ESTILOS[m.sexo], (m) => m.pelo.estilo, (m, v) => { m.pelo.estilo = v; }, 'peinado'],
    ['Color del pelo', () => PELO, (m) => m.pelo.color, (m, v) => { m.pelo.color = v; }, 'color'],
    ['Barba', (m) => (m.sexo === 'h' ? BARBAS : []), (m) => m.barba || null, (m, v) => { m.barba = v; }, 'peinado'],
    ['Piel', () => PIEL, (m) => (typeof m.piel === 'string' ? m.piel : PIEL[m.piel]), (m, v) => { m.piel = v; }, 'color'],
    ['Cuerpo', () => CUERPOS, (m) => m.complexion, (m, v) => { m.complexion = v; }, 'cuerpo']
];
const VESTUARIO = [prenda('Pijama', 'pijama', 'color'), prenda('Dibujo del pijama', 'estampado', 'cuerpo'), prenda('Bata', 'bata', 'color'), prenda('Fonendo', 'fonendo', 'color'), prenda('Gorro', 'gorro', 'peinado'), prenda('Chapa', 'pin', 'cuerpo')];

/**
 * Monta el editor. `cambiar` se llama con el médico nuevo a cada toque.
 * `tienda`: abierta(sección, valor), comprar(sección, valor), saldo() y, si se
 * puede apoyar el juego, apoyar(). Lo que no es suyo se puede probar, pero no
 * se guarda hasta que se compra.
 */
export function editor(el, inicial, cambiar, tienda, seccion = 'personaje') {
    const m = structuredClone(inicial);
    m.medico = { ...MEDICO.medico, ...m.medico };
    let probando = null;                // { m, seccion, valor, nombre, precio }
    const foto = el('div', { className: 'medico-foto' });
    const barra = el('div', { className: 'probador', role: 'status' });
    const zona = el('div', { className: 'medico-apartados' });
    const pestanas = el('nav', { className: 'marcapaginas', role: 'tablist' });

    const pintar = () => {
        foto.innerHTML = avatar(probando?.m || m, { expresion: 'alivio' }, { texto: 'Tu médico' });
        pestanas.replaceChildren(...[['personaje', 'Personaje'], ['vestuario', 'Vestuario']].map(([id, nombre]) =>
            el('button', { type: 'button', role: 'tab', 'aria-selected': String(id === seccion), textContent: nombre, onclick: () => { seccion = id; probando = null; pintar(); } })));
        pintarBarra();
        zona.replaceChildren(...(seccion === 'personaje' ? PERSONAJE : VESTUARIO).filter(([, valores]) => valores(m).length).map(([titulo, valores, leer, poner, tipo, pieza]) => {
            const dibujo = tipo !== 'color';
            return el('fieldset', { className: `muestras ${tipo}${pieza ? ' prenda' : ''}` },
                el('legend', { textContent: titulo }),
                ...valores(m).map((v, i) => {
                    const con = dibujo && structuredClone(m);
                    if (con) poner(con, v);
                    const [, nombre, precio] = pieza ? ROPA[pieza][i] : [];
                    const cerrada = pieza && !tienda.abierta(pieza, v);
                    const puesta = probando ? pieza === probando.seccion && v === probando.valor : leer(m) === v;
                    return el('button', {
                        type: 'button',
                        className: cerrada ? 'cerrada' : '',
                        'aria-pressed': String(probando && pieza !== probando.seccion ? leer(m) === v : puesta),
                        'aria-label': (nombre || (dibujo ? NOMBRE[v] : `${titulo}, opción ${i + 1}`)) + (cerrada ? `, ${precio} tiritas` : ''),
                        style: dibujo ? '' : `--c:${v}`,
                        html: (dibujo ? avatar(con) : '') + (cerrada ? `<small>${precio}</small>` : ''),
                        onclick: () => {
                            if (cerrada) {
                                probando = { m: structuredClone(m), seccion: pieza, valor: v, nombre, precio };
                                poner(probando.m, v);
                            } else { probando = null; poner(m, v); }
                            hecho(titulo, i, !cerrada);
                        }
                    });
                }));
        }),
        seccion === 'personaje' ? el('fieldset', { className: 'muestras texto' }, el('legend', { textContent: 'Detalles' }),
            el('button', { type: 'button', textContent: 'Gafas', 'aria-pressed': String(!!m.gafas), onclick: () => { m.gafas = !m.gafas; hecho('Detalles', 0, true); } }))
            : tienda.apoyar ? el('button', { type: 'button', className: 'boton claro apoyar', textContent: 'Abrir todo el vestuario', onclick: tienda.apoyar }) : '');
    };

    /** Debajo de la foto: lo que tienes, o lo que cuesta lo que te estás probando. */
    function pintarBarra() {
        barra.hidden = seccion !== 'vestuario';
        const n = tienda.saldo();
        const monedas = el('span', { className: 'monedas', html: `${TIRITA}<b>${n}</b>`, 'aria-label': `Tienes ${n} tiritas` });
        if (!probando) return barra.replaceChildren(monedas, el('p', { textContent: tienda.todo ? 'Todo el vestuario es tuyo.' : 'Se ganan curando pacientes.' }));
        const p = probando, falta = p.precio - n;
        barra.replaceChildren(monedas, el('p', { textContent: p.nombre }), falta > 0
            ? el('em', { textContent: `Te faltan ${falta}` })
            : el('button', { type: 'button', className: 'boton', textContent: `Comprar por ${p.precio}`, onclick: () => {
                if (!tienda.comprar(p.seccion, p.valor)) return;
                m.medico[p.seccion] = p.valor;
                probando = null;
                cambiar(structuredClone(m));
                pintar();
            } }));
    }

    /** Al repintar se perdería el foco: se devuelve al botón que se ha tocado. */
    const hecho = (titulo, i, guardar) => {
        const bandas = new Map([...zona.querySelectorAll('fieldset')].map((f) => [f.firstChild.textContent, f.scrollLeft]));
        if (guardar) cambiar(structuredClone(m));
        pintar();
        for (const f of zona.querySelectorAll('fieldset')) f.scrollLeft = bandas.get(f.firstChild.textContent) || 0;
        [...zona.querySelectorAll('fieldset')].find((f) => f.firstChild.textContent === titulo)?.querySelectorAll('button')[i]?.focus({ preventScroll: true });
    };
    pintar();
    return el('div', { className: 'medico-editor' }, el('div', { className: 'espejo' }, foto, barra), pestanas, zona);
}
