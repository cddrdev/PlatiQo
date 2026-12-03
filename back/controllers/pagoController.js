const stripe = require('../config/stripe');
const db = require('../config/db');

const ESTADOS_FINALES = ['pagado', 'preparado'];

async function crearSesionPago(req, res) {
    const id = req.body?.pedidoId;
    const pedidoId = typeof id === 'string' && /^\d+$/.test(id) ? Number(id) : id;
    if (!Number.isSafeInteger(pedidoId) || pedidoId <= 0) {
        return res.status(400).json({ message: 'El ID del pedido no es válido.' });
    }

    const usuarioId = req.user.usuario_id;
    try {
        const { rows: [pedido] } = await db.query(
            `SELECT estado, stripe_session_id
             FROM pedidos
             WHERE pedido_id = $1 AND usuario_id = $2`,
            [pedidoId, usuarioId]
        );
        if (!pedido) {
            return res.status(404).json({ message: 'Pedido no encontrado.' });
        }
        if (ESTADOS_FINALES.includes(pedido.estado)) {
            return res.status(409).json({ message: 'El pedido ya no admite pagos.' });
        }

        const { rows: articulos } = await db.query(
            `SELECT 'normal' AS tipo, i.plato_id AS plato_id, i.cantidad, p.nombre,
                    ROUND(p.precio::numeric * 100) AS centimos
             FROM pedido_items i
             LEFT JOIN platos p ON p.plato_id = i.plato_id
             WHERE i.pedido_id = $1
             UNION ALL
             SELECT 'limitado', i.plato_limitado_id, i.cantidad, p.nombre,
                    ROUND(p.precio::numeric * 100)
             FROM pedido_items_limitados i
             LEFT JOIN platos_limitados p ON p.plato_limitado_id = i.plato_limitado_id
             WHERE i.pedido_id = $1
             ORDER BY tipo, plato_id, cantidad`,
            [pedidoId]
        );
        const lineItems = [];
        for (const articulo of articulos) {
            const centimos = Number(articulo.centimos);
            const cantidad = Number(articulo.cantidad);
            if (!articulo.nombre || articulo.centimos == null ||
                !Number.isSafeInteger(centimos) || centimos < 0 ||
                !Number.isSafeInteger(cantidad) || cantidad <= 0) {
                return res.status(409).json({ message: 'El pedido contiene artículos que no se pueden cobrar.' });
            }
            lineItems.push({
                price_data: {
                    currency: 'eur',
                    product_data: { name: articulo.nombre },
                    unit_amount: centimos,
                },
                quantity: cantidad,
            });
        }
        if (!lineItems.length) {
            return res.status(409).json({ message: 'El pedido no contiene artículos.' });
        }

        const sesionAnterior = pedido.stripe_session_id;
        if (sesionAnterior) {
            const anterior = await stripe.checkout.sessions.retrieve(sesionAnterior);
            if (anterior.status === 'complete') {
                return res.status(409).json({ message: 'Stripe ya ha completado el pago de este pedido.' });
            }
            if (anterior.status === 'open') {
                if (anterior.url && anterior.metadata?.preciosVerificados === '1') {
                    return res.json({ url: anterior.url });
                }
                await stripe.checkout.sessions.expire(sesionAnterior);
            }
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            customer_email: req.user.email,
            line_items: lineItems,
            metadata: { pedidoId: String(pedidoId), preciosVerificados: '1' },
            success_url: `${process.env.FRONT_URL}/pedido?success=true&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.FRONT_URL}/pedido?canceled=true`,
        }, {
            idempotencyKey: `pedido-${pedidoId}-checkout-${sesionAnterior || 'inicial'}`,
        });

        const { rowCount } = await db.query(
            `UPDATE pedidos
             SET metodo_pago = 'online', stripe_session_id = $1
             WHERE pedido_id = $2 AND usuario_id = $3
               AND (estado IS NULL OR estado NOT IN ('pagado', 'preparado'))
               AND (stripe_session_id IS NOT DISTINCT FROM $4 OR stripe_session_id = $1)`,
            [session.id, pedidoId, usuarioId, sesionAnterior ?? null]
        );
        if (!rowCount) {
            return res.status(409).json({ message: 'El pedido cambió mientras se iniciaba el pago.' });
        }

        return res.json({ url: session.url });
    } catch (err) {
        console.error('Error al crear sesión de pago:', err.message);
        return res.status(500).json({ message: 'No se pudo iniciar el pago.' });
    }
}

module.exports = { crearSesionPago };
