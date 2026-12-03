import { z } from "zod";
import { books, orders, type Order } from "@/lib/data";
import { createEmbeddedCheckout, createHostedCheckout } from "@/lib/integrations/payment";

// WHAT the customer buys. No price: we look it up ourselves.
const Cart = z.object({
  type: z.enum(["hosted", "embedded"]),
  items: z
    .array(z.object({ bookId: z.number().int(), quantity: z.number().int().min(1).max(10) }))
    .min(1),
});

// POST /api/checkout  { type, items: [{ bookId, quantity }] }
export async function POST(request: Request) {
  // 1. Validate. A body that isn't JSON becomes null → 400
  const cart = Cart.safeParse(await request.json().catch(() => null));
  if (!cart.success) {
    return Response.json({ error: z.prettifyError(cart.error) }, { status: 400 });
  }

  // 2. Title and price come from the database
  const items: Order["items"] = [];
  for (const { bookId, quantity } of cart.data.items) {
    const book = books.find((book) => book.id === bookId);
    if (!book) {
      return Response.json({ error: "The book doesn't exist" }, { status: 400 });
    }
    items.push({ title: book.title, price: book.price, quantity });
  }

  // 3. Save the order as pending, BEFORE the payment
  const order: Order = { id: crypto.randomUUID(), status: "pending", items };
  orders.set(order.id, order);
  console.log("Order pending:", order.id);

  // 4. Ask the adapter: a URL for hosted, a client secret for embedded
  try {
    if (cart.data.type === "hosted") {
      return Response.json({ url: await createHostedCheckout(order) });
    }
    return Response.json({ clientSecret: await createEmbeddedCheckout(order) });
  } catch (error) {
    console.error(error); // the details go to our log
    return Response.json({ error: "The payment isn't working right now. Try again later." }, { status: 502 });
  }
}
