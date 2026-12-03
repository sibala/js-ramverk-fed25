---
marp: true
theme: default
paginate: true
style: |
  section { font-size: 26px; }
  pre { font-size: 0.8em; }
---

# Payment with Stripe

## Integrations in Next.js, part 1

The Orders role

---

# Today: three integrations, one way to build them

| Integration | Service | Role |
|---|---|---|
| Payment | Stripe | Orders |
| Search | Algolia | Products |
| Order confirmation by email | Resend | Customers |

Your agent writes the code. You need to understand enough to **ask for the right thing**, and to **see when it's wrong**.

---

# Stripe

## Why not take the card details ourselves?

| Build it yourself | With Stripe |
|---|---|
| Card numbers pass through **our** server | They go straight to Stripe |
| Strict security rules (PCI DSS) | Stripe handles most of it |
| 3D Secure, declined cards | Built in |
| Klarna, Apple Pay, Swish | Turned on in the Dashboard |

We **integrate** payment, and never touch a card number.

---

# The adapter, again

```
routes  ──►  lib/integrations/payment.ts  ──►  Stripe
 order        THE ADAPTER                      line_items, öre, sessions, signatures
```

| Our model | Stripe's model |
|---|---|
| `price: 169` (kronor) | `unit_amount: 16900` (öre) |
| `order.id` | `client_reference_id` |
| `{ orderId, status: "paid" }` | `checkout.session.completed` |

Only `lib/integrations/payment.ts` imports `stripe`. One exception: Stripe's **form** for embedded needs its own packages in the browser.

---

# Three ways to pay

| | **Hosted** | **Embedded** | **Elements** |
|---|---|---|---|
| Where | On Stripe's page | Stripe's form on our page | Our form with Stripe's fields |
| Leaves our site | Yes | No | No |
| Code | Least | A little more | Most |

Today: **hosted** and **embedded**. Both use a **Checkout Session**.

> Start with hosted. It needs no Stripe code in the browser.

---

# Embedded is an iframe

```
┌─ our page ─────────────────────────┐
│  ┌─ iframe from Stripe ─────────┐  │
│  │ Card number [ 4242 4242 ... ]│  │
│  │ [ Pay 537 kr ]               │  │
│  └──────────────────────────────┘  │
└────────────────────────────────────┘
```

- Our JavaScript **can't read** what's in it
- Styled in Stripe's Dashboard, not with our CSS

---

# The Checkout Session

```ts
const session = await stripe.checkout.sessions.create({
  mode: "payment",
  line_items: [...],                  // what, and for how much
  client_reference_id: order.id,      // OUR order
  success_url: `${APP_URL}/return?order=${order.id}`,
  cancel_url: APP_URL,
});
```

- **Hosted**: send the browser to `session.url`
- **Embedded**: give `session.client_secret` to Stripe's form

---

# Three keys

| Key | Where | May |
|---|---|---|
| **Secret** `sk_test_...` | Only the server | Create payments, refund, read everything |
| **Publishable** `pk_test_...` | The browser | Only show Stripe's form |
| **Webhook secret** `whsec_...` | Only the server | Check that a message is from Stripe |

Only the publishable key may be `NEXT_PUBLIC_`. We only use **test mode**.

---

# The price is calculated on the server

```json
{ "items": [{ "bookId": 1, "quantity": 2 }] }
```

The browser sends **what**, never **how much**:

```ts
const book = books.find((book) => book.id === item.bookId); // your shop: the database
items.push({ title: book.title, price: book.price, quantity: item.quantity });
```

A price from the browser can be changed in dev tools: a book for 1 kr.

---

<style scoped>section { font-size: 22px; }</style>

# Hosted

![h:430](images/checkout-lifecycle-hosted.png)

Source: [Stripe, How Checkout works](https://docs.stripe.com/payments/checkout/how-checkout-works)

---

<style scoped>section { font-size: 22px; }</style>

# Embedded

![h:430](images/checkout-lifecycle-embedded-page.png)

Source: [Stripe, How Checkout works](https://docs.stripe.com/payments/checkout/how-checkout-works)

---

# From cart to paid order

```
Browser              Our server                    Stripe
  │ pay                 │                            │
  │────────────────────►│ 1. order 'pending'         │
  │                     │ 2. create session ────────►│
  │◄──── url ───────────│◄───────────────────────────│
  │ 3. pays ────────────────────────────────────────►│
  │                     │◄─ 4. webhook: paid ────────│
  │                     │   order → 'paid'           │
  │◄ 5. back to /return?order ──────────────────│
```

Steps 4 and 5 **don't wait for each other**. Step 5 may never happen.

---

# The return page only shows the status

`/return?order=3f2a...`

- A customer can close the browser after paying, so the page never loads
- Opening a URL doesn't prove that anyone has paid
- Some payments are confirmed **later**

**Only the webhook marks the order as paid.** It comes from Stripe, server to server.

In your shop: show the order only to the customer who placed it.

---

# Webhook: Stripe calls us

```
Stripe ── POST /api/stripe/webhook ──► our Route Handler
```

- The URL is **public**: Stripe must reach it
- Stripe isn't logged in, so **no login check** here
- Answer **200** quickly. Otherwise Stripe sends it again
- The same event can come **more than once**

---

# Anyone can POST to a public URL

```bash
curl -X POST https://shop.com/api/stripe/webhook -d '{"type":"checkout.session.completed",...}'
```

Without a check: an order is paid, and no money came in.

**The signature**: Stripe signs every message with the webhook secret.

```ts
stripe.webhooks.constructEvent(rawBody, signature, secret) // throws if it's fake → 400
```

Here **the signature is the validation**: it proves the message is from Stripe, so we don't need Zod on it.

---

# The raw body trap

The signature is made from the **exact text** Stripe sent.

```ts
// ✗ The exact text is gone, so every webhook fails
const body = await request.json();
readWebhook(JSON.stringify(body), signature);

// ✓ The text as it is
const rawBody = await request.text();
readWebhook(rawBody, signature);
```

Express needed `express.raw()`, in the right order. Next.js only needs `request.text()`.

---

# Pay an order only once

```sql
update orders set status = 'paid'
where id = ${orderId} and status = 'pending'
returning id
```

No row back? Already handled: **stop**, or the stock goes down twice.
A row back? When it's all saved: **send the email and update Algolia**.

That's called **idempotent**: the same message twice gives the same result.

**If the database fails, let the route answer 500.** Then Stripe sends it again. Catch the error and answer 200, and the payment is lost.

---

# Orders nobody pays for

A session **expires** after 24 hours. Shorter with `expires_at`, at least 30 minutes.

`checkout.session.expired` → the order becomes `cancelled`, if it's still `pending`

- **Cancel**, don't delete: you can see what happened
- **Reserved stock?** Give it back
- **The cart:** empty it when the order is *paid*? When it's *created*? The webhook **can't** reach the customer's cookie

> A question for your grilling

---

# Validate with Zod

```ts
const Cart = z.object({
  type: z.enum(["hosted", "embedded"]),
  items: z.array(z.object({
    bookId: z.number().int(),
    quantity: z.number().int().min(1).max(10),
  })).min(1),
});
```

- No `price` in it, so a price from the browser is **thrown away**
- A negative quantity would give a negative price. `min(1)` stops it
- Invalid → **400**, before we create an order or call Stripe

---

# Timeouts

| Call | Who decides |
|---|---|
| Our server → Stripe | **We do**: `timeout`, `maxNetworkRetries` |
| The customer pays | **We do**: `expires_at` |
| Stripe → our webhook | **Stripe**: so we answer quickly |

```ts
new Stripe(SECRET_KEY, {
  timeout: 10_000,        // 10 s per try. The default is 80 s
  maxNetworkRetries: 1,   // one more try, then it throws
});
```

A retry is safe: Stripe's library makes sure the same session isn't made twice.

---

# Error handling

| Where | What it does |
|---|---|
| **Adapter** | Throws |
| **Checkout route** | Logs, answers **502**. The order stays `pending` |
| **Button** | Shows the message, and the customer can try again |
| **Webhook** | Wrong signature → **400**. Database failed → **500** |

> If the service is down, the user gets an understandable message, and the shop doesn't crash.

Check that the cart is still there when the payment failed.

---

# Webhooks on your computer

Stripe can't reach `localhost`. The Stripe CLI sends the events on:

```bash
npm install -g @stripe/cli   # once (Mac, Windows and Linux)
stripe login                 # once
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Copy `whsec_...` to `.env` and restart the app.

**On Vercel:** create the webhook in Stripe's Dashboard. It has a **different** `whsec_...`

---

# Test cards

| Card | Result |
|---|---|
| `4242 4242 4242 4242` | Succeeds |
| `4000 0000 0000 9995` | Declined |

Any date in the future, any CVC.

---

# Code walkthrough: `stripe-walkthrough`

Follow the payment, one file at a time:

1. `app/Checkout.tsx`: hosted and embedded, in the browser
2. `app/api/checkout/route.ts`: validate, our prices, save the order, ask the adapter
3. `lib/integrations/payment.ts`: the adapter, hosted, embedded and webhook
4. `app/api/stripe/webhook/route.ts`: Stripe tells us it's paid
5. `app/return/page.tsx`: only shows the status

---

# Steer your agent: the grilling

- Hosted or embedded? Why?
- Which statuses can an order have, and what changes them?
- When is the order created, and when is the cart emptied?
- What does the customer see while the order is `pending`?
- What happens if they go back, or click pay twice?
- What happens if Stripe is down?
- How do we change the tables without losing the orders we have?

---

# Steer your agent: in the tickets

- [ ] A price in the request is ignored
- [ ] An empty cart gives 400, and a visitor gets 401
- [ ] Wrong signature gives 400, and the order is still `pending`
- [ ] The same event twice pays the order once
- [ ] `/return` without a webhook shows `pending`
- [ ] With a wrong key in `.env`, the customer sees a message and keeps the cart

A test can sign an event by itself: `stripe.webhooks.generateTestHeaderString(...)`

---

# Steer your agent: look for this in the diff

| The agent often... | Ask for |
|---|---|
| Sends the price from the browser | The price from the database |
| Marks the order paid on the return page | Only in the webhook |
| Uses `request.json()` in the webhook | `request.text()` |
| Updates without `and status = 'pending'` | Only a pending order |
| Catches every error and answers 200 | 500 when the database fails |
| Imports `stripe` in several files | Only the adapter |
| Forgets öre | `price * 100` in the adapter |
