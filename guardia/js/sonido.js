/**
 * Efectos y monitor, sintetizados con WebAudio: no hay ficheros que bajar.
 * Las voces también: nadie dice palabras, solo un «mimimi» con su tono.
 *
 * El navegador no deja sonar nada hasta el primer toque, así que `despertar`
 * se llama desde el botón de empezar.
 */

let ctx = null, salida = null, golpes = null;
let volMusica = 1, volEfectos = 1, volVoces = 1, vibra = true;
let activo = leer();
let quiereMusica = false, pista = null, turno = 0;

function leer() {
    try { return localStorage.getItem('guardia.sonido') !== 'no'; } catch { return true; }
}

export const suena = () => activo;

export function despertar() {
    if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        salida = ctx.createGain();
        salida.gain.value = activo ? 0.3 : 0;
        salida.connect(ctx.destination);
        golpes = ctx.createGain();
        golpes.gain.value = volEfectos;
        golpes.connect(salida);
    }
    if (ctx.state === 'suspended') ctx.resume();
    musica(quiereMusica);
}

/** Con la pestaña tapada no suena nada. */
export const dormir = (si) => { if (ctx) si ? ctx.suspend() : ctx.resume(); };

export function alternar() {
    activo = !activo;
    try { localStorage.setItem('guardia.sonido', activo ? 'si' : 'no'); } catch { /* sin guardar, y ya está */ }
    if (salida) salida.gain.value = activo ? 0.3 : 0;
    musica(quiereMusica);
    return activo;
}

function tono(f, dur, { tipo = 'sine', vol = 0.5, en = 0, hasta, a = golpes } = {}) {
    if (!ctx || !activo) return;
    const t = ctx.currentTime + en, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, t);
    if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a);
    o.start(t); o.stop(t + dur + 0.05);
}

function ruido(dur, { f = 1200, q = 0.7, vol = 0.5, en = 0 } = {}) {
    if (!ctx || !activo) return;
    const t = ctx.currentTime + en;
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + dur * 0.2);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(golpes);
    s.start(t);
}

/** El pitido del monitor baja de tono con la saturación, como los de verdad. */
export const latido = (sat) => tono(420 + Math.max(0, sat - 60) * 11, 0.09, { vol: 0.16 });

const EFECTOS = {
    toque: () => { tono(1175, 0.1, { vol: 0.2 }); tono(1760, 0.16, { vol: 0.14, en: 0.045 }); },
    pasar: () => tono(1320, 0.05, { vol: 0.06 }),
    bien: () => [587, 740, 880, 1175].forEach((f, i) => { tono(f, 0.45, { vol: 0.3, en: i * 0.085 }); tono(f * 2, 0.2, { vol: 0.07, en: i * 0.085 }); }),
    mal: () => [392, 349, 277].forEach((f, i) => tono(f, 0.34, { tipo: 'triangle', vol: 0.3, en: i * 0.15 })),
    respirar: () => [0, 0.9, 1.8, 2.7].forEach((en) => ruido(0.7, { f: 480, vol: 0.3, en })),
    toc: () => [0, 0.42, 0.84, 1.4, 1.82, 2.24].forEach((en, i) => tono(i < 3 ? 150 : 110, 0.16, { vol: 0.7, en, hasta: 70 })),
    rayos: () => { tono(90, 3, { tipo: 'sawtooth', vol: 0.12 }); tono(1400, 0.5, { vol: 0.12, en: 3 }); },
    bip: () => [0.5, 1.4, 2.3].forEach((en) => tono(980, 0.1, { vol: 0.2, en })),
    latido: () => [0.6, 1.2, 1.8, 2.4, 3].forEach((en) => tono(760, 0.08, { vol: 0.2, en })),
    burbujas: () => { for (let i = 0; i < 16; i++) tono(280 + Math.random() * 420, 0.08, { vol: 0.2, en: 0.6 + i * 0.16, hasta: 900 }); },
    aire: () => ruido(1.5, { f: 3600, vol: 0.55, en: 0.8 }),
    gota: () => [0.2, 0.75, 1.3, 1.85, 2.4].forEach((en) => tono(900, 0.08, { vol: 0.2, en, hasta: 1500 })),
    pinchar: () => tono(1300, 0.12, { vol: 0.2, en: 0.6, hasta: 500 }),
    tragar: () => tono(240, 0.2, { vol: 0.4, en: 1.4, hasta: 120 }),
    descarga: () => { tono(300, 1, { vol: 0.2, hasta: 2400 }); ruido(0.25, { f: 900, vol: 0.9, en: 1.05 }); },
    sirena: () => { for (let i = 0; i < 3; i++) { tono(660, 0.42, { vol: 0.13, en: i * 0.9 }); tono(880, 0.42, { vol: 0.13, en: i * 0.9 + 0.45 }); } },
    ruedas: () => { for (let i = 0; i < 9; i++) ruido(0.1, { f: 300, vol: 0.3, en: i * 0.32 }); },
    nana: () => [392, 330, 392, 330, 440, 392, 330].forEach((f, i) => tono(f, 0.4, { tipo: 'triangle', vol: 0.26, en: 0.5 + i * 0.36 })),
    telefono: () => { for (const en of [0, 0.75]) for (let i = 0; i < 9; i++) tono(i % 2 ? 1319 : 1109, 0.05, { vol: 0.2, en: en + i * 0.05 }); [0, 0.28, 0.56, 0.84].forEach((d) => tono(130, 0.09, { vol: 0.4, en: 2 + d, hasta: 80 })); [784, 1047].forEach((f, i) => tono(f, 0.3, { vol: 0.2, en: 3.3 + i * 0.1 })); },
    alarma: () => [0, 0.16].forEach((en) => tono(932, 0.1, { tipo: 'triangle', vol: 0.3, en })),
    clave: () => [988, 1319].forEach((f, i) => tono(f, 0.22, { vol: 0.2, en: i * 0.07 })),
    estrella1: () => tono(784, 0.35, { vol: 0.3 }),
    estrella2: () => tono(988, 0.35, { vol: 0.3 }),
    estrella3: () => [1175, 1568].forEach((f, i) => tono(f, 0.5, { vol: 0.3, en: i * 0.08 })),
    ascenso: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { tono(f, 0.5, { vol: 0.26, en: i * 0.1 }); tono(f / 2, 0.4, { tipo: 'triangle', vol: 0.12, en: i * 0.1 }); }),
    perder: () => [392, 370, 349, 262].forEach((f, i) => tono(f, i === 3 ? 0.9 : 0.3, { tipo: 'triangle', vol: 0.3, en: i * 0.28 })),
    desplome: () => { for (let i = 0; i < 4; i++) tono(932, 0.11, { tipo: 'triangle', vol: 0.26, en: i * 0.5 }); tono(420, 1.5, { tipo: 'triangle', vol: 0.22, en: 2, hasta: 130 }); for (let i = 0; i < 4; i++) { tono(660, 0.4, { vol: 0.16, en: 3.7 + i * 0.86 }); tono(880, 0.4, { vol: 0.16, en: 4.13 + i * 0.86 }); } for (let i = 0; i < 9; i++) ruido(0.1, { f: 300, vol: 0.28, en: 3.8 + i * 0.32 }); },
    // Un trombón que se desinfla y una marcha de broma, compuesta para el juego
    ataud: () => { tono(700, 1.7, { vol: 0.16, en: 0.5 }); [233, 220, 208].forEach((f, i) => tono(f, 0.34, { tipo: 'sawtooth', vol: 0.15, en: 2.3 + i * 0.38 })); tono(196, 1, { tipo: 'sawtooth', vol: 0.17, en: 3.44, hasta: 150 }); [[0, 196], [1, 196], [1.5, 233], [2, 220], [3, 196], [4, 147], [5, 175], [5.5, 165], [6, 196]].forEach(([c, f]) => { tono(f * 2, 0.26, { tipo: 'triangle', vol: 0.24, en: 4.5 + c * 0.36 }); tono(f / 2, 0.2, { tipo: 'triangle', vol: 0.3, en: 4.5 + c * 0.36 }); }); },
    operado: () => { ruido(0.3, { f: 500, vol: 0.4 }); for (let i = 0; i < 5; i++) { tono(1500 + (i % 2) * 300, 0.07, { tipo: 'square', vol: 0.07, en: 0.6 + i * 0.4 }); ruido(0.16, { f: 2400 - i * 200, vol: 0.3, en: 0.75 + i * 0.4 }); } tono(880, 0.5, { vol: 0.2, en: 2.8 }); [392, 349, 277].forEach((f, i) => tono(f, 0.34, { tipo: 'triangle', vol: 0.3, en: 3.5 + i * 0.16 })); },
    seLoLleva: () => { [349, 311, 262].forEach((f, i) => tono(f, 0.2, { tipo: 'triangle', vol: 0.32, en: i * 0.12 })); for (let i = 0; i < 8; i++) tono(120, 0.07, { vol: 0.4, en: 0.9 + i * 0.26, hasta: 70 }); ruido(0.22, { f: 260, vol: 1, en: 3.3 }); },
    plano: () => tono(700, 3.6, { vol: 0.2 })
};

/** Cada volumen, de 0 a 1. El interruptor general va aparte. */
export function volumen(deMusica, deEfectos, deVoces = 1) {
    volMusica = deMusica;
    volVoces = deVoces;
    volEfectos = deEfectos;
    if (golpes) golpes.gain.value = volEfectos;
    if (pista) pista.gain.value = 0.55 * volMusica;
}
export const vibracion = (si) => { vibra = si; };
const VIBRAR = { toque: 8, bien: [20, 40, 20], mal: 90, descarga: 200, pinchar: 25, desplome: [90, 60, 90], ataud: 180, operado: 120 };

export function efecto(nombre) {
    EFECTOS[nombre]?.();
    // Si aún no se ha tocado la pantalla, el navegador se queja
    if (vibra && VIBRAR[nombre] && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(VIBRAR[nombre]);
}

// ═══════════════════ Las voces ═══════════════════
// Una sílaba inventada por cada trocito de frase. La vocal es la del texto, así
// que cada frase suena distinta, pero no se entiende nada.

/** Las dos resonancias de la boca en cada vocal. Con ellas, una «a» suena a «a». */
const VOCALES = { a: [800, 1300], e: [500, 1900], i: [320, 2300], o: [480, 950], u: [350, 800] };

/** Cómo habla cada cual: la edad y el sexo ponen el tono; el nombre, lo suyo propio. */
export function timbre({ edad = 30, sexo = 'm', nombre = '' } = {}) {
    const propio = [...nombre].reduce((s, l) => (s * 31 + l.charCodeAt(0)) % 997, 7) / 997;    // de 0 a 1, siempre el mismo
    const base = edad < 13 ? 390 - edad * 8 : sexo === 'm' ? 225 : 125;
    const mayor = edad > 64;
    return {
        tono: base * (0.88 + propio * 0.24) * (mayor ? (sexo === 'm' ? 0.88 : 1.1) : 1),
        boca: edad < 13 ? 1.28 : sexo === 'm' ? 1.12 : 0.96,
        silaba: (mayor ? 0.135 : edad < 13 ? 0.095 : 0.11) * (0.93 + propio * 0.14),
        tiembla: mayor ? 0.035 : 0.008
    };
}

/** Las sílabas de una frase: { vocal, pausa, sube }. Como mucho, `tope`. */
export function silabas(texto, tope = 26) {
    const l = [];
    for (const frase of texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[^.,;:!?…]+[.,;:!?…]*/g) || []) {
        const vocales = frase.match(/[aeiou]+/g) || [];
        vocales.forEach((v, i) => l.push({ vocal: v[0], fuerte: frase.includes('!'), sube: frase.includes('?') && i >= vocales.length - 2, pausa: i === vocales.length - 1 }));
        if (l.length >= tope) break;
    }
    return l.slice(0, tope);
}

let hablando = null;
/** Corta a quien esté hablando. */
export function callar() {
    if (!hablando || !ctx) return;
    hablando.gain.cancelScheduledValues(ctx.currentTime);
    hablando.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
    hablando = null;
}

/**
 * Dice una frase en «mimimi». `animo`: 'enfado' va deprisa y fuerte, 'flojo'
 * despacio y bajito, 'susto' agudo. Devuelve lo que dura, en segundos.
 */
export function voz(texto, quien, animo = '') {
    callar();
    const l = silabas(texto), t = timbre(quien);
    const prisa = { enfado: 0.8, flojo: 1.45, susto: 0.75 }[animo] || 1, alto = { enfado: 1.12, flojo: 0.88, susto: 1.35 }[animo] || 1;
    const paso = t.silaba * prisa;
    const dura = l.reduce((s, x) => s + paso * (x.pausa ? 2.1 : 1), 0);
    if (!ctx || !activo || !volVoces || ctx.state !== 'running') return dura;

    const mia = hablando = ctx.createGain();
    mia.gain.value = volVoces * ({ enfado: 1.25, flojo: 0.6 }[animo] || 0.95);
    mia.connect(salida);
    let en = ctx.currentTime + 0.03;
    l.forEach((x, i) => {
        const f = t.tono * alto * (1 + Math.sin(i * 2.3) * 0.07 + (x.sube ? 0.22 : x.pausa ? -0.1 : 0) + (x.fuerte ? 0.06 : 0));
        unaSilaba(mia, en, paso * (x.pausa ? 1.5 : 0.96), f, VOCALES[x.vocal].map((h) => h * t.boca), t.tiembla);
        en += paso * (x.pausa ? 2.1 : 1);
    });
    return dura;
}

/** «Mi», «ma», «mo»: la boca empieza cerrada y se abre. */
function unaSilaba(a, t, dur, f, [f1, f2], tiembla) {
    const o = ctx.createOscillator(), abre = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * 0.94, t);
    o.frequency.linearRampToValueAtTime(f * (1 + tiembla), t + dur * 0.4);
    o.frequency.linearRampToValueAtTime(f * (0.97 - tiembla), t + dur);
    abre.type = 'lowpass';
    abre.frequency.setValueAtTime(280, t);
    abre.frequency.exponentialRampToValueAtTime(3200, t + dur * 0.4);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9, t + dur * 0.28);
    g.gain.setValueAtTime(0.9, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(abre);
    for (const [h, q, v] of [[f1, 5, 1], [f2, 8, 0.55]]) {
        const b = ctx.createBiquadFilter(), n = ctx.createGain();
        b.type = 'bandpass'; b.frequency.value = h; b.Q.value = q; n.gain.value = v;
        abre.connect(b).connect(n).connect(g);
    }
    g.connect(a);
    o.start(t); o.stop(t + dur + 0.02);
}

// ═══════════════════ La música de la portada ═══════════════════
// Un bucle tranquilo de cuatro compases, compuesto para el juego.

const nota = (n) => 440 * 2 ** ((n - 69) / 12);
const CORCHEA = 0.3;
const COMPASES = [
    { bajo: 43, acorde: [59, 62, 66, 69], canto: [74, null, 78, null, 81, null, 78, null] },
    { bajo: 40, acorde: [55, 59, 62, 66], canto: [null, 76, null, 74, null, null, 71, null] },
    { bajo: 45, acorde: [55, 60, 64, 71], canto: [72, null, 76, null, 79, null, null, 78] },
    { bajo: 38, acorde: [54, 60, 64, 69], canto: [null, 76, null, null, 74, null, null, null] }
];

function tocarCompas(c, en, a) {
    tono(nota(c.bajo), 0.9, { vol: 0.3, en, a });
    tono(nota(c.bajo + 7), 0.6, { vol: 0.2, en: en + CORCHEA * 5, a });
    for (const t of [1, 4, 6]) for (const n of c.acorde) tono(nota(n), t === 1 ? 0.8 : 0.4, { vol: 0.055, en: en + t * CORCHEA, a });
    c.canto.forEach((n, i) => {
        if (n === null) return;
        tono(nota(n), 0.6, { vol: 0.13, en: en + i * CORCHEA, a });
        tono(nota(n + 12), 0.15, { vol: 0.03, en: en + i * CORCHEA, a });
    });
}

/** Pone o quita la música. Si aún no se ha tocado la pantalla, empezará al tocarla. */
export function musica(si) {
    quiereMusica = si;
    if (!ctx) return;
    if (si && activo && !pista) {
        const mia = pista = ctx.createGain();
        mia.gain.value = 0.55 * volMusica;
        mia.connect(salida);
        let n = 0, cuando = ctx.currentTime + 0.1;
        const seguir = () => {
            while (cuando < ctx.currentTime + 1.5) {
                tocarCompas(COMPASES[n++ % COMPASES.length], Math.max(0, cuando - ctx.currentTime), mia);
                cuando += CORCHEA * 8;
            }
        };
        seguir();
        turno = setInterval(seguir, 500);
    } else if ((!si || !activo) && pista) {
        clearInterval(turno);
        pista.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
        pista = null;
    }
}
