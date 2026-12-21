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
    b.append(nodo('span', '', primero ? 'Toca el ojo y verás el chat de verdad' : 'Ver el chat de verdad'));
    b.addEventListener('click', () => verFotos(h.fotos, h.fecha));
    return b;
}

/** Los mensajes seguidos de una misma persona van juntos: su cara y su nombre, una vez. */
function charla(mensajes, caras, nombres) {
    const chat = nodo('div', 'chat');
    let grupo = null, quien = null, n = 0;
    mensajes.forEach((m, i) => {
        if (m === 'hueco') return;
        // Un salto de tiempo dentro de la misma hoja: «Dos días después»
        if (m.pausa) { chat.append(nodo('p', 'pausa', m.pausa)); quien = null; return; }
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
        const sigue = mensajes.slice(i + 1).find((x) => x !== 'hueco' && !x.pausa), p = nodo('p', `globo${m.grande ? ' clave' : ''}`);
        p.append(m.grande ? nodo('mark', '', m.texto) : m.texto);
        if (sigue?.de !== m.de || sigue.hora !== m.hora) p.append(nodo('time', '', m.hora));
        if (m.reaccion) p.append(nodo('span', 'reaccion', m.reaccion));
        p.style.setProperty('--n', n++);
        grupo.append(p);
    });
    return chat;
}

function hojaDe(h, caras, nombres, primero) {
    const hoja = nodo('section', h.solo ? 'hoja sola' : 'hoja'), luces = nodo('div', 'luces');
    if (h.abrir) hoja.dataset.abrir = '1';   // la captura se abre sola al llegar
    luces.innerHTML = guirnalda();
    hoja.append(luces);
    if (h.fecha) {
        const fecha = nodo('header', 'fecha');
        fecha.innerHTML = ACEBO;
        fecha.append(nodo('h2', 'cinta', h.fecha), nodo('p', 'hace', h.cuando || hace(h.fecha)));
        hoja.append(fecha);
    }
    if (h.solo) { hoja.append(...h.solo.split('\n\n').map((t) => nodo('p', 'digo', t))); return hoja; }
    if (h.antes) hoja.append(nodo('p', 'digo', h.antes));
    hoja.append(charla(h.mensajes, caras, nombres));
    if (h.fotos) hoja.append(ojo(h, primero));
    if (h.despues) hoja.append(nodo('p', 'digo', h.despues));
    return hoja;
}

/** Una hoja por cada trozo de la historia. `caras` trae el dibujo de cada uno: { C, X }. */
export function contar(historia, caras, nombres) {
    let primero = true;
    const hojas = historia.map((h) => { const hoja = hojaDe(h, caras, nombres, primero && !!h.fotos); if (h.fotos) primero = false; return hoja; });
    // La última, si es solo texto, es el final: sale frase a frase y la última pesa más
    const fin = hojas.at(-1);
    if (fin.matches('.sola')) {
        fin.classList.add('final');
        const frases = fin.querySelectorAll('.digo');
        frases.forEach((f, i) => f.style.setProperty('--i', i));
        frases[frases.length - 1].classList.add('remate');
        fin.style.setProperty('--frases', frases.length);
    }
    return hojas;
}

/** El vídeo del año pasado, como una polaroid vieja: se toca y suena. */
export function recuerdo({ video, poster, titulo, texto }) {
    const s = nodo('section', 'recuerdo'), marco = nodo('figure', 'polaroid-video'), v = document.createElement('video');
    Object.assign(v, { src: video, poster, playsInline: true, preload: 'auto' });
    v.setAttribute('playsinline', '');
    const boton = nodo('button', 'play');
    boton.type = 'button';
    boton.setAttribute('aria-label', 'Ver el vídeo');
    boton.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="rgba(255,250,240,.92)"/><path d="M26 20l20 12-20 12z" fill="#a3262e"/></svg>';
    const pie = nodo('figcaption', '', titulo);
    marco.append(v, boton, pie);
    s.append(nodo('p', 'antes-de-nada', texto), marco);
    const alterna = () => (v.paused ? v.play() : v.pause());
    boton.addEventListener('click', alterna);
    v.addEventListener('click', alterna);
    v.addEventListener('play', () => s.classList.add('sonando'));
    v.addEventListener('pause', () => s.classList.remove('sonando'));
    v.addEventListener('ended', () => { s.classList.remove('sonando'); s.classList.add('visto'); });
    return s;
}

/** Una lluvia de confeti y estrellitas que dura un par de segundos. */
export function confeti(desde = { x: 0.5, y: 0.35 }, cuantos = 140) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = nodo('canvas', 'confeti'), g = c.getContext('2d'), r = devicePixelRatio || 1;
    c.width = innerWidth * r; c.height = innerHeight * r;
    c.setAttribute('aria-hidden', 'true');
    document.body.append(c);
    const COL = ['#d8343f', '#2b9a57', '#f2b705', '#ffffff', '#2fb9e6', '#ffdc73'];
    const ps = Array.from({ length: cuantos }, () => {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = (6 + Math.random() * 11) * r;
        return { x: desde.x * c.width, y: desde.y * c.height, vx: Math.cos(a) * v, vy: Math.sin(a) * v, giro: Math.random() * 6, vg: (Math.random() - 0.5) * 0.4, t: (5 + Math.random() * 6) * r, col: COL[Math.floor(Math.random() * COL.length)], estrella: Math.random() < 0.25 };
    });
    const inicio = performance.now();
    (function paso(ahora) {
        const t = (ahora - inicio) / 1000;
        g.clearRect(0, 0, c.width, c.height);
        g.globalAlpha = Math.max(0, 1 - Math.max(0, t - 1.8) / 1.2);
        for (const p of ps) {
            p.vy += 0.32 * r; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.giro += p.vg;
            g.save(); g.translate(p.x, p.y); g.rotate(p.giro); g.fillStyle = p.col;
            if (p.estrella) { g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? p.t * 0.45 : p.t; g.lineTo(Math.cos(k * Math.PI / 5) * rr, Math.sin(k * Math.PI / 5) * rr); } g.fill(); }
            else g.fillRect(-p.t / 2, -p.t / 4, p.t, p.t / 2);
            g.restore();
        }
        if (t < 3) requestAnimationFrame(paso); else c.remove();
    })(inicio);
}

/** El último paso: la caja se abre y sale su pase para entrar en My Clinic. */
export function paseDeGuardia({ texto, acceso, cara, nombre, caja, enlace, cuenta }) {
    const s = nodo('section', 'pase-final'), regalo = nodo('div', 'caja');
    // Una cuenta atrás antes de abrir la caja: «5, 4, 3, 2, 1» y lo que toque
    if (cuenta?.length) {
        const c = nodo('div', 'cuenta');
        c.setAttribute('aria-hidden', 'true');
        cuenta.forEach((t, k) => { const n = nodo('span', k === cuenta.length - 1 ? 'ultimo' : '', t); n.style.setProperty('--k', k); c.append(n); });
        s.style.setProperty('--pasos', cuenta.length);
        s.append(c);
    }
    regalo.innerHTML = caja;
    regalo.setAttribute('aria-hidden', 'true');
    const dentro = nodo('div', 'dentro');
    dentro.append(nodo('h2', 'una-mas', 'Y una cosa más'), nodo('p', 'texto-juego', texto));
    if (acceso) {
        const tarjeta = nodo('div', 'credencial'), foto = nodo('span', 'foto');
        foto.innerHTML = cara;
        foto.setAttribute('aria-hidden', 'true');
        const datos = nodo('dl');
        for (const [k, v] of [['Usuario', acceso.usuario], ['Contraseña', acceso.clave]]) datos.append(nodo('dt', '', k), nodo('dd', '', v));
        tarjeta.append(nodo('p', 'cabecera', 'Pase de My Clinic'), foto, nodo('p', 'quien', `Dra. ${nombre}`), datos);
        dentro.append(tarjeta);
    }
    const boton = Object.assign(nodo('a', 'boton', 'Entrar en My Clinic'), { href: enlace });
    dentro.append(boton, nodo('p', 'felices', '¡Feliz Navidad!'));
    s.append(regalo, dentro);
    return s;
}

/**
 * Como unas stories: una hoja por pantalla, se pasa deslizando de lado (o con
 * las flechas), y arriba unas rayitas dicen por dónde vas.
 */
export function enStories(hojas, alCambiar = () => {}) {
    const caja = nodo('div', 'stories'), rayas = nodo('div', 'rayas'), pista = nodo('p', 'desliza', 'Desliza');
    const atras = nodo('button', 'flecha atras', '‹'), alante = nodo('button', 'flecha alante', '›');
    caja.tabIndex = 0;
    caja.setAttribute('aria-roledescription', 'historia');
    atras.type = alante.type = 'button';
    atras.setAttribute('aria-label', 'Anterior');
    alante.setAttribute('aria-label', 'Siguiente');
    rayas.setAttribute('aria-hidden', 'true');
    pista.setAttribute('aria-hidden', 'true');
    const pasos = hojas.map((h, i) => {
        const p = nodo('div', 'paso');
        p.setAttribute('role', 'group');
        p.setAttribute('aria-label', `${i + 1} de ${hojas.length}`);
        p.append(h);
        rayas.append(nodo('i'));
        return p;
    });
    caja.append(...pasos);
    let ahora = -1;
    const ir = (i) => caja.scrollTo({ left: Math.max(0, Math.min(pasos.length - 1, i)) * caja.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    const mirar = () => {
        const i = Math.round(caja.scrollLeft / caja.clientWidth);
        if (i === ahora) return;
        ahora = i;
        pasos[i].classList.add('ya');
        [...rayas.children].forEach((r, n) => r.classList.toggle('vista', n <= i));
        atras.hidden = i === 0;
        alante.hidden = i === pasos.length - 1;
        if (i > 0) pista.classList.add('fuera');
        alCambiar(i);
    };
    caja.addEventListener('scroll', mirar, { passive: true });
    // Con ratón también se arrastra, como con el dedo
    let desde = null;
    caja.addEventListener('pointerdown', (ev) => { if (ev.pointerType === 'mouse' && !ev.target.closest('button, a')) desde = ev.clientX; });
    addEventListener('pointerup', (ev) => {
        if (desde === null) return;
        const dx = ev.clientX - desde;
        desde = null;
        if (Math.abs(dx) > 40) ir(ahora + (dx < 0 ? 1 : -1));
    });
    addEventListener('resize', () => ir(ahora));
    atras.addEventListener('click', () => ir(ahora - 1));
    alante.addEventListener('click', () => ir(ahora + 1));
    document.addEventListener('keydown', (ev) => {
        if (document.querySelector('dialog[open]')) return;
        if (ev.key === 'ArrowRight') ir(ahora + 1);
        if (ev.key === 'ArrowLeft') ir(ahora - 1);
    });
    document.body.append(caja, rayas, atras, alante, pista);
    document.body.classList.add('con-stories');
    mirar();
    return caja;
}
