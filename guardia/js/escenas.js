/**
 * Las animaciones: qué se ve cuando haces cada cosa.
 *
 * Cada escena es un trozo de SVG más una duración. El movimiento está en
 * escenas.css. Duran entre 2,5 y 6 segundos, y se saltan tocando: la décima
 * auscultación ya no hace gracia.
 */

import { avatar, colores, tr, bulto, brazoX, enCabeza, piezaMascarilla, piezaAguja, piezaDrenaje } from './avatar.js';
import { BOTIZ } from './botiz.js';

const T = '#33505f';
const BORDE = '#8fb0bf';
const trazo = tr();
const CIAN = 'stroke="#1ba9dc" stroke-width="3.500" stroke-linejoin="round"';

// ═══════════════════ Piezas ═══════════════════

const cama = () => `<path d="M34 400V196C34 168 54 156 80 156H240C266 156 286 168 286 196V400Z" fill="#f4fafc" ${trazo}/><path d="M34 400V196C34 168 54 156 80 156H240C266 156 286 168 286 196V400Z" fill="url(#vol-ropa)" opacity=".5"/><rect x="62" y="132" width="196" height="84" rx="38" fill="#fff" ${trazo}/>`;

/** El paciente en la camilla con algo encima. `foco` acerca la cámara. */
function enCama(a, est, encima = '', foco = '0 0 320 400') {
    return `<svg class="lienzo" viewBox="${foco}" preserveAspectRatio="xMidYMid slice">${cama()}${avatar(a, est, { suelto: true })}${encima}</svg>`;
}

/** La mano del médico: guante blanco con borde celeste, como el puntero. */
const guante = (giro = 0) => {
    const d = 'M-16 70V26C-30 20 -36 4 -28 -2S-12 6 -10 10V-26C-10 -37 5 -37 5 -26V4C7 -3 17 -3 18 6C23 1 31 5 30 14C30 30 27 40 21 46V70Z';
    return `<g transform="rotate(${giro})">${bulto(d, '#fff')}<path d="${d}" fill="none" ${CIAN}/><rect x="-22" y="62" width="48" height="62" rx="12" fill="#2fb9e6"/><rect x="-22" y="62" width="48" height="62" rx="12" fill="url(#vol-ropa)"/></g>`;
};

const jeringa = (color) => `<g><path d="M0 0V-34" stroke="#9fb0ba" stroke-width="4"/><path d="M-11 -34H11V-104H-11Z" fill="#f4fbfd" ${trazo}/><g class="embolo-liquido"><rect x="-9" y="-90" width="18" height="54" rx="3" fill="${color}"/><rect x="-7" y="-90" width="5" height="54" fill="#fff" opacity=".45"/></g><g class="embolo"><path d="M0 -92V-136M-13 -138H13" ${tr(6)}/></g><path d="M-17 -104H17" ${tr(6)}/></g>`;

/** Figura entera, de pie, para radiografías de cualquier parte. */
function figura(a, rx = false) {
    const c = colores(a);
    const piel = rx ? '#22465f' : c.piel, bata = rx ? '#1d3d55' : c.bata, pelo = rx ? '#1d3d55' : c.pelo;
    const b = rx ? 'stroke="none"' : `stroke="${BORDE}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const calvo = ['calvo', 'coronilla'].includes(a.pelo?.estilo);
    const miembro = (d, g) => `${rx ? '' : `<path d="${d}" stroke="${BORDE}" stroke-width="${g + 3}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`}<path d="${d}" stroke="${piel}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    return `<g>${miembro('M84 226L80 332L78 424L66 438', 22)}${miembro('M116 226L120 332L122 424L134 438', 22)}
      ${miembro('M72 96L44 164L32 226L28 248', 15)}${miembro('M128 96L156 164L168 226L172 248', 15)}
      <path d="M91 60V84H109V60Z" fill="${piel}" ${b}/>
      <path d="M62 98C64 84 80 80 92 80H108C120 80 136 84 138 98L134 170L142 270H58L66 170Z" fill="${bata}" ${b}/>
      ${rx ? '' : `<path d="M62 98C64 84 80 80 92 80H108C120 80 136 84 138 98L134 170L142 270H58L66 170Z" fill="url(#vol-ropa)"/><circle cx="28" cy="250" r="11" fill="${piel}"/><circle cx="172" cy="250" r="11" fill="${piel}"/>`}
      <g><ellipse cx="100" cy="40" rx="29" ry="30" fill="${piel}" ${b}/>${rx ? '' : '<ellipse cx="100" cy="40" rx="29" ry="30" fill="url(#vol-cara)"/>'}
      ${calvo ? '' : `<path d="M70 44C65 10 86 3 100 3S135 10 130 44C126 28 114 23 100 23S74 28 70 44Z" fill="${pelo}" ${b}/>`}
      ${rx ? '' : `<path d="M89 40v6M111 40v6" stroke="#241d1c" stroke-width="6" stroke-linecap="round"/><path d="M92 58q8 5 16 0" stroke="#93343a" stroke-width="3" stroke-linecap="round" fill="none"/>`}</g></g>`;
}

function huesos() {
    let v = '', cos = '';
    for (let y = 68; y < 214; y += 8) v += `<rect x="95" y="${y}" width="10" height="6" rx="2"/>`;
    for (let i = 0; i < 9; i++) {
        const y = 92 + i * 9, a = Math.min(17 + i * 3, 31);
        cos += `<path d="M96 ${y}C${92 - a} ${y - 6} ${92 - a} ${y + 12} ${i < 7 ? 94 : 84} ${y + 14}M104 ${y}C${108 + a} ${y - 6} ${108 + a} ${y + 12} ${i < 7 ? 106 : 116} ${y + 14}"/>`;
    }
    const lado = (d) => {
        const x = (n) => 100 + d * n;
        const dedos = [-7, -3, 1, 5].map((k) => `<path d="M${x(71 + k * 0.6)} 242L${x(72 + k * 1.3)} 252M${x(72 + k * 1.4)} 255L${x(72.5 + k * 1.6)} 262" stroke-width="2"/>`).join('');
        return `<path d="M${x(6)} 86Q${x(18)} 80 ${x(30)} 88" stroke-width="4"/>
          <path d="M${x(31)} 98L${x(54)} 160" stroke-width="6.5"/><path d="M${x(55)} 167L${x(66)} 224M${x(59)} 165L${x(71)} 223" stroke-width="3.4"/>
          <path d="M${x(66)} 231h${d * 5}M${x(67)} 236h${d * 6}" stroke-width="4"/>${dedos}
          <path d="M${x(15)} 232L${x(20)} 320" stroke-width="8.5"/><circle cx="${x(15)}" cy="229" r="6" fill="#eef7fb" stroke="none"/><circle cx="${x(20)}" cy="329" r="5.5" fill="#eef7fb" stroke="none"/>
          <path d="M${x(20)} 339L${x(22)} 416" stroke-width="6.5"/><path d="M${x(27)} 342L${x(27)} 416" stroke-width="2.8"/>
          <path d="M${x(19)} 424L${x(32)} 436M${x(24)} 424L${x(38)} 438M${x(20)} 428L${x(27)} 440" stroke-width="3.4"/>`;
    };
    return `<g stroke="#eef7fb" stroke-linecap="round" fill="none">
      <path d="M80 38C80 20 90 16 100 16S120 20 120 38C120 48 116 50 114 54V60Q100 70 86 60V54C84 50 80 48 80 38Z" fill="#eef7fb" stroke="none"/>
      <g fill="#14303f" stroke="none"><ellipse cx="91" cy="42" rx="5.5" ry="6"/><ellipse cx="109" cy="42" rx="5.5" ry="6"/><path d="M100 48l-3 6h6Z"/><path d="M90 59h20v1.6H90Z"/></g>
      <g fill="#eef7fb" stroke="none">${v}</g><g stroke-width="2.6">${cos}</g>
      <path d="M96 212C76 200 68 210 72 222C76 234 88 230 92 240M104 212C124 200 132 210 128 222C124 234 112 230 108 240" stroke-width="7"/>
      ${lado(-1)}${lado(1)}</g>`;
}

const ENCUADRE = {
    craneo: '48 0 104 110', torax: '38 66 124 132', abdomen: '42 128 116 124', pelvis: '42 180 116 124',
    brazo: '14 84 100 106', mano: '0 200 70 74', rodilla: '58 284 84 90', pie: '46 376 108 84', piernas: '30 220 140 240'
};

/** Un trozo del cuerpo de cerca, con algo encima: [dibujo, x, y] de donde duele. */
const CERCA = {
    pierna: (p) => [`<path d="M108 -60C84 40 92 110 120 176L128 420H192L200 176C228 110 236 40 212 -60Z" fill="${p}" ${tr(6)}/><path d="M158 60Q165 104 158 148" fill="none" ${tr(4)} opacity=".35"/>`, 160, 130],
    tobillo: (p) => [`<path d="M92 -60C96 50 90 120 76 156C62 190 70 226 100 230H276C300 226 298 198 272 188C226 172 192 152 184 116C176 80 178 20 178 -60Z" fill="${p}" ${tr(6)}/><path d="M112 150Q132 132 152 152M256 206v15M270 207v15M242 205v13" fill="none" ${tr(4)}/>`, 134, 160],
    mano: (p) => {
        const dedos = 'M120 216L112 286M144 222L142 304M168 222L172 302M191 214L202 280M122 190C100 196 88 212 76 236';
        return [`<path d="${dedos}" fill="none" ${tr(32)}/><path d="M120 -60L124 130C112 150 106 176 108 216H204C208 176 202 150 190 130L196 -60Z" fill="${p}" ${tr(6)}/><path d="${dedos}" stroke="${p}" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M126 138Q158 146 190 138M130 190Q150 178 156 206" fill="none" ${tr(3.5)} opacity=".4"/>`, 158, 138];
    }
};
function cercaDe(a, zona, encima) {
    const [dibujo, x, y] = (CERCA[zona] || CERCA.pierna)(colores(a).piel);
    return `<svg class="lienzo" viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice">${dibujo}<g transform="translate(${x} ${y}) scale(3.6)">${encima}</g></svg>`;
}

/** El paciente tumbado, visto de lado. Sirve para la TC, los traslados y la morgue. */
function tumbado(a, tapado = false) {
    const c = colores(a);
    const calvo = ['calvo', 'coronilla'].includes(a.pelo?.estilo);
    return `<g><rect x="4" y="34" width="34" height="18" rx="8" fill="#fff" ${trazo}/>
      <ellipse cx="34" cy="20" rx="26" ry="24" fill="${c.piel}" ${trazo}/><ellipse cx="34" cy="20" rx="26" ry="24" fill="url(#vol-cara)"/>
      <path d="M37 -4q5 -8 9 2" fill="${c.piel}" ${trazo}/>
      ${calvo ? '' : `<path d="M24 -4C0 0 0 42 22 43C16 30 16 12 24 -4Z" fill="${c.pelo}" ${trazo}/>`}
      <path d="M32 4q4 5 9 1" fill="none" stroke="#241d1c" stroke-width="3.500" stroke-linecap="round"/>
      <path d="M52 52C50 30 62 18 92 20C140 24 170 22 196 22C210 8 220 12 222 26L226 52Z" fill="#f3f7f9" ${trazo}/>
      ${tapado ? `<path d="M4 52C-2 0 30 -16 60 2L92 20V52Z" fill="#f3f7f9" ${trazo}/>` : ''}</g>`;
}

const carro = (a, tapado) => `<g>${tumbado(a, tapado)}<rect x="-4" y="52" width="238" height="12" rx="5" fill="#8fa3ad" ${trazo}/><path d="M30 64L60 104M200 64L170 104M30 104H200" ${trazo} fill="none"/><g class="rueda"><circle cx="40" cy="114" r="10" fill="#3c4a54" ${trazo}/><circle cx="190" cy="114" r="10" fill="#3c4a54" ${trazo}/></g></g>`;

/** Suena el teléfono y entra el doctor Botiz, libreta en mano. */
const llamada = () => {
    const mano = colores(BOTIZ).piel;
    const anillas = [0, 1, 2, 3, 4].map((i) => `<path d="M${122 + i * 19} 262v-18" ${tr(4)}/>`).join('');
    const renglones = [0, 1, 2].map((i) => `<path d="M134 ${292 + i * 18}H${186 - i * 12}" stroke="#2fb9e6" stroke-width="5" stroke-linecap="round"/><path d="M118 ${291 + i * 18}l3 4l6-8" fill="none" stroke="#2b9a57" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    return `<svg class="lienzo" viewBox="0 0 320 400" preserveAspectRatio="xMidYMid slice">
      <g class="m-entra-botiz">${avatar(BOTIZ, { expresion: 'alivio' }, { suelto: true })}
        <g class="m-libreta"><rect x="106" y="252" width="108" height="104" rx="9" fill="#fffdf2" ${trazo}/><path d="M106 270V261Q106 252 115 252H205Q214 252 214 261V270Z" fill="#f2b705" ${trazo}/>${anillas}${renglones}<circle cx="104" cy="316" r="13" fill="${mano}" ${trazo}/><circle cx="216" cy="316" r="13" fill="${mano}" ${trazo}/></g></g>
      <g class="m-telefono" transform="translate(160 205)"><g class="m-timbre"><path d="M-70 62C-70 14 -48 -6 -30 -10H30C48 -6 70 14 70 62Z" fill="#e5383b" ${tr(6)}/><circle cy="30" r="26" fill="#fff" ${tr(5)}/><circle cy="30" r="9" fill="#e5383b" ${tr(4)}/></g>
        <path class="m-auricular" d="M-88 -8C-92 -52 -50 -62 0 -62S92 -52 88 -8C86 2 52 2 50 -8C50 -24 30 -26 0 -26S-50 -24 -50 -8C-52 2 -86 2 -88 -8Z" fill="#c32a30" ${tr(6)}/>
        <g class="ondas" fill="none" stroke="#2fb9e6" stroke-width="5"><circle r="112"/><circle r="132"/></g></g></svg>`;
};

const ambulancia = () => `<g><path d="M0 30C0 18 8 12 20 12H150L190 50L214 58V104H0Z" fill="#fff" ${trazo}/><path d="M0 66H214V80H0Z" fill="#f2b705"/><path d="M150 12L190 50L214 58V104H0V30C0 18 8 12 20 12Z" fill="none" ${trazo}/><path d="M146 22H156L182 50H146Z" fill="#bfe6f2" ${trazo}/><path d="M58 28h14v12h12v14H72v12H58V54H46V40h12Z" fill="#e5383b"/><g class="sirena"><rect x="92" y="0" width="30" height="12" rx="5" fill="#2f80ff" ${trazo}/></g><g class="rueda"><circle cx="46" cy="106" r="18" fill="#3c4a54" ${trazo}/><circle cx="46" cy="106" r="6" fill="#c3d3da"/><circle cx="170" cy="106" r="18" fill="#3c4a54" ${trazo}/><circle cx="170" cy="106" r="6" fill="#c3d3da"/></g></g>`;

const pasillo = (letrero, color) => `<rect x="-400" width="1200" height="300" fill="#eef7fb"/><rect x="-400" y="160" width="1200" height="70" fill="#bfe6f5"/><rect x="-400" y="226" width="1200" height="74" fill="#d5e2e9"/><path d="M-400 226H800M-400 160H800" stroke="${BORDE}" stroke-width="4"/>
  <rect x="216" y="56" width="164" height="172" fill="${color}" ${trazo}/><path d="M298 56V228" ${trazo}/><circle cx="286" cy="146" r="5" fill="${T}"/><circle cx="310" cy="146" r="5" fill="${T}"/><rect x="223" y="14" width="150" height="32" rx="6" fill="${T}"/><text x="298" y="37" text-anchor="middle" fill="#fff" font-size="19" font-weight="800" font-family="inherit">${letrero}</text>`;

// ═══════════════════ Las escenas ═══════════════════

/** Quien acompaña, asomando por un lado de la cama. */
const testigo = (f, expresion) => (f ? `<svg class="testigo" viewBox="30 30 260 350" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${avatar(f, { expresion }, { suelto: true })}</svg>` : '');

const ATAUD = `<path d="M8 34L44 8H214L238 34L214 66H44Z" fill="#a9794c" ${trazo}/><path d="M8 34L44 8H214L238 34L214 66H44Z" fill="url(#vol-ropa)"/><path d="M26 34L52 17H206L222 34L206 56H52Z" fill="none" stroke="#f2c879" stroke-width="4"/>
  <path d="M128 48C104 34 112 20 120 22Q126 23 128 29Q130 23 136 22C144 20 152 34 128 48Z" fill="#ee7f9b" ${tr(3)}/><path d="M30 66V82M220 66V82" ${trazo}/><circle cx="46" cy="84" r="10" fill="#3c4a54" ${trazo}/><circle cx="206" cy="84" r="10" fill="#3c4a54" ${trazo}/>
  <g transform="translate(64 2)"><circle r="8" fill="#fff" ${tr(3)}/><circle r="3" fill="#f2b705"/></g><g transform="translate(192 2)"><circle r="8" fill="#fff" ${tr(3)}/><circle r="3" fill="#f2b705"/></g>`;

/** Lo que queda de una operación: una venda o unos puntos, sin sangre. */
function marcaDe(zona) {
    const puntos = (x, y, n, g = 0) => `<g transform="translate(${x} ${y}) rotate(${g})" stroke="#b4485a" stroke-width="5" stroke-linecap="round" fill="none"><path d="M0 0H${n * 14}"/>${Array.from({ length: n }, (_, i) => `<path d="M${7 + i * 14} -8V8"/>`).join('')}</g>`;
    if (zona === 'cabeza') return `<path d="M98 108C98 62 126 46 160 46S222 62 222 108Q160 84 98 108Z" fill="#fff" ${tr(4)}/><path d="M102 88Q160 62 218 88M112 68Q160 46 208 68" fill="none" stroke="#cfdde4" stroke-width="4"/><rect x="186" y="64" width="24" height="13" rx="3" fill="#f2d3a8" ${tr(3)} transform="rotate(24 198 70)"/>`;
    if (zona === 'pierna') return `<g transform="translate(226 300)"><rect x="-18" y="-46" width="36" height="84" rx="14" fill="#fff" ${tr(4)}/><path d="M-16 -22H16M-16 0H16M-16 20H16" stroke="#cfdde4" stroke-width="4"/></g>`;
    const [x, y, n, g] = { pecho: [160, 226, 6, 90], barriga: [124, 320, 5, 0], ingle: [128, 372, 5, 0] }[zona] || [124, 320, 5, 0];
    return puntos(x, y, n, g);
}

const PUNTO = { d2: [126, 226], d5: [107, 276], i2: [194, 226], i5: [213, 276] };

const ESCENAS = {
    lupa: ({ a, est }) => ({ dur: 2600, html: enCama(a, est, `<g class="m-lupa"><circle r="44" fill="#d9f2fb" fill-opacity=".35" ${tr(8)}/><path d="M-22 -18Q-12 -30 4 -30" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M31 31L74 74" ${tr(16)}/><path d="M34 34L74 74" stroke="#f2933b" stroke-width="8" stroke-linecap="round"/></g>`) }),

    'lupa-cuello': ({ a, est }) => ({ dur: 2600, html: enCama(a, est, `<g class="m-lupa-cuello"><circle r="36" fill="#d9f2fb" fill-opacity=".25" ${tr(7)}/><path d="M26 26L64 64" ${tr(14)}/><path d="M28 28L64 64" stroke="#f2933b" stroke-width="7" stroke-linecap="round"/></g>`, '60 80 200 250') }),

    fonendo: ({ a, est }) => ({ dur: 3600, sonido: 'respirar', html: enCama(a, est, `<g class="m-fonendo"><path d="M0 0C-10 80 60 90 40 200" stroke="${BORDE}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M0 0C-10 80 60 90 40 200" stroke="#2f9e83" stroke-width="5" fill="none" stroke-linecap="round"/><g class="ondas" fill="none" stroke="#fff" stroke-width="4"><circle r="24"/><circle r="36"/></g><circle r="17" fill="#c9d6dc" ${trazo}/><circle r="8" fill="#eef4f6" ${tr(3)}/></g>`, '40 120 240 280') }),

    percutir: ({ a, est }) => ({ dur: 2800, sonido: 'toc', html: enCama(a, est, `<g class="m-percutir"><g class="ondas" fill="none" stroke="#fff" stroke-width="4"><circle r="22"/><circle r="36"/></g><g class="golpe"><g transform="translate(4 30) scale(.8)">${guante(-8)}</g></g></g>`, '40 130 240 270') }),

    palpar: ({ a, est }) => ({ dur: 2800, html: enCama(a, est, `<g class="m-palpar"><g transform="scale(.95)">${guante(-12)}</g></g>`, '30 170 260 230') }),

    linterna: ({ a, est }) => ({ dur: 2800, html: enCama(a, est, `<g class="m-linterna"><path d="M0 0L-74 -42L-74 42Z" fill="#fff3a8" opacity=".6"/><rect x="0" y="-13" width="70" height="26" rx="8" fill="#3c4a54" ${trazo}/><rect x="-6" y="-17" width="16" height="34" rx="5" fill="#8fa3ad" ${trazo}/></g>`, '70 40 180 210') }),

    piernas: ({ a }) => ({ dur: 2600, html: `<svg class="lienzo" viewBox="${ENCUADRE.piernas}"><g>${figura(a)}</g><g class="m-piernas"><circle r="22" fill="#d9f2fb" fill-opacity=".35" ${trazo}/><path d="M16 16L36 36" ${tr(9)}/></g></svg>` }),

    manos: ({ a }) => ({ dur: 2600, html: cercaDe(a, 'mano', `<g class="m-manos"><circle r="13" fill="#d9f2fb" fill-opacity=".35" ${tr(3)}/><path d="M10 10L24 24" ${tr(5)}/></g>`) }),

    hisopo: ({ a, est }) => ({ dur: 2800, html: enCama(a, { ...est, expresion: 'miedo' }, `<g class="m-hisopo"><path d="M0 0L96 46" ${tr(9)}/><path d="M0 0L96 46" stroke="#fff" stroke-width="4" stroke-linecap="round"/><ellipse rx="11" ry="7" transform="rotate(25)" fill="#fdfdf6" ${tr(3.5)}/></g>`, '70 40 180 210') }),

    glucemia: ({ a }) => ({ dur: 2800, sonido: 'bip', html: `<svg class="lienzo" viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice"><rect width="320" height="320" fill="#eaf6fb"/><rect y="250" width="320" height="70" fill="#c3dbe6"/>
      <path d="M-10 150H118C140 150 150 162 150 176S140 202 118 202H-10Z" fill="${colores(a).piel}" ${tr(5)}/><path d="M120 158C136 158 142 166 142 176S136 194 120 194Z" fill="#fff" fill-opacity=".55" ${tr(3)}/>
      <g class="m-gota"><path d="M0 -16C10 -2 13 4 13 10A13 13 0 0 1 -13 10C-13 4 -10 -2 0 -16Z" fill="#c8202f" ${tr(3.5)}/></g>
      <g class="m-medidor"><rect x="-44" y="-8" width="20" height="16" fill="#fff" ${trazo}/><rect x="-28" y="-62" width="92" height="124" rx="18" fill="#3c4a54" ${tr(5)}/><rect x="-14" y="-46" width="64" height="44" rx="6" fill="#cfe8d8" ${tr(3)}/><path d="M-4 -24h10M14 -24h10M32 -24h10" ${tr(5)}/><circle cx="18" cy="30" r="13" fill="#2f9e83" ${trazo}/></g></svg>` }),

    vaso: ({ a, est }) => ({ dur: 2600, sonido: 'tragar', html: enCama(a, est, `<g class="m-vaso"><path d="M-20 -30H20L15 32H-15Z" fill="#eefaff" fill-opacity=".85" ${trazo}/><path d="M-18 -16H18L14 28H-14Z" fill="#ffb03a"/></g>`, '60 60 200 240') }),

    frio: ({ a, zona }) => ({ dur: 2800, html: cercaDe(a, zona, `<g class="m-frio"><path d="M-17 -10Q0 -16 17 -10L15 11Q0 16 -15 11Z" fill="#bfe9fb" ${tr(3)}/><path d="M0 -8V8M-7 -4L7 4M7 -4L-7 4" stroke="#2f80c9" stroke-width="2.4" stroke-linecap="round"/></g><g class="copos" fill="#fff"><circle cx="-10" cy="-18" r="1.8"/><circle cx="2" cy="-22" r="2.2"/><circle cx="12" cy="-18" r="1.6"/></g>`) }),

    vendaje: ({ a, zona }) => ({ dur: 2800, html: cercaDe(a, zona, `<g class="m-venda">${[-13, -7, -1, 5, 11].map((y, i) => `<path style="--i:${i}" d="M-13 ${y + 4}L13 ${y - 2}V${y + 5}L-13 ${y + 11}Z" fill="#fdfaf0" ${tr(2)}/>`).join('')}</g>`) }),

    muletas: ({ a }) => ({ dur: 2800, sonido: 'toc', html: `<svg class="lienzo" viewBox="-60 -50 320 510"><rect x="-500" y="-400" width="1400" height="1300" fill="#eef7fb"/><rect x="-500" y="436" width="1400" height="600" fill="#d5e2e9"/><path d="M-500 436H900" ${trazo}/><g>${dePie(a)}</g><g class="andar">${[-1, 1].map((d) => `<path d="M${100 + d * 66} 130H${100 + d * 90}M${100 + d * 78} 130L${100 + d * 88} 452M${100 + d * 72} 272H${100 + d * 94}" ${tr(13)} fill="none"/><path d="M${100 + d * 66} 130H${100 + d * 90}M${100 + d * 78} 130L${100 + d * 88} 452M${100 + d * 72} 272H${100 + d * 94}" stroke="#9fb6c2" stroke-width="6" stroke-linecap="round" fill="none"/>`).join('')}</g></svg>` }),

    ejercicio: ({ a }) => ({ dur: 3200, html: `<svg class="lienzo" viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice"><rect x="-400" y="-400" width="1200" height="1200" fill="#eef7fb"/><path d="M-20 214H196V250H-20Z" fill="#b98a5e" ${tr(5)}/><path d="M36 250V420M166 250V420" ${tr(12)}/>
      <path d="M-20 168H150C166 168 172 178 172 190S166 212 150 212H-20Z" fill="${colores(a).piel}" ${tr(5)}/><g class="m-mancuerna"><path d="M0 -22H38C52 -22 60 -12 60 0S52 22 38 22H0Z" fill="${colores(a).piel}" ${tr(5)}/><g transform="translate(38 0)"><path d="M0 -42V42" ${tr(14)}/><path d="M0 -42V42" stroke="#9fb6c2" stroke-width="7"/><rect x="-21" y="-66" width="42" height="26" rx="7" fill="#e5383b" ${tr(5)}/><rect x="-21" y="40" width="42" height="26" rx="7" fill="#e5383b" ${tr(5)}/></g><path d="M22 -17Q52 -14 50 0M22 0H50M22 15Q50 14 50 2" fill="none" ${tr(4)}/></g></svg>` }),

    rayos: ({ a, opcion }) => {
        const v = ENCUADRE[opcion] || ENCUADRE.torax;
        return { dur: 4600, sonido: 'rayos', html: `
          <div class="rx-marco"><div class="rx-capa"><svg viewBox="${v}">${figura(a)}</svg></div>
          <div class="rx-capa rx-dentro"><svg viewBox="${v}"><rect x="-50" y="-50" width="400" height="600" fill="#0a1c28"/>${figura(a, true)}${huesos()}</svg></div>
          <div class="rx-haz"></div><i></i><i></i><i></i><i></i></div>` };
    },

    tc: ({ a }) => ({ dur: 4600, sonido: 'rayos', html: `<svg class="lienzo" viewBox="0 0 400 260"><rect x="-500" width="1400" height="260" fill="#e6f4fa"/><rect x="-500" y="206" width="1400" height="54" fill="#c9d9e2"/>
      <path d="M262 20C326 20 356 66 356 118S326 214 262 214" fill="#cfdde3" ${trazo}/><g class="m-tc"><g transform="translate(16 88)">${tumbado(a)}<rect x="-6" y="52" width="250" height="13" rx="5" fill="#8fa3ad" ${trazo}/></g></g><rect x="20" y="153" width="110" height="54" rx="6" fill="#5c7480" ${trazo}/>
      <path d="M262 20C200 20 172 66 172 118S200 214 262 214S326 170 326 118S326 20 262 20ZM250 66C286 66 296 92 296 118S286 170 250 170S214 144 214 118S222 66 250 66Z" fill="#eaf2f5" fill-rule="evenodd" ${trazo}/>
      <g class="anillo"><ellipse cx="252" cy="118" rx="54" ry="66" fill="none" stroke="#39d0ff" stroke-width="5" stroke-dasharray="26 34" stroke-linecap="round"/></g></svg>` }),

    eco: ({ a, est }) => ({ dur: 3800, sonido: 'bip', html: enCama(a, est, `<ellipse cx="140" cy="258" rx="36" ry="15" fill="#9fe0f2" opacity=".75"/><g class="m-sonda"><g transform="rotate(205)"><path d="M0 30C0 90 -50 100 -40 190" ${tr(9)} fill="none"/><path d="M-19 -6Q0 -15 19 -6L12 40H-12Z" fill="#e8eef1" ${trazo}/></g></g>`, '30 130 260 270')
        + `<div class="eco-pantalla"><svg viewBox="0 0 160 120"><rect width="160" height="120" fill="#05080a"/><defs><clipPath id="sector"><path d="M80 8L142 96A80 80 0 0 1 18 96Z"/></clipPath></defs><g clip-path="url(#sector)"><rect width="160" height="120" fill="#33424a"/><g class="eco-grano"><path d="M0 40H160M0 56H160M0 63H160M0 82H160M0 98H160" stroke="#a9bac2" stroke-width="5" stroke-dasharray="3 7 12 5 2 9" opacity=".6"/></g><path class="eco-barrido" d="M80 8L90 120H70Z" fill="#fff" opacity=".35"/></g></svg></div>` }),

    ecg: ({ a, est }) => ({ dur: 3800, sonido: 'latido', html: enCama(a, est, [[118, 226], [202, 226], [150, 262], [172, 270], [194, 284], [128, 320]].map(([x, y], i) => `<g class="electrodo" style="--i:${i}"><path d="M${x} ${y}C${x + 20} ${y + 60} 250 300 330 350" stroke="${['#e5383b', '#f2b705', '#2a9d5c', '#2f80c9', '#6b4fa0', T][i]}" stroke-width="4" fill="none"/><circle cx="${x}" cy="${y}" r="11" fill="#fff" ${tr(3.5)}/><circle cx="${x}" cy="${y}" r="4" fill="#8fa3ad"/></g>`).join(''), '50 150 220 250')
        + `<div class="papel"><svg viewBox="0 0 640 90" preserveAspectRatio="none"><rect width="640" height="90" fill="#fff1f0"/><path d="M0 22H640M0 45H640M0 68H640" stroke="#f0a9a4"/><path d="${Array.from({ length: 10 }, (_, i) => `M${i * 64} 50h16q6 -10 12 0h6l3 5l4 -42l5 52l4 -15h4q7 -14 14 0`).join('')}" stroke="${T}" stroke-width="3" fill="none" stroke-linejoin="round"/></svg></div>` }),

    sangre: ({ a, est }) => ({ dur: 4200, sonido: 'burbujas', html: `<div class="dos-tiempos"><div class="t1">${enCama(a, est, `<g transform="translate(${brazoX(a)} 318) rotate(38)"><g class="m-pinchar sacar">${jeringa('#b3202c')}</g></g>`, '120 140 260 270')}</div>
      <div class="t2"><svg class="lienzo" viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice"><rect width="320" height="320" fill="#eaf6fb"/><rect y="236" width="320" height="84" fill="#c3dbe6"/><circle cx="160" cy="156" r="104" fill="#eaf2f5" ${tr(6)}/><circle cx="160" cy="156" r="80" fill="#4b6270" ${trazo}/><g class="centrifuga">${[0, 60, 120, 180, 240, 300].map((g) => `<g transform="rotate(${g} 160 156)"><rect x="151" y="88" width="18" height="46" rx="8" fill="#fff" ${tr(3)}/><rect x="153" y="92" width="14" height="24" rx="5" fill="#b3202c"/></g>`).join('')}<circle cx="160" cy="156" r="16" fill="#c3d3da" ${trazo}/></g></svg></div></div>` }),

    // De lado y encogido, como se hace: la aguja entra entre dos vértebras
    lumbar: ({ a }) => {
        const c = colores(a);
        return { dur: 3200, sonido: 'pinchar', html: `<svg class="lienzo" viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice"><rect width="320" height="320" fill="#eaf6fb"/><rect y="250" width="320" height="70" fill="#c3dbe6"/>
          <path d="M96 -20C60 60 60 210 104 340H320V-20Z" fill="${c.piel}" ${trazo}/><path d="M96 -20C60 60 60 210 104 340H320V-20Z" fill="url(#vol-ropa)" opacity=".4"/><path d="M190 -20V90Q150 120 176 150V340H320V-20Z" fill="${c.bata}" ${trazo}/>
          <g fill="#fff" fill-opacity=".75" ${tr(3)}>${[20, 62, 104, 146, 188, 230, 272].map((y, i) => `<rect x="${[104, 96, 92, 91, 94, 100, 108][i]}" y="${y}" width="40" height="26" rx="9"/>`).join('')}</g>
          <g transform="translate(94 180) rotate(90)"><g class="m-pinchar sacar">${jeringa('#efe9c4')}</g></g></svg>` };
    },

    orina: () => ({ dur: 3000, sonido: 'burbujas', html: `<svg class="lienzo" viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice"><rect width="320" height="320" fill="#eaf6fb"/><rect y="246" width="320" height="74" fill="#c3dbe6"/><path d="M104 120H216L206 256H114Z" fill="#f7fbfc" ${tr(5)}/><path d="M109 176H211L205 251H115Z" fill="#f2cf4a"/><rect x="96" y="102" width="128" height="22" rx="6" fill="#e5383b" ${trazo}/><g class="m-tira"><rect x="150" y="0" width="22" height="120" rx="4" fill="#fff" ${trazo}/>${['#e8a33b', '#7fb86a', '#d76a8f', '#5c9fd0'].map((c, i) => `<rect x="154" y="${42 + i * 18}" width="14" height="12" fill="${c}"/>`).join('')}</g></svg>` }),

    oxigeno: ({ a, est }) => ({ dur: 2800, sonido: 'aire', html: enCama(a, { ...est, mascarilla: false }, `${enCabeza(a, `<g class="m-bajar">${piezaMascarilla()}</g>`)}<g class="burbujas" fill="#fff" opacity=".85"><circle cx="138" cy="186" r="6"/><circle cx="182" cy="180" r="8"/><circle cx="160" cy="196" r="5"/></g>`, '60 40 200 230') }),

    nebulizador: ({ a, est }) => ({ dur: 3200, sonido: 'aire', html: enCama(a, { ...est, mascarilla: true }, `<g class="nube" fill="#fff" opacity=".8"><circle cx="126" cy="160" r="14"/><circle cx="194" cy="160" r="16"/><circle cx="110" cy="140" r="18"/><circle cx="212" cy="138" r="20"/></g>`, '50 30 220 250') }),

    vni: ({ a, est }) => ({ dur: 3400, sonido: 'aire', html: enCama(a, { ...est, mascarilla: true }, `<path d="M160 190C170 250 250 230 320 270" stroke="${BORDE}" stroke-width="22" fill="none"/><path d="M160 190C170 250 250 230 320 270" stroke="#bfe6f2" stroke-width="14" fill="none" stroke-dasharray="8 4"/><g class="empuje" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M250 214l-18 14l18 14M280 224l-18 14l18 14"/></g>`, '50 30 220 290') }),

    gotero: ({ a, est }) => gotero(a, est, '#bfe6f2'),
    'gotero-rojo': ({ a, est }) => gotero(a, est, '#b3202c'),

    inyeccion: ({ a, est }) => ({ dur: 2600, sonido: 'pinchar', html: enCama(a, est, `<g transform="translate(${brazoX(a)} 300) rotate(48)"><g class="m-pinchar meter">${jeringa('#8fd3f0')}</g></g>`, '110 130 270 280') }),

    pastilla: ({ a, est }) => ({ dur: 2600, sonido: 'tragar', html: enCama(a, est, `<g class="m-pastilla"><rect x="-17" y="-9" width="34" height="18" rx="9" fill="#fff" ${trazo}/><path d="M0 -9H8A9 9 0 0 1 8 9H0Z" fill="#e5383b" ${trazo}/></g><g class="m-vaso"><path d="M-20 -30H20L15 32H-15Z" fill="#eefaff" fill-opacity=".85" ${trazo}/><path d="M-17 -6H17L14 28H-14Z" fill="#8fd3f0"/></g>`, '60 60 200 240') }),

    crema: ({ a, est }) => ({ dur: 2800, html: enCama(a, est, `<g class="m-crema"><path d="M-70 50q18 -14 34 0t34 0" stroke="#fff" stroke-width="16" stroke-linecap="round" fill="none" class="untar"/><g transform="translate(34 14) rotate(50)"><path d="M-16 0H16L22 -78H-22Z" fill="#7cc6b4" ${trazo}/><rect x="-8" y="0" width="16" height="14" fill="#fff" ${trazo}/></g></g>`, '40 160 240 240') }),

    aguja: ({ a, est, opcion, exito }) => {
        const [x, y] = PUNTO[opcion] || PUNTO.d2;
        const aire = exito ? `<g class="chorro" transform="translate(${x} ${y})" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"><path d="M-14 -20Q-30 -44 -20 -66M0 -24Q6 -54 -4 -84M14 -20Q34 -40 28 -66"/></g><text class="pss" x="${Math.min(x - 34, 200)}" y="${y - 78}" font-size="28" font-weight="800" fill="#fff" stroke="${T}" stroke-width="6" paint-order="stroke">¡Psss!</text>` : '';
        return { dur: 3400, sonido: exito ? 'aire' : 'pinchar', html: enCama(a, { ...est, aguja: null }, `<g class="m-cateter">${piezaAguja(x, y)}<g transform="translate(${x} ${y - 16})"><path d="M0 0V-70" stroke="#9fb0ba" stroke-width="5"/></g></g>${aire}`, '24 104 272 296') };
    },

    drenaje: ({ a, est, opcion, exito }) => {
        const [x, y] = PUNTO[opcion] || PUNTO.d5;
        return { dur: 4400, sonido: 'burbujas', html: enCama(a, { ...est, aguja: null, drenaje: null }, `<g class="m-tubo">${piezaDrenaje(x, y)}</g>`, '20 170 260 230')
            + `<div class="sello"><svg viewBox="0 0 120 140"><rect x="8" y="14" width="104" height="120" rx="10" fill="#f4fbfd" ${tr(5)}/><path d="M14 72H106V128H14Z" fill="#8fd3f0"/><path d="M60 -6V108" ${tr(11)}/><path d="M60 -6V108" stroke="#d8eef2" stroke-width="5"/>${exito ? '<g class="hervir" fill="#fff"><circle cx="48" cy="112" r="6"/><circle cx="66" cy="116" r="8"/><circle cx="78" cy="110" r="5"/><circle cx="40" cy="118" r="4"/></g>' : ''}</svg></div>` };
    },

    descarga: ({ a, est }) => ({ dur: 2600, sonido: 'descarga', html: enCama(a, { ...est, expresion: 'miedo' }, `<g class="palas"><rect x="98" y="214" width="46" height="34" rx="8" fill="#e5383b" ${trazo}/><rect x="180" y="284" width="46" height="34" rx="8" fill="#e5383b" ${trazo}/></g><path class="rayo" d="M172 190L130 262H160L146 330L204 244H172Z" fill="#ffd34d" ${trazo}/>`, '40 100 240 300') + '<div class="fogonazo"></div>' }),

    llegada: ({ a }) => ({ dur: 4200, sonido: 'sirena', html: `<svg class="lienzo" viewBox="0 0 420 320"><rect x="-500" width="1400" height="320" fill="#6fcaee"/><g fill="#fff" opacity=".9"><path d="M22 70a16 16 0 0 1 8-30a24 24 0 0 1 44-6a18 18 0 0 1 22 36Z"/><path d="M150 44a11 11 0 0 1 6-20a17 17 0 0 1 31-4a13 13 0 0 1 14 24Z"/></g><path d="M-500 254C-420 190 -330 226 -240 204S-80 186 0 222S120 226 220 200V260H-500Z" fill="#8fd17f"/>
      <rect x="196" y="76" width="224" height="180" fill="#fdfeff" ${trazo}/><rect x="226" y="96" width="172" height="36" rx="6" fill="#e5383b" ${trazo}/><text x="312" y="121" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="inherit">URGENCIAS</text><rect x="256" y="150" width="112" height="106" fill="#cfeefb" ${trazo}/><path d="M312 150V256" ${trazo}/><rect x="-500" y="254" width="1400" height="66" fill="#9fb2bd"/><path d="M-500 290H900" stroke="#fff" stroke-width="5" stroke-dasharray="34 26"/><g class="m-ambulancia"><g transform="translate(20 162)">${ambulancia()}</g></g></svg>` }),

    telefono: () => ({ dur: 4600, sonido: 'telefono', html: llamada() }),
    alta: ({ a, medico }) => traslado(a, 'SALIDA', '#7cc6a0', false, medico),
    ingreso: ({ a, letrero, medico }) => traslado(a, letrero || 'PLANTA', '#7fa8d0', true, medico),

    traslado: ({ a }) => ({ dur: 4200, sonido: 'sirena', html: `<svg class="lienzo" viewBox="0 0 420 320"><rect x="-500" width="1400" height="320" fill="#6fcaee"/><path d="M-500 254C-420 190 -330 226 -240 204S-80 186 0 222S120 226 180 200S330 168 430 214S600 190 700 204S840 226 900 190V320H-500Z" fill="#8fd17f"/><rect x="-500" y="254" width="1400" height="66" fill="#9fb2bd"/><path d="M-500 290H900" stroke="#fff" stroke-width="5" stroke-dasharray="34 26"/><g class="m-irse"><g transform="translate(20 162)">${ambulancia()}</g></g></svg>` }),

    morgue: ({ a, est }) => ({ dur: 6200, sonido: 'nana', html: `<div class="dos-tiempos morgue"><div class="t1">
        <div class="despierto">${enCama(a, { ...est, expresion: 'miedo' }, '', '40 40 300 320')}</div>
        <div class="dormido">${enCama(a, { ...est, expresion: 'dormido', sudor: false }, `<g class="zetas" font-size="44" font-weight="800" fill="#fff" stroke="${T}" stroke-width="7" paint-order="stroke"><text x="206" y="112">Z</text><text x="232" y="84" font-size="34">z</text><text x="254" y="62" font-size="25">z</text></g>`, '40 40 300 320')}</div>
        <svg class="lienzo siesta" viewBox="40 40 300 320"><g transform="translate(${brazoX(a) - 6} 290) rotate(48)"><g class="m-pinchar meter">${jeringa('#b79be0')}<text x="0" y="-62" transform="rotate(-90 0 -62)" text-anchor="middle" font-size="15" font-weight="800" fill="${T}" dy="5">SIESTA</text></g></g></svg></div>
      <div class="t2"><svg class="lienzo" viewBox="0 0 400 300">${pasillo('MORGUE', '#6d7f92')}<g class="m-carro"><g transform="translate(0 112)">${carro(a, true)}</g></g></svg></div></div>` }),

    // ─── Cuando un error gordo acaba mal ───

    /** Se le cierran los ojos, quien le acompaña se enfada y se lo llevan corriendo, con luces rojas. */
    desplome: ({ a, est, familiar }) => ({ dur: 7400, sonido: 'desplome', html: `<div class="dos-tiempos grave"><div class="t1">
        ${['grave', 'sueno', 'dormido'].map((x, i) => `<div class="ojos o${i}">${enCama(a, { ...est, expresion: x, sudor: i < 2, palidez: 1 }, '', '10 30 300 330')}</div>`).join('')}
        ${testigo(familiar, 'furia')}</div>
      <div class="t2"><svg class="lienzo" viewBox="0 0 400 300">${pasillo('CRÍTICOS', '#e08387')}<g class="m-carro"><g transform="translate(0 112)">${carro(a)}</g></g></svg></div><i class="alarma-roja"></i></div>` }),

    /** De dibujos animados: ojos en cruz, y al cielo con su aureola mientras pasa el ataúd dando botes. */
    ataud: ({ a, est, familiar }) => ({ dur: 8200, sonido: 'ataud', html: `<div class="dos-tiempos comico"><div class="t1">
        <div class="ojos o0">${enCama(a, { ...est, expresion: 'grave', palidez: 1 }, '', '10 30 300 330')}</div><div class="ojos o1">${enCama(a, { ...est, expresion: 'equis', sudor: false, palidez: 1 }, '', '10 30 300 330')}</div>
        ${testigo(familiar, 'panico')}</div>
      <div class="t2"><svg class="lienzo" viewBox="0 0 400 300">${pasillo('HASTA LUEGO', '#b9a7d6')}<g class="m-ataud"><g class="botes" transform="translate(20 150)">${ATAUD}</g></g>
        <g class="m-cielo"><g transform="translate(40 60) scale(.3)"><g fill="#fff" ${tr(4)}><path d="M110 270C40 130 -50 150 -60 190C-62 214 -44 222 -34 222C-40 246 -18 258 -2 254C2 280 40 296 110 290Z"/><path d="M210 270C280 130 370 150 380 190C382 214 364 222 354 222C360 246 338 258 322 254C318 280 280 296 210 290Z"/></g>${avatar(a, { expresion: 'alivio' }, { suelto: true })}<ellipse cx="160" cy="26" rx="46" ry="12" fill="none" stroke="#f2b705" stroke-width="9"/></g></g></svg></div></div>` }),

    /** La puerta del quirófano, y después, el despertar. */
    operado: ({ a, est, familiar, zona }) => ({ dur: 6800, sonido: 'operado', html: `<div class="dos-tiempos quiro"><div class="t1"><svg class="lienzo" viewBox="0 0 400 300">${pasillo('QUIRÓFANO', '#7fc4b4')}<g class="operando"><rect x="238" y="66" width="120" height="30" rx="8" fill="#e5383b" ${trazo}/><text x="298" y="87" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="inherit">OPERANDO</text></g>
        <g class="golpes-puerta" fill="#f2b705" ${tr(3)}>${[[170, 120], [140, 190], [190, 236]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 -20L6 -6L20 -6L9 4L13 18L0 10L-13 18L-9 4L-20 -6L-6 -6Z"/>`).join('')}</g></svg></div>
      <div class="t2">${enCama(a, { ...est, expresion: 'furia', sudor: false }, marcaDe(zona), '10 30 300 330')}${testigo(familiar, 'furia')}</div></div>` }),

    /** Quien acompaña se lo lleva de la mano. */
    seLoLleva: ({ a, familiar }) => ({ dur: 4200, sonido: 'seLoLleva', html: `<svg class="lienzo" viewBox="0 0 400 300">${pasillo('SALIDA', '#7cc6a0')}<g class="m-carro"><g transform="translate(0 78)">${familiar ? `<g transform="translate(34 -57) scale(.52)">${dePie(familiar, 'furia')}</g>` : ''}<g transform="translate(-44 -57) scale(.52)">${dePie(a, 'miedo')}</g></g></g></svg>` }),

    parada: ({ a, est }) => ({ dur: 4200, sonido: 'plano', html: enCama(a, { ...est, expresion: 'dormido', sudor: false, palidez: 1 }, '', '20 40 280 340') + `<div class="plano"><svg viewBox="0 0 320 70" preserveAspectRatio="none"><path pathLength="1" d="M0 40H40l6 -26l8 44l6 -18H96l5 -14l7 24l5 -10H320" fill="none" stroke="#5dff9b" stroke-width="3"/></svg></div>` })
};

function gotero(a, est, color) {
    return { dur: 3200, sonido: 'gota', html: enCama(a, { ...est, via: true }, '', '60 60 240 320')
        + `<div class="bolsa"><svg viewBox="0 0 110 190"><path d="M55 0V14" ${trazo}/><path d="M18 14H92V96C92 112 72 116 66 124H44C38 116 18 112 18 96Z" fill="#f4fbfd" ${tr(5)}/><g class="nivel"><path d="M22 34H88V94C88 106 70 110 64 120H46C40 110 22 106 22 94Z" fill="${color}"/></g><path d="M46 124H64V162H46Z" fill="#f4fbfd" fill-opacity=".9" ${trazo}/><circle class="gota" cx="55" cy="132" r="5" fill="${color}" stroke="${BORDE}" stroke-width="1.5"/><path d="M55 162V190" ${trazo}/></svg></div>` };
}

/** De cuerpo entero: el mismo dibujo de la consulta, con piernas. Pisa en y = 440. */
function dePie(a, expresion = 'alivio') {
    const c = colores(a), m = a.medico;
    const tela = m ? m.pijama : c.piel, zapato = m ? '#f4f8fa' : '#7fb4cf';
    const pierna = (x) => `<path d="M${x} 392V520" stroke="${tela}" stroke-width="${m ? 42 : 30}" stroke-linecap="round"/><path d="M${x - 8} 392V516" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".25"/>
        <path d="M${x - 24} 542C${x - 26} 518 ${x + 26} 518 ${x + 28} 542Z" fill="${zapato}" ${tr(3)}/>`;
    return `<g class="andar"><g transform="translate(-36 -21) scale(.85)">${pierna(137)}${pierna(183)}${avatar(a, { expresion }, { suelto: true })}</g></g>`;
}

function traslado(a, letrero, color, enCarro, medico) {
    const pon = (quien, x, y) => (quien ? `<g transform="translate(${x} ${y}) scale(.52)">${dePie(quien)}</g>` : '');
    const quien = enCarro ? pon(medico, -88, -97) + carro(a) : pon(medico, -54, -57) + pon(a, 44, -57);
    return { dur: 3400, sonido: 'ruedas', html: `<svg class="lienzo" viewBox="0 0 400 300">${pasillo(letrero, color)}<g class="m-carro"><g transform="translate(0 ${enCarro ? 112 : 78})">${quien}</g></g></svg>` };
}

export const hayEscena = (tipo) => !!ESCENAS[tipo];

/** Pone la escena en `capa` y avisa cuando termina o cuando la saltan. */
export function representar(capa, tipo, ctx, { titulo = '', alEmpezar, medico = '', velocidad = 1 } = {}) {
    const hacerla = ESCENAS[tipo];
    if (!hacerla || !velocidad) return Promise.resolve();
    const e = hacerla(ctx);
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dur = quieto ? 1200 : Math.round(e.dur * velocidad);

    return new Promise((listo) => {
        capa.innerHTML = `<div class="escena esc-${tipo}" style="--dur:${dur}ms"><div class="escena-dibujo">${e.html}</div><div class="escena-pie">${medico && `<i class="cara">${medico}</i>`}<p class="escena-titulo"></p><span class="escena-saltar">Toca para saltar</span><i class="escena-barra"></i></div></div>`;
        capa.querySelector('.escena-titulo').textContent = titulo;
        capa.hidden = false;
        alEmpezar?.(e.sonido);
        let hecho = false;
        const fin = () => {
            if (hecho) return;
            hecho = true;
            clearTimeout(reloj);
            capa.removeEventListener('click', fin);
            document.removeEventListener('keydown', tecla);
            capa.hidden = true;
            capa.textContent = '';
            listo();
        };
        const tecla = (ev) => { if (['Escape', 'Enter', ' '].includes(ev.key)) { ev.preventDefault(); fin(); } };
        const reloj = setTimeout(fin, dur);
        capa.addEventListener('click', fin);
        document.addEventListener('keydown', tecla);
    });
}
