/**
 * Todos los pacientes. Los primeros van por familias: uno que lleva guía y
 * después otros que se le parecen, ya sin ayuda, con alguien fácil y distinto
 * entre medias. Desde ahí llega todo el mundo mezclado, por rondas: en cada una,
 * como mucho una persona con cada problema.
 */
import { PISTAS } from '../pistas.js';
import faringitis from './faringitis.js';
import virica from './virica.js';
import escarlatina from './escarlatina.js';
import cistitis from './cistitis.js';
import cistitisEmbarazo from './cistitis-embarazo.js';
import neumonia from './neumonia.js';
import bronquitis from './bronquitis.js';
import tuberculosis from './tuberculosis.js';
import neumotorax from './neumotorax.js';
import neumotoraxLeve from './neumotorax-leve.js';
import asma from './asma.js';
import epoc from './epoc.js';
import anafilaxia from './anafilaxia.js';
import infarto from './infarto.js';
import edemaPulmon from './edema-pulmon.js';
import hiperpotasemia from './hiperpotasemia.js';
import ectopico from './ectopico.js';
import torsion from './torsion.js';
import preeclampsia from './preeclampsia.js';
import embolia from './embolia.js';
import diseccion from './diseccion.js';
import monoxido from './monoxido.js';
import neutropenia from './neutropenia.js';
import meningitis from './meningitis.js';
import { INFECCIONES } from './infecciones.js';
import { CORAZON } from './corazon.js';
import { METABOLISMO } from './metabolismo.js';
import { BARRIGA } from './barriga.js';
import { HUESOS } from './huesos.js';
import { otrasPersonas } from './otras-personas.js';

/** Cada problema con toda la gente que lo trae: [la primera persona, ...las demás]. */
const NUEVOS = [...INFECCIONES, ...CORAZON, ...METABOLISMO, ...BARRIGA, ...HUESOS];
const de = (...ids) => ids.map((id) => {
    const g = NUEVOS.find(([b]) => b.id === id);
    if (!g) throw new Error(`No hay ningún paciente ${id}`);
    return g[0];
});

/** `nivel` es la etapa: dentro de una misma, las familias se pueden cambiar de sitio. */
const PRIMERAS = [
    { id: 'garganta', nivel: 1, casos: [faringitis, virica, escarlatina] },
    { id: 'sala-1', nivel: 1, casos: de('nino-sano', 'gripe') },
    { id: 'orina', nivel: 1, casos: [cistitis, cistitisEmbarazo] },
    { id: 'sala-2', nivel: 1, casos: de('embarazo-sorpresa', 'esguince-tobillo') },
    { id: 'tos', nivel: 1, casos: [neumonia, bronquitis, tuberculosis] },
    { id: 'pleura', nivel: 2, casos: [neumotorax, neumotoraxLeve] },
    { id: 'sala-3', nivel: 2, casos: de('intoxicacion-etilica', 'deficit-b12') },
    { id: 'ahogo', nivel: 2, casos: [asma, epoc, anafilaxia] },
    { id: 'sala-4', nivel: 2, casos: de('gota', 'sincope-vasovagal') },
    { id: 'corazon', nivel: 2, casos: [infarto, edemaPulmon, hiperpotasemia] },
    { id: 'mujer', nivel: 3, casos: [ectopico, torsion, preeclampsia] },
    { id: 'sala-5', nivel: 3, casos: de('apendicitis', 'crisis-ansiedad') },
    { id: 'pecho', nivel: 3, casos: [embolia, diseccion, monoxido] },
    { id: 'infeccion', nivel: 3, casos: [neutropenia, meningitis] }
];

/** Cuánta gente distinta pasa, por lo menos, entre dos personas con lo mismo. */
export const SEPARA = 15;

/**
 * Los demás, mezclados siempre igual. Cada ronda coge a la siguiente persona de
 * cada problema, y quien trae lo mismo que alguien reciente espera un poco.
 */
function rondas(vistos) {
    const grupos = [...otrasPersonas(vistos), ...NUEVOS].map((g) => g.filter((c) => !vistos.includes(c)));
    let s = 20261224;
    const azar = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const puestos = [...vistos], salen = [], cual = (c) => c.base || c.id;
    for (let n = 0; grupos.some((g) => g[n]); n++) {
        const quedan = grupos.map((g) => g[n]).filter(Boolean).map((c) => [azar(), c]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
        const casos = [];
        while (quedan.length) {
            const cerca = puestos.slice(-SEPARA).map(cual), i = Math.max(0, quedan.findIndex((c) => !cerca.includes(cual(c))));
            const [c] = quedan.splice(i, 1);
            casos.push(c);
            puestos.push(c);
        }
        salen.push({ id: `ronda-${n + 1}`, nivel: 4 + n, casos });
    }
    return salen;
}

export const FAMILIAS = [...PRIMERAS, ...rondas(PRIMERAS.flatMap((f) => f.casos))];

export const CASOS = FAMILIAS.flatMap((f) => f.casos.map((c) => Object.assign(c, { familia: f.id, nivel: f.nivel, pistas: c.pistas || PISTAS[c.id] })));
