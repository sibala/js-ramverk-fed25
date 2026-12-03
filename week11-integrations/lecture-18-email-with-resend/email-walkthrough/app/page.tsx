import OrderForm from "./OrderForm";

export default function CheckoutPage() {
  return (
    <main className="space-y-6">
      <h1 className="text-3xl font-semibold">Checkout</h1>
      <p>2 × The Hobbit, 1 × Dune</p>
      <OrderForm />
    </main>
  );
}
