/**
 * Lo que pasa cuando un error es de los gordos: se pierde en el acto.
 *
 * Como en la vida real, no siempre sale mal. Cada error tiene su probabilidad,
 * según lo que haría de verdad, la edad y cómo estuviera el paciente. Si hay
 * suerte, se queda en el susto y en la nota; si no, hay `desenlace`, y la
 * pantalla lo cuenta con su escena.
 *
 * Nada de sangre, y a la infancia, a quien está protegido y a las embarazadas
 * se los llevan a críticos, donde los salvan. El ataúd, que es de broma, solo
 * sale con los demás.
 */

/** Qué se opera en cada problema que de verdad va a quirófano. */
export const ZONAS = [
    { id: 'cabeza', nombre: 'La cabeza' },
    { id: 'pecho', nombre: 'El pecho' },
    { id: 'barriga', nombre: 'La barriga' },
    { id: 'ingle', nombre: 'La ingle y los genitales' },
    { id: 'pierna', nombre: 'Un brazo o una pierna' }
];
const SE_OPERA = { ectopico: 'barriga', torsion: 'barriga', apendicitis: 'barriga', diseccion: 'pecho', testicular: 'ingle', perone: 'pierna' };
export const zonaBuena = (caso) => SE_OPERA[caso.diagnostico] || null;

/** Con esto no se bromea ni en broma: a estas personas siempre las salvan. */
const seSalva = (caso) => caso.edad < 16 || !!caso.protegido || caso.asignatura === 'Obstetricia' || !!caso.avatar?.embarazo;

/** Un antibiótico de más es un error, pero nadie se desploma por él. */
const SIN_SUSTO = ['Antibióticos', 'Cuidados', 'Vendas y ejercicio', 'Virus, hongos y vitaminas'];

/**
 * ¿Cómo de probable es que acabe mal, de 0 a 1?
 * `nota` es lo que dice el caso de ese error; `dano`, lo que quita a cualquiera.
 */
export function riesgo(caso, accion, { nota = null, vida = 0, dano = 0 }) {
    if (SIN_SUSTO.includes(accion.grupo)) return 0;
    const peque = caso.edad < 13;
    if (nota) {
        if (nota.puntos > -90) return 0;
        // Sin daño inmediato (una aspirina de más en alguien adulto) no hay desmayo que valga
        if (vida > -8 && !(peque && accion.id === 'aas') && nota.puntos > -120) return 0;
        return nota.puntos <= -150 ? 1 : nota.puntos <= -120 ? 0.8 : 0.5;
    }
    // Sientan mal, pero nadie se desploma por una dosis
    if (['sangre', 'puncion', 'furosemida'].includes(accion.id)) return 0;
    // Una pastilla del corazón a una criatura es grave siempre
    if (peque && accion.grupo === 'Corazón y circulación') return 1;
    if (dano < 8) return 0;
    return Math.min(1, dano / 35 * (peque ? 2.5 : caso.edad > 74 ? 1.4 : 1));
}

/** Al tratar o al hacer una prueba: null, o { tipo, motivo, fin }. */
export function trasActuar(e, accion, datos) {
    const p = riesgo(e.caso, accion, datos);
    if (!p || e.azar() >= p) return null;
    // El Reye es raro y tarda días: aquí se ve de golpe, y hay que decirlo
    const dice = accion.id === 'aas' && e.caso.edad < 16 ? 'En la infancia puede provocar el síndrome de Reye. Es raro y tarda días en aparecer, pero es tan grave que no se da. Aquí lo ves adelantado.' : datos.dice;
    const motivo = [`Por esto: ${accion.nombre.toLowerCase()}.`, dice].filter(Boolean).join(' ');
    // Quien acompaña a veces lo ve venir y se lo lleva antes de que haga efecto
    if (accion.id === 'aas' && e.caso.familiar && e.azar() < 0.4) return { tipo: 'seLoLleva', motivo, fin: 'enfado' };
    if (!seSalva(e.caso) && e.azar() < (p >= 0.8 ? 0.6 : 0.3)) return { tipo: 'ataud', motivo, fin: 'muerte' };
    return { tipo: 'desplome', motivo, fin: 'relevo' };
}

const EN_LA_ZONA = { cabeza: 'la cabeza', pecho: 'el pecho', barriga: 'la barriga', ingle: 'la ingle', pierna: 'la pierna' };

/** Al decidir adónde va: operar a quien no tocaba, o mandar a casa a quien no podía irse. */
export function trasDecidir(e, destino, zona) {
    const c = e.caso, bueno = Object.keys(c.destinos).filter((d) => c.destinos[d].bien);
    if (destino === 'quirofano' && zona) {
        const buena = zonaBuena(c);
        if (bueno.includes('quirofano') && zona === buena) return null;
        const motivo = bueno.includes('quirofano') ? `Le operaron ${EN_LA_ZONA[zona]}, y el problema estaba en otro sitio.` : `Le operaron ${EN_LA_ZONA[zona]} sin que hiciera falta. Esa cicatriz se queda para siempre.`;
        if (['cabeza', 'pecho'].includes(zona) && !seSalva(c) && e.azar() < 0.5) return { tipo: 'ataud', zona, motivo, fin: 'muerte' };
        return { tipo: 'operado', zona, motivo, fin: 'relevo' };
    }
    if (destino === 'alta' && !bueno.includes('alta')) {
        const urge = bueno.some((d) => ['uci', 'quirofano', 'hemodinamica'].includes(d));
        const p = urge ? 1 : bueno.includes('planta') ? (c.triaje <= 2 ? 0.8 : 0.5) : 0.3;
        if (e.azar() < p) return { tipo: 'vuelve', motivo: 'Le mandaste a casa y no estaba para irse.', fin: 'relevo' };
    }
    return null;
}
