/**
 * La historia de un chat, como un álbum de Navidad: una hoja por cada día, con
 * su fecha delante y solo los mensajes que importan. El ojo de cada hoja enseña
 * la captura de verdad. Las fotos vienen dentro del cofre, nunca sueltas.
 */
const nodo = (etiqueta, clase, texto) => Object.assign(document.createElement(etiqueta), { className: clase || '', ...(texto === undefined ? {} : { textContent: texto }) });
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const OJO = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 24C10 13 17 9 24 9s14 4 20 15c-6 11-13 15-20 15S10 35 4 24Z" fill="#fff" stroke="#7a1f24" stroke-width="3" stroke-linejoin="round"/><g class="iris"><circle cx="24" cy="24" r="8.5" fill="#2b7a4b"/><circle cx="24" cy="24" r="4" fill="#24312a"/><circle cx="27" cy="21" r="2.2" fill="#fff"/></g></svg>';
const ACEBO = '<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M30 22C22 8 12 6 3 8c4 3 4 6 2 9 5 0 7 3 7 7 6-3 12-3 18-2Z" fill="#2b7a4b"/><path d="M34 22C42 8 52 6 61 8c-4 3-4 6-2 9-5 0-7 3-7 7-6-3-12-3-18-2Z" fill="#35915b"/><path d="M29 21C21 13 13 11 6 10M35 21c8-8 16-10 23-11" fill="none" stroke="#d7ecd9" stroke-width="1.4"/><g fill="#c9303a"><circle cx="27" cy="24" r="5.5"/><circle cx="37" cy="24" r="5.5"/><circle cx="32" cy="31" r="5.5"/></g><g fill="#fff" opacity=".75"><circle cx="25.4" cy="22.2" r="1.4"/><circle cx="35.4" cy="22.2" r="1.4"/><circle cx="30.4" cy="29.2" r="1.4"/></g></svg>';

/** Una tira de bombillas que cuelga de lado a lado de la hoja. */
function guirnalda() {
    const color = ['#d8343f', '#f2b705', '#2b9a57', '#2f8fd0'], y = (x) => 8 + 26 * Math.sin((x % 200) / 200 * Math.PI);
    let cable = '', luces = '';
    for (let x = 0; x <= 600; x += 10) cable += `${x ? 'L' : 'M'}${x} ${y(x).toFixed(1)}`;
    for (let x = 25, i = 0; x < 600; x += 50, i++) luces += `<g transform="translate(${x} ${y(x).toFixed(1)})"><rect x="-4" y="-1" width="8" height="7" rx="2" fill="#31503d"/><path class="bombilla" style="--i:${i % 4}" d="M-6 6C-10 15-3 23 0 24 3 23 10 15 6 6Z" fill="${color[i % 4]}"/><path d="M-3 10c-1 3-1 5 0 8" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/></g>`;
    return `<svg viewBox="0 0 600 62" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="${cable}" fill="none" stroke="#31503d" stroke-width="3"/>${luces}</svg>`;
}

/** «hace 5 años», contado desde el día en que se abre. */
export function hace(fecha, hoy = new Date()) {
    const [d, m, a] = fecha.split(' de '), meses = (hoy.getFullYear() - a) * 12 + hoy.getMonth() - MESES.indexOf(m) - (hoy.getDate() < +d ? 1 : 0);
    if (meses >= 12) return meses < 24 ? 'hace un año' : `hace ${Math.floor(meses / 12)} años`;
    return meses < 1 ? 'hace nada' : meses === 1 ? 'hace un mes' : `hace ${meses} meses`;
}

function verFotos(fotos, texto) {
    const d = nodo('dialog', 'ver'), marco = nodo('figure', 'polaroid'), cerrar = nodo('button', 'cerrar', '×');
    cerrar.type = 'button';
    cerrar.setAttribute('aria-label', 'Cerrar');
    marco.append(...fotos.map((src, i) => Object.assign(new Image(), { src, alt: `Captura del chat, ${texto}${fotos.length > 1 ? `, ${i + 1} de ${fotos.length}` : ''}` })), nodo('figcaption', '', texto));
    d.append(marco, cerrar);
    d.addEventListener('click', (ev) => { if (!marco.contains(ev.target)) d.close(); });
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
}

function ojo(h, primero) {
    const b = nodo('button', 'mirar');
    b.type = 'button';
    b.innerHTML = OJO;
    b.setAttribute('aria-label', `Ver la captura de verdad, ${h.fecha}`);
    if (primero) b.append(nodo('span', '', 'Toca el ojo y verás el chat de verdad'));
    b.addEventListener('click', () => verFotos(h.fotos, h.fecha));
    return b;
}

/** Los mensajes seguidos de una misma persona van juntos: su cara y su nombre, una vez. */
function charla(mensajes, caras, nombres) {
    const chat = nodo('div', 'chat');
    let grupo = null, quien = null, n = 0;
    mensajes.forEach((m, i) => {
        if (m === 'hueco') return;
        if (m.de !== quien) {
            quien = m.de;
            const quienes = nodo('div', `dice ${quien === 'C' ? 'yo' : 'ella'}`), cara = nodo('span', 'retrato');
            cara.innerHTML = caras[quien];
            cara.setAttribute('aria-hidden', 'true');
            grupo = nodo('div', 'globos');
            grupo.append(nodo('b', 'nombre', nombres[quien]));
            quienes.append(cara, grupo);
            chat.append(quienes);
        }
        const sigue = mensajes.slice(i + 1).find((x) => x !== 'hueco'), p = nodo('p', `globo${m.grande ? ' clave' : ''}`);
        p.append(m.grande ? nodo('mark', '', m.texto) : m.texto);
        if (sigue?.de !== m.de || sigue.hora !== m.hora) p.append(nodo('time', '', m.hora));
        if (m.reaccion) p.append(nodo('span', 'reaccion', m.reaccion));
        p.style.setProperty('--n', n++);
        grupo.append(p);
    });
    return chat;
}

/** `caras` trae el dibujo de cada uno: { C, X }. */
export function contar(historia, caras, nombres) {
    let ano = '', primero = true;
    return historia.flatMap((h) => {
        const hoja = nodo('section', h.solo ? 'hoja final' : 'hoja');
        const luces = nodo('div', 'luces');
        luces.innerHTML = guirnalda();
        hoja.append(luces);
        if (h.solo) { hoja.append(...h.solo.split('\n\n').map((t) => nodo('p', 'digo', t))); return [hoja]; }
        const fecha = nodo('header', 'fecha'), cinta = nodo('h2', 'cinta', h.fecha);
        fecha.innerHTML = ACEBO;
        fecha.append(cinta, nodo('p', 'hace', h.cuando || hace(h.fecha)));
        hoja.append(fecha);
        if (h.antes) hoja.append(nodo('p', 'digo', h.antes));
        hoja.append(charla(h.mensajes, caras, nombres));
        if (h.fotos) { hoja.append(ojo(h, primero)); primero = false; }
        if (h.despues) hoja.append(nodo('p', 'digo', h.despues));
        const suyo = h.fecha.slice(-4);
        if (suyo === ano) return [hoja];
        ano = suyo;
        return [nodo('p', 'ano', ano), hoja];
    });
}

/** Cada hoja entra cuando llega a la pantalla. */
export function alAsomar(trozos) {
    const mira = new IntersectionObserver((vistos) => { for (const v of vistos) if (v.isIntersecting) { v.target.classList.add('ya'); mira.unobserve(v.target); } }, { rootMargin: '0px 0px -15% 0px' });
    for (const t of trozos) { t.classList.add('entra'); mira.observe(t); }
}
