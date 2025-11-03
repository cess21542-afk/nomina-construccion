// Webhook para recibir eventos de Stripe
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event, context) => {
  const sig = event.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let stripeEvent;

  try {
    // Verificar la firma del webhook
    stripeEvent = stripe.webhooks.constructEvent(
      event.body,
      sig,
      webhookSecret
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return {
      statusCode: 400,
      body: JSON.stringify({ error: `Webhook Error: ${err.message}` }),
    };
  }

  // Manejar diferentes tipos de eventos
  switch (stripeEvent.type) {
    case 'checkout.session.completed':
      const session = stripeEvent.data.object;
      console.log('Payment successful:', session.id);
      console.log('Customer:', session.customer);
      console.log('Subscription:', session.subscription);
      
      // Aquí podrías guardar en una base de datos
      // Por ejemplo: activar premium para el usuario
      // await activarPremiumParaUsuario(session.customer);
      
      break;

    case 'customer.subscription.updated':
      const subscription = stripeEvent.data.object;
      console.log('Subscription updated:', subscription.id);
      console.log('Status:', subscription.status);
      break;

    case 'customer.subscription.deleted':
      const deletedSubscription = stripeEvent.data.object;
      console.log('Subscription cancelled:', deletedSubscription.id);
      
      // Aquí desactivarías el premium del usuario
      // await desactivarPremiumParaUsuario(deletedSubscription.customer);
      
      break;

    case 'invoice.payment_succeeded':
      const invoice = stripeEvent.data.object;
      console.log('Invoice paid:', invoice.id);
      break;

    case 'invoice.payment_failed':
      const failedInvoice = stripeEvent.data.object;
      console.log('Invoice payment failed:', failedInvoice.id);
      
      // Notificar al usuario que su pago falló
      
      break;

    default:
      console.log(`Unhandled event type: ${stripeEvent.type}`);
  }

  // Devolver respuesta 200 a Stripe
  return {
    statusCode: 200,
    body: JSON.stringify({ received: true }),
  };
};