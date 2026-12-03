import { z } from "zod";
import { sendOrderConfirmation, type Order } from "@/lib/integrations/email";

const Customer = z.object({
  name: z.string().min(1).max(50),
  email: z.email(),
});

// POST /api/orders  { name, email }   A pretend order that is paid at once.
// In your shop: this happens in the Stripe webhook, AFTER the order is saved as paid.
// The email comes from the order's customer: Stripe isn't logged in as anyone.
export async function POST(request: Request) {
  // 1. Validate. A body that isn't JSON becomes null → 400
  const customer = Customer.safeParse(await request.json().catch(() => null));
  if (!customer.success) {
    return Response.json({ error: z.prettifyError(customer.error) }, { status: 400 });
  }

  // 2. The order is paid (in your shop: from the database)
  const order: Order = {
    id: crypto.randomUUID(),
    ...customer.data,
    items: [
      { title: "The Hobbit", quantity: 2, price: 169 },
      { title: "Dune", quantity: 1, price: 199 },
    ],
  };

  // 3. Send the confirmation. If it fails, the order is STILL paid: log it, and go on.
  let emailSent = false;
  try {
    const emailId = await sendOrderConfirmation(order);
    emailSent = true;
    console.log("Email sent:", emailId);
  } catch (error) {
    console.error("Email failed for order", order.id, error);
  }

  return Response.json({ orderId: order.id, emailSent }, { status: 201 });
}
