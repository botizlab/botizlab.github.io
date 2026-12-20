/**
 * Ñeki te enseña tu sala: se apaga la luz, se alumbra una cosa y cuenta qué es.
 * No sabe nada del juego; le dan los pasos hechos.
 */
import { avatar } from './avatar.js';

/** Ñeki lleva veinte años en urgencias y acompaña la primera vez que se usa algo. */
export const NEKI = { sexo: 'm', edad: 52, complexion: 'medio', piel: 2, pelo: { estilo: 'mono', color: '#7d7f86' }, gafas: true, ropa: { color: '#f2b705' } };

/** `ui`: el, raiz (donde se pinta) y sonido. */
export function tutorial({ el, raiz, sonido }) {
    let cerrar = null;

    /**
     * Cada paso es { que, texto, acciones }: `que`, lo que se alumbra (o nada);
     * `acciones`, botones de más, [texto, qué hace], que acaban el tutorial.
     * Llama a `alAcabar` tanto si se ve entero como si se salta.
     */
    function empezar(pasos, alAcabar) {
        cerrar?.();
        const volver = document.activeElement, fuera = [...raiz.children];
        let n = 0;
        const foco = el('i', { className: 'foco' });
        const texto = el('p', { id: 'tuto-texto', 'aria-live': 'polite' }), cuenta = el('span', { className: 'tuto-cuenta', 'aria-hidden': 'true' }), botones = el('div', { className: 'tuto-botones' });
        const caja = el('div', { className: 'tuto-caja' }, el('i', { className: 'guia-foto', html: avatar(NEKI, { expresion: 'alivio' }, { texto: 'Ñeki, enfermera' }) }), el('div', {}, texto, cuenta), botones);
        const capa = el('div', { className: 'tutorial', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tuto-texto' }, foco, caja);
        const boton = (t, onclick, clase = '') => el('button', { type: 'button', className: `boton ${clase}`, textContent: t, onclick: (ev) => { ev.stopPropagation(); sonido.efecto('toque'); onclick(); } });

        const acabar = (hacer) => {
            cerrar = null;
            sonido.callar();
            capa.remove();
            removeEventListener('resize', colocar);
            for (const x of fuera) x.inert = false;
            alAcabar();
            if (hacer) hacer(); else volver?.focus?.({ preventScroll: true });
        };
        function colocar() {
            const marco = raiz.getBoundingClientRect(), q = pasos[n].que?.getBoundingClientRect();
            foco.hidden = !q;
            if (q) Object.assign(foco.style, { left: `${q.left - marco.left - 8}px`, top: `${q.top - marco.top - 8}px`, width: `${q.width + 16}px`, height: `${Math.min(q.height, marco.bottom - q.top) + 16}px` });
            capa.classList.toggle('apagada', !q);
            // Ñeki habla donde no tapa lo que enseña
            const medio = q ? (q.top + Math.min(q.bottom, marco.bottom)) / 2 - marco.top : 0;
            caja.style.top = caja.style.bottom = '';
            if (!q) caja.style.top = `${Math.round((marco.height - caja.offsetHeight) / 2)}px`;
            else if (medio > marco.height / 2) caja.style.top = `${Math.max(12, Math.round(q.top - marco.top - caja.offsetHeight - 24))}px`;
            else caja.style.top = `${Math.round(Math.min(q.bottom - marco.top + 24, marco.height - caja.offsetHeight - 12))}px`;
        }
        function pintar() {
            const ultimo = n === pasos.length - 1;
            texto.textContent = pasos[n].texto;
            sonido.voz(pasos[n].texto, { ...NEKI, nombre: 'Ñeki' });
            cuenta.textContent = `${n + 1} de ${pasos.length}`;
            const seguir = boton(ultimo ? 'Entendido' : 'Siguiente', () => { if (ultimo) return acabar(); n++; pintar(); });
            botones.replaceChildren(...[seguir, ...(pasos[n].acciones || []).map(([t, hacer]) => boton(t, () => acabar(hacer), 'claro')), !ultimo && el('button', { type: 'button', className: 'saltar', textContent: 'Saltar', onclick: () => acabar() })].filter(Boolean));
            colocar();
            caja.style.animation = 'none';
            caja.offsetWidth;
            caja.style.animation = '';
            seguir.focus({ preventScroll: true });
        }
        for (const x of fuera) x.inert = true;
        raiz.append(capa);
        capa.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') acabar(); });
        addEventListener('resize', colocar);
        cerrar = () => acabar();
        pintar();
    }
    return { empezar, abierto: () => !!cerrar };
}
