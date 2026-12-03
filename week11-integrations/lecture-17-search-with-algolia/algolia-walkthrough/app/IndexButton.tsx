"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// DEMO: everyone sees this button. In your shop, it's on the admin's product list,
// and the route checks that an admin is logged in.
export default function IndexButton() {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function handleClick() {
    setMessage("Sending...");
    try {
      const response = await fetch("/api/search/index", { method: "POST" });
      const body = await response.json();
      setMessage(response.ok ? `${body.indexed} books sent` : body.error);
      router.refresh(); // search again on the server
    } catch {
      setMessage("No contact with the server. Try again.");
    }
  }

  return (
    <aside className="mt-10 rounded border border-dashed p-4">
      <h2 className="font-semibold">Admin (demo)</h2>
      <p className="my-2 text-sm">
        In a real shop, this button is on the admin&apos;s product list, and the route checks the login.
      </p>
      <button onClick={handleClick} className="rounded border bg-white px-4 py-2">
        Send all books to Algolia
      </button>
      <span role="status" className="ml-3">{message}</span>
    </aside>
  );
}
