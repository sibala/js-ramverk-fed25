"use client";

import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";

// Only for embedded. Outside the component, so Stripe's script is loaded once.
// The publishable key is public: it can only show the form.
const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

// In your shop, the cart comes from the cookie
const items = [
  { bookId: 1, quantity: 2 },
  { bookId: 2, quantity: 1 },
];

export default function Checkout() {
  const [error, setError] = useState("");
  const [clientSecret, setClientSecret] = useState("");

  async function pay(type: "hosted" | "embedded") {
    setError("");
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, items }),
    });
    const body = await response.json();

    if (!response.ok) {
      setError(body.error);
    } else if (type === "hosted") {
      window.location.assign(body.url); // leave our site, to Stripe's page
    } else {
      setClientSecret(body.clientSecret); // show Stripe's form here
    }
  }

  // EMBEDDED: Stripe's form in an iframe. The card number never reaches our code.
  if (clientSecret) {
    return (
      <EmbeddedCheckoutProvider stripe={stripePromise} options={{ clientSecret }}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    );
  }

  return (
    <div className="space-x-3">
      <button onClick={() => pay("hosted")} className="rounded bg-[#556b47] px-4 py-2 text-white">
        Pay on Stripe&apos;s page (hosted)
      </button>
      <button onClick={() => pay("embedded")} className="rounded border bg-white px-4 py-2">
        Pay here (embedded)
      </button>
      {error && <p role="alert" className="text-red-800">{error}</p>}
    </div>
  );
}
