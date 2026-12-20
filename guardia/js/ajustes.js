/**
 * Los ajustes: sonido, imagen y ayudas. Son de cada aparato, no de la cuenta:
 * quien sube la letra en el móvil no la quiere enorme en el ordenador.
 */
import * as sonido from './sonido.js';

const CLAVE = 'guardia.ajustes';
const DE_SERIE = { musica: 100, efectos: 100, voces: 100, vibrar: true, escenas: 'normales', letra: 'normal', mesa: 'auto', calma: false, lola: true, completa: true };   // lola: la guía de Ñeki, que antes se llamaba así
const LETRA = { normal: 1, grande: 1.15, enorme: 1.3 };
const VELOCIDAD = { normales: 1, rapidas: 0.5, ninguna: 0 };

/** Lo guardado puede estar a medias o tocado: lo que no valga, de serie. */
export function limpios(a) {
    const b = { ...DE_SERIE };
    for (const k of ['musica', 'efectos', 'voces']) if (Number.isFinite(a?.[k])) b[k] = Math.min(100, Math.max(0, a[k]));
    for (const k of ['vibrar', 'calma', 'lola', 'completa']) if (typeof a?.[k] === 'boolean') b[k] = a[k];
    if (Object.hasOwn(LETRA, a?.letra ?? '')) b.letra = a.letra;
    if (Object.hasOwn(VELOCIDAD, a?.escenas ?? '')) b.escenas = a.escenas;
    if (['movil', 'pc'].includes(a?.mesa)) b.mesa = a.mesa;
    return b;
}

function leer() {
    try { return limpios(JSON.parse(localStorage.getItem(CLAVE))); } catch { return limpios(); }
}

export const ajustes = leer();
/** Lo que hay en la mesa de tu sala: 'movil' a quien juega con el dedo y 'pc' a quien tiene ratón, salvo que elija. */
export const mesaCon = () => (ajustes.mesa !== 'auto' ? ajustes.mesa : matchMedia('(pointer: coarse), (max-width: 599px)').matches ? 'movil' : 'pc');
export const velocidad = () => VELOCIDAD[ajustes.escenas];

// ─── Pantalla completa ───

const raizPagina = globalThis.document?.documentElement;
const conDedo = () => matchMedia('(pointer: coarse)').matches;
let salio = false;          // quien se sale a propósito no quiere que se lo vuelvan a hacer
let cerrando = false;
globalThis.document?.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && !cerrando) salio = true;
    cerrando = false;
});
const abrirPantalla = () => raizPagina.requestFullscreen({ navigationUI: 'hide' }).catch(() => { /* el navegador no quiere */ });
/** En el móvil, al ponerse a jugar, fuera las barras del navegador. Tiene que salir de un toque. */
export function llenar() {
    if (ajustes.completa && !salio && conDedo() && document.fullscreenEnabled && !document.fullscreenElement) abrirPantalla();
}
/** El iPhone no deja a una página ponerse a pantalla completa: hay que añadirla al inicio. */
const esIPhone = () => /iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone;

function aplicar() {
    const raiz = document.documentElement;
    raiz.style.setProperty('--letra', LETRA[ajustes.letra]);
    raiz.classList.toggle('calma', ajustes.calma);
    sonido.volumen(ajustes.musica / 100, ajustes.efectos / 100, ajustes.voces / 100);
    sonido.vibracion(ajustes.vibrar);
}

export function cambiar(k, v) {
    ajustes[k] = v;
    try { localStorage.setItem(CLAVE, JSON.stringify(ajustes)); } catch { /* sin guardar, vale para hoy */ }
    aplicar();
}

/**
 * `ui` trae lo de la pantalla: el, abrirHoja, hoja, conCuenta y jugando (funciones),
 * reiniciar, abrirCuenta, salir (función que vuelve a la sala), alCambiarMesa y
 * modo, con puede(), avanzado() y poner(si).
 */
export function panel({ el, abrirHoja, hoja, conCuenta, jugando, reiniciar, abrirCuenta, salir, alCambiarMesa, modo }) {
    aplicar();
    const boton = (texto, onclick, clase = '') => el('button', { type: 'button', className: `boton ${clase}`, textContent: texto, onclick });
    const bloque = (titulo, ...dentro) => el('fieldset', { className: 'ajustes' }, el('legend', { textContent: titulo }), ...dentro);

    const interruptor = (nombre, explica, puesto, alCambiar) => el('label', { className: 'ajuste' },
        el('span', {}, nombre, explica && el('small', { textContent: explica })),
        el('input', { type: 'checkbox', role: 'switch', checked: puesto, onchange: (ev) => { alCambiar(ev.target.checked); sonido.efecto('toque'); } }));

    const barra = (nombre, k, alSoltar) => el('label', { className: 'ajuste' },
        el('span', { textContent: nombre }),
        el('input', { type: 'range', min: 0, max: 100, step: 10, value: ajustes[k], style: `--v:${ajustes[k]}%`,
            oninput: (ev) => { cambiar(k, +ev.target.value); ev.target.style.setProperty('--v', `${ev.target.value}%`); }, onchange: alSoltar }));

    const elegir = (nombre, k, valores, alCambiar) => el('div', { className: 'ajuste a-elegir', role: 'radiogroup', 'aria-label': nombre },
        el('span', { textContent: nombre }),
        el('div', {}, ...valores.map(([v, texto]) => el('label', {},
            el('input', { type: 'radio', name: `aj-${k}`, checked: ajustes[k] === v, onchange: () => { cambiar(k, v); sonido.efecto('toque'); alCambiar?.(); } }),
            el('b', { textContent: texto })))));

    /** `enCaso`: se ha abierto a mitad de un paciente. */
    function abrir(enCaso = false) {
        const llena = document.fullscreenEnabled
            ? interruptor('Pantalla completa', conDedo() ? 'Al ponerte a jugar, se quitan las barras del navegador.' : '', conDedo() ? ajustes.completa && !salio : !!document.fullscreenElement, (si) => {
                cambiar('completa', si || !conDedo());
                salio = false;
                if (si) return abrirPantalla();
                cerrando = !!document.fullscreenElement;
                if (cerrando) document.exitFullscreen();
            })
            : esIPhone() && el('p', { className: 'tiempo', textContent: 'Para jugar a pantalla completa en el iPhone: toca Compartir y «Añadir a pantalla de inicio», y ábrelo desde ahí.' });
        abrirHoja(
            el('h3', { textContent: enCaso ? 'Pausa' : 'Ajustes' }),
            enCaso && el('div', { className: 'pausa' }, boton('Seguir con el paciente', () => hoja.close()), boton('Dejarlo y volver a tu sala', () => { hoja.close(); salir(); }, 'claro')),
            bloque('Sonido',
                interruptor('Sonido', '', sonido.suena(), () => { sonido.despertar(); sonido.alternar(); }),
                barra('Música', 'musica'),
                barra('Efectos', 'efectos', () => sonido.efecto('bien')),
                barra('Voces', 'voces', () => sonido.voz('Así hablo yo', { edad: 30, sexo: 'm', nombre: 'Ajustes' })),
                navigator.vibrate && interruptor('Vibración', '', ajustes.vibrar, (v) => cambiar('vibrar', v))),
            bloque('Imagen',
                elegir('Tamaño de la letra', 'letra', [['normal', 'Normal'], ['grande', 'Grande'], ['enorme', 'Muy grande']]),
                elegir('Animaciones al actuar', 'escenas', [['normales', 'Normales'], ['rapidas', 'Rápidas'], ['ninguna', 'Ninguna']]),
                (!modo.puede() || modo.avanzado()) && elegir('En la mesa de tu sala', 'mesa', [['auto', 'Automático'], ['movil', 'Móvil'], ['pc', 'Ordenador']], alCambiarMesa),
                interruptor('Menos movimiento', 'Quita rebotes y transiciones.', ajustes.calma, (v) => cambiar('calma', v)),
                llena),
            bloque('Ayuda',
                interruptor('Guía de Ñeki', 'Te lleva de la mano cuando hay algo nuevo. Vale desde el siguiente paciente.', ajustes.lola, (v) => cambiar('lola', v))),
            !enCaso && modo.puede() && bloque('Juego',
                interruptor('Modo avanzado', 'Con ordenador, aparatos que se compran, medallas y ranking.', modo.avanzado(), (v) => modo.poner(v))),
            !enCaso && bloque('Apoyar el juego',
                el('p', { className: 'tiempo', textContent: 'El juego es gratis. Si te gusta, puedes invitarme a un café. Es voluntario y no cambia nada en la partida.' }),
                el('a', { className: 'boton claro', href: document.getElementById('btnCafe').href, target: '_blank', rel: 'noopener', textContent: 'Invitar a un café' })),
            !enCaso && el('div', {},
                    boton(conCuenta() ? 'Tu cuenta' : jugando() ? 'Partida de prueba' : 'Entrar o crear una cuenta', abrirCuenta, 'claro'),
                    jugando() && boton('Reiniciar progreso', confirmar, 'claro borrar'),
                    el('a', { className: 'boton claro', href: '/', textContent: 'Ir a BotizLab' }),
                    boton('Volver', () => hoja.close()))
        );
    }

    function confirmar() {
        const fallo = el('p', { className: 'form-aviso', role: 'alert' });
        const si = boton('Sí, borrar mi progreso', async () => {
            si.disabled = true;
            try { await reiniciar(); } catch (err) { fallo.textContent = err.message; si.disabled = false; return; }
            abrirHoja(el('h3', { textContent: 'Progreso a cero' }), el('p', { className: 'resultado', textContent: 'Vuelves a tu primer día de guardia.' }), boton('Empezar', () => hoja.close()));
        }, 'peligro');
        abrirHoja(
            el('div', { className: 'zona-roja' },
                el('h3', { textContent: '¿Borrar todo tu progreso?' }),
                el('p', { textContent: `Se borran tus pacientes curados, tus puntos${conCuenta() ? ', tu puesto en el ranking' : ''} y las máquinas del hospital${conCuenta() ? ', en todos tus aparatos' : ''}.` }),
                el('p', {}, el('b', { textContent: 'No se puede deshacer.' })),
                el('p', { textContent: conCuenta() ? 'Se quedan tu médico, tus cartas y tus amistades.' : 'Se queda tu médico.' })),
            fallo, si, boton('Cancelar', () => abrir(), 'claro')
        );
    }

    return { abrir };
}
