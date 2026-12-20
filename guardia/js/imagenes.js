/**
 * Los resultados que se miran: placa, electro y ecografía.
 *
 * Se dibujan según lo que tenga el paciente, no son fotos. Así no hay derechos
 * de nadie de por medio, y cada hallazgo se puede poner o quitar.
 *
 * En la placa, como en las de verdad, la derecha del paciente queda a TU
 * izquierda.
 */

export function imagen(datos) {
    if (!datos) return '';
    if (datos.tipo === 'torax') return placaTorax(datos);
    if (datos.tipo === 'ecg') return tiraECG(datos);
    if (datos.tipo === 'eco') return (ECOS[datos.modo] || ecografia)(datos);
    return OTRAS[datos.tipo]?.(datos) || '';
}

let cuenta = 0;

function placaTorax({ neumo, tension, drenaje, derrame, neumonia, cardiomegalia, leve, cavidad, edema, mediastino }) {
    const n = ++cuenta;
    // El mediastino se va al lado contrario del aire
    const empuje = tension ? (neumo === 'der' ? 20 : -20) : 0;
    const campo = {
        der: 'M138 52C104 56 78 100 72 160C69 196 72 220 78 234C100 222 124 222 141 230Z',
        izq: 'M182 52C216 56 242 100 248 160C251 196 248 224 242 240C222 228 204 226 190 232L179 150Z'
    };
    const costillas = [];
    for (let i = 0; i < 8; i++) {
        const y = 62 + i * 22, a = Math.min(34 + i * 10, 82);
        costillas.push(`M152 ${y}C${150 - a * 0.5} ${y - 16} ${158 - a} ${y - 4} ${150 - a} ${y + 24}`);
        costillas.push(`M168 ${y}C${170 + a * 0.5} ${y - 16} ${162 + a} ${y - 4} ${170 + a} ${y + 24}`);
    }
    // El pulmón colapsado queda pegado al hilio, con el borde visible
    const munon = neumo === 'der'
        ? 'M140 96C120 104 110 130 114 158C118 180 130 190 142 186Z'
        : 'M180 96C200 104 210 130 206 158C202 180 190 190 178 186Z';

    return `<svg viewBox="0 0 320 290" class="img-placa" role="img" aria-label="Radiografía de tórax">
      <defs>
        <radialGradient id="pl${n}" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#8d979f"/><stop offset="1" stop-color="#2a3238"/></radialGradient>
        <filter id="bl${n}"><feGaussianBlur stdDeviation="2.2"/></filter>
        <filter id="bm${n}"><feGaussianBlur stdDeviation="5"/></filter>
        <clipPath id="cd${n}"><path d="${campo.der}"/></clipPath><clipPath id="ci${n}"><path d="${campo.izq}"/></clipPath>
      </defs>
      <rect width="320" height="290" fill="#07090b"/>
      <path d="M128 18H192L196 40C244 46 282 66 294 108L288 290H32L26 108C38 66 76 46 124 40Z" fill="url(#pl${n})" filter="url(#bl${n})"/>
      <g filter="url(#bl${n})">
        <path d="${campo.der}" fill="${neumo === 'der' ? '#050607' : '#1c2429'}"/>
        <path d="${campo.izq}" fill="${neumo === 'izq' ? '#050607' : '#1c2429'}"/>
      </g>
      ${['der', 'izq'].filter((l) => l !== neumo).map((l) => {
          const d = l === 'der' ? -1 : 1, x = 160 + d * 22;
          return `<g clip-path="url(#c${l[0]}${n})" stroke="#8b969d" stroke-width="2.4" opacity=".5" fill="none" filter="url(#bl${n})"><path d="M${x} 136q${d * 28} -30 ${d * 44} -56M${x} 142q${d * 34} -6 ${d * 62} -14M${x} 150q${d * 34} 12 ${d * 58} 34M${x} 156q${d * 18} 24 ${d * 30} 62"/></g>`;
      }).join('')}
      ${neumo ? `<path d="${munon}" fill="#66727a" filter="url(#bl${n})"/><path d="${munon}" fill="none" stroke="#dfe6ea" stroke-width="2"/>` : ''}
      ${neumonia ? `<ellipse cx="${neumonia === 'der' ? 106 : 214}" cy="186" rx="30" ry="26" fill="#cfd8dc" opacity=".75" filter="url(#bm${n})" clip-path="url(#c${neumonia[0]}${n})"/>` : ''}
      ${leve ? `<g clip-path="url(#ci${n})"><path d="M178 40H262V150C250 104 226 76 190 66Z" fill="#050607"/><path d="M188 66C226 76 250 104 256 168" fill="none" stroke="#dfe6ea" stroke-width="2"/></g><path d="M276 60L238 80" stroke="#ffd34d" stroke-width="2.500"/><text x="306" y="54" text-anchor="end" font-family="monospace" font-size="13" font-weight="700" fill="#ffd34d">AIRE</text>` : ''}
      ${cavidad ? `<g clip-path="url(#cd${n})"><ellipse cx="108" cy="104" rx="34" ry="30" fill="#b9c4c9" opacity=".6" filter="url(#bm${n})"/><g filter="url(#bl${n})" fill="#cfd8dc" opacity=".7"><circle cx="90" cy="136" r="6"/><circle cx="122" cy="140" r="5"/><circle cx="104" cy="150" r="4"/></g><circle cx="106" cy="100" r="15" fill="#0b0e10" stroke="#dfe6ea" stroke-width="5"/></g><path d="M44 92L86 98" stroke="#ffd34d" stroke-width="2.500"/><text x="10" y="84" font-family="monospace" font-size="13" font-weight="700" fill="#ffd34d">CAVIDAD</text>` : ''}
      ${edema ? `<g filter="url(#bm${n})" fill="#d6dde1" opacity=".72"><ellipse cx="112" cy="156" rx="34" ry="50" clip-path="url(#cd${n})"/><ellipse cx="212" cy="156" rx="34" ry="50" clip-path="url(#ci${n})"/></g><g stroke="#e7edf0" stroke-width="2" opacity=".7"><path d="M74 196h15M74 205h15M75 214h15M232 198h15M231 207h15M230 216h15"/></g>` : ''}
      ${derrame ? `<path d="${derrame === 'der' ? 'M66 178Q96 206 142 204V244H66Z' : 'M254 178Q224 206 178 204V250H254Z'}" fill="#d6dde1" filter="url(#bl${n})"/>` : ''}
      <path d="M${150 + empuje} 46H${170 + empuje}L${176 + empuje} 120C${214 + empuje + (cardiomegalia ? 22 : 0)} 150 ${222 + empuje + (cardiomegalia ? 22 : 0)} 200 ${206 + empuje} 232H${142 + empuje}C${134 + empuje} 200 ${138 + empuje} 150 ${146 + empuje} 120Z" fill="#dbe2e6" opacity=".92" filter="url(#bl${n})"/>
      ${mediastino ? `<path d="M118 62C130 46 190 46 206 62C214 92 208 122 196 136H130C114 122 110 92 118 62Z" fill="#dbe2e6" opacity=".9" filter="url(#bl${n})"/><text x="160" y="38" text-anchor="middle" font-family="monospace" font-size="13" font-weight="700" fill="#ffd34d" stroke="#07090b" stroke-width="3" paint-order="stroke">MEDIASTINO ANCHO</text>` : ''}
      <path d="M156 20V286" stroke="#f4f7f8" stroke-width="13" opacity=".3"/>
      <path d="M${157 + empuje * 0.6} 22C${157 + empuje * 0.6} 60 ${158 + empuje} 80 ${158 + empuje} 108" stroke="#12181c" stroke-width="8" fill="none" opacity=".75"/>
      <g stroke="#eef3f5" stroke-width="5.5" fill="none" opacity=".36">${costillas.map((d) => `<path d="${d}"/>`).join('')}</g>
      <path d="M148 52C120 40 84 46 56 60M172 52C200 40 236 46 264 60" stroke="#f4f7f8" stroke-width="9" stroke-linecap="round" fill="none" opacity=".75"/>
      <path d="M70 234C92 214 124 214 146 234M188 238C206 222 230 224 250 242" stroke="#e7edf0" stroke-width="6" fill="none" opacity=".75"/>
      ${drenaje ? `<path d="${drenaje === 'der' ? 'M34 206C70 190 104 150 118 78' : 'M286 206C250 190 216 150 202 78'}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>` : ''}
      <text x="22" y="32" fill="#fff" font-family="monospace" font-size="18" font-weight="700">D</text>
    </svg>`;
}

function tiraECG({ fc = 75, st = 0, der = 'II', irregular = false, picuda = false }) {
    const paso = Math.max(26, Math.round(60 / fc * 62));
    let d = 'M0 70', x = 0, i = 0;
    while (x < 330) {
        const p = irregular ? paso * (0.7 + ((i * 37) % 10) / 14) : paso;
        const k = Math.min(1, p / 50);
        // Con mucho potasio: sin onda P, QRS ancho y una T en punta
        if (picuda) { d += ' l12 0 l5 6 l8 -42 l10 52 l8 -16 q6 0 9 -10 l8 -38 l8 38 q3 10 8 10'; x += p; i++; d += ` L${Math.max(x, (i - 1) * p + 78)} 70`; continue; }
        d += ` l${5 * k} 0 ${irregular ? '' : `q${3 * k} -9 ${6 * k} 0`} l${4 * k} 0 l2 6 l4 -50 ${st ? `l3 ${44 - st} c${4 * k} ${-st * 0.9} ${12 * k} ${-st * 1.1} ${18 * k} 0` : `l4 60 l3 -16 q${6 * k} -12 ${14 * k} 0`}`;
        x += p; i++;
        d += ` L${x} 70`;
    }
    return `<svg viewBox="0 0 320 120" class="img-ecg" role="img" aria-label="Electrocardiograma a ${fc} latidos por minuto">
      <defs><pattern id="cuad" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M8 0H0V8" fill="none" stroke="#f0a9a4" stroke-width=".5"/></pattern>
      <pattern id="cuadG" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="url(#cuad)"/><path d="M40 0H0V40" fill="none" stroke="#e57f78" stroke-width="1"/></pattern></defs>
      <rect width="320" height="120" fill="#fff6f5"/><rect width="320" height="120" fill="url(#cuadG)"/>
      <path class="trazo-ecg" pathLength="1" d="${d}" fill="none" stroke="#1c2733" stroke-width="2.2" stroke-linejoin="round"/>
      <text x="8" y="16" font-family="monospace" font-size="12" font-weight="700" fill="#1c2733">${der} · ${fc} lpm</text></svg>`;
}

/** Azar con semilla: el ruido de la ecografía sale igual cada vez. */
function semilla(s) {
    return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

function ecografia({ modo = 'playa' }) {
    const r = semilla(modo === 'barras' ? 77 : 41);
    const barras = modo === 'barras';
    let lineas = '', arena = '';
    for (let y = 18; y < 100; y += 6) lineas += `<path d="M0 ${y}H320" stroke="#cfd8dc" stroke-width="${1 + r() * 2}" opacity="${0.25 + r() * 0.45}"/>`;
    for (let i = 0; i < (barras ? 18 : 620); i++) {
        arena += barras
            ? `<path d="M0 ${112 + i * 6}H320" stroke="#cfd8dc" stroke-width="${1 + r() * 2}" opacity="${0.25 + r() * 0.45}"/>`
            : `<circle cx="${(r() * 320).toFixed(0)}" cy="${(112 + r() * 106).toFixed(0)}" r="${(0.8 + r() * 1.6).toFixed(1)}" fill="#dfe7ea" opacity="${(0.2 + r() * 0.6).toFixed(2)}"/>`;
    }
    return `<svg viewBox="0 0 320 220" class="img-eco" role="img" aria-label="Ecografía pulmonar en modo M">
      <rect width="320" height="220" fill="#060809"/>${lineas}${arena}
      <path d="M0 105H320" stroke="#fff" stroke-width="5"/>
      <text x="8" y="14" font-family="monospace" font-size="11" fill="#ffd34d">MODO M</text>
      <text x="312" y="100" text-anchor="end" font-family="monospace" font-size="11" fill="#ffd34d">línea pleural</text></svg>`;
}

// ═══════════════════ Ecografías en modo B ═══════════════════

const T = '#1c2733';
const borde = (g = 4) => `stroke="${T}" stroke-width="${g}" stroke-linejoin="round" stroke-linecap="round"`;

/** El abanico de la sonda, con grano, y encima lo que toque. */
function modoB(dentro, texto, rotulos = []) {
    const n = ++cuenta, r = semilla(1234);
    let grano = '';
    for (let i = 0; i < 700; i++) grano += `<ellipse cx="${(r() * 320).toFixed(0)}" cy="${(r() * 230).toFixed(0)}" rx="${(1 + r() * 3).toFixed(1)}" ry="1" fill="#fff" opacity="${(0.04 + r() * 0.2).toFixed(2)}"/>`;
    return `<svg viewBox="0 0 320 230" class="img-eco" role="img" aria-label="${texto}"><defs><clipPath id="ab${n}"><path d="M112 8H208L306 178Q160 262 14 178Z"/></clipPath><filter id="eb${n}"><feGaussianBlur stdDeviation="1.6"/></filter></defs>
      <rect width="320" height="230" fill="#050708"/><g clip-path="url(#ab${n})"><rect width="320" height="230" fill="#39444a"/><g filter="url(#eb${n})">${dentro}</g>${grano}</g>
      ${rotulos.map(([x, y, t]) => `<text x="${x}" y="${y}" font-family="monospace" font-size="12" font-weight="700" fill="#ffd34d" stroke="#050708" stroke-width="3" paint-order="stroke" text-anchor="middle">${t}</text>`).join('')}</svg>`;
}
const fibras = (y, alto, n) => Array.from({ length: n }, (_, i) => `<path d="M0 ${y + i * alto / n}Q160 ${y + i * alto / n + 7} 320 ${y + i * alto / n - 5}" stroke="#aebbc2" stroke-width="1.4" opacity=".5" fill="none"/>`).join('');

const ECOS = {
    playa: ecografia,
    barras: ecografia,
    gemelo: () => modoB(`<rect width="320" height="34" fill="#7d8a91"/>${fibras(40, 48, 7)}<path d="M0 92Q160 100 320 88" stroke="#e9eff2" stroke-width="4" fill="none"/><path d="M62 96C90 92 224 90 262 96C274 106 258 132 222 136C170 142 110 140 78 130C56 122 52 102 62 96Z" fill="#07090a"/><path d="M0 138Q160 152 320 134" stroke="#e9eff2" stroke-width="4" fill="none"/>${fibras(152, 70, 8)}`,
        'Ecografía de la pantorrilla con una colección entre gemelo y sóleo', [[160, 66, 'GEMELO'], [160, 120, 'HEMATOMA'], [160, 182, 'SÓLEO']]),
    higado: () => modoB('<path d="M0 0H320V120C250 110 190 150 120 190L0 220Z" fill="#76838a"/><path d="M96 168C120 118 196 92 252 112C292 128 290 176 250 196C190 220 110 214 96 168Z" fill="#59656b"/><path d="M136 164C156 138 206 126 236 140C252 152 240 176 210 182C176 190 140 186 136 164Z" fill="#b6c2c8"/><path d="M70 196C100 150 150 108 262 98C272 96 276 104 262 108C170 120 126 150 90 204Z" fill="#050708"/>',
        'Ecografía abdominal con líquido libre entre el hígado y el riñón', [[92, 92, 'HÍGADO'], [196, 170, 'RIÑÓN'], [248, 88, 'LÍQUIDO']]),
    rinon: () => modoB('<path d="M0 0H320V60Q160 84 0 60Z" fill="#6d7a81"/><path d="M60 138C66 92 130 70 196 82C258 94 284 132 262 168C236 206 150 212 100 190C72 176 58 158 60 138Z" fill="#66727a"/><path d="M112 142C124 118 160 124 172 112C196 112 226 128 226 146C214 168 176 160 160 172C134 172 112 162 112 142Z" fill="#07090a"/><path d="M110 142C122 114 160 120 172 108C198 108 230 126 230 146C216 172 178 164 160 176C132 176 108 164 110 142Z" fill="none" stroke="#cbd5da" stroke-width="5"/>',
        'Ecografía del riñón con las cavidades dilatadas', [[160, 72, 'RIÑÓN'], [170, 200, 'DILATADO']]),
    utero: () => modoB('<path d="M0 0H320V70Q160 96 0 70Z" fill="#6d7a81"/><path d="M60 128C64 92 150 78 196 96C226 110 222 148 190 158C140 172 64 168 60 128Z" fill="#8b979e"/><path d="M88 128Q140 112 192 124" stroke="#dfe6ea" stroke-width="5" fill="none"/><path d="M40 168C90 186 190 186 232 152C262 150 280 176 250 198C190 226 90 222 40 168Z" fill="#050708"/><circle cx="252" cy="122" r="25" fill="#a9b5bc"/><circle cx="252" cy="122" r="11" fill="#12181c"/>',
        'Ecografía del útero, vacío, con una masa a un lado y líquido libre', [[132, 108, 'ÚTERO VACÍO'], [254, 92, 'MASA'], [150, 204, 'LÍQUIDO']]),
    ovario: () => modoB('<path d="M0 0H320V58Q160 82 0 58Z" fill="#6d7a81"/><path d="M34 150C38 118 84 108 108 120C124 130 120 158 102 166C74 174 36 174 34 150Z" fill="#8b979e"/><path d="M124 140C122 84 188 62 238 82C286 102 290 174 246 196C194 220 128 198 124 140Z" fill="#94a0a7"/><circle cx="196" cy="140" r="42" fill="#07090a"/><g fill="#07090a"><circle cx="146" cy="110" r="6"/><circle cx="164" cy="94" r="5"/><circle cx="246" cy="110" r="6"/><circle cx="262" cy="134" r="5"/><circle cx="254" cy="166" r="6"/><circle cx="148" cy="172" r="5"/></g>',
        'Ecografía del ovario izquierdo, muy grande y con un quiste', [[74, 100, 'ÚTERO'], [196, 145, 'QUISTE 7 cm'], [204, 66, 'OVARIO']]),
    bazo: () => modoB('<path d="M30 60C110 20 236 34 286 92C300 120 270 150 214 158C130 166 40 140 30 60Z" fill="#84919a"/><path d="M96 190C120 168 200 164 226 184C214 220 116 226 96 190Z" fill="#59656b"/><path d="M52 66L270 128" stroke="#ffd34d" stroke-width="2" stroke-dasharray="6 5"/>',
        'Ecografía abdominal con el bazo aumentado de tamaño', [[168, 84, 'BAZO 15 cm'], [160, 198, 'RIÑÓN']])
};

// ═══════════════════ Lo que se ve de cerca y los aparatos pequeños ═══════════════════

const OTRAS = {
    aorta: () => {
        const n = ++cuenta;
        return `<svg viewBox="0 0 320 250" class="img-placa" role="img" aria-label="TC de tórax con contraste: la aorta tiene dos canales separados por una membrana"><defs><filter id="ao${n}"><feGaussianBlur stdDeviation="1.1"/></filter></defs><rect width="320" height="250" fill="#050607"/>
          <g filter="url(#ao${n})"><ellipse cx="160" cy="126" rx="148" ry="108" fill="#59636a"/><ellipse cx="160" cy="126" rx="134" ry="95" fill="#737e85"/>
          <path d="M120 58C76 50 38 84 36 136C36 176 70 204 112 198C130 194 130 168 122 140Z" fill="#0c0f12"/><path d="M200 58C242 50 282 84 284 136C284 176 250 204 212 198C192 194 192 168 200 140Z" fill="#0c0f12"/>
          <path d="M120 60Q160 46 200 60L206 152Q160 178 118 152Z" fill="#88939a"/>
          <circle cx="150" cy="96" r="31" fill="#f7fafb"/><path d="M128 74C144 88 146 108 132 121A31 31 0 0 1 128 74Z" fill="#9aa6ad"/><path d="M128 74C144 88 146 108 132 121" stroke="#2a3238" stroke-width="3" fill="none"/>
          <circle cx="196" cy="168" r="21" fill="#f7fafb"/><path d="M186 150C198 160 200 176 190 188A21 21 0 0 1 186 150Z" fill="#9aa6ad"/><path d="M186 150C198 160 200 176 190 188" stroke="#2a3238" stroke-width="3" fill="none"/>
          <path d="M136 184Q156 174 176 184L174 210Q158 222 140 210Z" fill="#f4f7f8"/><circle cx="156" cy="196" r="8" fill="#737e85"/></g>
          <g stroke="#ffd34d" stroke-width="2.500" fill="none"><path d="M84 64L134 92M262 206L204 176"/></g>
          <g font-family="monospace" font-size="13" font-weight="700" fill="#ffd34d" stroke="#050607" stroke-width="3" paint-order="stroke" text-anchor="middle"><text x="76" y="58">DOS CANALES</text><text x="262" y="222">AORTA</text></g><text x="12" y="24" fill="#fff" font-family="monospace" font-size="16" font-weight="700">D</text></svg>`;
    },

    angiotc: () => {
        const n = ++cuenta;
        // Corte del tórax visto desde los pies: la derecha del paciente queda a la izquierda
        return `<svg viewBox="0 0 320 250" class="img-placa" role="img" aria-label="TC de tórax con contraste: trombos en las dos arterias pulmonares"><defs><filter id="an${n}"><feGaussianBlur stdDeviation="1.1"/></filter></defs><rect width="320" height="250" fill="#050607"/>
          <g filter="url(#an${n})"><ellipse cx="160" cy="126" rx="148" ry="108" fill="#59636a"/><ellipse cx="160" cy="126" rx="134" ry="95" fill="#737e85"/>
          <path d="M134 58C84 48 38 84 36 136C36 176 70 204 112 198C136 194 140 168 136 140Z" fill="#0c0f12"/><path d="M188 58C238 48 282 84 284 136C284 176 250 204 208 198C184 194 182 168 186 140Z" fill="#0c0f12"/>
          <g stroke="#59646b" stroke-width="3" fill="none"><path d="M112 130L66 108M112 140L60 156M106 146L86 182M210 130L256 108M212 140L262 156M216 146L236 182"/></g>
          <path d="M134 62Q160 48 188 62L192 150Q160 176 130 150Z" fill="#88939a"/><circle cx="134" cy="92" r="17" fill="#eef3f5"/><path d="M152 78C176 70 190 86 186 108L222 126C232 132 228 146 214 144L176 130L144 136L108 146C94 148 90 134 102 128L146 112Z" fill="#f7fafb"/><circle cx="184" cy="166" r="13" fill="#eef3f5"/>
          <path d="M106 131L138 121L140 128L108 139Z" fill="#6e7980"/><path d="M186 117L218 132L215 139L184 125Z" fill="#6e7980"/>
          <path d="M142 178Q160 168 178 178L176 204Q160 216 144 204Z" fill="#f4f7f8"/><circle cx="160" cy="190" r="8" fill="#737e85"/><path d="M160 208V226" stroke="#f4f7f8" stroke-width="7"/></g>
          <g stroke="#ffd34d" stroke-width="2.500" fill="none"><path d="M76 84L112 124M248 84L212 122"/></g>
          <g font-family="monospace" font-size="13" font-weight="700" fill="#ffd34d" stroke="#050607" stroke-width="3" paint-order="stroke" text-anchor="middle"><text x="72" y="78">TROMBO</text><text x="250" y="78">TROMBO</text></g><text x="12" y="24" fill="#fff" font-family="monospace" font-size="16" font-weight="700">D</text></svg>`;
    },

    lcr: ({ turbio }) => {
        const tubo = (x, liquido, nombre) => `<g transform="translate(${x} 18)"><rect x="-4" y="0" width="56" height="18" rx="6" fill="#2fb9e6" ${borde(4)}/><path d="M0 18H48V104Q48 128 24 128T0 104Z" fill="#fff" ${borde(4)}/><path d="M4 48H44V104Q44 124 24 124T4 104Z" fill="${liquido}"/><text x="24" y="152" text-anchor="middle" font-size="15" font-weight="700" fill="${T}">${nombre}</text></g>`;
        return `<svg viewBox="0 0 320 186" role="img" aria-label="Líquido cefalorraquídeo ${turbio ? 'turbio' : 'claro'}"><rect width="320" height="186" fill="#d7e8ee"/>${tubo(72, turbio ? '#e6dfb4' : '#e4f5fb', turbio ? 'Turbio' : 'Claro')}${tubo(200, '#e4f5fb', 'Normal')}</svg>`;
    },

    garganta: ({ placas, absceso }) => `<svg viewBox="0 0 320 220" role="img" aria-label="Garganta${placas ? ' con placas en las amígdalas' : absceso ? ' con el paladar abombado en un lado y la campanilla desviada' : ''}"><rect width="320" height="220" fill="#f0b9a0"/>
      <path d="M36 112C60 30 260 30 284 112C262 206 58 206 36 112Z" fill="#c95a5f" ${borde(6)}/><path d="M58 112C80 48 240 48 262 112C240 186 80 186 58 112Z" fill="#5c1d2a" ${borde()}/>
      <path d="M74 76Q160 34 246 76L238 94Q160 62 82 94Z" fill="#fff" ${borde(3)}/><path d="${absceso ? 'M168 72Q180 128 196 112Q206 98 194 72Z' : 'M150 72Q160 126 170 72Z'}" fill="#e0707a" ${borde(3.5)}/>
      <ellipse cx="108" cy="122" rx="25" ry="31" fill="#e2454f" ${borde()}/><ellipse cx="212" cy="122" rx="25" ry="31" fill="#e2454f" ${borde()}/>
      ${absceso ? `<path d="M72 104C78 66 130 58 152 84C168 112 146 152 112 154C84 152 68 132 72 104Z" fill="#ea5560" ${borde()}/><path d="M92 92Q112 74 134 88" stroke="#ffb3b3" stroke-width="6" stroke-linecap="round" fill="none"/>` : ''}
      ${placas ? `<g fill="#fff6d6" ${borde(2)}><circle cx="102" cy="108" r="6"/><circle cx="116" cy="122" r="7"/><circle cx="103" cy="137" r="5"/><circle cx="206" cy="110" r="7"/><circle cx="220" cy="126" r="6"/><circle cx="207" cy="138" r="5"/></g>` : ''}
      <path d="M88 172C104 140 216 140 232 172C206 186 114 186 88 172Z" fill="#f08a8f" ${borde()}/></svg>`,

    test: ({ positivo, nombre }) => `<svg viewBox="0 0 320 130" role="img" aria-label="Test ${positivo ? 'positivo' : 'negativo'}"><rect width="320" height="130" fill="#d7e8ee"/><rect x="30" y="26" width="260" height="78" rx="18" fill="#fff" ${borde(5)}/>
      <rect x="112" y="46" width="112" height="38" rx="8" fill="#f3efe6" ${borde(3.5)}/><rect x="136" y="48" width="7" height="34" fill="#c2325a"/>${positivo ? '<rect x="184" y="48" width="7" height="34" fill="#c2325a"/>' : ''}
      <ellipse cx="258" cy="65" rx="15" ry="11" fill="#f3d9d9" ${borde(3.5)}/><g font-size="14" font-weight="700" fill="${T}" text-anchor="middle"><text x="140" y="42">C</text><text x="188" y="42">T</text><text x="168" y="99" font-size="11">${nombre}</text></g></svg>`,

    tira: ({ valores }) => {
        const tono = { 'neg': '#f4e6b0', '+': '#d9b3cf', '++': '#b27bb0', '+++': '#8a4a96' };
        return `<svg viewBox="0 0 320 ${24 + valores.length * 34}" role="img" aria-label="Tira de orina"><rect width="320" height="300" fill="#fff"/><rect x="26" y="-10" width="46" height="400" fill="#fbfbf7" ${borde()}/>
          ${valores.map(([n, v], i) => `<rect x="33" y="${14 + i * 34}" width="32" height="24" fill="${tono[v]}" ${borde(2.5)}/><text x="92" y="${32 + i * 34}" font-size="17" fill="${T}">${n}</text><text x="298" y="${32 + i * 34}" text-anchor="end" font-size="17" font-weight="700" fill="${v === 'neg' ? '#55666f' : '#8a2f7a'}">${v === 'neg' ? 'negativo' : v}</text>`).join('')}</svg>`;
    },

    glucometro: ({ valor }) => `<svg viewBox="0 0 320 150" role="img" aria-label="Glucemia ${valor}"><rect width="320" height="150" fill="#d7e8ee"/><rect x="50" y="12" width="220" height="126" rx="28" fill="#3c4a54" ${borde(5)}/><rect x="76" y="30" width="168" height="90" rx="10" fill="${valor < 70 ? '#ffd9cf' : '#cfe8d8'}" ${borde()}/><text x="150" y="94" text-anchor="middle" font-size="58" font-weight="700" font-family="monospace" fill="${T}">${valor}</text><text x="214" y="94" text-anchor="middle" font-size="14" fill="${T}">mg/dl</text></svg>`,

    pierna: ({ morada, piel = '#f3c9a9' }) => `<svg viewBox="0 0 320 230" role="img" aria-label="Pantorrilla${morada ? ' hinchada y con un gran hematoma' : ''}"><defs><filter id="mo"><feGaussianBlur stdDeviation="9"/></filter><clipPath id="pi"><path d="M112 -10C86 50 ${morada ? 78 : 92} 110 120 170L126 240H194L200 170C${morada ? 246 : 228} 110 232 50 208 -10Z"/></clipPath></defs><rect width="320" height="230" fill="#bfe0d8"/>
      <g clip-path="url(#pi)"><rect width="320" height="230" fill="${piel}"/>${morada ? '<g filter="url(#mo)"><path d="M120 60C150 40 214 50 222 100C222 150 206 196 196 236H136C130 180 98 110 120 60Z" fill="#6a3d86"/><path d="M150 80C176 74 204 96 198 130C190 160 160 160 150 130Z" fill="#2f2352"/><path d="M120 190H200V236H120Z" fill="#8c7a3c" opacity=".7"/></g>' : ''}</g>
      <path d="M112 -10C86 50 ${morada ? 78 : 92} 110 120 170L126 240H194L200 170C${morada ? 246 : 228} 110 232 50 208 -10Z" fill="none" ${borde(6)}/><path d="M158 70Q164 110 158 150" fill="none" ${borde(3)} opacity=".4"/></svg>`,

    tobillo: ({ piel = '#f3c9a9' }) => `<svg viewBox="0 0 320 220" role="img" aria-label="Tobillo hinchado por fuera"><defs><filter id="to"><feGaussianBlur stdDeviation="7"/></filter></defs><rect width="320" height="220" fill="#bfe0d8"/><path d="M96 -10C98 50 92 96 80 122C66 152 72 186 100 190H268C290 188 288 162 264 152C220 138 186 122 178 90C172 60 174 20 174 -10Z" fill="${piel}" ${borde(6)}/><ellipse cx="138" cy="138" rx="34" ry="24" fill="#b0567a" opacity=".6" filter="url(#to)"/><path d="M118 112Q136 98 154 114" fill="none" ${borde(4)}/><path d="M250 166v14M262 166v14M238 165v12" ${borde(3)}/></svg>`,

    // De frente. El peroné queda por fuera, roto por encima del tobillo y desplazado
    'rx-tobillo': () => `<svg viewBox="0 0 320 290" class="img-placa" role="img" aria-label="Radiografía de tobillo con el peroné roto y desplazado"><defs><filter id="rt"><feGaussianBlur stdDeviation="1"/></filter><filter id="ru"><feGaussianBlur stdDeviation="6"/></filter></defs><rect width="320" height="290" fill="#07090b"/>
      <path d="M92 -10C88 90 74 150 76 196C82 256 120 290 160 290C214 290 246 256 244 200C240 150 226 90 224 -10Z" fill="#39454c" filter="url(#ru)"/>
      <g filter="url(#rt)" fill="#cfd9dd" stroke="#f2f6f7" stroke-width="3" stroke-linejoin="round"><path d="M142 -10L146 120C142 150 134 168 136 186H196C198 206 206 222 216 220C226 204 214 168 204 120L198 -10Z"/>
      <path d="M104 -10L110 92L118 108L126 84L122 -10Z"/><path d="M97 124L108 112L116 128C118 160 122 190 120 222C112 234 98 226 96 206C92 176 92 150 97 124Z"/>
      <path d="M134 206C150 196 182 196 200 204C206 222 204 240 194 250H138C128 238 128 220 134 206Z"/></g>
      <path d="M166 -10V150" stroke="#8c989e" stroke-width="18" opacity=".45" filter="url(#rt)"/><path d="M54 92L94 112" stroke="#ffd34d" stroke-width="2.500"/><text x="14" y="86" font-family="monospace" font-size="13" font-weight="700" fill="#ffd34d">FRACTURA</text><text x="292" y="32" text-anchor="end" fill="#fff" font-family="monospace" font-size="18" font-weight="700">D</text></svg>`,

    'rx-mano': ({ rota } = {}) => {
        const h = (x1, y1, x2, y2, g) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke-width="${g}"/>`;
        // Metacarpo y falanges de cada dedo, del pulgar al meñique
        const dedos = [[118, 158, -34, -38, 0.8], [138, 146, -17, -52, 1], [156, 142, -2, -56, 1.06], [174, 146, 13, -51, 0.98], [190, 154, 26, -42, 0.8]];
        return `<svg viewBox="0 0 320 290" class="img-placa" role="img" aria-label="Radiografía de mano y muñeca${rota ? ', con el radio roto cerca de la muñeca' : ''}"><defs><filter id="rm"><feGaussianBlur stdDeviation="1"/></filter><filter id="rn"><feGaussianBlur stdDeviation="5"/></filter></defs><rect width="320" height="290" fill="#07090b"/>
          <g stroke="#39454c" stroke-linecap="round" fill="none" filter="url(#rn)"><path d="M158 290V206" stroke-width="80"/><path d="M156 186L158 152" stroke-width="92"/>${dedos.map(([x, y, dx, dy]) => h(x, y, x + dx * 2.35, y + dy * 2.35, 25)).join('')}</g>
          <g stroke="#dfe7ea" stroke-linecap="round" fill="none" filter="url(#rm)">${h(146, 292, 142, 212, 19)}${h(178, 292, 182, 216, 12)}
          ${dedos.map(([x, y, dx, dy, k], i) => [[0, 0.95, 10], [1.1, 1.62, 9], ...(i ? [[1.74, 2.06, 7.5]] : []), [i ? 2.17 : 1.75, i ? 2.36 : 2.02, 6]].map(([a, b, g]) => h(x + dx * a, y + dy * a, x + dx * b, y + dy * b, g * k)).join('')).join('')}</g>
          <g fill="#c9d4d9" stroke="#07090b" stroke-width="2" filter="url(#rm)"><ellipse cx="134" cy="192" rx="11" ry="15" transform="rotate(24 134 192)"/><ellipse cx="156" cy="196" rx="11" ry="10"/><ellipse cx="177" cy="196" rx="10" ry="11"/><ellipse cx="126" cy="170" rx="10" ry="8"/><ellipse cx="143" cy="166" rx="8" ry="9"/><ellipse cx="160" cy="172" rx="10" ry="14"/><ellipse cx="180" cy="174" rx="11" ry="12"/></g>
          ${rota ? '<path d="M130 236L154 226L152 231L156 233L131 242Z" fill="#07090b"/><path d="M128 228L156 219" stroke="#f4f8f9" stroke-width="3.5" filter="url(#rm)"/><path d="M100 250L122 238" stroke="#ffd34d" stroke-width="3" fill="none"/><path d="M122 238l-9 1 5 7z" fill="#ffd34d"/>' : ''}
          <text x="22" y="32" fill="#fff" font-family="monospace" font-size="18" font-weight="700">D</text></svg>`;
    },

    'tc-abdomen': ({ rinon }) => `<svg viewBox="0 0 320 250" class="img-placa" role="img" aria-label="TC de abdomen${rinon ? ' con una laceración en el riñón derecho y un hematoma alrededor' : ''}"><defs><filter id="ta"><feGaussianBlur stdDeviation="1.6"/></filter></defs><rect width="320" height="250" fill="#050607"/><g filter="url(#ta)">
      <ellipse cx="160" cy="126" rx="146" ry="108" fill="#4a545a"/><ellipse cx="160" cy="126" rx="132" ry="95" fill="#20272b"/>
      <path d="M42 96C60 46 140 36 190 60C200 78 170 96 158 112C150 150 110 190 70 180C40 164 32 130 42 96Z" fill="#98a4ab"/><path d="M206 62C240 56 262 84 254 108C236 122 208 108 200 90Z" fill="#5b666c"/><path d="M252 118C278 120 280 160 258 178C244 170 240 136 252 118Z" fill="#a4b0b7"/>
      <ellipse cx="112" cy="184" rx="20" ry="15" fill="#c3cdd2"/><ellipse cx="212" cy="184" rx="20" ry="15" fill="#c3cdd2"/><circle cx="168" cy="146" r="10" fill="#eef3f5"/><ellipse cx="148" cy="148" rx="9" ry="7" fill="#a9b5bb"/>
      <path d="M140 170C146 158 178 158 184 170C186 188 172 196 162 214C152 196 138 188 140 170Z" fill="#f4f7f8"/><circle cx="162" cy="188" r="6" fill="#20272b"/>
      ${rinon ? '<path d="M76 190C76 162 104 152 130 162C150 172 148 206 124 218C98 226 76 214 76 190Z" fill="#69757c"/><path d="M94 180C98 168 122 168 130 178C134 192 124 200 112 199C100 198 92 190 94 180Z" fill="#c3cdd2"/><path d="M90 196L104 186L110 190L120 178L118 191L126 196L110 197L100 204Z" fill="#39444a"/>' : ''}</g>
      ${rinon ? '<path d="M60 224L92 204" stroke="#ffd34d" stroke-width="2.500"/><text x="18" y="240" font-family="monospace" font-size="13" font-weight="700" fill="#ffd34d">HEMATOMA</text>' : ''}<text x="18" y="30" fill="#fff" font-family="monospace" font-size="18" font-weight="700">D</text></svg>`
};
