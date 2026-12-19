/**
 * Tu sala: la mesa, el ordenador con tus pacientes y todo lo que no es atender.
 */
import { avatar } from './avatar.js';
import { TRIAJE } from './catalogo.js';
import { sobreDiez } from './motor.js';
import { rango, hoy, media, estrellasDe, MEDALLAS, RANGOS, OBJETIVO } from './carrera.js';

const T = '#34444e';
const tr = (n) => `stroke="${T}" stroke-width="${n}" stroke-linejoin="round" stroke-linecap="round"`;
const ESTRELLITA = (n) => [1, 2, 3].map((i) => `<i class="${i <= n ? 'si' : ''}">★</i>`).join('');
const COMO_FUE = { cerrado: 'Caso cerrado', muerte: 'Se murió', relevo: 'Lo llevaron a otro hospital', enfado: 'Se fue con otro médico', saltado: 'No se le atendió' };
const FRASES = ['¿Quién será el siguiente?', 'Hay alguien en la sala de espera.', 'El café, para luego.', 'A por otro.', 'La mesa puede esperar.'];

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
      <g><path d="M276 200L282 186H326L332 200Z" fill="#9fb2bd" ${tr(4)}/><rect x="250" y="122" width="108" height="68" rx="9" fill="#eef4f7" ${tr(5)}/><rect x="259" y="131" width="90" height="50" rx="4" fill="#14384c"/><path class="pulso-mesa" pathLength="1" d="M262 158H284l5 -14l7 26l6 -18h8l4 6H346" fill="none" stroke="#5dff9b" stroke-width="3" stroke-linejoin="round"/></g>
      <g><path d="M58 200V184H84V200Z" fill="#fff" ${tr(4)}/><path d="M84 188Q96 188 92 196H84" fill="none" ${tr(4)}/><path class="humo" d="M66 178q-5 -8 0 -14M76 178q-5 -8 0 -14" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/></g>
      <g><path d="M-10 194L38 188L44 200H-10Z" fill="#fff" ${tr(4)}/><path d="M2 194L30 191" ${tr(2.5)}/></g></svg>`;
}

/**
 * `ui`: el, abrirHoja, hoja, medico(), progreso, casos() en orden, puedeVenir(c),
 * proximo(), atender(caso), guardar() y sonido.
 */
export function despacho({ el, abrirHoja, hoja, medico, progreso, casos, proximo, atender, guardar, sonido }) {
    const boton = (texto, onclick, clase = '') => el('button', { type: 'button', className: `boton ${clase}`, textContent: texto, onclick });
    const cara = (c) => el('i', { html: avatar({ ...c.avatar, edad: c.edad, sexo: c.sexo }) });
    const barra = (parte) => el('i', { className: 'progreso', style: `--v:${Math.round(parte * 100)}%` });

    /** Lo de arriba: la habitación, tu rango y cómo va el día. */
    function cabecera(nombre) {
        const r = rango(progreso.reputacion), d = hoy(progreso);
        return [
            el('div', { className: 'habitacion', html: habitacion(medico(), new Date().getHours(), progreso.medallas) }),
            el('div', { className: 'placa-medico' },
                el('b', { textContent: nombre || 'Tu sala' }), el('span', { textContent: r.nombre }), barra(r.parte),
                el('small', { textContent: r.siguiente ? `Te faltan ${r.faltan.toLocaleString('es')} puntos para ser ${r.siguiente.toLowerCase()}` : `${progreso.reputacion.toLocaleString('es')} puntos. No se puede subir más` })),
            el('ul', { className: 'marcadores' },
                el('li', {}, el('b', { textContent: `${Math.min(d.n, OBJETIVO)}/${OBJETIVO}` }), el('span', { textContent: d.hecho ? 'Objetivo hecho' : 'Objetivo de hoy' })),
                el('li', {}, el('b', { textContent: progreso.racha }), el('span', { textContent: progreso.racha === 1 ? 'curado seguido' : 'curados seguidos' })),
                el('li', {}, el('b', { textContent: d.dias }), el('span', { textContent: d.dias === 1 ? 'día de guardia' : 'días seguidos' })))
        ];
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

    // ─── El ordenador ───

    function ordenador() {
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
        abrirHoja(
            el('h3', { textContent: 'Tus pacientes' }),
            el('dl', { className: 'resumen' },
                el('div', {}, el('dt', { textContent: 'Curados' }), el('dd', { textContent: `${cur.length} de ${todos.length}` })),
                el('div', {}, el('dt', { textContent: 'Nota media' }), el('dd', { textContent: m === null ? '—' : sobreDiez(m) })),
                el('div', {}, el('dt', { textContent: 'Mejor racha' }), el('dd', { textContent: progreso.mejorRacha }))),
            el('h4', { textContent: 'En la sala de espera' }), espera(),
            ...(pen.filter((c) => c !== prox).length ? [el('h4', { textContent: 'Volverán' }), el('div', { className: 'lista' }, ...pen.filter((c) => c !== prox).map(linea))] : []),
            ...(curados.length ? [el('h4', { textContent: 'Curados' }), el('div', { className: 'lista' }, ...curados.map(linea))] : [el('p', { className: 'resultado', textContent: 'Aquí irá quedando cada paciente, con su nota y lo que tenía.' })]),
            boton('Volver', () => hoja.close(), 'claro')
        );
    }

    /** Su ficha: qué tenía, tus notas y cada vez que vino. */
    function historial(c) {
        const p = progreso.mejores[c.id] || 0, curado = progreso.resueltos.includes(c.id);
        const visitas = progreso.visitas.filter((v) => v[0] === c.id).reverse();
        const notas = el('textarea', { className: 'campo', rows: 3, maxLength: 160, id: 'mis-notas', placeholder: 'Lo que quieras recordar de este paciente', value: progreso.notas[c.id] || '', onchange: () => {
            if (notas.value.trim()) progreso.notas[c.id] = notas.value.trim(); else delete progreso.notas[c.id];
            guardar();
        } });
        abrirHoja(
            el('div', { className: 'historial-cab' }, el('i', { className: 'cara', html: avatar({ ...c.avatar, edad: c.edad, sexo: c.sexo }, { expresion: curado ? 'alivio' : 'neutro' }) }),
                el('div', {}, el('h3', { textContent: c.nombre }), el('p', { textContent: curado ? c.diagnosticos.find((d) => d.id === c.diagnostico).nombre : 'Sin terminar' }))),
            curado && el('p', { className: 'notaza', html: `<b>${sobreDiez(p)}</b><span class="estrellitas">${ESTRELLITA(estrellasDe(p))}</span>` }),
            el('label', { htmlFor: 'mis-notas', className: 'rotulo', textContent: 'Tus notas' }), notas,
            visitas.length > 0 && el('h4', { textContent: 'Visitas' }),
            visitas.length > 0 && el('ul', { className: 'visitas' }, ...visitas.slice(0, 6).map(([, pts, fin, t]) => el('li', {}, el('time', { textContent: new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'short' }) }), el('span', { textContent: COMO_FUE[fin] || '' }), el('b', { textContent: fin === 'cerrado' ? sobreDiez(pts) : '—' })))),
            boton(curado ? 'Atenderlo otra vez' : 'Atender ahora', () => { hoja.close(); atender(c); }),
            boton('Volver', ordenador, 'claro')
        );
    }

    // ─── Medallas ───

    const medalla = (m, si) => el('li', { className: si ? 'si' : '' }, el('i', { html: `<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M12 2L24 26L36 2Z" fill="${si ? '#dc3a40' : '#c5d1d7'}" ${tr(3)}/><circle cx="24" cy="36" r="16" fill="${si ? '#ffc233' : '#e4ebee'}" ${tr(3)}/>${si ? '<path d="M24 26l3 6.500 7 .8-5.200 4.700 1.400 7L24 41.500 17.800 45l1.400-7L14 33.300l7-.8z" fill="#fff"/>' : ''}</svg>` }),
        el('span', {}, el('b', { textContent: m.nombre }), el('small', { textContent: m.como })));
    function medallas() {
        const r = rango(progreso.reputacion);
        abrirHoja(
            el('h3', { textContent: 'Tu carrera' }),
            el('ol', { className: 'rangos' }, ...RANGOS.map(([desde, n], i) => el('li', { className: i < r.n ? 'pasado' : i === r.n ? 'ahora' : '' }, el('span', { textContent: n }), el('data', { textContent: desde.toLocaleString('es') })))),
            el('h4', { textContent: `Medallas: ${progreso.medallas.length} de ${MEDALLAS.length}` }),
            el('ul', { className: 'medallas' }, ...MEDALLAS.map((m) => medalla(m, progreso.medallas.includes(m.id)))),
            boton('Volver', () => hoja.close(), 'claro')
        );
    }

    return { cabecera, espera, ordenador, medallas, medalla, barra, frase: () => FRASES[Math.floor(Math.random() * FRASES.length)] };
}
