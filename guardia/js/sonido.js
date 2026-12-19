/**
 * Efectos y monitor, sintetizados con WebAudio: no hay ficheros que bajar.
 * Las voces de los pacientes irán aparte, grabadas.
 *
 * El navegador no deja sonar nada hasta el primer toque, así que `despertar`
 * se llama desde el botón de empezar.
 */

let ctx = null, salida = null, golpes = null;
let volMusica = 1, volEfectos = 1, vibra = true;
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
    plano: () => tono(700, 3.6, { vol: 0.2 })
};

/** Cada volumen, de 0 a 1. El interruptor general va aparte. */
export function volumen(deMusica, deEfectos) {
    volMusica = deMusica;
    volEfectos = deEfectos;
    if (golpes) golpes.gain.value = volEfectos;
    if (pista) pista.gain.value = 0.55 * volMusica;
}
export const vibracion = (si) => { vibra = si; };
const VIBRAR = { toque: 8, bien: [20, 40, 20], mal: 90, descarga: 200, pinchar: 25 };

export function efecto(nombre) {
    EFECTOS[nombre]?.();
    // Si aún no se ha tocado la pantalla, el navegador se queja
    if (vibra && VIBRAR[nombre] && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(VIBRAR[nombre]);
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
