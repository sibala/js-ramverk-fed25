// A fake database. In your shop, this is in Postgres.

export const books = [
  { id: 1, title: "The Hobbit", price: 169 },
  { id: 2, title: "Dune", price: 199 },
];

export type Order = {
  id: string;
  status: "pending" | "paid" | "cancelled";
  items: { title: string; price: number; quantity: number }[];
};

// globalThis: so the pages and the routes share the same orders
const store = globalThis as unknown as { orders?: Map<string, Order> };
export const orders = (store.orders ??= new Map<string, Order>());
