/**
 * Una caja de música. Las dos canciones son tradicionales y sin derechos:
 * «Jingle Bells» (J. Pierpont, 1857) y «Noche de paz» (F. X. Gruber, 1818).
 * El arreglo está hecho para esta página: [nota MIDI, cuánto dura].
 */
const JINGLE = { paso: 0.2, notas: [[76, 2], [76, 2], [76, 4], [76, 2], [76, 2], [76, 4], [76, 2], [79, 2], [72, 3], [74, 1], [76, 8]], bajo: [[48, 8], [48, 8], [48, 8], [55, 8]] };
const NOCHE = {
    paso: 0.3,
    notas: [[67, 3], [69, 1], [67, 2], [64, 6], [67, 3], [69, 1], [67, 2], [64, 6], [74, 4], [74, 2], [71, 6], [72, 4], [72, 2], [67, 6],
        [69, 4], [69, 2], [72, 3], [71, 1], [69, 2], [67, 3], [69, 1], [67, 2], [64, 6], [69, 4], [69, 2], [72, 3], [71, 1], [69, 2], [67, 3], [69, 1], [67, 2], [64, 6],
        [74, 4], [74, 2], [77, 3], [74, 1], [71, 2], [72, 6], [76, 6], [72, 2], [67, 2], [64, 2], [67, 3], [65, 1], [62, 2], [60, 12]],
    // Un acorde por compás, deshecho en tres notas
    acordes: ['C', 'C', 'C', 'C', 'G', 'G', 'C', 'C', 'F', 'F', 'C', 'C', 'F', 'F', 'C', 'C', 'G', 'G', 'C', 'C', 'C', 'G', 'C', 'C']
};
const ACORDE = { C: [48, 55, 64], F: [53, 57, 60], G: [43, 55, 59] };

export function caja() {
    let ctx = null, sale = null, activa = true, vez = 0;
    const hz = (m) => 440 * 2 ** ((m - 69) / 12);

    function despertar() {
        if (!ctx) {
            const C = window.AudioContext || window.webkitAudioContext;
            if (!C) return;
            ctx = new C();
            sale = ctx.createGain();
            sale.gain.value = activa ? 0.5 : 0;
            sale.connect(ctx.destination);
        }
        ctx.resume();
    }
    /** Una lengüeta de metal: la nota y dos armónicos que se apagan antes. */
    function nota(m, cuando, fuerza = 0.2, dura = 1.6) {
        for (const [k, v, d] of [[1, 1, 1], [2, 0.35, 0.6], [4.02, 0.12, 0.25]]) {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.frequency.value = hz(m) * k;
            g.gain.setValueAtTime(0, cuando);
            g.gain.linearRampToValueAtTime(fuerza * v, cuando + 0.006);
            g.gain.exponentialRampToValueAtTime(0.0001, cuando + dura * d);
            o.connect(g).connect(sale);
            o.start(cuando);
            o.stop(cuando + dura * d + 0.05);
        }
    }
    function abrir() {
        if (!ctx) return;
        let t = ctx.currentTime + 0.1;
        for (const [m, d] of JINGLE.notas) { nota(m, t, 0.22, 1.1); t += d * JINGLE.paso * 0.62; }
        t = ctx.currentTime + 0.1;
        for (const [m, d] of JINGLE.bajo) { nota(m, t, 0.14, 1.4); t += d * JINGLE.paso * 0.62; }
    }
    /** Suena entera y vuelve a empezar, dejando un hueco. */
    function fondo() {
        if (!ctx) return;
        const esta = ++vez, empieza = ctx.currentTime + 4.2;
        let t = empieza;
        for (const [m, d] of NOCHE.notas) { nota(m + 12, t, 0.1, 2.2); t += d * NOCHE.paso; }
        NOCHE.acordes.forEach((a, i) => ACORDE[a].forEach((m, j) => nota(m, empieza + (i * 6 + j * 2) * NOCHE.paso, 0.07, 2)));
        const otra = () => { if (esta !== vez) return; if (ctx.currentTime > t) fondo(); else setTimeout(otra, 1000); };
        setTimeout(otra, 1000);
    }
    return {
        despertar, abrir, fondo,
        no() { if (ctx) { nota(52, ctx.currentTime, 0.2, 0.3); nota(46, ctx.currentTime + 0.14, 0.2, 0.4); } },
        suena: () => activa,
        // Se calla un rato (mientras suena el vídeo) sin cambiar el botón
        bajar(si) { if (sale && activa) sale.gain.setTargetAtTime(si ? 0 : 0.5, ctx.currentTime, 0.25); },
        alternar() { activa = !activa; if (sale) sale.gain.setTargetAtTime(activa ? 0.5 : 0, ctx.currentTime, 0.05); return activa; },
        dormir(si) { if (ctx) si ? ctx.suspend() : ctx.resume(); }
    };
}
