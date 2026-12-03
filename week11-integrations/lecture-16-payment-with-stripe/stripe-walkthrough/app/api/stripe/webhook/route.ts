import { orders } from "@/lib/data";
import { readWebhook } from "@/lib/integrations/payment";

// POST /api/stripe/webhook   Called by STRIPE, not by our pages
export async function POST(request: Request) {
  // 1. The raw text, not request.json(): the signature is made from it
  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature") ?? "";

  // 2. Is it really from Stripe?
  let payment;
  try {
    payment = readWebhook(rawBody, signature);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  // 3. Change the order, but only if it's pending: Stripe can send the same event twice.
  //    In your shop: update orders set status = ... where id = ... and status = 'pending'
  const order = orders.get(payment?.orderId ?? "");
  if (payment && order?.status === "pending") {
    order.status = payment.status;
    console.log("Order", order.status + ":", order.id);
  }

  // 4. Answer 200 quickly, or Stripe sends it again
  return Response.json({ received: true });
}
