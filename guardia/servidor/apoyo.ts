/**
 * Función de Supabase "guardia-apoyo": la llama Stripe cuando alguien paga.
 *
 * Comprueba la firma, para que nadie pueda fingir un pago, y apunta a quién
 * hay que abrirle el vestuario. No guarda ni el nombre ni la tarjeta: solo el
 * número del pago, la cuenta del juego y la cantidad.
 *
 * Al crearla hay que quitarle "Verify JWT" (Stripe no tiene sesión) y guardar
 * en sus secretos STRIPE_WEBHOOK_SECRET, que da Stripe al crear el aviso.
 * Avisos que necesita: checkout.session.completed y
 * checkout.session.async_payment_succeeded.
 */
const SECRETO = Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '';
const URL_BASE = Deno.env.get('SUPABASE_URL')!;
const SERVICIO = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** La firma de Stripe: HMAC-SHA256 de "momento.cuerpo", y de hace menos de cinco minutos. */
async function firmado(cuerpo: string, cabecera: string | null): Promise<boolean> {
    if (!SECRETO || !cabecera) return false;
    const partes = cabecera.split(',').map((x) => x.split('='));
    const t = partes.find(([k]) => k === 't')?.[1];
    if (!t || !(Math.abs(Date.now() / 1000 - Number(t)) < 300)) return false;
    const clave = await crypto.subtle.importKey('raw', new TextEncoder().encode(SECRETO), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const datos = new TextEncoder().encode(`${t}.${cuerpo}`);
    for (const [k, v] of partes) {
        if (k !== 'v1' || !/^[0-9a-f]{64}$/.test(v)) continue;
        const firma = Uint8Array.from(v.match(/../g)!, (x) => parseInt(x, 16));
        if (await crypto.subtle.verify('HMAC', clave, firma, datos)) return true;
    }
    return false;
}

Deno.serve(async (req) => {
    if (req.method !== 'POST') return new Response('No', { status: 405 });
    const cuerpo = await req.text();
    if (!await firmado(cuerpo, req.headers.get('stripe-signature'))) return new Response('Firma no valida', { status: 400 });

    const aviso = JSON.parse(cuerpo);
    const s = aviso.data?.object;
    const toca = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(aviso.type);
    // Otros cobros de la misma cuenta de Stripe no llevan una cuenta del juego
    if (!toca || s.payment_status !== 'paid' || s.currency !== 'eur' || !UUID.test(s.client_reference_id ?? '')) return new Response('Nada que hacer');

    const r = await fetch(`${URL_BASE}/rest/v1/rpc/guardia_apuntar_apoyo`, {
        method: 'POST',
        headers: { apikey: SERVICIO, Authorization: `Bearer ${SERVICIO}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_pago: s.id, p_usuario: s.client_reference_id, p_centimos: s.amount_total })
    });
    // Si falla, Stripe lo vuelve a intentar
    return new Response(r.ok ? 'Apuntado' : 'No se ha podido apuntar', { status: r.ok ? 200 : 500 });
});
