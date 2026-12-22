/**
 * Lo que tienes delante cuando te sientas en tu sala. Cada cosa es un dibujo
 * suelto, para que el CSS la ponga donde quepa en el móvil y en el ordenador.
 * Se ve con tus ojos: de ti solo salen las manos y, en el espejo, la cara.
 */
import { avatar, bulto, colores, mezclar, tr } from './avatar.js';
import { dibujoMedalla } from './carrera.js';

const svg = (caja, dentro, extra = '') => `<svg viewBox="${caja}" aria-hidden="true" ${extra}>${dentro}</svg>`;
/** Un rectángulo con volumen. */
const caja = (x, y, w, h, r, color, luz = 'vol-ropa') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${luz})" ${tr(2.5)}/>`;
const sombra = (cx, cy, rx, ry = 8) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#6b4a2c" opacity=".22"/>`;
const pulso = (d) => `<path class="pulso-mesa" pathLength="1" d="${d}" fill="none" stroke="#5dff9b" stroke-width="3.500" stroke-linejoin="round"/>`;

/** La ventana, con la luz que haya fuera. */
export function ventana(hora) {
    const noche = hora < 7 || hora >= 21, tarde = hora >= 18 && hora < 21;
    const cielo = noche ? ['#142a4a', '#3a5a8c'] : tarde ? ['#f59a6b', '#ffe0ad'] : ['#58bfe9', '#e2f6fd'];
    const astro = noche ? '<circle cx="150" cy="34" r="14" fill="#fdf6d8"/><g fill="#fff"><circle cx="36" cy="28" r="2"/><circle cx="70" cy="44" r="1.500"/><circle cx="98" cy="22" r="1.800"/><circle cx="184" cy="54" r="1.500"/></g>'
        : `<circle cx="152" cy="36" r="16" fill="${tarde ? '#fff0c4' : '#ffe066'}"/><g fill="#fff" opacity=".9"><ellipse cx="52" cy="42" rx="26" ry="9"/><circle cx="46" cy="36" r="11"/><circle cx="62" cy="38" r="8"/></g>`;
    return svg('0 0 208 124', `<defs><linearGradient id="cielo" x2="0" y2="1"><stop stop-color="${cielo[0]}"/><stop offset="1" stop-color="${cielo[1]}"/></linearGradient><clipPath id="cristal"><rect x="10" y="8" width="188" height="100" rx="10"/></clipPath></defs>
      <g clip-path="url(#cristal)"><rect width="208" height="124" fill="url(#cielo)"/>${astro}<path d="M0 92Q44 66 96 86T208 78V124H0Z" fill="${noche ? '#24493f' : '#a9dc97'}"/><path d="M0 104Q70 84 130 100T208 96V124H0Z" fill="${noche ? '#1c3b34' : '#86c97a'}"/></g>
      <path d="M104 8V108M10 60H198" stroke="#fff" stroke-width="6"/><rect x="10" y="8" width="188" height="100" rx="10" fill="none" stroke="#fff" stroke-width="10"/><rect x="5" y="3" width="198" height="110" rx="14" fill="none" ${tr(3)}/><rect x="0" y="110" width="208" height="12" rx="6" fill="#fff" ${tr(3)}/>`);
}

/** El armario: en una puerta, el espejo contigo dentro; en el otro lado, tu ropa. */
export function armario(medico) {
    const percha = (x, color, largo) => `<path d="M${x - 11} 84L${x} 76L${x + 11} 84" fill="none" ${tr(4)}/>${bulto(`M${x - 12} 84H${x + 12}L${x + 14} ${84 + largo}H${x - 14}Z`, color, 'vol-ropa')}`;
    return svg('0 0 200 340', `<defs><clipPath id="luna"><rect x="17" y="30" width="80" height="206" rx="12"/></clipPath><linearGradient id="azogue" x2="1" y2="1"><stop stop-color="#e9f8fe"/><stop offset="1" stop-color="#b5dff0"/></linearGradient></defs>
      ${caja(2, 6, 196, 334, 16, '#fdfefe')}<rect x="106" y="18" width="80" height="304" rx="10" fill="#b9d3df"/><path d="M106 72H186" stroke="#fff" stroke-width="6"/>
      <g>${bulto('M118 66C116 44 134 38 146 42C160 38 170 48 168 66Z', medico.medico.pijama, 'vol-ropa')}<rect x="114" y="60" width="60" height="9" rx="4.500" fill="${mezclar(medico.medico.pijama, '#ffffff', 0.35)}"/></g>
      <path d="M106 78H186" stroke="#8fa9b6" stroke-width="5"/>${percha(122, '#ffffff', 138)}${percha(146, medico.medico.pijama, 92)}${percha(169, '#ffd7a1', 92)}
      <g>${caja(112, 272, 34, 18, 8, '#ffffff')}${caja(148, 272, 34, 18, 8, '#ffffff')}<path d="M106 294H186" stroke="#fff" stroke-width="6"/></g>
      <rect x="10" y="18" width="94" height="304" rx="12" fill="#fff" ${tr(3)}/><rect x="17" y="30" width="80" height="206" rx="12" fill="url(#azogue)"/>
      <g clip-path="url(#luna)"><g transform="translate(-23 76) scale(.5)">${avatar(medico, { expresion: 'alivio' }, { suelto: true })}</g><path d="M22 92L70 26H88L22 118Z" fill="#fff" opacity=".4"/></g>
      <rect x="17" y="30" width="80" height="206" rx="12" fill="none" stroke="#2fb9e6" stroke-width="4"/><circle cx="92" cy="262" r="5" fill="#9fb6c1"/>`);
}

/** Un teléfono de los de siempre, para llamar al doctor Botiz. */
export const telefono = () => svg('0 0 120 96', `${sombra(60, 88, 54)}<path d="M96 70q22 4 14 -12t8 -14" fill="none" stroke="#a3252c" stroke-width="4" stroke-linecap="round"/>
  ${bulto('M28 42C30 34 36 32 42 32H78C84 32 90 34 92 42L104 76C106 84 102 88 94 88H26C18 88 14 84 16 76Z', '#e5484f', 'vol-ropa')}
  <circle cx="60" cy="60" r="19" fill="#fff"/><circle cx="60" cy="60" r="19" fill="url(#vol-bola)"/><g fill="#a3252c">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${(60 + 12.5 * Math.cos(i * 0.785)).toFixed(1)}" cy="${(60 + 12.5 * Math.sin(i * 0.785)).toFixed(1)}" r="2.800"/>`).join('')}</g><circle cx="60" cy="60" r="5" fill="#e5484f"/>
  ${bulto('M12 34C8 14 30 6 60 6S112 14 108 34C107 40 90 41 88 34C87 28 84 24 76 24H44C36 24 33 28 32 34C30 41 13 40 12 34Z', '#d6353d', 'vol-ropa')}`, 'class="de-telefono"');

/** El manual, gordo y con marcapáginas. */
export const manual = () => svg('0 0 116 96', `${sombra(60, 88, 52)}<path d="M18 74L22 60H106V84H26C20 84 16 80 18 74Z" fill="#fff" ${tr(2.5)}/><path d="M26 68H104M25 73H104M26 78H104" stroke="#c6d6de" stroke-width="2"/>
  ${bulto('M22 8H98C104 8 108 12 108 18V62H26C20 62 14 66 14 74V18C14 12 16 8 22 8Z', '#2287b5', 'vol-ropa')}<path d="M14 74C14 66 20 62 26 62H108" fill="none" stroke="#14658a" stroke-width="3"/><path d="M24 8V62" stroke="#14658a" stroke-width="3"/>
  <circle cx="66" cy="31" r="16" fill="#fff"/><path d="M66 22V40M57 31H75" stroke="#dc3a40" stroke-width="7" stroke-linecap="round"/><rect x="44" y="51" width="44" height="5" rx="2.500" fill="#fff" opacity=".75"/><path d="M88 60V82L94 77L100 82V60Z" fill="#ffc233"/>`);

/** Tu libreta de la consulta, de espiral y con su lápiz. Los renglones se van tachando según lo que lleves. */
export function libreta(hechas = 0, total = 4) {
    const n = Math.min(Math.max(total, 1), 5), listas = total ? Math.floor(hechas / total * n) : 0;
    const renglon = (i) => {
        const y = 33 + i * (52 / n), h = i < listas;
        return `<rect x="24" y="${y - 5}" width="9" height="9" rx="2" fill="#fff" stroke="#34444e" stroke-width="2"/>${h ? `<path d="M25 ${y}l3 4 7-9" fill="none" stroke="#1f9d55" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M39 ${y}H${70 - i % 2 * 8}" stroke="#93a3ab" stroke-width="4" stroke-linecap="round"/><path d="M37 ${y + 1}L${73 - i % 2 * 8} ${y - 1}" stroke="#dc3a40" stroke-width="2" stroke-linecap="round"/>`
            : `<text x="38" y="${y + 5}" font-size="13" font-weight="800" fill="#34444e" letter-spacing="1">????</text>`}`;
    };
    return svg('0 0 100 104', `${sombra(50, 98, 40, 6)}<g transform="rotate(-4 50 54)"><rect x="16" y="14" width="68" height="82" rx="7" fill="#c98a2b"/>${bulto('M14 12H82C85 12 87 14 87 17V88C87 91 85 93 82 93H14C11 93 9 91 9 88V17C9 14 11 12 14 12Z', '#fffbe8', 'vol-ropa')}<path d="M19 22V93" stroke="#f0a3a6" stroke-width="2"/>
      ${Array.from({ length: n }, (_, i) => renglon(i)).join('')}
      <g fill="none" stroke="#5c6f7a" stroke-width="3.500" stroke-linecap="round">${[20, 32, 44, 56, 68, 79].map((x) => `<path d="M${x} 18C${x - 6} 14 ${x - 4} 4 ${x + 1} 5S${x + 5} 12 ${x + 2} 16"/>`).join('')}</g></g>
      <g transform="translate(84 40) rotate(16)">${caja(-5, 0, 10, 42, 2, '#ffc233')}<path d="M-5 42H5L0 54Z" fill="#f3d3ae" ${tr(2)}/><path d="M-1.800 49.500H1.800L0 54Z" fill="#34444e"/><rect x="-5" y="-7" width="10" height="9" rx="3" fill="#f58a96" ${tr(2)}/></g>`);
}

/** Lo de ver pacientes y comprar: 'movil' o 'pc'. */
export const pantalla = (con) => (con === 'movil'
    ? svg('0 0 100 120', `${sombra(50, 112, 42)}${bulto('M20 112L30 88H70L80 112Z', '#b7c8d2', 'vol-ropa')}${caja(22, 4, 56, 94, 12, '#f7fbfd')}<rect x="28" y="14" width="44" height="74" rx="6" fill="#14384c"/><path d="M44 9H56" stroke="#9fb2bd" stroke-width="3" stroke-linecap="round"/>${pulso('M30 36H39l4 -11l6 22l6 -15h4l3 4H70')}<g><rect x="33" y="58" width="15" height="15" rx="4" fill="#2fb9e6"/><rect x="52" y="58" width="15" height="15" rx="4" fill="#ffc233"/></g>`)
    : svg('0 0 160 120', `${sombra(80, 112, 62)}${bulto('M58 110L66 88H94L102 110Z', '#b7c8d2', 'vol-ropa')}${caja(8, 4, 144, 88, 12, '#f7fbfd')}<rect x="17" y="13" width="126" height="68" rx="6" fill="#14384c"/>${pulso('M20 44H52l6 -18l9 36l8 -26h11l5 8H140')}<g><rect x="24" y="64" width="11" height="11" rx="3" fill="#2fb9e6"/><rect x="40" y="64" width="11" height="11" rx="3" fill="#ffc233"/></g>`));

/** El corcho, con las medallas que ya tienes y lo que llevas hoy. */
export const corcho = (medallas, hoy) => svg('0 0 120 92', `${caja(2, 2, 116, 88, 10, '#fff')}<rect x="9" y="9" width="102" height="74" rx="5" fill="#e0b98c"/>
  ${[0, 1, 2].map((i) => `<g transform="translate(${16 + i * 19} 16) scale(.62)">${dibujoMedalla(i < medallas.length).replace('<svg', '<svg width="30" height="38"')}</g>`).join('')}
  <g transform="rotate(4 90 48)"><rect x="76" y="30" width="30" height="34" rx="2" fill="#ffe98f"/><text x="91" y="44" text-anchor="middle" font-size="9" font-weight="700" fill="#6b5410">Hoy</text><text x="91" y="58" text-anchor="middle" font-size="13" font-weight="800" fill="#6b5410">${hoy}</text><circle cx="91" cy="31" r="3" fill="#dc3a40"/></g>
  <g transform="rotate(-3 40 62)"><rect x="16" y="50" width="50" height="24" rx="2" fill="#fff"/><path d="M21 58H60M21 65H50" stroke="#bcd0da" stroke-width="3"/><circle cx="41" cy="50" r="3" fill="#2fb9e6"/></g>`);

export const trofeo = () => svg('0 0 80 92', `${sombra(40, 86, 26, 5)}<path d="M18 16H8C6 34 14 42 24 42M62 16H72C74 34 66 42 56 42" fill="none" stroke="#e0a21c" stroke-width="6" stroke-linecap="round"/>${bulto('M16 8H64C66 36 54 52 40 52S14 36 16 8Z', '#ffc233', 'vol-ropa')}<path d="M40 52V68" stroke="#e0a21c" stroke-width="9"/>${caja(22, 66, 36, 18, 5, '#8a6a48')}<path d="M40 17l3.500 7 7.700 1-5.600 5.300 1.400 7.700L40 34.300 33 38l1.400-7.700L28.800 25l7.700-1z" fill="#fff" opacity=".9"/>`);

/** La foto de la pared, con quien tengas de amistades. */
export function foto(gente) {
    const quien = gente.slice(0, 3), hueco = quien.length > 2 ? 30 : 38, izq = 60 - (quien.length - 1) * hueco / 2;
    return svg('0 0 120 92', `<defs><clipPath id="marco-foto"><rect x="11" y="11" width="98" height="70" rx="4"/></clipPath></defs>${caja(2, 2, 116, 88, 10, '#ffffff')}<rect x="11" y="11" width="98" height="70" rx="4" fill="#bfe8f8"/><g clip-path="url(#marco-foto)">
      ${quien.length ? quien.map((x, i) => `<g transform="translate(${izq + i * hueco - 35} 14) scale(.22)">${avatar(x.medico, { expresion: 'alivio' }, { suelto: true })}</g>`).join('') : '<path d="M60 66C30 44 40 24 60 38C80 24 90 44 60 66Z" fill="#ff8fa3"/>'}</g>`);
}

export const sobre = () => svg('0 0 92 64', `${sombra(46, 58, 40, 6)}<g transform="rotate(-6 46 32)">${caja(8, 8, 76, 46, 6, '#fffdf6')}<path d="M10 12L46 36L82 12" fill="none" stroke="#c9b68c" stroke-width="3" stroke-linejoin="round"/><circle cx="46" cy="35" r="8" fill="#dc3a40"/></g>`);

export const taza = () => svg('0 0 70 80', `${sombra(32, 73, 28, 6)}<path class="humo" d="M24 20q-6 -8 0 -16M38 20q-6 -8 0 -16" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M50 36Q66 36 62 50T48 60" fill="none" stroke="#e8f1f5" stroke-width="7"/>${bulto('M10 28H54L50 68C50 72 46 74 42 74H22C18 74 14 72 14 68Z', '#ffffff', 'vol-ropa')}<ellipse cx="32" cy="28" rx="22" ry="5" fill="#7a4b2b"/><path d="M32 56c-9 -6 -6 -13 0 -8 6 -5 9 2 0 8z" fill="#ff5d77"/>`);

/** La hoja del siguiente paciente, en tus manos. El papel se escribe encima. */
export function hoja(medico) {
    const c = colores(medico), bata = medico.medico.bata, borde = mezclar(bata, '#5f8296', 0.28);
    const brazo = `${bulto('M-60 380C-40 280 -14 244 18 216L60 250C44 274 38 300 38 380H-60Z', bata, 'vol-ropa')}<path d="M18 216L60 250" stroke="${borde}" stroke-width="5" stroke-linecap="round"/>${bulto('M24 220C18 198 30 178 50 176C68 175 78 190 74 210C72 228 66 242 58 248C46 244 32 234 24 220Z', c.piel, 'vol-cara')}`;
    const pulgar = `${bulto('M40 200C40 188 52 182 62 186L86 194C96 198 94 211 84 211L62 211C50 214 40 210 40 200Z', c.piel, 'vol-cara')}<path d="M80 197Q88 199 87 206" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>`;
    const dos = (d) => `<g transform="translate(0 -28)">${d}</g><g transform="translate(320 -28) scale(-1 1)">${d}</g>`;
    return svg('0 0 320 300', `${dos(brazo)}<rect x="44" y="20" width="232" height="300" rx="16" fill="#8a5f3b"/><rect x="44" y="20" width="232" height="300" rx="16" fill="url(#vol-ropa)"/><rect x="56" y="36" width="208" height="280" rx="6" fill="#fffefb"/>
      <rect x="112" y="10" width="96" height="30" rx="10" fill="#c3d0d8"/><rect x="112" y="10" width="96" height="30" rx="10" fill="url(#vol-ropa)"/><circle cx="160" cy="14" r="9" fill="#c3d0d8"/><circle cx="160" cy="14" r="4" fill="#8a5f3b"/>${dos(pulgar)}`);
}
