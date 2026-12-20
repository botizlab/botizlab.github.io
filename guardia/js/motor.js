/**
 * El motor: las reglas del juego, sin nada de pantalla.
 *
 * No toca el DOM a propósito. Así los casos se pueden probar con Node
 * (guardia/pruebas/) sin abrir un navegador, que es la única forma de saber
 * que treinta casos siguen teniendo solución después de cada cambio.
 *
 * El tiempo solo corre cuando haces algo. Pensar es gratis: esto es para
 * aprender, no para ver quién toca más deprisa.
 */

import { buscarAccion } from './catalogo.js';
import { trasActuar, trasDecidir } from './consecuencias.js';

const limitar = (n, min, max) => Math.min(max, Math.max(min, n));

/**
 * ¿Se cumple la condición de una regla?
 *
 * Puede ser una función, o un texto con lo que tiene que haber pasado:
 * 'via !drenaje vida<40'. Con textos el caso es solo datos, y puede venir de
 * la base de datos sin ejecutar nada que llegue de fuera.
 */
export function cumple(si, e) {
    if (!si) return true;
    if (typeof si === 'function') return si(e);
    return si.split(' ').every((t) => {
        const v = t.match(/^vida([<>])(\d+)$/);
        if (v) return v[1] === '<' ? e.vida < +v[2] : e.vida > +v[2];
        return t[0] === '!' ? !e.hechos.has(t.slice(1)) : e.hechos.has(t);
    });
}

/** Cómo se ve ahora. Si es una lista, se van sumando las que se cumplen. */
export function apariencia(e) {
    const a = e.caso.apariencia;
    const est = typeof a === 'function' ? a(e)
        : Object.assign({}, ...(a || []).filter((x) => cumple(x.si, e)), { si: undefined });
    if (e.fin === 'muerte') est.expresion = 'dormido';
    return est;
}

/** A los niños y a la gente protegida no se les muere nadie: llega un relevo. */
export const protegido = (caso) => caso.edad < 16 || !!caso.protegido;

/**
 * `secuela`: vuelve otro día y la primera vez no quedó bien del todo.
 * `azar` decide si un error grave acaba mal. De serie hay siempre suerte, para
 * que las pruebas den lo mismo todas las veces; la pantalla pasa Math.random.
 */
export function nuevaPartida(caso, secuela = false, azar = () => 1) {
    return {
        caso,
        azar,
        desenlace: null,       // { tipo, motivo, fin } si un error ha acabado con la partida
        minuto: 0,
        vida: caso.vida,
        hechos: new Set(secuela ? ['secuela'] : []), // lo que ya ha pasado: 'oxigeno', 'drenaje'…
        notas: new Map(),      // lo que saldrá en la ficha final, sin repetir
        registro: [],          // la historia clínica, en orden
        paciencia: caso.paciencia ?? 100, // a cero, se va con otro médico
        hechas: new Map(),     // cuántas veces se ha aplicado cada regla
        sobran: { preguntas: 0, exploracion: 0, pruebas: 0, tratamientos: 0 },
        rayos: 0,              // radiografías y TC de más
        pistas: new Set(),     // los pasos que ha dicho el doctor Botiz por teléfono
        efectos: [],           // lo que hacen en las constantes los fármacos que sobran
        fin: null              // null | 'muerte' | 'relevo' | 'enfado' | 'cerrado' | 'saltado'
    };
}

/** La fase que toca según lo que se haya hecho. La última que encaje gana. */
function fase(e) {
    return [...e.caso.fases].reverse().find((f) => cumple(f.si, e)) || e.caso.fases[0];
}

/** Las constantes del monitor. Salen de la fase y de lo mal que esté. */
export function constantes(e) {
    if (e.fin === 'muerte') return { fc: 0, tas: 0, tad: 0, sat: 0, fr: 0, temp: 36 };
    const f = fase(e);
    const g = 1 - limitar(e.vida, 0, 100) / 100;
    const c = {};
    for (const k of ['fc', 'tas', 'tad', 'sat', 'fr', 'temp']) {
        const v = f.mejor[k] + (f.peor[k] - f.mejor[k]) * g;
        c[k] = k === 'temp' ? Math.round(v * 10) / 10 : Math.round(v);
    }
    if (e.hechos.has('oxigeno')) c.sat += 4;
    for (const x of e.efectos) if (e.minuto < x.hasta) for (const k of Object.keys(c)) c[k] += x[k] || 0;
    // Quien se enfada se acelera
    if (e.paciencia < 60) c.fc += Math.round((60 - e.paciencia) / 5);
    c.tas = Math.max(40, c.tas);
    c.tad = limitar(c.tad, 20, c.tas - 10);
    c.fr = Math.max(4, c.fr);
    c.sat = limitar(c.sat, 40, 99);
    return c;
}

/**
 * Un monitor de verdad no se queda quieto: cada constante baila un poco
 * alrededor de su valor. `t` son segundos. La tensión solo cambia cuando se
 * infla el manguito, cada quince.
 */
export function oscilar(c, t) {
    if (!c.fc) return { ...c };
    const ola = (a, b, d = 0) => Math.sin(t / a + d) * 0.6 + Math.sin(t / b + d * 2) * 0.4;
    const toma = Math.floor(t / 15);
    const brazo = Math.sin(toma * 2.4);
    return {
        fc: Math.round(c.fc * (1 + 0.035 * ola(2.3, 5.1))),
        tas: Math.round(c.tas + 4 * brazo),
        tad: Math.round(c.tad + 2.5 * brazo),
        sat: limitar(Math.round(c.sat + 0.9 * ola(4.7, 11, 1)), 40, 100),
        fr: Math.round(c.fr + 1.3 * ola(6.1, 9.7, 2)),
        temp: Math.round((c.temp + 0.08 * ola(19, 31)) * 10) / 10
    };
}

export function estado(e) {
    if (e.fin === 'muerte') return 'parada';
    if (e.vida >= 80) return 'estable';
    if (e.vida >= 55) return 'grave';
    return 'critico';
}

function pasarTiempo(e, minutos) {
    e.minuto += minutos;
    e.vida = limitar(e.vida - fase(e).deterioro * minutos, 0, 100);
}

/** Si algo malo se repite, se vuelve a pagar. Lo bueno cuenta una vez. */
function anotar(e, nota) {
    if (!nota) return;
    const antes = e.notas.get(nota.id);
    if (!antes) e.notas.set(nota.id, { ...nota, veces: 1 });
    else if (nota.puntos < 0) { antes.veces++; antes.puntos += nota.puntos; }
}

/** Hasta cuántas veces tiene sentido repetir la misma dosis. */
const DOSIS = { salbutamol: 3, ipratropio: 3, suero: 2, sangre: 2, adrenalina: 2, morfina: 2, azucar: 2 };

/** Preguntas que están bien hechas a cualquiera, aunque no salga nada. */
const BASICAS = ['motivo', 'inicio', 'dolor', 'otros', 'antecedentes', 'medicacion', 'alergias'];

/** Lo que le pasa a quien se lleva un fármaco que no necesita. `dano` es vida. */
const DE_MAS = {
    morfina: { dano: 12, fr: -5, sat: -4, dice: 'Le entra mucho sueño y respira más despacio.' },
    insulina: { dano: 16, fc: 18, dice: 'Le baja el azúcar: tiembla y suda.' },
    adrenalina: { dano: 8, fc: 28, tas: 22, tad: 8, dice: 'Le golpea el corazón y le tiemblan las manos.' },
    nitro: { dano: 8, tas: -22, tad: -12, fc: 8, dice: 'Le baja la tensión y se marea.' },
    betabloqueante: { dano: 10, fc: -22, tas: -16, tad: -8, dice: 'Se le frena el pulso y se marea.' },
    heparina: { dano: 8, dice: 'Le empieza a sangrar la encía.' },
    furosemida: { dano: 6, tas: -10, fc: 6, dice: 'No para de orinar y tiene mucha sed.' },
    salbutamol: { dano: 3, fc: 16, dice: 'Le tiemblan las manos y se le acelera el pulso.' },
    insulinaglucosa: { dano: 10, fc: 14, dice: 'Le tiemblan las manos y le entra un hambre rara.' },
    venturi: { dano: 0, dice: '' },
    magnesio: { dano: 6, tas: -8, fr: -2, dice: 'Le da un calor raro y se afloja.' },
    ansiolitico: { dano: 7, fr: -3, dice: 'Se le cierran los ojos.' },
    sangre: { dano: 8, temp: 0.6, dice: 'Le entra una tiritona con la transfusión.' },
    calcio: { dano: 5, fc: -8, dice: 'Nota calor por todo el cuerpo.' },
    aguja: { dano: 15, sat: -5, fc: 12, dice: 'Le has pinchado un pulmón sano.' },
    drenaje: { dano: 18, sat: -5, fc: 15, dice: 'Le has abierto el tórax sin motivo.' },
    rcp: { dano: 30, fc: 25, dice: 'Grita. Estaba consciente.' },
    puncion: { dano: 8, dice: 'Sangra y le duele.' },
    sonda: { dano: 5, dice: 'Le escuece.' }
};
/** Con los corrientes, el problema es juntarlos: primero el estómago, o lo que toque. */
const REVUELTO = {
    boca: ['', 'Le sienta regular al estómago.', 'Tiene náuseas.', 'Vomita. Son demasiados medicamentos.', 'Se queda sin color y se marea. Es demasiada medicación.'],
    otros: ['', 'No le hacía falta.', 'Empieza a tener mal cuerpo.', 'Le entran náuseas. Es demasiado todo junto.', 'Se queda sin color y se marea. Es demasiado todo junto.']
};

/**
 * Hace una acción y cuenta qué ha pasado.
 *
 * Cada caso define solo lo que le importa. Lo demás responde con el valor
 * normal del catálogo, así que se puede pedir cualquier cosa a cualquiera. Pero
 * lo que no hacía falta se paga: en la nota, en la paciencia y en su cuerpo.
 */
export function hacer(e, tipo, id, opcion = null) {
    if (e.fin) return null;
    const accion = buscarAccion(tipo, id);
    const reglas = [].concat(e.caso[tipo]?.[id] || []);
    const regla = reglas.find((r) =>
        (!r.opcion || [].concat(r.opcion).includes(opcion)) && cumple(r.si, e));

    const r = regla || porDefecto(tipo, accion, opcion);
    const minutos = r.minutos ?? accion.min;
    const clave = regla || `${tipo}/${id}/${opcion}`;
    const veces = (e.hechas.get(clave) || 0) + 1;
    e.hechas.set(clave, veces);

    pasarTiempo(e, minutos);
    for (const h of r.hechos || []) e.hechos.add(h);
    anotar(e, r.nota);

    let texto = r.texto;
    const tope = DOSIS[id] || (tipo === 'tratamientos' ? 1 : 0);
    const repite = tipo === 'tratamientos' ? veces > tope : veces > 1;
    if (r.vida && !(repite && r.vida > 0)) e.vida = limitar(e.vida + r.vida, 0, 100);
    if (tipo === 'tratamientos' && !accion.nuncaSobra && (!regla || repite)) texto = deMas(e, accion, texto, !!regla);
    else if (tipo === 'pruebas' && (!regla || repite)) texto = pruebaDeMas(e, accion, texto, repite);
    else if (tipo === 'exploracion' && (!regla || repite)) {
        if (++e.sobran.exploracion > 3) descuido(e, 'exploracion-de-mas', 4, 'Exploraciones que no buscaban nada: explora con una idea en la cabeza.');
        molestar(e, repite ? 4 : 2);
    } else if (tipo === 'preguntas' && !regla && (repite || !BASICAS.includes(id))) {
        e.sobran.preguntas++;
        descuido(e, 'pregunta-de-mas', 6, 'Preguntas que no venían a cuento. No hacen daño, pero mientras tanto no te acercas a lo que tiene.');
        molestar(e, repite ? 5 : 2);
    } else if (r.nota?.tipo === 'mal') molestar(e, 10);
    else if (r.nota?.tipo === 'bien' && veces === 1) molestar(e, -5);
    // Si te eternizas, se nota
    if (e.minuto > e.caso.tiempoIdeal * 2) molestar(e, Math.min(6, minutos / 3));

    // El electro sale con el mismo pulso que marca el monitor
    const dibujo = r.imagen?.tipo === 'ecg' ? { ...r.imagen, fc: constantes(e).fc } : r.imagen;

    const nombreOpcion = accion.opciones?.find((o) => o.id === opcion)?.nombre;
    const salida = {
        tipo, id, opcion, minutos, texto,
        n: regla ? reglas.indexOf(regla) : -1,   // qué regla ha contestado
        titulo: nombreOpcion ? `${accion.nombre}: ${nombreOpcion.toLowerCase()}` : accion.nombre,
        imagen: dibujo || null,
        escena: r.escena || accion.escena || null,
        minuto: e.minuto,
        queja: queja(e)
    };
    e.registro.push(salida);

    if (e.vida <= 0) e.fin = protegido(e.caso) ? 'relevo' : 'muerte';
    else if (e.paciencia <= 0) e.fin = 'enfado';
    if (!e.fin && ['tratamientos', 'pruebas'].includes(tipo)) {
        const suyo = regla && !repite;
        if (!suyo || r.nota?.tipo === 'mal') acabar(e, trasActuar(e, accion, suyo
            ? { nota: r.nota, vida: r.vida || 0, dice: r.nota.texto.replace(/^[^:.]+: ./, (t) => t.slice(-1).toUpperCase()) }
            : { dano: tipo === 'tratamientos' ? DE_MAS[id]?.dano || 0 : 0, dice: DE_MAS[id]?.dice }));
    }
    salida.muerte = !!e.fin;
    return salida;
}

/** Un error de los que no tienen vuelta atrás. */
function acabar(e, d) {
    if (!d) return;
    e.desenlace = d;
    e.fin = d.fin;
    e.vida = Math.min(e.vida, d.fin === 'muerte' ? 0 : 15);
}

/** Un tratamiento que no tocaba, o una dosis repetida. Cada uno sienta peor que el anterior. */
function deMas(e, accion, texto, dosis) {
    const n = ++e.sobran.tratamientos;
    const x = DE_MAS[accion.id];
    const inocuo = ['Cuidados', 'Vendas y ejercicio'].includes(accion.grupo) || ['oxigeno', 'venturi'].includes(accion.id);
    const dano = inocuo ? 0 : Math.round(((x?.dano || 2) + (n - 1) * 2.5) * 10) / 10;
    e.vida = limitar(e.vida - dano, 0, 100);
    if (x) e.efectos.push({ hasta: e.minuto + 12, ...x });
    anotar(e, {
        id: `${dosis ? 'repite' : 'sobra'}-${accion.id}`, tipo: 'mal', puntos: -(inocuo ? 15 : Math.min(100, 25 + n * 15)),
        texto: dosis ? `${accion.nombre}: más dosis de la cuenta.` : `${accion.nombre}: aquí no estaba indicado.`
    });
    molestar(e, inocuo ? 4 : 7 + n * 2);
    const pasa = inocuo ? '' : x?.dice || REVUELTO[['pastilla', 'vaso'].includes(accion.escena) || accion.id === 'aas' ? 'boca' : 'otros'][Math.min(n, 4)];
    if (dosis) return ['Otra dosis de lo mismo.', pasa].filter(Boolean).join(' ');
    if (!pasa) return texto;
    // Si algo le pasa, ya no vale decir que todo sigue igual
    return x?.dice || [texto.replace(/\s*Sin (otros )?cambios( inmediatos)?\.?/g, ''), pasa].filter(Boolean).join(' ');
}

/** Una prueba que no aporta, o la misma otra vez. La radiación se acumula. */
function pruebaDeMas(e, accion, texto, repite) {
    const n = ++e.sobran.pruebas;
    const rayos = accion.id === 'tc' ? 3 : accion.id === 'rx' ? 1 : 0;
    e.rayos += rayos;
    const puntos = Math.min(70, 4 + n * 6 + rayos * 4);
    anotar(e, {
        id: `${repite ? 'repite' : 'sobra'}-${accion.id}`, tipo: n > 2 ? 'mal' : 'regular', puntos: -puntos,
        texto: repite ? `${accion.nombre}: repetirla no iba a cambiar el resultado.` : `${accion.nombre}: aquí no aportaba nada y costaba tiempo.`
    });
    if (e.rayos > 3) {
        e.vida = limitar(e.vida - rayos * 2, 0, 100);
        if (rayos) descuido(e, 'radiacion', 25, 'Demasiada radiación: cada placa y cada TC suma, y hay que justificarlas una a una.');
    }
    if (n > 3) e.vida = limitar(e.vida - 2, 0, 100);
    molestar(e, (repite ? 9 : 6) + Math.min(n, 5) + (accion.id === 'lumbar' ? 8 : 0));
    const pasa = rayos && e.rayos > 3 ? 'Se está llevando mucha radiación para nada.' : n > 3 ? 'No puede más con tantas pruebas.' : '';
    return [repite ? 'Sale lo mismo que antes.' : '', texto, pasa].filter(Boolean).join(' ');
}

const descuido = (e, id, puntos, texto) => anotar(e, { id, tipo: 'regular', puntos: -puntos, texto });
const molestar = (e, cuanto) => { e.paciencia = limitar(e.paciencia - cuanto, 0, 100); };

const QUEJAS = {
    paciente: ['¿Todo esto hace falta?', 'Llevo aquí un buen rato y sigo sin saber qué tengo.', 'O me dices algo ya, o pido otro médico.'],
    familiar: ['¿De verdad hace falta todo esto?', 'Llevamos un buen rato y nadie nos dice qué tiene.', 'O nos dice algo ya, o pedimos otro médico.']
};
/** Al cruzar cada límite de paciencia, se queja una vez. */
function queja(e) {
    const nivel = e.paciencia <= 25 ? 3 : e.paciencia <= 50 ? 2 : e.paciencia <= 72 ? 1 : 0;
    const sube = nivel > (e.quejas || 0);
    if (sube) e.quejas = nivel;
    return sube ? QUEJAS[e.caso.familiar ? 'familiar' : 'paciente'][nivel - 1] : null;
}

/** De cómo lo lleva: 'tranquilo', 'molesto', 'harto' o 'enfadado'. */
export const humor = (e) => (e.paciencia > 72 ? 'tranquilo' : e.paciencia > 50 ? 'molesto' : e.paciencia > 25 ? 'harto' : 'enfadado');

function porDefecto(tipo, accion, opcion) {
    const suyo = accion.opciones?.find((o) => o.id === opcion);
    return { texto: suyo?.normal || accion.normal, imagen: accion.imagen };
}

/** Último paso: diagnóstico y destino. Si va a quirófano, `zona` es lo que se le opera. */
export function cerrar(e, diagnostico, destino, zona = null) {
    if (e.fin) return;
    e.fin = 'cerrado';
    e.diagnostico = diagnostico;
    e.destino = destino;
    const regla = e.caso.destinos[destino];
    // Mandar a casa a quien todavía está inestable es peor que no acertar
    e.destinoBien = !!regla?.bien && cumple(regla.si, e);
    e.destinoTexto = e.destinoBien ? regla.texto : (regla?.mal || 'No era el destino adecuado para este paciente.');
    if (!e.destinoBien) acabar(e, trasDecidir(e, destino, zona));
    else if (zona) { acabar(e, trasDecidir(e, destino, zona)); if (e.desenlace) e.destinoBien = false; }
}

export function saltar(e) {
    e.fin = 'saltado';
}

/**
 * Qué parte de la nota queda después de pedir `n` pistas. La primera cuesta
 * poco y cada una pesa más: con todos los pasos dichos, el trabajo no es tuyo.
 */
export function quedaNota(e, n = e.pistas.size) {
    const todas = e.caso.claves.length + 1;      // lo importante, y la decisión final
    return Math.max(0, 1 - Math.min(1, n / todas) ** 1.3);
}

/**
 * La nota, sobre 1000, y de dónde sale.
 *
 * `actuacion` es lo que hiciste bien. Si no sabías qué tenía, lo bueno vale la
 * mitad: fue suerte. `errores` es lo que se resta por lo que no tocaba.
 */
export function puntuar(e) {
    const claves = e.caso.claves;
    const total = claves.reduce((s, c) => s + c.puntos, 0);
    const notas = [...e.notas.values()];
    const bien = claves.filter((c) => e.notas.has(c.id));
    const faltan = claves.filter((c) => !e.notas.has(c.id));
    const malas = notas.filter((n) => n.puntos < 0);
    const suma = (l) => l.reduce((s, x) => s + x.puntos, 0);

    const vivo = e.fin === 'cerrado';
    const acierta = vivo && e.diagnostico === e.caso.diagnostico;
    const actuacion = Math.round(500 * suma(bien) / total * (vivo && !acierta ? 0.5 : 1));
    const errores = Math.round(500 * suma(malas) / Math.max(total, 350)) || 0;
    const diagnostico = acierta ? 200 : 0;
    const destino = vivo && e.destinoBien ? 100 : 0;
    const rapidez = vivo ? Math.round(100 * limitar(1 - (e.minuto - e.caso.tiempoIdeal) / e.caso.tiempoIdeal, 0, 1)) : 0;
    // Estable ahora, pero mandado donde no debe: no cuenta como paciente a salvo
    const salud = vivo && e.destinoBien ? Math.round(e.vida * (0.5 + Math.min(e.paciencia, 70) / 140)) : 0;

    let puntos = Math.max(0, actuacion + diagnostico + destino + rapidez + salud + errores);
    if (e.fin === 'muerte' || e.fin === 'relevo' || e.fin === 'enfado') puntos = Math.round(Math.max(0, actuacion + errores) * 0.3);
    if (e.fin === 'saltado' || e.desenlace) puntos = 0;
    const sinAyuda = puntos;
    puntos = Math.round(puntos * quedaNota(e));

    const estrellas = !vivo ? 0 : puntos >= 850 && e.destinoBien ? 3 : puntos >= 600 && e.destinoBien ? 2 : puntos >= 350 ? 1 : 0;
    return {
        puntos, estrellas, bien, faltan, errores: malas,
        regulares: notas.filter((n) => n.tipo === 'regular'),
        sobra: Object.values(e.sobran).reduce((a, b) => a + b, 0),
        pistas: e.pistas.size,
        partes: { actuacion, diagnostico, destino, rapidez, salud, errores, ayuda: puntos - sinAyuda }
    };
}

/** Como en el expediente: de 0 a 10, con un decimal. */
export const sobreDiez = (puntos) => (puntos / 100).toFixed(1).replace('.', ',');
