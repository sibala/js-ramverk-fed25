// The ADAPTER: the only file that knows Resend
import { z } from "zod";

export type Order = {
  id: string;
  name: string;
  email: string;
  items: { title: string; quantity: number; price: number }[]; // whole kronor
};

// What Resend answers when it works. Their data comes from outside, so we check it.
const ResendAnswer = z.object({ id: z.string() });

// The customer wrote their own name. Without this, <a href="..."> in a name becomes a link in the email.
function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// OUR order → an email. Throws if it can't be sent.
export async function sendOrderConfirmation(order: Order) {
  // 1. The content: HTML, and the same as plain text
  const lines = order.items.map((item) => `${item.quantity} × ${item.title}, ${item.quantity * item.price} kr`);
  const total = order.items.reduce((sum, item) => sum + item.quantity * item.price, 0);

  const html = `
    <h1>Thank you for your order, ${escapeHtml(order.name)}!</h1>
    <ul>${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
    <p>Total: ${total} kr</p>`;
  const text = `Thank you for your order, ${order.name}!\n${lines.join("\n")}\nTotal: ${total} kr`;

  // 2. Send it
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      // The same key within 24 hours: Resend doesn't send the email again
      "Idempotency-Key": `order-confirmation/${order.id}`,
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: order.email,
      subject: `Order confirmation ${order.id}`,
      html,
      text,
    }),
    signal: AbortSignal.timeout(5_000), // give up after 5 s
  });

  // 3. fetch doesn't throw on 401 or 403, so WE must check it
  if (!response.ok) {
    throw new Error(`Resend answered ${response.status}: ${await response.text()}`);
  }
  return ResendAnswer.parse(await response.json()).id; // the email's id at Resend
}
