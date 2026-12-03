---
marp: true
theme: default
paginate: true
style: |
  section { font-size: 26px; }
  pre { font-size: 0.8em; }
---

# Order confirmation with Resend

## Integrations in Next.js, part 3

The Customers role

---

# Why an email service?

| Your own mail server | A service like Resend |
|---|---|
| You run it and keep it updated | One `fetch` call |
| Often ends up in spam | Known senders, less spam |
| Hard to see what happened | Shows every email: delivered or not |

Our shop only **sends**: one `POST`, with our key.

---

# The adapter, again

```
webhook  ──►  lib/integrations/email.ts  ──►  Resend
 order         THE ADAPTER                    from, to, html, Idempotency-Key
```

```ts
await sendOrderConfirmation(order);
```

The webhook doesn't know how the email is sent, or what it looks like. Change service, and you change **one file**.

No package this time: Resend has a simple API, so `fetch` is enough.

---

# The key and the test address

| Sender | Can send to |
|---|---|
| `onboarding@resend.dev`: works at once | **Only your own** Resend account's email |
| `order@your-domain.se`: needs your own domain | Anyone |

- `RESEND_API_KEY` is only on the server, never `NEXT_PUBLIC_`
- Make it with **Sending access**: it can send, and nothing else
- In the project: register a test customer with **your own** email
- The free plan: 100 emails a day

---

# The call

```ts
const response = await fetch("https://api.resend.com/emails", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    "Content-Type": "application/json",
    "Idempotency-Key": `order-confirmation/${order.id}`,
  },
  body: JSON.stringify({ from, to: order.email, subject, html, text }),
  signal: AbortSignal.timeout(5_000),
});
```

---

# The content

| Part | Why |
|---|---|
| `subject` | With the order number, so it's easy to find |
| `html` | Simple tags. Many email programs ignore CSS files |
| `text` | The same without HTML. Also helps against spam filters |

**Escape** what the customer wrote:

```ts
`<h1>Thank you for your order, ${escapeHtml(order.name)}!</h1>`
```

Otherwise the name `<a href="evil.com">` becomes a real link. React does this for you in JSX, but this isn't JSX.

---

# Where in the flow?

```
Browser         Our server                  Stripe        Resend
  │ pay            │                           │             │
  │───────────────►│ 1. order 'pending' ──────►│             │
  │ pays ─────────────────────────────────────►│             │
  │                │◄── 2. webhook ────────────│             │
  │                │ 3. order → 'paid'         │             │
  │                │ 4. send the email ─────────────────────►│
  │                │ 5. answer 200 ───────────►│             │
```

**Not** when the customer clicks Pay: they may never pay.
**After** the order is saved as paid.

---

# Whose email address?

```ts
// ✗ In the webhook: always null
const customer = await getCurrentCustomer();
```

Stripe calls the webhook, not the customer's browser. There is **no login cookie**.

```ts
// ✓ From the order
order → customer_id → the customer's name and email in the database
```

---

# The webhook: where all roles meet

| Step | Role | If it fails |
|---|---|---|
| 1. Check the signature | Orders | **400** |
| 2. Order → paid, stock goes down: **one transaction** | Orders + Products | **500**: Stripe sends it again |
| 3. `sendOrderConfirmation(order)` | Customers | Log it, go on |
| 4. `indexBooks(books)`: the books in the order, with their new stock | Products | Log it, go on |
| 5. Answer **200** | Orders | |

A shared file is a **touchpoint**. In the grilling: who builds what, and when?

Steps 3 and 4 only run if step 2 **changed** the order.

---

# Why two kinds of errors?

| The database | Email and search |
|---|---|
| The truth | Extra |
| Must work, or the payment is lost | The order is paid anyway |
| Answer 500, so Stripe tries again | Log, and answer 200 |

```ts
try {
  await sendOrderConfirmation(order);
} catch (error) {
  console.error("Email failed for order", order.id, error);
}
```

One `try/catch` **each**: if the email fails, the search must still be updated.

---

# One email per order

Stripe can send the same event twice. Two locks:

1. **Our database:** `and status = 'pending'`. The second time, nothing changes, so no email
2. **Resend:** the same `Idempotency-Key` within 24 hours sends nothing new

```ts
"Idempotency-Key": `order-confirmation/${order.id}`   // ✓ the order
"Idempotency-Key": crypto.randomUUID()                // ✗ new every time
```

**But:** if the email failed the first time, lock 1 also stops the next try.

> A question for your grilling: is that OK, or should we save that the email was sent?

---

# Send it again

A button on each paid order in the **order history**. The same key sends nothing, so a new try needs a **new key**:

| Who sends | Key |
|---|---|
| The webhook, also the second time | `order-confirmation/123` |
| The customer clicks | `order-confirmation/123/resend/<id>` |

- The page makes `<id>` **before** the click: a double click gives one email
- The **server** builds the key, and checks it's the customer's own paid order
- The address comes from the **order's customer**, never from the browser
- Save when it was sent: at most one email a minute

---

# Timeout

```ts
signal: AbortSignal.timeout(5_000)
```

Why so short? **Stripe is waiting** for our answer.

If we're too slow, Stripe thinks it failed, and sends the event again. Resend and Algolia together must be quick enough.

---

# Zod, and fetch that doesn't throw

```ts
if (!response.ok) {
  throw new Error(`Resend answered ${response.status}: ${await response.text()}`);
}
return ResendAnswer.parse(await response.json()).id;
```

- `fetch` **doesn't throw** on 401 or 403. Forget `response.ok`, and the shop thinks the email was sent
- **Zod** checks what the customer sends us, and also what **Resend answers**
- Here `parse` is right: it throws, like every other error in the adapter

---

# What Resend answers

| Answer | Means |
|---|---|
| `200` | Accepted. Not the same as delivered |
| `401` | Something is wrong with the API key |
| `403` | Not allowed, for example the test address to someone else |
| `409` | The same idempotency key with another content |
| `422` | A field is missing or wrong |
| `429` | Too many emails |

The message says what's wrong: **log it**. Every email is shown in Resend under **Emails**.

---

# Code walkthrough: `email-walkthrough`

Follow the order, one file at a time:

1. `app/OrderForm.tsx`: sends the name and email to our server
2. `app/api/orders/route.ts`: plays the webhook's part. The order is paid, then the email
3. `lib/integrations/email.ts`: the adapter talks to Resend

---

# Steer your agent: the grilling

The whole group, because you meet in the webhook:

- Who builds what in the webhook, and in which order?
- What does `sendOrderConfirmation` take, and who gets the data for it?
- Which errors give 500, and which are only logged?
- What if the email fails? When is it the same email, and when a new one?
- Does the shop have stock? When does it go down? What if it's sold out?
- How do you test your part before the webhook is done?

---

# Steer your agent: in the tickets

- [ ] A paid order gives **one** email, also when the event comes twice
- [ ] A wrong `RESEND_API_KEY`: the order is still paid, and the webhook answers 200
- [ ] If the email fails, the search is still updated
- [ ] The email goes to the customer who placed the order
- [ ] A name with `<b>` is shown as text in the email
- [ ] "Send it again": only your own paid orders, at most one a minute
- [ ] Only `lib/integrations/email.ts` knows Resend

**The webhook is a touchpoint.** Write what you decided under Touchpoints in `docs/PRD.md`.

---

# Steer your agent: look for this in the diff

| The agent often... | Ask for |
|---|---|
| Sends the email when the customer clicks Pay | In the webhook, after paid |
| Uses `getCurrentCustomer()` in the webhook | The customer from the order |
| Answers 500 when the email fails | Log it, and answer 200 |
| Puts email and search in one `try` | One each |
| Forgets `response.ok` | Check it, and throw |
| Puts the name in the HTML as it is | `escapeHtml` |
| Calls Resend inside the transaction | After it |

---

# In the diff: one email, the right address

| The agent often... | Ask for |
|---|---|
| A random idempotency key in the webhook | The order's id |
| The webhook's key for "Send it again" | A new key for each try |
| Takes the email address from the browser | From the order's customer |
