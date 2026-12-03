import Link from "next/link";
import { z } from "zod";
import { searchBooks } from "@/lib/integrations/search";

// ?q=hobit&page=2   Everything in a URL is text: z.coerce turns "2" into 2
const SearchParams = z.object({
  q: z.string().max(100).default(""),
  page: z.coerce.number().int().min(1).default(1),
});

// A Server Component: calls the adapter directly, with no fetch or useState
export default async function SearchPage({ searchParams }: PageProps<"/">) {
  // 1. Validate
  const params = SearchParams.safeParse(await searchParams);
  if (!params.success) {
    return <p>That search isn&apos;t valid.</p>;
  }
  const { q, page } = params.data;

  // 2. Ask the adapter. If Algolia is down, show a message instead of crashing.
  let result;
  try {
    result = await searchBooks(q, page);
  } catch (error) {
    console.error(error); // the details go to our log
    return <p>The search isn&apos;t working right now. Try again later.</p>;
  }

  // 3. Show the books
  return (
    <main className="space-y-6">
      <h1 className="text-3xl font-semibold">Search books</h1>

      {/* A plain form: Enter opens /?q=hobit */}
      <form className="flex gap-2">
        <input name="q" defaultValue={q} placeholder="Try: hobit" className="flex-1 rounded border bg-white px-3 py-2" />
        <button className="rounded bg-[#556b47] px-4 py-2 text-white">Search</button>
      </form>

      <ul className="space-y-2">
        {result.books.map((book) => (
          <li key={book.id} className="rounded border bg-white p-4">
            {`${book.title}, ${book.author} · ${book.price} kr`}
          </li>
        ))}
      </ul>
      {result.books.length === 0 && <p>No books found.</p>}

      {page > 1 && <Link href={{ query: { q, page: page - 1 } }}>Prev</Link>} | {page < result.totalPages && <Link href={{ query: { q, page: page + 1 } }}>Next</Link>}
    </main>
  );
}
