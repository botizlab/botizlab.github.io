/** El paisaje, la caja y la nieve. Todo dibujado aquí. */
const trazo = 'stroke="#10264a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';

/** Siempre el mismo azar, para que las estrellas no bailen al recargar. */
const dado = (n) => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };

const abeto = (x, y, k, luces) => {
    const pisos = [[0, -150, 46], [0, -108, 64], [0, -60, 82]].map(([cx, cy, a]) => `<path d="M${cx} ${cy}C${cx + a * .4} ${cy + 40} ${cx + a * .8} ${cy + 56} ${cx + a} ${cy + 66}Q${cx} ${cy + 84} ${cx - a} ${cy + 66}C${cx - a * .8} ${cy + 56} ${cx - a * .4} ${cy + 40} ${cx} ${cy}Z" fill="#23724a" ${trazo}/><path d="M${cx} ${cy + 2}C${cx + a * .3} ${cy + 26} ${cx + a * .35} ${cy + 32} ${cx + a * .42} ${cy + 36}Q${cx + 8} ${cy + 26} ${cx} ${cy + 38}Q${cx - 8} ${cy + 26} ${cx - a * .42} ${cy + 36}C${cx - a * .35} ${cy + 32} ${cx - a * .3} ${cy + 26} ${cx} ${cy + 2}Z" fill="#fff"/>`).reverse().join('');
    const bolas = luces ? [[-22, -78, '#e5383b'], [18, -84, '#ffc233'], [-2, -62, '#2fb9e6'], [-40, -36, '#ffc233'], [36, -38, '#e5383b'], [4, -22, '#ff8fb1'], [-56, 2, '#2fb9e6'], [-20, 12, '#e5383b'], [24, 12, '#ffc233'], [58, 0, '#ff8fb1']].map(([a, b, c]) => `<g class="luz"><circle cx="${a}" cy="${b}" r="13" fill="${c}" opacity=".3"/><circle cx="${a}" cy="${b}" r="6.500" fill="${c}"/></g>`).join('') + `<path d="M0 -178L7 -161L25 -160L11 -148L16 -130L0 -140L-16 -130L-11 -148L-25 -160L-7 -161Z" fill="#ffc233" ${trazo}/>` : '';
    return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-11" y="10" width="22" height="34" fill="#7a5233" ${trazo}/>${pisos}${bolas}</g>`;
};

const hospital = `<g transform="translate(560 640)"><rect width="190" height="130" fill="#eef7fb" ${trazo}/><path d="M-12 4C-8 -18 8 -14 20 -18S60 -26 95 -22S170 -22 184 -16S204 -8 202 4Z" fill="#fff" ${trazo}/>
  <rect x="36" y="20" width="118" height="26" rx="6" fill="#e5383b" ${trazo}/><text x="95" y="39" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="inherit">URGENCIAS</text>
  ${[16, 138].map((x) => `<rect x="${x}" y="62" width="36" height="30" rx="4" fill="#ffd970" ${trazo}/><path d="M${x + 18} 62v30" ${trazo}/>`).join('')}<path d="M72 130V70H118V130" fill="#ffe9a8" ${trazo}/><path d="M95 70V130" ${trazo}/><circle cx="95" cy="60" r="11" fill="none" stroke="#2b9a57" stroke-width="7"/><path d="M88 70l7-5l7 5l-7 3z" fill="#e5383b"/></g>`;

export function pintarFondo() {
    const estrellas = Array.from({ length: 70 }, (_, i) => `<circle class="${i % 3 ? '' : 'estrella'}" style="animation-delay:-${(dado(i) * 3).toFixed(1)}s" cx="${(dado(i + 1) * 1000).toFixed(0)}" cy="${(dado(i + 200) * 560).toFixed(0)}" r="${(1.2 + dado(i + 400) * 2).toFixed(1)}" fill="#fff"/>`).join('');
    return `<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="noche" x2="0" y2="1"><stop offset="0" stop-color="#0e2146"/><stop offset=".55" stop-color="#27528c"/><stop offset=".8" stop-color="#6fa6d6"/></linearGradient><linearGradient id="nevado" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#c3dcee"/></linearGradient></defs>
      <rect width="1000" height="1000" fill="url(#noche)"/>${estrellas}<circle cx="690" cy="62" r="62" fill="#fff6d6" opacity=".14"/><circle cx="690" cy="62" r="40" fill="#fff6d6"/><g fill="#eaddae"><circle cx="678" cy="52" r="7"/><circle cx="704" cy="70" r="9"/><circle cx="686" cy="80" r="5"/></g>
      <path d="M0 720C160 640 300 700 440 690S760 640 1000 710V1000H0Z" fill="#9fc3e2"/>${abeto(120, 720, .62)}${abeto(225, 735, .8)}${abeto(850, 725, .7)}${abeto(935, 740, .95)}${hospital}
      <path d="M0 800C180 720 330 790 520 766S820 740 1000 800V1000H0Z" fill="url(#nevado)"/>${abeto(375, 842, 1.25, true)}
      <path d="M0 900C220 840 420 910 620 880S880 860 1000 890V1000H0Z" fill="#fff"/></svg>`;
}

export const CAJA = `<svg viewBox="0 0 300 300"><ellipse cx="150" cy="278" rx="130" ry="16" fill="#10264a" opacity=".35"/><g class="todo">
  <path class="brillo" d="M60 150L20 20H280L240 150Z" fill="#fff3b0"/>
  <path d="M46 136H254V262Q254 274 242 274H58Q46 274 46 262Z" fill="#d8343f" ${trazo}/><path d="M46 136H84V274H58Q46 274 46 262Z" fill="#b32430" opacity=".55"/><g fill="#fff" opacity=".85"><circle cx="102" cy="176" r="6"/><circle cx="84" cy="226" r="6"/><circle cx="206" cy="182" r="6"/><circle cx="226" cy="238" r="6"/><circle cx="112" cy="246" r="6"/></g>
  <rect x="130" y="136" width="40" height="138" fill="#f5fafc" ${trazo}/>
  <g class="tapa"><rect x="34" y="100" width="232" height="44" rx="12" fill="#e2505a" ${trazo}/><rect x="130" y="100" width="40" height="44" fill="#f5fafc" ${trazo}/>
    <path d="M150 100C110 96 72 84 78 56S130 50 150 100Z" fill="#f5fafc" ${trazo}/><path d="M150 100C190 96 228 84 222 56S170 50 150 100Z" fill="#f5fafc" ${trazo}/><path d="M142 92C120 84 100 78 98 66M158 92C180 84 200 78 202 66" fill="none" stroke="#9fc3e2" stroke-width="5" stroke-linecap="round"/><rect x="134" y="80" width="32" height="28" rx="10" fill="#fff" ${trazo}/></g></g></svg>`;

export const ALTAVOZ = `<svg viewBox="0 0 24 24" fill="none" stroke="#34444e" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="#2fb9e6"/><path class="ondas" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/><path class="corte" d="M16 9.500l5 5M21 9.500l-5 5" stroke="#d8343f"/></svg>`;

export function nevar(lienzo, quieto) {
    const c = lienzo.getContext('2d');
    let w, h, copos = [], antes = 0;
    const medir = () => {
        const k = Math.min(2, devicePixelRatio || 1);
        w = innerWidth; h = innerHeight;
        lienzo.width = w * k; lienzo.height = h * k;
        c.setTransform(k, 0, 0, k, 0, 0);
        copos = Array.from({ length: Math.min(110, Math.round(w * h / 7000)) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 3.2, f: Math.random() * 6 }));
    };
    function pintar(t) {
        const d = Math.min(0.05, (t - antes) / 1000);
        antes = t;
        c.clearRect(0, 0, w, h);
        c.fillStyle = 'rgba(255,255,255,.85)';
        for (const p of copos) {
            p.y += (16 + p.r * 16) * d;
            p.x += Math.sin(t / 1400 + p.f) * 12 * d;
            if (p.y > h + 5) { p.y = -5; p.x = Math.random() * w; }
            c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
        }
        if (!quieto) requestAnimationFrame(pintar);
    }
    medir();
    addEventListener('resize', () => { medir(); if (quieto) pintar(0); });
    requestAnimationFrame(pintar);
}
