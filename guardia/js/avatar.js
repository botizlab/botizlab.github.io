/**
 * Los pacientes, dibujados por piezas.
 *
 * Cada uno es un puñado de datos (edad, complexión, piel, pelo…) y de ahí sale
 * un SVG. Así caben cientos de pacientes distintos sin descargar una imagen, y
 * el mismo dibujo puede ponerse azul, sudar o llevar una mascarilla.
 *
 * No llevan contorno negro: el volumen lo dan unos degradados comunes (#vol-…)
 * que están una sola vez en index.html y se pintan encima de cada color.
 *
 * Lienzo fijo de 320 × 400. Las escenas colocan el fonendo o la aguja encima
 * con esas mismas coordenadas, así que no se puede cambiar a la ligera.
 */

const TINTA = '#33505f';
/** Contorno suave. Un atributo repetido no vale: el navegador se queda el primero. */
export const tr = (g = 4) => `stroke="${TINTA}" stroke-opacity=".45" stroke-width="${+(g * 0.6).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round"`;
/** Una pieza con volumen: el color y, encima, la luz. */
export const bulto = (d, color, luz = 'vol-bola') => `<path d="${d}" fill="${color}"/><path d="${d}" fill="url(#${luz})"/>`;
const PIELES = ['#fbe0cf', '#f3c9a9', '#e5b088', '#c98d62', '#96613f', '#633d28'];

const canal = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
/** Mezcla dos colores: t = 0 es el primero, t = 1 el segundo. */
export function mezclar(a, b, t) {
    return '#' + [0, 1, 2].map((i) =>
        Math.round(canal(a, i) + (canal(b, i) - canal(a, i)) * t).toString(16).padStart(2, '0')).join('');
}

export function colores(a, est = {}) {
    let piel = typeof a.piel === 'string' ? a.piel : PIELES[a.piel ?? 1];
    if (est.palidez) piel = mezclar(piel, '#eef0ea', est.palidez * 0.55);
    if (est.ictericia) piel = mezclar(piel, '#e8c83a', est.ictericia * 0.5);
    if (est.rubor) piel = mezclar(piel, '#ec6a5c', est.rubor * 0.4);
    if (est.cianosis) piel = mezclar(piel, '#8fa6cf', est.cianosis * 0.5);
    return {
        piel,
        sombra: mezclar(piel, '#5b2b2b', 0.2),
        labios: mezclar(mezclar(piel, '#c2473f', 0.5), '#5a62a8', est.cianosis || 0),
        pelo: a.pelo?.color || '#3a2a20',
        bata: a.medico?.bata || a.ropa?.color || a.bata || (a.sexo === 'm' ? '#a8d5e8' : '#b9dccb')
    };
}

const CUERPOS = {
    delgado: { hombro: 55, cara: 53, cuello: 16, barriga: 50 },
    medio: { hombro: 61, cara: 57, cuello: 19, barriga: 60 },
    robusto: { hombro: 76, cara: 63, cuello: 24, barriga: 84 },
    musculoso: { hombro: 78, cara: 57, cuello: 25, barriga: 62 }
};
/** La cabeza va grande, como en un muñeco, y la de los niños más. Crece desde el cuello. */
const agrandar = (nino) => `transform="translate(160 190) scale(${nino ? 1.28 : 1.18}) translate(-160 -190)"`;
/** Coloca una pieza sobre la cabeza: una mascarilla que baja, por ejemplo. */
export const enCabeza = (a, html) => {
    const nino = a.edad < 13;
    return `<g ${nino ? encoger(a) : ''}><g ${agrandar(nino)}>${html}</g></g>`;
};
const encoge = (edad) => (edad < 5 ? 0.72 : 0.84);
/** Lo alto que es alguien al lado de un hombre adulto, descontando lo que ya encoge el dibujo. */
export function alto({ edad, sexo }) {
    const talla = edad < 3 ? 0.58 : edad < 5 ? 0.64 : edad < 7 ? 0.7 : edad < 9 ? 0.77 : edad < 11 ? 0.83 : edad < 13 ? 0.89 : edad < 15 ? 0.93 : (sexo === 'm' ? 0.94 : 1) - (edad > 74 ? 0.03 : 0);
    // La cabeza infantil va más agrandada: de ahí el 1,037
    return Math.min(1, edad < 13 ? talla / (encoge(edad) * 1.037) : talla);
}
const encoger = (a) => `transform="translate(160 400) scale(${encoge(a.edad)}) translate(-160 -400)"`;
/** Dónde queda el brazo por el que se pincha. */
export const brazoX = (a) => 160 + (CUERPOS[a.complexion] || CUERPOS.medio).hombro + 18;

/** El pelo, en dos capas: lo que va detrás de la cabeza y lo que va delante. */
function pelo(estilo, w, c) {
    const L = 160 - w, R = 160 + w;
    const t = `fill="${c}"`;
    const casco = `<path ${t} d="M${L - 3} 120C${L - 8} 62 ${L + 22} 50 160 50S${R + 8} 62 ${R + 3} 120C${R - 5} 98 ${R - 14} 88 176 86C150 84 ${L + 14} 92 ${L - 3} 120Z"/>`;
    const raya = `<path ${t} d="M${L - 3} 122C${L - 9} 60 ${L + 24} 48 162 48S${R + 9} 62 ${R + 3} 122C${R - 4} 100 ${R - 18} 92 182 76C164 94 ${L + 12} 92 ${L - 3} 122Z"/>`;
    const E = {
        corto: { delante: casco },
        raya: { delante: raya },
        revuelto: { delante: `<path ${t} d="M${L - 4} 116L${L - 12} 92L${L} 88L${L - 4} 66L${L + 16} 68L${L + 22} 46L${L + 42} 56L162 38L174 54L${R - 8} 44L${R - 4} 64L${R + 12} 68L${R + 4} 86L${R + 12} 100L${R + 3} 116C${R - 4} 98 ${R - 14} 92 184 90L172 82L156 94L142 82L128 94C${L + 8} 96 ${L} 104 ${L - 4} 116Z"/>` },
        rapado: { delante: `<path d="M${L} 108C${L - 2} 66 ${L + 24} 56 160 56S${R + 2} 66 ${R} 108C${R - 10} 86 ${R - 20} 80 160 80S${L + 10} 86 ${L} 108Z" fill="${c}" opacity=".55"/>` },
        coronilla: { delante: `<path ${t} d="M${L - 3} 132C${L - 12} 108 ${L - 6} 92 ${L + 6} 92C${L + 2} 106 ${L + 2} 118 ${L + 1} 132Z"/><path ${t} d="M${R + 3} 132C${R + 12} 108 ${R + 6} 92 ${R - 6} 92C${R - 2} 106 ${R - 2} 118 ${R - 1} 132Z"/>` },
        calvo: {},
        rizado: { delante: rizos(w, t, 86), detras: '' },
        afro: { detras: `<ellipse ${t} cx="160" cy="96" rx="${w + 34}" ry="66"/>`, delante: rizos(w, t, 82) },
        melena: { detras: `<path ${t} d="M${L - 8} 100C${L - 22} 170 ${L - 18} 210 ${L - 10} 222H${R + 10}C${R + 18} 210 ${R + 22} 170 ${R + 8} 100Z"/>`, delante: raya },
        largo: { detras: `<path ${t} d="M${L - 8} 100C${L - 26} 190 ${L - 22} 250 ${L - 20} 272C${L} 280 ${L + 12} 260 ${L + 14} 230H${R - 14}C${R - 12} 260 ${R} 280 ${R + 20} 272C${R + 22} 250 ${R + 26} 190 ${R + 8} 100Z"/>`, delante: casco },
        flequillo: { detras: `<path ${t} d="M${L - 8} 100C${L - 18} 160 ${L - 14} 186 ${L - 8} 196H${R + 8}C${R + 14} 186 ${R + 18} 160 ${R + 8} 100Z"/>`, delante: `<path ${t} d="M${L - 4} 132C${L - 10} 60 ${L + 22} 48 160 48S${R + 10} 60 ${R + 4} 132L${R - 6} 102H${L + 6}Z"/>` },
        // Flequillo corto hacia delante, con las orejas a la vista
        tazon: { delante: `<path ${t} d="M${L - 4} 122C${L - 14} 60 ${L + 18} 40 160 40S${R + 14} 60 ${R + 4} 122C${R - 1} 116 ${R - 4} 110 ${R - 5} 103L${R - 14} 106L${R - 22} 98L${R - 32} 105L164 98L152 106L${L + 26} 98L${L + 16} 106L${L + 6} 102C${L + 4} 110 ${L + 1} 116 ${L - 4} 122Z"/>${brillo(L + 18, 62, R - 20)}` },
        degradado: { delante: `<path d="M${L - 2} 124C${L - 8} 84 ${L} 72 ${L + 12} 66L${L + 8} 100ZM${R + 2} 124C${R + 8} 84 ${R} 72 ${R - 12} 66L${R - 8} 100Z" fill="${c}" opacity=".6"/><path ${t} d="M${L} 98C${L - 8} 58 ${L + 20} 41 160 41S${R + 8} 58 ${R} 98L${R - 8} 92L${R - 18} 97L${R - 30} 90L160 97L${L + 30} 90L${L + 18} 97L${L + 8} 92Z"/>${brillo(L + 18, 60, R - 24)}` },
        ladeado: { delante: `<path ${t} d="M${L - 3} 120C${L - 12} 72 ${L + 4} 46 ${L + 34} 42C${R - 20} 34 ${R + 12} 54 ${R + 3} 120C${R - 1} 106 ${R - 6} 92 ${R - 14} 84C${R - 34} 96 ${L + 40} 88 ${L + 20} 100L${L + 12} 92C${L + 4} 98 ${L} 108 ${L - 3} 120Z"/>${brillo(L + 24, 60, R - 22)}` },
        ondulado: { delante: `<path ${t} d="M${L - 3} 120C${L - 14} 96 ${L - 10} 66 ${L + 10} 56C${L + 18} 40 ${L + 40} 42 156 44C168 32 ${R - 10} 38 ${R - 4} 56C${R + 12} 64 ${R + 12} 92 ${R + 3} 120C${R} 104 ${R - 4} 98 ${R - 10} 92C${R - 16} 102 ${R - 28} 100 ${R - 32} 90C${R - 40} 102 152 100 148 90C142 100 ${L + 20} 102 ${L + 16} 92C${L + 8} 96 ${L + 1} 106 ${L - 3} 120Z"/>${brillo(L + 20, 62, R - 22)}` },
        alborotado: { delante: `<path ${t} d="M${L - 4} 122C${L - 16} 104 ${L - 16} 84 ${L - 8} 74C${L - 10} 58 ${L + 8} 50 ${L + 18} 50C${L + 24} 36 ${L + 46} 38 ${L + 50} 42C168 30 ${R - 18} 36 ${R - 14} 46C${R + 4} 44 ${R + 12} 62 ${R + 6} 72C${R + 18} 86 ${R + 12} 108 ${R + 4} 122L${R - 5} 100L${R - 14} 110L${R - 20} 98L${R - 34} 110L166 100L154 110L146 98L${L + 24} 109L${L + 16} 99L${L + 8} 108L${L + 4} 102Z"/>${brillo(L + 16, 64, R - 22)}` },
        // Liso con raya en medio: cae por delante de los hombros
        liso: {
            detras: `<path ${t} d="M${L - 6} 96C${L - 26} 180 ${L - 26} 250 ${L - 20} 290H${R + 20}C${R + 26} 250 ${R + 26} 180 ${R + 6} 96Z"/>`,
            delante: `<path ${t} d="M160 47C${L + 4} 44 ${L - 14} 78 ${L - 14} 128C${L - 18} 190 ${L - 22} 250 ${L - 16} 288C${L - 2} 284 ${L + 8} 240 ${L + 5} 190C${L + 4} 160 ${L - 2} 134 ${L + 6} 112C${L + 14} 90 ${L + 30} 78 160 60C${R - 30} 78 ${R - 14} 90 ${R - 6} 112C${R + 2} 134 ${R - 4} 160 ${R - 5} 190C${R - 8} 240 ${R + 2} 284 ${R + 16} 288C${R + 22} 250 ${R + 18} 190 ${R + 14} 128C${R + 14} 78 ${R - 4} 44 160 47Z"/><path d="M${L - 4} 120Q${L - 10} 200 ${L - 8} 262M${R + 4} 120Q${R + 10} 200 ${R + 8} 262" stroke="#fff" stroke-opacity=".22" stroke-width="5" stroke-linecap="round" fill="none"/>`
        },
        mono: { detras: `<circle ${t} cx="160" cy="44" r="21"/>`, delante: casco },
        coleta: { detras: `<path ${t} d="M${R - 6} 74C${R + 40} 70 ${R + 42} 150 ${R + 22} 190C${R + 10} 160 ${R + 16} 120 ${R - 4} 106Z"/>`, delante: casco },
        trenzas: { detras: `<path ${t} d="M${L - 4} 130C${L - 22} 160 ${L - 18} 200 ${L - 12} 226C${L + 2} 210 ${L + 2} 170 ${L + 6} 140Z"/><path ${t} d="M${R + 4} 130C${R + 22} 160 ${R + 18} 200 ${R + 12} 226C${R - 2} 210 ${R - 2} 170 ${R - 6} 140Z"/>`, delante: raya },
        panuelo: {
            detras: `<path ${t} d="M${L - 12} 110C${L - 24} 180 ${L - 34} 214 ${L - 22} 236H${R + 22}C${R + 34} 214 ${R + 24} 180 ${R + 12} 110Z"/>`,
            delante: `<path ${t} fill-rule="evenodd" d="M${L - 12} 130C${L - 18} 54 ${L + 18} 42 160 42S${R + 18} 54 ${R + 12} 130C${R + 12} 180 ${R - 8} 204 160 206S${L - 12} 180 ${L - 12} 130ZM${L + 7} 124C${L + 5} 152 ${L + 18} 176 160 178S${R - 5} 152 ${R - 7} 124C${R - 8} 92 ${R - 22} 82 160 82S${L + 8} 92 ${L + 7} 124Z"/>`
        }
    };
    const luz = (s = '') => s + s.replaceAll(t, 'fill="url(#vol-pelo)"');
    const e = E[estilo] || E.corto;
    return { detras: luz(e.detras), delante: luz(e.delante) };
}

const brillo = (x1, y, x2) => `<path d="M${x1} ${y}Q160 ${y - 14} ${x2} ${y}" stroke="#fff" stroke-opacity=".2" stroke-width="5" stroke-linecap="round" fill="none"/>`;

function rizos(w, t, base) {
    let s = '';
    const n = 8;
    for (let i = 0; i <= n; i++) {
        const ang = Math.PI * (1 + i / n);
        s += `<circle ${t} cx="${(160 + Math.cos(ang) * (w - 1)).toFixed(1)}" cy="${(108 + Math.sin(ang) * 50).toFixed(1)}" r="18"/>`;
    }
    return s + `<path d="M${160 - w + 6} 100C${160 - w + 10} 62 ${160 + w - 10} 62 ${160 + w - 6} 100C${160 + w - 22} ${base} ${160 - w + 22} ${base} ${160 - w + 6} 100Z" ${t}/>`;
}

function barba(tipo, w, c) {
    const L = 160 - w, R = 160 + w;
    if (tipo === 'sombra') return `<path d="M${L + 1} 132C${L + 3} 168 ${L + 22} 187 160 187S${R - 3} 168 ${R - 1} 132C${R - 6} 152 ${R - 18} 154 ${R - 26} 149C${R - 34} 143 168 146 160 148S${L + 34} 143 ${L + 26} 149C${L + 18} 154 ${L + 6} 152 ${L + 1} 132Z" fill="${c}" opacity=".2"/>`;
    if (tipo === 'llena') return bulto(`M${L} 126C${L + 1} 170 ${L + 22} 190 160 190S${R - 1} 170 ${R} 126C${R - 8} 146 ${R - 20} 147 160 146S${L + 8} 146 ${L} 126Z`, c, 'vol-pelo');
    if (tipo === 'bigote') return bulto('M160 146C149 139 136 145 131 154C145 156 154 154 160 151C166 154 175 156 189 154C184 145 171 139 160 146Z', c, 'vol-pelo');
    if (tipo === 'perilla') return bulto('M144 166C146 184 153 190 160 190S174 184 176 166C166 170 154 170 144 166Z', c, 'vol-pelo');
    return '';
}

/** Los gorros. Van encima del pelo, con las medidas de la cabeza. */
const GORROS = {
    quirofano: (L, R, c) => `${bulto(`M${L - 8} 100C${L - 16} 48 ${L + 18} 32 160 32S${R + 16} 48 ${R + 8} 100C${R - 12} 82 ${R - 32} 76 160 76S${L + 12} 82 ${L - 8} 100Z`, c, 'vol-ropa')}<path d="M${L - 8} 100C${L + 12} 82 ${L + 32} 76 160 76S${R - 12} 82 ${R + 8} 100" fill="none" ${tr(5)}/>`,
    dibujos: (L, R, c) => GORROS.quirofano(L, R, c) + `<path d="M${L - 5} 92C${L - 12} 50 ${L + 20} 35 160 35S${R + 12} 50 ${R + 5} 92C${R - 14} 78 ${R - 32} 73 160 73S${L + 14} 78 ${L - 5} 92Z" fill="url(#est-corazones)"/>`,
    cinta: (L, R) => `<path d="M${L - 5} 108C${L - 2} 58 ${L + 24} 48 160 48S${R + 2} 58 ${R + 5} 108" fill="none" stroke="#e5548a" stroke-width="10" stroke-linecap="round"/><g transform="translate(${R - 14} 56) rotate(24)">${bulto('M0 0C-8 -16 -28 -18 -28 -2S-8 14 0 0C8 -16 28 -18 28 -2S8 14 0 0Z', '#e5548a')}<circle r="6" fill="#f58bb3" ${tr(3)}/></g>`,
    navidad: (L, R) => `${bulto(`M${L - 2} 84C${L + 6} 40 ${L + 40} 20 168 18C${R - 8} 16 ${R + 22} 40 ${R + 26} 84C${R + 14} 70 ${R + 6} 62 ${R - 4} 58L${R + 2} 84Z`, '#d8343c', 'vol-ropa')}<circle cx="${R + 27}" cy="92" r="14" fill="#fff"/><circle cx="${R + 27}" cy="92" r="14" fill="url(#vol-bola)"/>${bulto(`M${L - 4} 78C${L + 20} 62 ${R - 20} 62 ${R + 4} 78C${R + 14} 84 ${R + 10} 102 ${R - 2} 100C${R - 24} 86 ${L + 24} 86 ${L + 2} 100C${L - 10} 102 ${L - 14} 84 ${L - 4} 78Z`, '#ffffff', 'vol-ropa')}`,
    birrete: (L, R) => `${bulto(`M${L + 2} 92V62H${R - 2}V92C${R - 24} 78 ${L + 24} 78 ${L + 2} 92Z`, '#2c3a52', 'vol-ropa')}${bulto(`M160 24L${R + 22} 50L160 74L${L - 22} 50Z`, '#37496a', 'vol-ropa')}<path d="M160 49Q${R - 6} 46 ${R + 8} 58V84" fill="none" stroke="#ffc233" stroke-width="4" stroke-linecap="round"/><path d="M${R + 2} 82h12l2 20h-16z" fill="#ffc233"/>`,
    reno: (L, R) => {
        const cuerno = (x, d) => `<path d="M${x} 58C${x - 4 * d} 40 ${x + 10 * d} 34 ${x + 14 * d} 10M${x + 5 * d} 37C${x + 18 * d} 36 ${x + 26 * d} 30 ${x + 30 * d} 18M${x} 46C${x - 8 * d} 40 ${x - 10 * d} 32 ${x - 8 * d} 24" fill="none"`;
        const par = (color, ancho) => [[L + 28, -1], [R - 28, 1]].map(([x, d]) => `${cuerno(x, d)} stroke="${color}" stroke-width="${ancho}" stroke-linecap="round"/>`).join('');
        return `${par('#34444e', 13)}${par('#b07a4c', 8)}<path d="M${L - 5} 108C${L - 2} 58 ${L + 24} 48 160 48S${R + 2} 58 ${R + 5} 108" fill="none" stroke="#c9343a" stroke-width="10" stroke-linecap="round"/>`;
    },
    corona: (L, R) => {
        // Hojas que suben por los dos lados y casi se tocan arriba
        const hoja = (t, d) => { const g = Math.PI * (0.06 + t * 0.4), x = 160 + d * (R - 156) * Math.cos(g), y = 104 - 60 * Math.sin(g); return `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(d * (-20 - 62 * t)).toFixed(0)})" d="M0 9C-9 2 -8 -10 0 -17C8 -10 9 2 0 9Z" fill="#ffc233" stroke="#a87412" stroke-width="2.500" stroke-linejoin="round"/>`; };
        return [1, -1].flatMap((d) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => hoja(t, d))).join('');
    }
};
const CHAPAS = {
    tirita: '<g transform="rotate(-30)"><rect x="-14" y="-6" width="28" height="12" rx="6" fill="#f3b98d" stroke="#b9774a" stroke-width="1.500"/><rect x="-5" y="-6" width="10" height="12" fill="#fde3cd"/></g>',
    corazon: '<path d="M0 10C-18 -2 -10 -14 0 -5C10 -14 18 -2 0 10Z" fill="#e5383b"/>',
    estrella: '<path d="M0 -13l3.800 8 8.700 1.200-6.300 6 1.600 8.800L0 6.800-7.800 11l1.600-8.800-6.300-6L-3.800 -5z" fill="#ffc233"/>',
    huella: '<g fill="#8a5a3c"><ellipse cy="5" rx="8" ry="6.500"/><circle cx="-9" cy="-3" r="3.500"/><circle cx="-3.500" cy="-8" r="3.500"/><circle cx="3.500" cy="-8" r="3.500"/><circle cx="9" cy="-3" r="3.500"/></g>',
    copo: '<path d="M0 -12V12M-10.400 -6L10.400 6M-10.400 6L10.400 -6M-4 -10L0 -6L4 -10M-4 10L0 6L4 10" fill="none" stroke="#2fb9e6" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>'
};
const ESTAMPADOS = ['rayas', 'lunares', 'corazones', 'estrellas', 'tiritas', 'huesos', 'copos'];

const BOCA = '#93343a';

function cara(expr, c, a) {
    const grosor = a.cejas === 'gruesas' ? 8 : 5;
    const cejaC = a.edad > 68 ? '#c9ccd1' : mezclar(c.pelo, '#2a2320', 0.35);
    const linea = (color, g, d) => `<path d="${d}" stroke="${color}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    const ceja = (d1, d2) => linea(cejaC, grosor, d1 + d2);
    const iris = mezclar(a.ojos || '#6b4630', '#ffffff', 0.18);
    // Ojos grandes y ovalados, oscuros arriba y con el color asomando por abajo
    const ojo = (x) => `<g class="ojo"><ellipse cx="${x}" cy="125" rx="8" ry="10.5" fill="#241d1c"/><ellipse cx="${x}" cy="129" rx="6" ry="6" fill="${iris}"/><ellipse cx="${x}" cy="127" rx="3.4" ry="4.4" fill="#241d1c"/><circle cx="${x + 2.6}" cy="120.500" r="2.800" fill="#fff"/></g>`;
    const ojos = ojo(138) + ojo(182);
    const pestanas = a.sexo === 'm' && a.edad > 9 ? linea('#241d1c', 3, 'M131 119L124 114M189 119L196 114') : '';
    const curva = (d) => `<path class="boca" d="${d}" stroke="${BOCA}" stroke-width="4.500" stroke-linecap="round" fill="none"/>`;

    const E = {
        neutro: ceja('M127 106Q138 100 148 105', 'M172 105Q182 100 193 106') + ojos + curva('M147 162Q160 168 173 162'),
        alivio: ceja('M127 103Q138 96 148 102', 'M172 102Q182 96 193 103') + ojos
            + `<g class="boca"><path d="M141 157Q160 163 179 157Q176 177 160 177T141 157Z" fill="${BOCA}"/><path d="M143 158Q160 164 177 158L175 164Q160 168 145 164Z" fill="#fff"/></g>`,
        dolor: ceja('M127 111Q138 106 149 100', 'M171 100Q182 106 193 111') + linea('#241d1c', 5, 'M129 119L146 126L130 133M191 119L174 126L190 133')
            + `<path class="boca" d="M143 162Q151 155 160 162T177 162" stroke="${BOCA}" stroke-width="4.500" stroke-linecap="round" fill="none"/>`,
        miedo: ceja('M127 110Q138 101 149 99', 'M171 99Q182 101 193 110') + ojos
            + `<ellipse class="boca" cx="160" cy="165" rx="9" ry="7.500" fill="${BOCA}"/>`,
        enfado: ceja('M127 100Q138 103 150 111', 'M170 111Q182 103 193 100') + ojos
            + `<path class="boca" d="M146 167Q160 156 174 167" stroke="${BOCA}" stroke-width="4.500" stroke-linecap="round" fill="none"/>`,
        grave: ceja('M127 111Q138 107 149 103', 'M171 103Q182 107 193 111') + ojos
            + `<path d="M127 125Q128 112 138 112T149 125ZM171 125Q172 112 182 112T193 125Z" fill="${c.sombra}"/>`
            + `<ellipse class="boca" cx="160" cy="165" rx="10" ry="9" fill="#6b2a38"/>`,
        // Los ojos se van cerrando
        sueno: ceja('M127 110Q138 106 149 106', 'M171 106Q182 106 193 110') + ojos
            + `<path d="M126 130Q127 112 138 112T150 130ZM170 130Q171 112 182 112T194 130Z" fill="${c.piel}"/>` + linea('#241d1c', 4, 'M127 130H149M171 130H193')
            + `<ellipse class="boca" cx="160" cy="166" rx="7" ry="6" fill="#6b2a38"/>`,
        equis: ceja('M127 103Q138 98 148 102', 'M172 102Q182 98 193 103') + linea('#241d1c', 6, 'M129 116L147 134M147 116L129 134M173 116L191 134M191 116L173 134')
            + `<path class="boca" d="M144 160H176" stroke="${BOCA}" stroke-width="4.500" stroke-linecap="round"/><path d="M160 161H173V171Q173 178 166.500 178T160 171Z" fill="#f08a94" stroke="${BOCA}" stroke-width="2.500"/>`,
        // Quien acompaña, al ver lo que ha pasado
        panico: ceja('M127 109Q138 98 149 95', 'M171 95Q182 98 193 109') + `<g fill="#fff" stroke="#241d1c" stroke-width="3"><circle cx="138" cy="125" r="12"/><circle cx="182" cy="125" r="12"/></g><circle cx="138" cy="125" r="4" fill="#241d1c"/><circle cx="182" cy="125" r="4" fill="#241d1c"/>`
            + `<g class="lagrimas" fill="#6fcdf2" stroke="#fff" stroke-width="1.500"><path d="M130 140q-8 13 0 18q8-5 0-18Z"/><path d="M190 140q-8 13 0 18q8-5 0-18Z"/></g><path class="boca" d="M146 178Q146 154 160 154T174 178Z" fill="#6b2a38"/>`,
        furia: ceja('M125 97Q138 103 151 113', 'M169 113Q182 103 195 97') + ojos
            + `<path class="boca" d="M143 174Q144 157 160 157T177 174Z" fill="#6b2a38"/><path d="M147 163Q160 159 173 163" stroke="#fff" stroke-width="4.500" stroke-linecap="round" fill="none"/><g stroke="#e5383b" stroke-width="5" stroke-linecap="round"><path d="M204 70l10 8M218 62l-3 12M214 86l10-4"/></g>`,
        dormido: ceja('M127 108Q138 104 148 107', 'M172 107Q182 104 193 108') + linea('#241d1c', 5, 'M128 125Q138 133 148 125M172 125Q182 133 192 125')
            + curva('M151 163Q160 167 169 163')
    };
    return (['neutro', 'alivio', 'miedo'].includes(expr) ? pestanas : '') + (E[expr] || E.neutro)
        + linea(c.sombra, 4.5, 'M153 143Q160 150 167 143');
}

/**
 * Dibuja al paciente de cintura para arriba, sentado en la camilla.
 * `est` es lo que le pasa ahora; `a` es quién es.
 */
export function avatar(a, est = {}, opciones = {}) {
    const g = CUERPOS[a.complexion] || CUERPOS.medio;
    const w = g.cara, s = g.hombro;
    const c = colores(a, est);
    const nino = a.edad < 13;
    const trazo = tr(3);
    const p = pelo(a.pelo?.estilo || 'corto', w, c.pelo);

    const torso = `M${160 - s} 244C${160 - s} 210 ${160 - s * 0.6} 202 ${160 - g.cuello - 4} 194H${160 + g.cuello + 4}C${160 + s * 0.6} 202 ${160 + s} 210 ${160 + s} 244`
        + `C${160 + s} 290 ${160 + g.barriga} 320 ${160 + g.barriga + 4} 410H${160 - g.barriga - 4}C${160 - g.barriga} 320 ${160 - s} 290 ${160 - s} 244Z`;
    const brazo = (lado) => {
        const x = 160 + lado * (s - 11), f = 160 + lado * (s + 20);
        const d = `M${x} 220C${x + lado * 20} 226 ${f - lado * 2} 280 ${f} 350`;
        const manga = a.medico ? `M${x} 220C${x + lado * 20} 226 ${f - lado * 3} 270 ${f - lado} 328` : `M${x} 220C${x + lado * 14} 224 ${x + lado * 19} 242 ${x + lado * 22} 258`;
        const tira = (d, color, g, extra = '') => `<path d="${d}" stroke="${color}" stroke-width="${g}" stroke-linecap="round" fill="none" ${extra}/>`;
        return tira(d, mezclar(c.piel, '#5b2b2b', 0.12), 23) + tira(d, c.piel, 15)
            + `<circle cx="${f}" cy="358" r="18" fill="${c.piel}"/><circle cx="${f}" cy="358" r="18" fill="url(#vol-cara)"/>`
            + tira(manga, mezclar(c.bata, '#33505f', 0.2), 30) + tira(manga, c.bata, 24) + tira(manga, '#fff', 6, 'opacity=".3"');
    };
    const lunares = [[-30, 250], [4, 238], [32, 258], [-12, 280], [22, 296], [-36, 304], [40, 322], [-8, 322]]
        .map(([x, y]) => `<circle cx="${160 + x * (s / 72)}" cy="${y}" r="3.2"/>`).join('');

    const m = a.medico;
    // El gorro va con el uniforme o, sin él, suelto (el de Navidad, por ejemplo)
    const cual = m ? m.gorro : a.gorro;
    const gorro = Object.hasOwn(GORROS, cual || '') ? GORROS[cual](160 - w, 160 + w, m?.pijama) : '';
    const chapa = m && Object.hasOwn(CHAPAS, m.pin || '') ? `<g transform="translate(${(160 - s * 0.62 - 6).toFixed(1)} 268)">${CHAPAS[m.pin]}</g>` : '';
    const estampado = m && ESTAMPADOS.includes(m.estampado) ? `<path d="M${160 - g.cuello - 5} 194L140 296L136 410H184L180 296L${160 + g.cuello + 5} 194Z" fill="url(#est-${m.estampado})"/>` : '';
    // De paciente, la bata del hospital; de médico, pijama, bata blanca y fonendo
    const k = g.cuello + 5;
    const ropa = m
        ? `${bulto(`M${160 - k} 194L140 296L136 410H184L180 296L${160 + k} 194Z`, m.pijama, 'vol-ropa')}${estampado}
           <path d="M${160 - k} 194L${160 - k - 16} 214L${160 - k - 4} 226L140 296L136 410M${160 + k} 194L${160 + k + 16} 214L${160 + k + 4} 226L180 296L184 410" fill="none" ${tr(5)}/>
           <path d="M${160 + s * 0.3 + 12} 300h24v20h-24z" fill="none" ${tr(4)}/><path d="M${160 + s * 0.3 + 18} 302v-12M${160 + s * 0.3 + 26} 302v-9" stroke="#1ba9dc" stroke-width="4" stroke-linecap="round"/>${chapa}`
        : a.ropa ? (a.ropa.texto ? `<text x="160" y="302" text-anchor="middle" font-size="46" font-weight="800" fill="${a.ropa.tinta || '#fff'}" font-family="inherit">${a.ropa.texto}</text>` : '')
            : `<g fill="#fff" opacity=".75">${lunares}</g>`;
    const tubos = `M${160 - k} 192C${160 - k - 6} 250 136 262 136 286M${160 + k} 192C${160 + k + 6} 244 182 250 182 268`;
    const fonendo = m
        ? `<g fill="none" stroke-linecap="round"><path d="${tubos}" stroke="${mezclar(m.fonendo || '#e5383b', '#33505f', 0.35)}" stroke-width="7.500"/><path d="${tubos}" stroke="${m.fonendo || '#e5383b'}" stroke-width="4.500"/></g><circle cx="136" cy="292" r="11" fill="#dfe7ea" ${tr(4)}/><circle cx="136" cy="292" r="11" fill="url(#vol-bola)"/>` : '';
    const pendiente = a.pendiente ? `<circle cx="${160 + w + 4}" cy="146" r="5.5" fill="none" ${tr(6)}/><circle cx="${160 + w + 4}" cy="146" r="5.5" fill="none" stroke="#f4f8fa" stroke-width="3"/>` : '';
    const ganglios = est.ganglios ? `<g fill="${mezclar(c.piel, '#ec6a5c', 0.35)}" ${tr(2.5)}><ellipse cx="${160 - g.cuello + 1}" cy="184" rx="6" ry="8"/><ellipse cx="${160 + g.cuello - 1}" cy="184" rx="6" ry="8"/></g>` : '';

    const arrugas = a.edad >= 60
        ? `<g stroke="${c.sombra}" stroke-width="2.5" stroke-linecap="round" fill="none"><path d="M140 92Q160 88 180 92M144 85Q160 82 176 85M${160 - w + 8} 132L${160 - w + 15} 135M${160 + w - 8} 132L${160 + w - 15} 135M138 146Q134 154 138 162M182 146Q186 154 182 162"/></g>` : '';
    const mofletes = nino || a.sexo === 'm' || a.complexion === 'robusto'
        ? `<circle cx="${160 - w + 16}" cy="150" r="10" fill="#ec6a5c" opacity=".26"/><circle cx="${160 + w - 16}" cy="150" r="10" fill="#ec6a5c" opacity=".26"/>` : '';
    const gafas = a.gafas
        ? `<g fill="#fff" fill-opacity=".2" stroke="#37454e" stroke-width="4"><rect x="119" y="108" width="37" height="33" rx="15"/><rect x="164" y="108" width="37" height="33" rx="15"/><path d="M156 122Q160 119 164 122M119 120L${160 - w} 116M201 120L${160 + w} 116" fill="none"/></g>` : '';
    const sudor = est.sudor
        ? `<g class="sudor" fill="#6fcdf2" stroke="#fff" stroke-width="1.500"><path d="M${160 - w + 6} 92q-6 10 0 13q6-3 0-13Z"/><path d="M${160 + w - 8} 100q-6 10 0 13q6-3 0-13Z"/><path d="M174 78q-5 9 0 12q5-3 0-12Z"/></g>` : '';
    const sarpullido = est.sarpullido
        ? `<g fill="#d9483b" opacity=".65">${[[132, 142], [140, 150], [186, 144], [178, 152], [148, 98], [172, 100], [152, 188], [168, 192]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + (i % 3)}"/>`).join('')}</g>` : '';
    const yugular = est.yugular
        ? `<path d="M${160 - g.cuello + 4} 176Q${160 - g.cuello + 9} 186 ${160 - g.cuello + 3} 197M${160 + g.cuello - 4} 176Q${160 + g.cuello - 9} 186 ${160 + g.cuello - 3} 197" stroke="#5d6fb0" stroke-width="4.5" stroke-linecap="round" fill="none"/>` : '';
    const tripa = a.embarazo
        ? `<ellipse cx="160" cy="352" rx="${s * 0.86}" ry="56" fill="${c.bata}" ${trazo}/><ellipse cx="160" cy="352" rx="${s * 0.86}" ry="56" fill="url(#vol-ropa)"/>` : '';
    const mascarilla = est.mascarilla ? piezaMascarilla() : '';
    const via = est.via ? piezaVia(160 + s) : '';
    const PUNTO = { d2: [126, 226], d5: [107, 276], i2: [194, 226], i5: [213, 276] };
    const aguja = est.aguja ? piezaAguja(...PUNTO[est.aguja]) : '';
    const drenaje = est.drenaje ? piezaDrenaje(...PUNTO[est.drenaje]) : '';

    const oreja = (x) => `<ellipse cx="${x}" cy="130" rx="10" ry="13" fill="${c.piel}"/><ellipse cx="${x}" cy="131" rx="5" ry="7.500" fill="${c.sombra}" opacity=".55"/>`;
    const cuerpo = `
      <g class="torso">
        ${brazo(-1)}${brazo(1)}
        <path d="M${160 - g.cuello} 160V206H${160 + g.cuello}V160Z" fill="${c.piel}"/>
        <path d="M${160 - g.cuello} 172V186Q160 206 ${160 + g.cuello} 186V172Z" fill="${c.sombra}" opacity=".7"/>
        ${yugular}${ganglios}
        ${bulto(torso, c.bata, 'vol-ropa')}<path d="${torso}" fill="none" ${tr(3)}/>
        <path d="M${160 - g.cuello - 5} 193Q160 230 ${160 + g.cuello + 5} 193Z" fill="${c.piel}"/>
        ${ropa}${fonendo}
        ${tripa}${aguja}${drenaje}
      </g>`;
    const cabeza = `
      <g class="cabeza">
        ${oreja(160 - w)}${oreja(160 + w)}
        ${bulto(`M${160 - w} 116C${160 - w} 74 ${160 - w * 0.62} 54 160 54S${160 + w} 74 ${160 + w} 116C${160 + w} 160 ${160 + w * 0.62} 188 160 188S${160 - w} 160 ${160 - w} 116Z`, c.piel, 'vol-cara')}
        ${mofletes}${sarpullido}${arrugas}
        ${barba(a.barba, w, c.pelo)}
        ${cara(est.expresion || 'neutro', c, a)}
        ${p.delante}${gorro}${pendiente}${gafas}${sudor}${mascarilla}
      </g>`;

    const escala = nino ? encoger(a) : '';
    const cabezon = agrandar(nino);
    const dentro = `<g ${escala}><g ${cabezon}><g class="cabeza">${p.detras}</g></g>${cuerpo}<g ${cabezon}>${cabeza}</g>${via}</g>`;
    if (opciones.suelto) return dentro;
    return `<svg class="avatar ${est.hablando ? 'hablando' : ''}" viewBox="0 0 320 400" style="--resp:${est.ritmo || 3.6}s" role="img" aria-label="${opciones.texto || 'Paciente'}">${dentro}</svg>`;
}

/** La vía en el brazo, con su bolsa colgada. */
function piezaVia(x) {
    const tubo = `M${x + 18} 322C${x + 46} 300 ${x + 34} 200 ${x + 40} 92`;
    return `<g fill="none" stroke-linecap="round"><path d="${tubo}" stroke="#9db8c5" stroke-width="6"/><path d="${tubo}" stroke="#dff4fb" stroke-width="3"/></g>
      <rect x="${x + 6}" y="314" width="24" height="15" rx="4" fill="#fff" ${tr(3)}/>
      <path d="M${x + 40} 30V-60" ${tr(4)}/><path d="M${x + 22} 30H${x + 58}V74Q${x + 58} 84 ${x + 40} 92Q${x + 22} 84 ${x + 22} 74Z" fill="#f4fbfd" ${tr(4)}/><path d="M${x + 24} 50H${x + 56}V74Q${x + 55} 82 ${x + 40} 89Q${x + 25} 82 ${x + 24} 74Z" fill="#8fd3f0"/>`;
}

export function piezaMascarilla() {
    return `<g class="pieza-mascarilla"><path d="M134 138L112 124M186 138L208 124" stroke="#3aa676" stroke-width="4"/>
      <path d="M160 130C176 132 188 146 186 162C184 178 172 184 160 184S136 178 134 162C132 146 144 132 160 130Z" fill="#cdeee6" fill-opacity=".78" ${tr(4)}/>
      <path d="M152 184H168V196C180 204 180 238 160 240S140 204 152 196Z" fill="#e6f7f3" fill-opacity=".9" ${tr(4)}/>
      <path class="vaho" d="M148 158Q160 150 172 158" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/></g>`;
}

export function piezaAguja(x, y) {
    return `<g><circle cx="${x}" cy="${y}" r="12" fill="#fff" ${tr(4)}/><rect x="${x - 5}" y="${y - 9}" width="10" height="14" rx="3" fill="#f2933b" ${tr(4)}/><circle cx="${x}" cy="${y - 9}" r="3" fill="#33505f"/></g>`;
}

export function piezaDrenaje(x, y) {
    return `<g><path d="M${x} ${y}C${x - 34} ${y + 14} ${x - 46} ${y + 60} ${x - 40} 410" stroke="#9db8c5" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${x} ${y}C${x - 34} ${y + 14} ${x - 46} ${y + 60} ${x - 40} 410" stroke="#d8eef2" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="${x - 13}" y="${y - 11}" width="26" height="22" rx="5" fill="#fff" ${tr(4)}/><path d="M${x - 6} ${y - 4}L${x + 6} ${y + 5}M${x + 6} ${y - 4}L${x - 6} ${y + 5}" ${tr(4)}/></g>`;
}

/** Gente para la sala de espera: los datos se combinan, nadie sale repetido. */
export function avatarAlAzar(azar = Math.random, fijo = {}) {
    const de = (l) => l[Math.floor(azar() * l.length)];
    const sexo = fijo.sexo || de(['h', 'm']);
    const edad = fijo.edad ?? de([4, 8, 11, 17, 22, 29, 36, 44, 53, 64, 73, 85]);
    const canas = edad > 62;
    const nino = edad < 13;
    const estilos = sexo === 'h'
        ? (nino ? ['corto', 'revuelto', 'rizado'] : edad > 50 ? ['coronilla', 'calvo', 'corto', 'raya'] : ['corto', 'raya', 'revuelto', 'rapado', 'rizado', 'afro', 'calvo'])
        : (nino ? ['trenzas', 'coleta', 'flequillo', 'rizado'] : ['melena', 'largo', 'flequillo', 'mono', 'coleta', 'rizado', 'afro', 'panuelo']);
    const estilo = de(estilos);
    return {
        sexo, edad,
        complexion: nino ? de(['delgado', 'medio']) : de(['delgado', 'medio', 'medio', 'robusto', sexo === 'h' ? 'musculoso' : 'robusto']),
        piel: Math.floor(azar() * 6),
        pelo: {
            estilo,
            color: estilo === 'panuelo' ? de(['#7a3e65', '#2f6f73', '#c9744f', '#3d4f86'])
                : canas ? de(['#d5d8dc', '#b4b9bf', '#ece9e2']) : de(['#1f1a1a', '#3a241a', '#5d3a22', '#a5672f', '#d6a551', '#b5472a'])
        },
        barba: sexo === 'h' && !nino && edad > 17 ? de([null, null, 'sombra', 'llena', 'bigote', 'perilla']) : null,
        gafas: azar() < (canas ? 0.55 : 0.2),
        ojos: de(['#4b3222', '#4b3222', '#3b6b4a', '#3a6a9b']),
        embarazo: sexo === 'm' && edad > 20 && edad < 40 && azar() < 0.18
    };
}
