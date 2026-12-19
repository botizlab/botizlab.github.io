/**
 * Tu sala: la mesa, el móvil o el ordenador con tus pacientes y tu clínica, y
 * todo lo que no es atender.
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
const FRASES = ['¿Quién será el siguiente?', 'Hay alguien en la sala de espera.', 'El café, para luego.', 'A por otro.', 'La mesa puede esperar.'];

const PULSO = (d) => `<path class="pulso-mesa" pathLength="1" d="${d}" fill="none" stroke="#5dff9b" stroke-width="3" stroke-linejoin="round"/>`;
/** Lo que hay en la mesa para ver pacientes y comprar. */
const EN_LA_MESA = {
    pc: `<path d="M276 200L282 186H326L332 200Z" fill="#9fb2bd" ${tr(4)}/><rect x="250" y="122" width="108" height="68" rx="9" fill="#eef4f7" ${tr(5)}/><rect x="259" y="131" width="90" height="50" rx="4" fill="#14384c"/>${PULSO('M262 158H284l5 -14l7 26l6 -18h8l4 6H346')}`,
    movil: `<path d="M268 200L278 184H322L332 200Z" fill="#9fb2bd" ${tr(4)}/><rect x="273" y="110" width="54" height="84" rx="11" fill="#eef4f7" ${tr(5)}/><rect x="280" y="119" width="40" height="64" rx="5" fill="#14384c"/><path d="M295 114.500H305" ${tr(2.5)}/>${PULSO('M282 138H290l4 -10l5 19l5 -13h4l3 4H319')}<g><rect x="285" y="157" width="12" height="12" rx="3.500" fill="#2fb9e6"/><rect x="303" y="157" width="12" height="12" rx="3.500" fill="#ffc233"/></g>`
};

/** La habitación, con la luz que haya fuera. */
function habitacion(medico, hora, medallas) {
    const noche = hora < 7 || hora >= 21, tarde = hora >= 18 && hora < 21;
    const cielo = noche ? ['#142a4a', '#2c4a78'] : tarde ? ['#f59a6b', '#ffd9a0'] : ['#62c4ee', '#d9f3fd'];
    const astro = noche ? '<circle cx="78" cy="58" r="13" fill="#fdf6d8"/><circle cx="84" cy="54" r="12" fill="#1a3356"/><g fill="#fff"><circle cx="44" cy="50" r="1.600"/><circle cx="106" cy="78" r="1.600"/><circle cx="56" cy="82" r="1.300"/></g>' : `<circle cx="80" cy="60" r="14" fill="${tarde ? '#fff0c4' : '#ffe066'}"/>`;
    const colgadas = medallas.slice(0, 6).map((_, i) => `<g transform="translate(${252 + (i % 3) * 22} ${56 + Math.floor(i / 3) * 34})"><path d="M-5 -13L0 0L5 -13Z" fill="#dc3a40"/><circle r="8" cy="5" fill="#ffc233" ${tr(2.5)}/></g>`).join('');
    return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs><linearGradient id="cielo" x2="0" y2="1"><stop stop-color="${cielo[0]}"/><stop offset="1" stop-color="${cielo[1]}"/></linearGradient></defs>
      <rect x="-200" y="-200" width="800" height="390" fill="${noche ? '#cfe0ea' : '#e6f5fb'}"/><rect x="-200" y="172" width="800" height="120" fill="#c9dde7"/>
      <g><rect x="28" y="30" width="96" height="84" rx="10" fill="url(#cielo)" ${tr(5)}/>${astro}<path d="M28 100Q50 86 72 98T124 92V104Q124 114 114 114H38Q28 114 28 104Z" fill="${noche ? '#2f5a4a' : '#8fd17f'}"/><path d="M76 30V114M28 72H124" stroke="#fff" stroke-width="5"/><rect x="28" y="30" width="96" height="84" rx="10" fill="none" ${tr(5)}/></g>
      <g transform="translate(34 0)"><rect x="232" y="30" width="84" height="76" rx="8" fill="#fff" ${tr(4)}/>${colgadas || `<text x="274" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="#7b8d97">Aquí irán</text><text x="274" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#7b8d97">tus medallas</text>`}</g>
      <g transform="translate(36 0)"><rect x="334" y="60" width="46" height="108" rx="6" fill="#d9b48a" ${tr(4)}/><path d="M334 96H380M334 132H380" ${tr(3.5)}/><g ${tr(2.5)}><rect x="340" y="70" width="7" height="24" fill="#dc3a40"/><rect x="348" y="66" width="8" height="28" fill="#2fb9e6"/><rect x="357" y="72" width="7" height="22" fill="#ffc233"/><rect x="342" y="106" width="8" height="24" fill="#2f9e83"/><rect x="351" y="110" width="7" height="20" fill="#7d63b8"/></g><circle cx="364" cy="120" r="8" fill="#8fd17f" ${tr(2.5)}/></g>
      <g transform="translate(112 34) scale(.56)">${avatar(medico, { expresion: 'alivio' }, { suelto: true })}</g>
      <g><path d="M-200 200H600V300H-200Z" fill="#c98d5c"/><path d="M-200 200H600" ${tr(5)}/><path d="M-200 212H600" stroke="#e2ac7b" stroke-width="6"/></g>
      <g class="pc">${EN_LA_MESA[mesaCon()]}</g>
      <g><path d="M58 200V184H84V200Z" fill="#fff" ${tr(4)}/><path d="M84 188Q96 188 92 196H84" fill="none" ${tr(4)}/><path class="humo" d="M66 178q-5 -8 0 -14M76 178q-5 -8 0 -14" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/></g>
      <g><path d="M-10 194L38 188L44 200H-10Z" fill="#fff" ${tr(4)}/><path d="M2 194L30 191" ${tr(2.5)}/></g></svg>`;
}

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
 * proximo(), atender(caso), guardar(), miPerfil(), icono(máquina) y
 * comprar(máquina), que devuelve si se ha podido.
 */
export function despacho({ el, abrirHoja, hoja, medico, progreso, casos, proximo, atender, guardar, miPerfil, icono, comprar }) {
    const boton = (texto, onclick, clase = '') => el('button', { type: 'button', className: `boton ${clase}`, textContent: texto, onclick });
    const cara = (c) => el('i', { html: avatar({ ...c.avatar, edad: c.edad, sexo: c.sexo }) });
    const barra = (parte) => el('i', { className: 'progreso', style: `--v:${Math.round(parte * 100)}%` });

    /** Lo de arriba: la habitación, tu rango y cómo va el día. */
    function cabecera(nombre) {
        const r = rango(progreso, casos()), d = hoy(progreso);
        return [
            el('div', { className: 'habitacion', html: habitacion(medico(), new Date().getHours(), progreso.medallas) }),
            el('button', { type: 'button', className: 'mi-placa', 'aria-label': 'Ver tu perfil', onclick: miPerfil }, el('i', { className: 'cara', html: avatar(medico(), { expresion: 'alivio' }) }),
                el('span', { className: 'placa-medico' },
                    el('b', { textContent: nombre || 'Tu sala' }), el('span', { textContent: r.nombre }), barra(r.parte),
                    el('small', { textContent: r.falta || 'No se puede subir más' }))),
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
    function espera() {
        const c = proximo(), t = TRIAJE[c.triaje];
        const vuelve = progreso.pendientes.includes(c.id), curado = progreso.resueltos.includes(c.id);
        return el('button', { type: 'button', className: 'espera', style: `--triaje:${t.color}`, onclick: () => atender(c) },
            el('i', { className: 'chapita' }),
            el('span', {}, el('b', { textContent: 'Siguiente paciente' }), el('small', { textContent: vuelve ? `Vuelve ${c.nombre}: la otra vez no salió bien` : curado ? `${c.nombre} pide otra revisión` : `Pulsera ${t.nombre.toLowerCase()}, ${t.texto.toLowerCase()}` })),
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
            ...(pen.filter((c) => c !== prox).length ? [el('h4', { textContent: 'Volverán' }), el('div', { className: 'lista' }, ...pen.filter((c) => c !== prox).map(linea))] : []),
            ...(curados.length ? [el('h4', { textContent: 'Curados' }), el('div', { className: 'lista' }, ...curados.map(linea))] : [el('p', { className: 'resultado', textContent: 'Aquí irá quedando cada paciente, con su nota y lo que tenía.' })])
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
            el('ol', { className: 'rangos' }, ...RANGOS.map((x, i) => el('li', { className: i < r.n ? 'pasado' : i === r.n ? 'ahora' : '' }, el('span', { textContent: x.nombre }), el('data', { textContent: requisito(x) })))),
            el('p', { className: 'tiempo', textContent: `Cuentan como difíciles los pacientes de dificultad ${DIFICIL} o más. Repetir a alguien no suma.` }),
            el('h4', { textContent: `Medallas: ${progreso.medallas.length} de ${MEDALLAS.length}` }),
            el('ul', { className: 'medallas' }, ...MEDALLAS.map((m) => medalla(m, progreso.medallas.includes(m.id)))),
            boton('Volver', () => hoja.close(), 'claro')
        );
    }

    return { cabecera, puerta, atascado, ordenador, medallas, medalla, barra, frase: () => FRASES[Math.floor(Math.random() * FRASES.length)] };
}
