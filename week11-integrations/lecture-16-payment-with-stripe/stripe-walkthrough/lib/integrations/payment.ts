// The ADAPTER: the only file that knows Stripe
import Stripe from "stripe";
import type { Order } from "../data";

const APP_URL = process.env.APP_URL ?? "http://localhost:3000";

function stripeClient() {
  return new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
    timeout: 10_000, // give up after 10 s per try
    maxNetworkRetries: 1, // one more try, then it throws
  });
}

// Our order's books → Stripe's line_items
function toLineItems(order: Order) {
  return order.items.map((item) => ({
    quantity: item.quantity,
    price_data: {
      currency: "sek",
      unit_amount: item.price * 100, // Stripe counts in öre
      product_data: { name: item.title },
    },
  }));
}

/* --- 1. HOSTED: the customer pays on Stripe's page --- */
export async function createHostedCheckout(order: Order) {
  const session = await stripeClient().checkout.sessions.create({
    mode: "payment",
    line_items: toLineItems(order),
    client_reference_id: order.id, // OUR order id follows the payment
    success_url: `${APP_URL}/return?order=${order.id}`,
    cancel_url: APP_URL,
  });

  return session.url; // Stripe's payment page
}

/* --- 2. EMBEDDED: the customer pays in Stripe's form on our page --- */
export async function createEmbeddedCheckout(order: Order) {
  const session = await stripeClient().checkout.sessions.create({
    mode: "payment",
    ui_mode: "embedded_page", // the difference from hosted...
    line_items: toLineItems(order),
    client_reference_id: order.id,
    return_url: `${APP_URL}/return?order=${order.id}`, // ...and one URL instead of two
  });

  return session.client_secret; // lets the browser show THIS payment's form
}

/* --- 3. WEBHOOK: Stripe's message → OUR order id and status --- */
// Throws if the message isn't from Stripe. Returns null for events we don't need.
export function readWebhook(rawBody: string, signature: string) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET is missing in .env");

  const event = stripeClient().webhooks.constructEvent(rawBody, signature, secret);

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    // "completed" isn't always paid: a bank transfer is paid later
    if (session.payment_status !== "paid") return null;
    return { orderId: session.client_reference_id, status: "paid" as const };
  }

  if (event.type === "checkout.session.expired") {
    return { orderId: event.data.object.client_reference_id, status: "cancelled" as const };
  }

  return null;
}
