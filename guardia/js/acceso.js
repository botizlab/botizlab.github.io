/**
 * Las hojas de la cuenta: entrar, crearla, tu nombre, salir y el ranking.
 * No saben nada de Supabase: eso está en cuenta.js.
 */
import * as c from './cuenta.js';
import { avatar } from './avatar.js';
import { fichaLimpia, subtitulo } from './perfil.js';

const USUARIO = /^[a-z0-9_.]{3,24}$/;
const CORREO = /^[^\s@]+@[^\s@.]+\.[^\s@]{2,}$/;
const GOOGLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M22.500 12.300c0-.8-.1-1.500-.2-2.300H12v4.300h5.900a5 5 0 0 1-2.200 3.300v2.800h3.600c2-1.900 3.200-4.700 3.200-8.100z"/><path fill="#34a853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.600-2.800c-1 .7-2.200 1.100-3.700 1.100-2.900 0-5.300-1.900-6.200-4.500H2.100v2.800A11 11 0 0 0 12 23z"/><path fill="#fbbc05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.100a11 11 0 0 0 0 9.800z"/><path fill="#ea4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.200-3.200A11 11 0 0 0 2.100 7.100l3.700 2.800C6.700 7.300 9.100 5.400 12 5.400z"/></svg>';

/** `ui` trae lo de la pantalla: el, abrirHoja, hoja y alCambiar, que también cierra la hoja. */
export function acceso({ el, abrirHoja, hoja, alCambiar, verPerfil, miPerfil }) {
    const boton = (texto, onclick, clase = '') => el('button', { type: 'button', className: `boton ${clase}`, textContent: texto, onclick });
    const aviso = () => el('p', { className: 'form-aviso', role: 'alert' });

    function campo(texto, props, ayuda) {
        const id = `c-${props.name}`;
        const input = el('input', { id, className: 'campo', required: true, autocapitalize: 'none', spellcheck: false, ...props });
        return { input, caja: el('div', { className: 'campo-caja' }, el('label', { for: id, textContent: texto }), input, ayuda && el('small', { textContent: ayuda })) };
    }

    /** Un formulario que se bloquea mientras espera y enseña el fallo debajo. */
    function formulario(campos, textoBoton, enviar) {
        const fallo = aviso();
        const b = el('button', { type: 'submit', className: 'boton', textContent: textoBoton });
        return el('form', { className: 'form', noValidate: true, onsubmit: async (ev) => {
            ev.preventDefault();
            fallo.textContent = '';
            b.disabled = true;
            b.textContent = 'Un momento…';
            try { await enviar(...campos.map((x) => x.input.value)); }
            catch (err) { fallo.textContent = err.message; }
            b.disabled = false;
            b.textContent = textoBoton;
        } }, ...campos.map((x) => x.caja), fallo, b);
    }

    const conGoogle = (fallo) => el('button', { type: 'button', className: 'boton claro google', html: `${GOOGLE}<span>Seguir con Google</span>`, onclick: async () => {
        try { await c.entrarConGoogle(); } catch (err) { fallo.textContent = err.message; }
    } });

    /** Quien ya jugaba sin cuenta decide si se lo lleva a la que estrena. */
    function ofrecerSuelta() {
        const elegir = (si) => () => { c.quedarseLaSuelta(si); alCambiar(); };
        abrirHoja(
            el('h3', { textContent: '¿Te llevas tu partida?' }),
            el('p', { className: 'resultado', textContent: 'En este navegador hay una partida jugada sin cuenta. Puedes pasarla a tu cuenta o empezar de cero.' }),
            boton('Pasarla a mi cuenta', elegir(true)),
            boton('Empezar de cero', elegir(false), 'claro')
        );
    }

    function entrar(mensaje) {
        const fallo = aviso();
        const confirmado = mensaje === 'confirmado';
        fallo.textContent = typeof mensaje === 'string' && !confirmado ? mensaje : '';
        abrirHoja(
            el('h3', { textContent: 'Entra para jugar' }),
            el('p', { className: 'resultado', textContent: confirmado ? 'Correo confirmado. Ya puedes entrar con tu usuario y tu contraseña.' : 'Hace falta una cuenta. Es gratis, y así tu progreso te sigue a cualquier móvil. Vale la de GymSpeak.' }),
            conGoogle(fallo), fallo,
            formulario([
                campo('Usuario o correo', { name: 'usuario', autocomplete: 'username' }),
                campo('Contraseña', { name: 'clave', type: 'password', autocomplete: 'current-password' })
            ], 'Entrar', async (quien, clave) => {
                if (!quien.trim() || !clave) throw new Error('Escribe tu usuario y tu contraseña.');
                await c.entrar(quien, clave);
                alCambiar();
            }),
            boton('Crear una cuenta', crear, 'claro'),
            el('a', { className: 'enlace', href: '/cuenta/', textContent: 'He olvidado la contraseña' })
        );
    }

    function crear() {
        const fallo = aviso();
        abrirHoja(
            el('h3', { textContent: 'Crear cuenta' }),
            conGoogle(fallo), fallo,
            formulario([
                campo('Usuario', { name: 'nuevo', autocomplete: 'username', maxLength: 24 }, 'Es el nombre que saldrá en el ranking.'),
                campo('Correo', { name: 'correo', type: 'email', autocomplete: 'email' }, 'Para confirmar la cuenta. No lo ve nadie.'),
                campo('Contraseña', { name: 'clave', type: 'password', autocomplete: 'new-password' }, 'Al menos 6 caracteres.')
            ], 'Crear cuenta', async (u, correo, clave) => {
                const usuario = u.trim().replace(/^@/, '').toLowerCase();
                if (!USUARIO.test(usuario)) throw new Error('El usuario lleva entre 3 y 24 letras, números, puntos o guiones bajos.');
                if (!CORREO.test(correo.trim())) throw new Error('Eso no parece un correo.');
                if (clave.length < 6) throw new Error('La contraseña necesita al menos 6 caracteres.');
                if (!await c.registrar(usuario, correo, clave)) return alCambiar();
                abrirHoja(
                    el('h3', { textContent: 'Confirma tu correo' }),
                    el('p', { className: 'resultado', textContent: `Te hemos mandado un mensaje a ${correo.trim()}. Ábrelo, toca el enlace y vuelve aquí para entrar. Si no aparece, mira en el spam.` }),
                    boton('Entrar', entrar)
                );
            }),
            boton('Ya tengo cuenta', entrar, 'claro')
        );
    }

    function pedirNombre() {
        abrirHoja(
            el('h3', { textContent: '¿Cómo te llamamos?' }),
            formulario([campo('Nombre', { name: 'nombre', autocomplete: 'nickname', maxLength: 24, autocapitalize: 'words', value: c.cuenta.nombre || '' }, 'Es el que saldrá en el ranking.')], 'Guardar', async (n) => {
                if (!n.trim()) throw new Error('Escribe un nombre.');
                await c.ponerNombre(n.trim());
                alCambiar();
            })
        );
    }

    function mia() {
        const salir = boton('Cerrar sesión', async () => {
            salir.disabled = true;
            await c.salir();
            alCambiar();
        }, 'claro');
        abrirHoja(
            el('h3', { textContent: c.cuenta.nombre || 'Tu cuenta' }),
            el('p', { className: 'resultado', textContent: c.cuenta.alDia
                ? 'Tu progreso se guarda en tu cuenta. Puedes seguir en otro móvil o en el ordenador.'
                : 'Ahora no hay conexión con tu cuenta. Lo que juegues se guarda aquí y se subirá después.' }),
            c.cuenta.alDia && boton('Cambiar el nombre', pedirNombre),
            salir,
            boton('Volver', () => hoja.close(), 'claro')
        );
    }

    /** Una fila del ranking. Al tocarla se abre el perfil. */
    function fila(f) {
        const p = fichaLimpia({ ...f.ficha, nombre: f.nombre });
        return el('button', { type: 'button', onclick: () => (f.soy_yo ? miPerfil() : verPerfil(p)) },
            el('b', { textContent: f.puesto }), el('i', { className: 'cara', html: avatar(p.medico, { expresion: 'alivio' }) }),
            el('span', {}, f.nombre, subtitulo(el, p)), el('data', { textContent: f.reputacion.toLocaleString('es') }));
    }

    async function ranking() {
        const lista = el('ol', { className: 'ranking' }, el('li', { textContent: 'Un momento…' }));
        abrirHoja(
            el('h3', { textContent: 'Ranking' }), lista,
            !c.puedeJugar() && boton('Entrar para salir aquí', entrar),
            boton('Volver', () => hoja.close(), 'claro')
        );
        let filas;
        try { filas = await c.ranking(); }
        catch { return lista.replaceChildren(el('li', { textContent: 'No se ha podido cargar el ranking. Prueba dentro de un rato.' })); }
        if (!filas.length) return lista.replaceChildren(el('li', { textContent: 'Todavía no hay nadie. Puedes ser la primera persona.' }));
        lista.replaceChildren(...filas.map((f, i) => el('li', { className: (f.soy_yo ? 'yo' : '') + (i && f.puesto > filas[i - 1].puesto + 1 ? ' corte' : '') },
            fila(f))));
    }

    return { ofrecerSuelta, abrir: (mensaje) => (c.cuenta ? mia() : entrar(mensaje)), ranking, pedirNombre };
}
