# Integration 3: order confirmation with Resend (Customers)

## Video links
- [03 - Resend slides and code walkthrough....coming soon]()()



## Goals

After this walkthrough you can:

- explain why a shop sends email through a service
- explain where in the payment the email is sent, and where the address comes from
- explain why an email that fails must not stop the order
- explain how the customer gets one email, also when Stripe calls twice
- explain timeouts, Zod and `response.ok`
- steer your agent when the whole group plans the webhook

## 1. Theory

`slides.md`.

## 2. Code walkthrough: `email-walkthrough/`

Create a free account at [resend.com](https://resend.com):

1. **API Keys → Create API Key** → Permission **Sending access**
2. Copy the key at once: it's only shown when it's created
3. Keep `EMAIL_FROM` as it is. It can **only send to your own Resend account's email**, so use that one when you test

```bash
cd email-walkthrough
cp .env.example .env   # fill in RESEND_API_KEY
npm install
npm run dev            # http://localhost:3000
```

Show the files in this order:

| File | What to look at |
|---|---|
| 1. `app/OrderForm.tsx` | Sends the name and email. Two messages: email sent, or not |
| 2. `app/api/orders/route.ts` | Plays the webhook's part: Zod, the order, an email that may fail |
| 3. `lib/integrations/email.ts` | The adapter: content, idempotency key, timeout, `response.ok` |

Try it: place an order with your own email. Look in your inbox, and in Resend under **Emails**.

See it fail:

- `POST /api/orders` in Insomnia with `{ "name": "Sara", "email": "hello" }` → 400
- Order with someone else's email → 403 in the terminal, but the order works
- Change a letter in `RESEND_API_KEY`, restart, and order → an error in the terminal, but the order works
- Order with the name `<b>Sara</b>` → the email shows it as text

## 3. Reading

- [Send an email](https://resend.com/docs/api-reference/emails/send-email)
- [Idempotency keys](https://resend.com/docs/dashboard/emails/idempotency-keys)
- [Errors](https://resend.com/docs/api-reference/errors)
- [Your own domain](https://resend.com/docs/dashboard/domains/introduction)
- [AbortSignal.timeout (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static)
- [Zod](https://zod.dev)
