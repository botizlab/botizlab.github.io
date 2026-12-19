/**
 * El perfil de alguien, en su burbuja. Se abre encima de lo que hubiera, y al
 * cerrarlo se vuelve al ranking o a la lista.
 */
import { avatar } from './avatar.js';
import { limpio } from './medico.js';
import { sobreDiez } from './motor.js';
import { MEDALLAS, RANGOS, tituloDe, titulosDe, dibujoMedalla } from './carrera.js';

const numero = (v, tope = 1e6) => Math.min(tope, Math.max(0, Math.floor(Number(v) || 0)));

/** Lo que llega de otra cuenta, con la forma que toca y nada más. */
export function fichaLimpia(f) {
    f = f && typeof f === 'object' ? f : {};
    return {
        nombre: String(f.nombre || 'Sin nombre').slice(0, 24),
        medico: limpio(f.medico),
        rango: numero(f.rango, RANGOS.length - 1),
        reputacion: numero(f.reputacion),
        resueltos: numero(f.resueltos, 999),
        media: numero(f.media, 1000),
        racha: numero(f.racha, 9999),
        medallas: MEDALLAS.filter((m) => Array.isArray(f.medallas) && f.medallas.includes(m.id)).map((m) => m.id),
        apoyo: f.apoyo === true,
        titulo: typeof f.titulo === 'string' ? f.titulo : null
    };
}

/** El título que va debajo del nombre. El de quien apoya el juego, en dorado. */
export function subtitulo(el, f) {
    const t = tituloDe(f);
    return t && el('span', { className: 'titulo' + (t.especial ? ' especial' : ''), textContent: t.nombre });
}

export function perfil({ el, burbuja, sonido }) {
    const boton = (texto, onclick, clase = '') => el('button', { type: 'button', className: `boton ${clase}`, textContent: texto, onclick });
    const dato = (nombre, valor) => el('div', {}, el('dt', { textContent: nombre }), el('dd', { textContent: valor }));
    burbuja.addEventListener('click', (ev) => { if (ev.target === burbuja) burbuja.close(); });

    /** `acciones`: [texto, qué hace] que cierran el perfil. `elegir`: solo en el propio, cambia el título. */
    function abrir(f, { acciones = [], elegir = null } = {}) {
        const pintar = () => burbuja.replaceChildren(...[
            el('button', { type: 'button', className: 'cerrar-libro', 'aria-label': 'Cerrar', textContent: '✕', onclick: () => burbuja.close() }),
            el('div', { className: 'pompa' }, el('i', { html: avatar(f.medico, { expresion: 'alivio' }, { texto: `Médico de ${f.nombre}` }) })),
            el('h3', { textContent: f.nombre }),
            subtitulo(el, f),
            el('p', { className: 'rango-perfil', textContent: RANGOS[f.rango].nombre }),
            el('dl', { className: 'resumen' },
                dato('Curados', f.resueltos), dato('Nota media', f.resueltos ? sobreDiez(f.media) : '—'),
                dato('Puntos', f.reputacion.toLocaleString('es')), dato('Mejor racha', f.racha)),
            f.medallas.length
                ? el('ul', { className: 'vitrina', 'aria-label': `${f.medallas.length} de ${MEDALLAS.length} medallas` }, ...MEDALLAS.filter((m) => f.medallas.includes(m.id)).map((m) => el('li', { title: m.nombre, html: dibujoMedalla(true) })))
                : el('p', { className: 'sin-medallas', textContent: 'Aún no tiene medallas' }),
            elegir && titulosDe(f).length > 0 && el('fieldset', { className: 'titulos' }, el('legend', { textContent: 'Tu título' }),
                ...[{ id: 'ninguno', nombre: 'Ninguno' }, ...titulosDe(f)].map((t) => el('button', { type: 'button', 'aria-pressed': String(t.id === (tituloDe(f)?.id || 'ninguno')), textContent: t.nombre, onclick: () => { f.titulo = t.id; elegir(t.id); sonido.efecto('toque'); pintar(); } }))),
            ...acciones.filter(Boolean).map(([texto, hacer, clase]) => boton(texto, () => { burbuja.close(); hacer(); }, clase))].filter(Boolean));
        pintar();
        if (!burbuja.open) burbuja.showModal();
        burbuja.scrollTop = 0;
        sonido.efecto('toque');
    }
    return { abrir };
}
