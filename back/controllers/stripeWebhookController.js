const stripe = require('../config/stripe');
const { registrarPagoConfirmado } = require('../services/pagoService');

module.exports = async function webhookHandler(req, res) {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('❌ Webhook signature verification failed.', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    try {
      await registrarPagoConfirmado(event.data.object);
    } catch (dbErr) {
      console.error('❌ Error al actualizar pedido tras pago:', dbErr);
      return res.status(500).json({ error: 'No se pudo registrar el pago.' });
    }
  }

  res.json({ received: true });
};
