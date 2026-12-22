/**
 * Lo que se abre desde tu sala: el móvil o el ordenador, con tus pacientes y tu
 * clínica, y tu carrera. Los dibujos de la sala están en muebles.js.
 */
import { avatar } from './avatar.js';
import { mesaCon } from './ajustes.js';
import { TRIAJE, EQUIPO } from './catalogo.js';
import { sobreDiez } from './motor.js';
import { rango, hoy, media, estrellasDe, requisito, dibujoMedalla, MEDALLAS, RANGOS, OBJETIVO, DIFICIL } from './carrera.js';
import { APARATOS, TIRITA, saldo, precioAparato, abriria, esperando, puedeMejorar, nivelClinica } from './tienda.js';

const T = '#34444e';
const tr = (n) => `stroke="${T}" stroke-width="${n}" stroke-linejoin="round" stroke-linecap="round"`;
const ESTRELLITA = (n) => [1, 2, 3].map((i) => `<i class="${i <= n ? 'si' : ''}">★</i>`).join('');
const COMO_FUE = { cerrado: 'Caso cerrado', muerte: 'Se murió', relevo: 'Lo llevaron a otro hospital', enfado: 'Se fue con otro médico', saltado: 'No se le atendió' };
/** El edificio crece con cada nivel, de 0 a 4. */
function edificio(n, hora) {
    const noche = hora < 7 || hora >= 21, plantas = n + 1, ancho = 92 + n * 22, x = 160 - ancho / 2, arriba = 132 - plantas * 22;
    const cols = 3 + n, techo = Math.max(0, arriba - 46);
    const ventanas = Array.from({ length: (plantas - 1) * cols }, (_, i) => `<rect x="${(x + 9 + (i % cols) * ((ancho - 18) / cols) + 2).toFixed(1)}" y="${arriba + 8 + Math.floor(i / cols) * 22}" width="${((ancho - 18) / cols - 4).toFixed(1)}" height="12" rx="2.500" fill="${noche ? (i % 3 ? '#ffe9a3' : '#5d7f92') : '#bfe6f7'}" ${tr(2)}/>`).join('');
    const arbol = (cx, k) => `<g transform="translate(${cx} 132) scale(${k})"><path d="M0 0V-14" ${tr(4)}/><circle cy="-22" r="13" fill="#8fd17f" ${tr(3)}/></g>`;
    return `<svg viewBox="0 ${techo} 320 ${146 - techo}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><rect x="-400" y="-60" width="1120" height="206" fill="${noche ? '#22406a' : '#d9f3fd'}"/><path d="M-400 134Q-200 104 0 130Q80 112 160 124T320 120Q500 104 720 134V146H-400Z" fill="${noche ? '#2f5a4a' : '#b9e3a8'}"/>${arbol(38, 1)}${arbol(286, 1.15)}
      <rect x="${x}" y="${arriba}" width="${ancho}" height="${132 - arriba}" rx="6" fill="#fff" ${tr(3.5)}/>${ventanas}
      <path d="M${x - 5} ${arriba}H${x + ancho + 5}" stroke="#2fb9e6" stroke-width="7" stroke-linecap="round"/>
      <g transform="translate(160 ${arriba - 14})"><circle r="11" fill="#fff" ${tr(3)}/><path d="M0 -6V6M-6 0H6" stroke="#dc3a40" stroke-width="4" stroke-linecap="round"/></g>
      <rect x="148" y="113" width="24" height="19" rx="3" fill="#8fd3ee" ${tr(2.5)}/><path d="M160 113V132" ${tr(2)}/><rect x="${x + 8}" y="115" width="18" height="11" rx="2" fill="#bfe6f7" ${tr(2)}/><rect x="${x + ancho - 26}" y="115" width="18" height="11" rx="2" fill="#bfe6f7" ${tr(2)}/><path d="M-400 132H720V146H-400Z" fill="#9fb2bd"/><path d="M-397 139H720" stroke="#fff" stroke-width="2" stroke-dasharray="12 9"/></svg>`;
}

/**
 * `ui`: el, abrirHoja, hoja, medico(), progreso, casos() en orden, puedeVenir(c),
 * proximo(), atender(caso), guardar(), ranking(), icono(máquina) y
 * comprar(máquina), que devuelve si se ha podido.
 */
export function despacho({ el, abrirHoja, hoja, progreso, casos, proximo, atender, guardar, icono, comprar, ranking }) {
    const boton = (texto, onclick, clase = '') => el('button', { type: 'button', className: `boton ${clase}`, textContent: texto, onclick });
    const cara = (c) => el('i', { html: avatar({ ...c.avatar, edad: c.edad, sexo: c.sexo }) });
    const barra = (parte) => el('i', { className: 'progreso', style: `--v:${Math.round(parte * 100)}%` });

    /** Tu rango y cómo va el día. */
    function comoVas(r) {
        const d = hoy(progreso);
        return [
            el('div', { className: 'placa-medico' }, el('span', { textContent: r.nombre }), barra(r.parte), el('small', { textContent: r.falta || 'No se puede subir más' })),
            el('ul', { className: 'marcadores' },
                el('li', {}, el('b', { textContent: `${Math.min(d.n, OBJETIVO)}/${OBJETIVO}` }), el('span', { textContent: d.hecho ? 'Objetivo hecho' : 'Objetivo de hoy' })),
                el('li', {}, el('b', { textContent: progreso.racha }), el('span', { textContent: progreso.racha === 1 ? 'curado seguido' : 'curados seguidos' })),
                el('li', {}, el('b', { textContent: d.dias }), el('span', { textContent: d.dias === 1 ? 'día de guardia' : 'días seguidos' })))
        ];
    }

    const monedas = (n) => el('span', { className: 'monedas', html: `${TIRITA}<b>${n}</b>` });
    const gente = (n) => (n === 1 ? 'un paciente' : `${n} pacientes`);
    /** Sin nadie nuevo que pueda venir, hasta que haya con qué atenderlo. */
    const atascado = () => progreso.resueltos.includes(proximo().id) && esperando(progreso, casos()) > 0;

    /** Lo de la mesa: quien espera y, si toca, mejorar la clínica. */
    function puerta() {
        const parado = atascado(), n = esperando(progreso, casos());
        const obra = (parado || puedeMejorar(progreso, casos())) && el('button', { type: 'button', className: parado ? 'espera obra' : 'mejora', onclick: () => ordenador('clinica') },
            el('i', { className: 'obra-icono', html: icono('criticos') }),
            el('span', {}, el('b', { textContent: 'Mejora tu clínica' }), el('small', { textContent: parado ? `${n === 1 ? 'Hay un paciente que no puede' : `Hay ${n} pacientes que no pueden`} venir: te falta material` : 'Tienes tiritas para un aparato nuevo' })),
            el('em', { textContent: 'Ver' }));
        return [obra, espera()].filter(Boolean).sort(() => (parado ? 0 : -1));
    }

    /** Quien espera ahora. El nombre no se dice: ya se verá al abrir la puerta. */
    function quienEs() {
        const c = proximo(), t = TRIAJE[c.triaje];
        return { color: t.color, texto: progreso.pendientes.includes(c.id) ? `Vuelve ${c.nombre}: la otra vez no salió bien` : progreso.resueltos.includes(c.id) ? `${c.nombre} pide otra revisión` : `Pulsera ${t.nombre.toLowerCase()}, ${t.texto.toLowerCase()}` };
    }
    function espera() {
        const c = proximo(), { color, texto } = quienEs();
        return el('button', { type: 'button', className: 'espera', style: `--triaje:${color}`, onclick: () => atender(c) },
            el('i', { className: 'chapita' }),
            el('span', {}, el('b', { textContent: 'Siguiente paciente' }), el('small', { textContent: texto })),
            el('em', { textContent: 'Atender' }));
    }

    // ─── El móvil o el ordenador ───

    /** Una hoja con pinta de lo que haya en la mesa. */
    function pantalla(titulo, ...dentro) {
        const con = mesaCon(), hora = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
        abrirHoja(
            el('div', { className: 'marco', 'aria-hidden': 'true' }, ...(con === 'movil'
                ? [el('time', { textContent: hora }), el('i', { className: 'camara' }), el('i', { className: 'senal', html: '<svg viewBox="0 0 54 16"><path d="M2 14V10M7 14V7M12 14V3" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><rect x="24" y="3" width="23" height="11" rx="3.500" fill="none" stroke="currentColor" stroke-width="2"/><rect x="27" y="6" width="14" height="5" rx="1.500" fill="currentColor"/><path d="M50.500 7v3" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/></svg>' })]
                : [el('span', { textContent: titulo }), el('time', { textContent: hora })])),
            ...dentro);
        hoja.classList.add('aparato', con);
    }

    function ordenador(parte = 'pacientes') {
        const cuerpo = parte === 'clinica' ? clinica() : fichas();
        pantalla('Ordenador del hospital',
            el('h3', { textContent: parte === 'clinica' ? 'Tu clínica' : 'Tus pacientes' }),
            el('nav', { className: 'marcapaginas apps', role: 'tablist' }, ...[['pacientes', 'Pacientes', '<circle cx="9" cy="8" r="4"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 4.500a4 4 0 0 1 0 7M18 14.500c2.500.7 4 2.500 4 5.500"/>'], ['clinica', 'Clínica', '<path d="M4 21V7l8-4 8 4v14zM12 8v6M9 11h6M10 21v-4h4v4"/>']].map(([id, nombre, dibujo]) =>
                el('button', { type: 'button', role: 'tab', 'aria-selected': String(id === parte), html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${dibujo}</svg>${nombre}`, onclick: () => ordenador(id) }))),
            ...cuerpo,
            boton('Volver', () => hoja.close(), 'claro')
        );
    }

    /** Los aparatos: los que hay y los que se pueden comprar. */
    function clinica() {
        const c = casos(), n = saldo(progreso, c), nivel = nivelClinica(progreso), faltan = esperando(progreso, c);
        const ids = Object.keys(APARATOS), tiene = (m) => progreso.equipo.includes(m);
        const fila = (m) => {
            const precio = precioAparato(progreso, c, m), trae = abriria(progreso, c, m), ayuda = precio < APARATOS[m];
            return el('li', { className: tiene(m) ? 'puesto' : '' }, el('i', { html: icono(m) }),
                el('div', {}, el('b', { textContent: EQUIPO[m].nombre }), EQUIPO[m].para,
                    !tiene(m) && (trae > 0 || ayuda) && el('small', { textContent: [trae > 0 && `Podrá venir ${gente(trae)} más.`.replace(/^Podrá venir (\d)/, 'Podrán venir $1'), ayuda && (precio ? 'El hospital paga el resto.' : 'Lo paga el hospital.')].filter(Boolean).join(' ') })),
                tiene(m) ? el('em', { textContent: 'Instalado' })
                    : el('button', { type: 'button', className: 'boton', disabled: precio > n, 'aria-label': `Comprar ${EQUIPO[m].nombre} por ${precio} tiritas`, html: `${TIRITA}<b>${precio}</b>`, onclick: () => { if (comprar(m)) ordenador('clinica'); } }));
        };
        return [
            el('div', { className: 'edificio', html: edificio(nivel.n, new Date().getHours()) }),
            el('div', { className: 'placa-medico' }, el('b', { textContent: nivel.nombre }), monedas(n), barra(progreso.equipo.length / ids.length),
                el('small', { textContent: faltan ? `${faltan === 1 ? 'Un paciente espera' : `${faltan} pacientes esperan`} a que tengas con qué atenderle${faltan === 1 ? '' : 's'}.` : 'Tienes con qué atender a todo el que viene.' })),
            el('ul', { className: 'material aparatos' }, ...ids.filter((m) => !tiene(m)).map(fila), ...ids.filter(tiene).map(fila)),
            ids.some((m) => !tiene(m)) && el('p', { className: 'tiempo', textContent: 'Las tiritas se ganan curando pacientes, con medallas y ascensos, y con el objetivo de cada día.' })
        ];
    }

    /** Una lista larga enseña los primeros, y el resto si se pide. */
    function lista(gente, linea, n = 12) {
        const caja = el('div', { className: 'lista' }, ...gente.slice(0, n).map(linea));
        if (gente.length > n) caja.append(boton(`Ver los ${gente.length}`, (ev) => { ev.currentTarget.remove(); caja.append(...gente.slice(n).map(linea)); }, 'claro'));
        return caja;
    }

    function fichas() {
        const todos = casos();
        const cur = progreso.resueltos, pen = todos.filter((c) => progreso.pendientes.includes(c.id));
        const m = media(progreso), prox = proximo();
        // Los últimos vistos, arriba
        const cuando = (c) => progreso.visitas.filter((v) => v[0] === c.id).at(-1)?.[3] || 0;
        const curados = todos.filter((c) => cur.includes(c.id)).sort((a, b) => cuando(b) - cuando(a));
        const linea = (c) => {
            const p = progreso.mejores[c.id] || 0;
            return el('button', { type: 'button', className: 'accion visto', onclick: () => historial(c) }, cara(c),
                el('span', {}, el('b', { textContent: `${c.nombre}, ${c.edad} ${c.edad === 1 ? 'año' : 'años'}` }), el('small', { textContent: cur.includes(c.id) ? c.diagnosticos.find((d) => d.id === c.diagnostico).nombre : COMO_FUE[progreso.visitas.filter((v) => v[0] === c.id).at(-1)?.[2]] || 'Por terminar' })),
                el('data', { className: 'nota', html: `${cur.includes(c.id) ? sobreDiez(p) : '—'}<span class="estrellitas">${ESTRELLITA(estrellasDe(p))}</span>` }));
        };
        return [
            el('dl', { className: 'resumen' },
                el('div', {}, el('dt', { textContent: 'Curados' }), el('dd', { textContent: `${cur.length} de ${todos.length}` })),
                el('div', {}, el('dt', { textContent: 'Nota media' }), el('dd', { textContent: m === null ? '—' : sobreDiez(m) })),
                el('div', {}, el('dt', { textContent: 'Mejor racha' }), el('dd', { textContent: progreso.mejorRacha }))),
            el('h4', { textContent: 'En la sala de espera' }), ...puerta(),
            ...(pen.filter((c) => c !== prox).length ? [el('h4', { textContent: 'No salieron bien' }), el('div', { className: 'lista' }, ...pen.filter((c) => c !== prox).map(linea))] : []),
            ...(curados.length ? [el('h4', { textContent: 'Curados' }), lista(curados, linea)] : [el('p', { className: 'resultado', textContent: 'Aquí irá quedando cada paciente, con su nota y lo que tenía.' })])
        ];
    }

    /** Su ficha: qué tenía, tus notas y cada vez que vino. */
    function historial(c) {
        const p = progreso.mejores[c.id] || 0, curado = progreso.resueltos.includes(c.id);
        const visitas = progreso.visitas.filter((v) => v[0] === c.id).reverse();
        const notas = el('textarea', { className: 'campo', rows: 3, maxLength: 160, id: 'mis-notas', placeholder: 'Lo que quieras recordar de este paciente', value: progreso.notas[c.id] || '', onchange: () => {
            if (notas.value.trim()) progreso.notas[c.id] = notas.value.trim(); else delete progreso.notas[c.id];
            guardar();
        } });
        pantalla('Ordenador del hospital',
            el('div', { className: 'historial-cab' }, el('i', { className: 'cara', html: avatar({ ...c.avatar, edad: c.edad, sexo: c.sexo }, { expresion: curado ? 'alivio' : 'neutro' }) }),
                el('div', {}, el('h3', { textContent: c.nombre }), el('p', { textContent: curado ? c.diagnosticos.find((d) => d.id === c.diagnostico).nombre : 'Sin terminar' }))),
            curado && el('p', { className: 'notaza', html: `<b>${sobreDiez(p)}</b><span class="estrellitas">${ESTRELLITA(estrellasDe(p))}</span>` }),
            el('label', { htmlFor: 'mis-notas', className: 'rotulo', textContent: 'Tus notas' }), notas,
            visitas.length > 0 && el('h4', { textContent: 'Visitas' }),
            visitas.length > 0 && el('ul', { className: 'visitas' }, ...visitas.slice(0, 6).map(([, pts, fin, t]) => el('li', {}, el('time', { textContent: new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'short' }) }), el('span', { textContent: COMO_FUE[fin] || '' }), el('b', { textContent: fin === 'cerrado' ? sobreDiez(pts) : '—' })))),
            boton(curado ? 'Atenderlo otra vez' : 'Atender ahora', () => { hoja.close(); atender(c); }),
            boton('Volver', () => ordenador(), 'claro')
        );
    }

    // ─── Medallas ───

    const medalla = (m, si) => el('li', { className: si ? 'si' : '' }, el('i', { html: dibujoMedalla(si) }),
        el('span', {}, el('b', { textContent: m.nombre }), el('small', { textContent: m.como })));
    function medallas() {
        const r = rango(progreso, casos());
        abrirHoja(
            el('h3', { textContent: 'Tu carrera' }),
            ...comoVas(r),
            el('ol', { className: 'rangos' }, ...RANGOS.map((x, i) => el('li', { className: i < r.n ? 'pasado' : i === r.n ? 'ahora' : '' }, el('span', { textContent: x.nombre }), el('data', { textContent: requisito(x) })))),
            el('p', { className: 'tiempo', textContent: `Cuentan como difíciles los pacientes de dificultad ${DIFICIL} o más. Repetir a alguien no suma.` }),
            el('h4', { textContent: `Medallas: ${progreso.medallas.length} de ${MEDALLAS.length}` }),
            el('ul', { className: 'medallas' }, ...MEDALLAS.map((m) => medalla(m, progreso.medallas.includes(m.id)))),
            boton('Ver el ranking', ranking),
            boton('Volver', () => hoja.close(), 'claro')
        );
    }

    return { quienEs, atascado, ordenador, medallas, medalla, barra };
}
