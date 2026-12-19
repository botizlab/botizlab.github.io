/**
 * Todos los pacientes, por familias: primero el que lleva guía y después otros
 * que se le parecen, ya sin ayuda. Para añadir uno: su fichero y una línea aquí.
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

/** `nivel` es la etapa: dentro de una misma, las familias se pueden cambiar de sitio. */
export const FAMILIAS = [
    { id: 'garganta', nivel: 1, casos: [faringitis, virica, escarlatina] },
    { id: 'orina', nivel: 1, casos: [cistitis, cistitisEmbarazo] },
    { id: 'tos', nivel: 1, casos: [neumonia, bronquitis, tuberculosis] },
    { id: 'pleura', nivel: 2, casos: [neumotorax, neumotoraxLeve] },
    { id: 'ahogo', nivel: 2, casos: [asma, epoc, anafilaxia] },
    { id: 'corazon', nivel: 2, casos: [infarto, edemaPulmon, hiperpotasemia] },
    { id: 'mujer', nivel: 3, casos: [ectopico, torsion, preeclampsia] },
    { id: 'pecho', nivel: 3, casos: [embolia, diseccion, monoxido] },
    { id: 'infeccion', nivel: 3, casos: [neutropenia, meningitis] }
];

export const CASOS = FAMILIAS.flatMap((f) => f.casos.map((c) => Object.assign(c, { familia: f.id, nivel: f.nivel, pistas: c.pistas || PISTAS[c.id] })));
