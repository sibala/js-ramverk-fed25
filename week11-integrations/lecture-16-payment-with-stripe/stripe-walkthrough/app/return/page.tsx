import { orders } from "@/lib/data";

// Stripe sends the customer here. The page only SHOWS the status:
// the webhook is what marks the order as paid.
export default async function ReturnPage({ searchParams }: PageProps<"/return">) {
  const { order: id } = await searchParams;
  // In your shop: only the customer who placed the order may see it
  const order = orders.get(String(id));

  if (!order) {
    return <p>We can&apos;t find that order.</p>;
  }
  return (
    <main>
      <h1 className="text-3xl font-semibold">Thank you!</h1>
      <p>{`Status: ${order.status}`}</p>
    </main>
  );
}
