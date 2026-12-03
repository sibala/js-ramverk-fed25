"use client";

import { useState } from "react";

const inputClass = "block w-full rounded border bg-white px-3 py-2";

export default function OrderForm() {
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.get("name"), email: form.get("email") }),
    });
    const body = await response.json();

    if (!response.ok) {
      setMessage(body.error);
    } else if (body.emailSent) {
      setMessage("Thank you! The confirmation is on its way.");
    } else {
      // The order worked. Only the email didn't.
      setMessage("Thank you! We have your order, but the email couldn't be sent.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input name="name" placeholder="Name" required className={inputClass} />
      <input name="email" type="email" placeholder="Email" required className={inputClass} />
      <button className="rounded bg-[#556b47] px-4 py-2 text-white">Buy, 537 kr</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
