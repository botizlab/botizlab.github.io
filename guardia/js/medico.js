/** Tu médico: los colores y peinados que se pueden elegir. */
import { avatar } from './avatar.js';

export const MEDICO = {
    sexo: 'm', edad: 24, complexion: 'medio', piel: 1, gafas: false,
    pelo: { estilo: 'coleta', color: '#5d3a22' },
    medico: { pijama: '#2f9e83', bata: '#ffffff', fonendo: '#e5383b' }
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
        medico: { pijama: hex(m.medico?.pijama, '#2f9e83'), bata: hex(m.medico?.bata, '#ffffff'), fonendo: hex(m.medico?.fonendo, '#e5383b') }
    };
}

const PIEL = ['#fbe0cf', '#f3c9a9', '#e5b088', '#c98d62', '#96613f', '#633d28'];
const PELO = ['#1f1a1a', '#3d2820', '#7a4b2b', '#b98a4e', '#b5472a', '#b4b9bf', '#d46a9f'];
const PIJAMA = ['#2f9e83', '#4f8fd6', '#24406b', '#b25c8a', '#7d63b8', '#d9534f', '#3c4a54'];
const BATA = ['#ffffff', '#dcecf7', '#fbe3ec', '#e3f3e6', '#fff2cc'];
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

/** Cada apartado dice qué valores hay, cómo se lee el puesto y cómo se aplica uno. */
const APARTADOS = [
    ['Personaje', () => ['m', 'h'], (m) => m.sexo, cambiarSexo, 'peinado'],
    ['Pelo', (m) => ESTILOS[m.sexo], (m) => m.pelo.estilo, (m, v) => { m.pelo.estilo = v; }, 'peinado'],
    ['Color del pelo', () => PELO, (m) => m.pelo.color, (m, v) => { m.pelo.color = v; }, 'color'],
    ['Barba', (m) => (m.sexo === 'h' ? BARBAS : []), (m) => m.barba || null, (m, v) => { m.barba = v; }, 'peinado'],
    ['Piel', () => PIEL, (m) => (typeof m.piel === 'string' ? m.piel : PIEL[m.piel]), (m, v) => { m.piel = v; }, 'color'],
    ['Cuerpo', () => CUERPOS, (m) => m.complexion, (m, v) => { m.complexion = v; }, 'cuerpo'],
    ['Pijama', () => PIJAMA, (m) => m.medico.pijama, (m, v) => { m.medico.pijama = v; }, 'color'],
    ['Bata', () => BATA, (m) => m.medico.bata, (m, v) => { m.medico.bata = v; }, 'color']
];

/** Monta el editor. `cambiar` se llama con el médico nuevo a cada toque. */
export function editor(el, inicial, cambiar) {
    const m = structuredClone(inicial);
    const foto = el('div', { className: 'medico-foto' });
    const zona = el('div', { className: 'medico-apartados' });

    const pintar = () => {
        foto.innerHTML = avatar(m, { expresion: 'alivio' }, { texto: 'Tu médico' });
        zona.replaceChildren(...APARTADOS.filter(([, valores]) => valores(m).length).map(([titulo, valores, leer, poner, tipo]) => {
            const dibujo = tipo !== 'color';
            return el('fieldset', { className: `muestras ${tipo}` },
                el('legend', { textContent: titulo }),
                ...valores(m).map((v, i) => {
                    const con = dibujo && structuredClone(m);
                    if (con) poner(con, v);
                    return el('button', {
                        type: 'button',
                        'aria-pressed': String(leer(m) === v),
                        'aria-label': dibujo ? NOMBRE[v] : `${titulo}, opción ${i + 1}`,
                        style: dibujo ? '' : `--c:${v}`,
                        html: dibujo ? avatar(con) : '',
                        onclick: () => { poner(m, v); hecho(titulo, i); }
                    });
                }));
        }),
        el('fieldset', { className: 'muestras texto' }, el('legend', { textContent: 'Detalles' }),
            el('button', { type: 'button', textContent: 'Gafas', 'aria-pressed': String(!!m.gafas), onclick: () => { m.gafas = !m.gafas; hecho('Detalles', 0); } })));
    };
    /** Al repintar se perdería el foco: se devuelve al botón que se ha tocado. */
    const hecho = (titulo, i) => {
        const bandas = new Map([...zona.children].map((f) => [f.firstChild.textContent, f.scrollLeft]));
        cambiar(structuredClone(m));
        pintar();
        for (const f of zona.children) f.scrollLeft = bandas.get(f.firstChild.textContent) || 0;
        [...zona.children].find((f) => f.firstChild.textContent === titulo)?.querySelectorAll('button')[i]?.focus({ preventScroll: true });
    };
    pintar();
    return el('div', { className: 'medico-editor' }, foto, zona);
}
