/**
 * La conversación con el paciente, por ramas.
 *
 * En vez de enseñar todas las preguntas a la vez, cada respuesta abre las dos o
 * tres que vendrían después en una consulta de verdad. Con «Cambiar de tema» se
 * salta a otra rama, así que siempre se puede llegar a todas. Las ramas son las
 * mismas para todos los pacientes: si cambiaran, darían la pista.
 */

export const TEMAS = [
    { id: 'ahora', nombre: 'Lo que le pasa', preguntas: ['motivo', 'inicio', 'dolor', 'otros'] },
    { id: 'salud', nombre: 'Su salud de siempre', preguntas: ['antecedentes', 'medicacion', 'alergias', 'familia'] },
    { id: 'vida', nombre: 'Su día a día', preguntas: ['habitos', 'viajes', 'embarazo'] }
];

/** Después de hablar de una cosa, lo que sale solo. */
const SIGUE = {
    motivo: ['inicio', 'dolor', 'otros'],
    inicio: ['dolor', 'otros', 'viajes'],
    dolor: ['otros', 'inicio', 'medicacion'],
    otros: ['antecedentes', 'alergias', 'habitos'],
    antecedentes: ['medicacion', 'alergias', 'familia'],
    medicacion: ['alergias', 'antecedentes', 'habitos'],
    alergias: ['medicacion', 'antecedentes', 'embarazo'],
    familia: ['antecedentes', 'habitos', 'viajes'],
    habitos: ['viajes', 'familia', 'medicacion'],
    viajes: ['habitos', 'familia', 'embarazo'],
    embarazo: ['habitos', 'medicacion', 'alergias']
};

/** Dicho en mitad de la conversación, no como quien lee una lista. */
const SEGUIDO = {
    motivo: '¿Cómo te encuentras ahora?',
    inicio: '¿Desde cuándo? ¿Cómo empezó?',
    dolor: '¿Te duele algo? ¿Dónde y cómo?',
    otros: '¿Has notado algo más? ¿Fiebre, tos…?',
    antecedentes: 'Y de salud, ¿alguna enfermedad u operación?',
    medicacion: '¿Estás tomando algo?',
    alergias: '¿Tienes alergia a algún medicamento?',
    familia: '¿En tu familia le ha pasado a alguien?',
    habitos: '¿Fumas, bebes o tomas algo más?',
    viajes: '¿Has viajado o pasado días sin moverte?'
};

/**
 * Qué se puede preguntar ahora.
 *
 * `hechas` son los ids ya preguntados, en orden; `posibles`, los que valen para
 * este paciente; `tema`, la rama que se ha abierto a mano; `pide`, lo que
 * espera la guía, que siempre tiene que estar a la vista.
 */
export function ramas({ hechas, posibles, tema = null, pide = null, repetir = false }) {
    const falta = (id) => posibles.includes(id) && (!hechas.includes(id) || (id === 'motivo' && repetir && tema));
    const temas = TEMAS.map((t) => ({ ...t, preguntas: t.preguntas.filter(falta) })).filter((t) => t.preguntas.length);
    let ids;
    if (!hechas.length) ids = ['motivo'];
    else if (tema) ids = temas.find((t) => t.id === tema)?.preguntas || [];
    else ids = SIGUE[hechas.at(-1)].filter(falta);
    if (pide && !ids.includes(pide)) ids = [pide, ...ids].slice(0, 4);
    const quedan = temas.some((t) => t.preguntas.some((id) => !ids.includes(id)));
    return { preguntas: ids, temas, cambiar: hechas.length > 0 && quedan };
}

export const frase = (a, hechas) => (hechas.length && SEGUIDO[a.id]) || a.nombre;

/** «Su madre: «Nada todavía».» lo dice la madre: quién habla y qué dice. */
export function quienHabla(texto) {
    const m = /^(Su [a-záéíóúñ ]+): «(.+)»\.?$/s.exec(texto);
    return m ? { quien: m[1], dice: m[2] } : { quien: null, dice: texto };
}
