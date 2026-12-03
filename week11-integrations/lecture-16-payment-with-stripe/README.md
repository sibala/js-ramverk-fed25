# Integration 2: payment with Stripe (Orders)


## Video links
- [01 - Stripe slides and code walkthrough](https://medieinstitutet.sharepoint.com/sites/FED25D/_layouts/15/stream.aspx?id=%2Fsites%2FFED25D%2FDelade%20dokument%2F09%20JavaScript%20Ramverk%2FRecordings%2FJavaScript%20Ramverk%2D20261203%5F090629%2DMeeting%20Recording%2Emp4&referrer=StreamWebApp%2EWeb&referrerScenario=AddressBarCopied%2Eview%2Edc832e74%2D86cb%2D4413%2Da8bc%2Dbd5409e5f948)(55m)


## Goals

After this walkthrough you can:

- explain why a shop doesn't handle card details itself
- explain why the price is calculated on the server
- explain the difference between hosted and embedded
- explain why only the webhook marks an order as paid, and why its signature is checked
- explain timeouts, Zod and error handling around a payment
- steer your agent when you plan your own payment

## 1. Theory

`stripe-slides.md`.

## 2. Code walkthrough: `stripe-walkthrough/`

Create a free account at [stripe.com](https://dashboard.stripe.com/register) and use **test mode**. Keys: Developers → API keys.

```bash
# Terminal 1: the app
cd stripe-walkthrough
cp .env.example .env    # fill in the keys
npm install
npm run dev             # http://localhost:3000

# Terminal 2: Stripe can't reach localhost, so the CLI sends the events on
npm install -g @stripe/cli              # once (Mac, Windows and Linux)
stripe login                            # once
stripe listen --events "checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.expired" --forward-to localhost:3000/api/stripe/webhook
# Copy whsec_... to STRIPE_WEBHOOK_SECRET in .env, and restart the app
```

Show the files in this order. It's the way the payment goes:

| File | What to look at |
|---|---|
| 1. `app/Checkout.tsx` | Sends which books and how many, never a price. Hosted leaves our page, embedded shows Stripe's form |
| 2. `app/api/checkout/route.ts` | Zod, our prices, a pending order, 400 and 502 |
| 3. `lib/integrations/payment.ts` | The adapter: hosted, embedded and the webhook. Öre, timeout, the signature |
| 4. `app/api/stripe/webhook/route.ts` | `request.text()`, the signature, pay only once |
| 5. `app/return/page.tsx` | Only shows the status |

`lib/data.ts` is a fake database in memory: the orders are gone when the app restarts.

Try it: pay with `4242 4242 4242 4242`, any date in the future and any CVC. Look at the terminals when the webhook arrives.

See it fail:
- Pay without `stripe listen` → the return page stays on `pending`
- `POST /api/checkout` in Insomnia with `{ "type": "hosted", "items": [{ "bookId": 1, "quantity": 1, "price": 1 }] }` → Stripe's page still shows 169 kr
- `POST /api/checkout` with `{ "type": "hosted", "items": [] }` → 400
- `POST /api/stripe/webhook` in Insomnia → 400, invalid signature
- Change a letter in `STRIPE_SECRET_KEY`, restart, and pay → a message, not a crash

### In your own shop

```bash
npm install stripe zod
npm install @stripe/stripe-js @stripe/react-stripe-js   # only for embedded
```

When it's on Vercel, create a webhook in Stripe's Dashboard (Workbench → Webhooks) with the URL `https://your-shop/api/stripe/webhook` and the three events above. Its `whsec_...` goes in Vercel's environment variables, and so does `APP_URL`.

## 3. Reading

- [Hosted checkout](https://docs.stripe.com/checkout/quickstart)
- [Embedded checkout](https://docs.stripe.com/checkout/embedded/quickstart)
- [Webhooks](https://docs.stripe.com/webhooks)
- [Fulfill orders](https://docs.stripe.com/checkout/fulfillment)
- [Stripe CLI: listen](https://docs.stripe.com/cli/listen)
- [Zod](https://zod.dev)
