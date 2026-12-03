// The ADAPTER: the only file that knows Algolia
import { algoliasearch } from "algoliasearch";
import type { Book } from "../data";

const INDEX = process.env.ALGOLIA_INDEX ?? "walkthrough_books";
const APP_ID = process.env.ALGOLIA_APP_ID ?? "";

// Milliseconds per try. Then it throws.
const timeouts = { connect: 1_000, read: 2_000, write: 5_000 };

// How a book looks in Algolia: objectID instead of id
type BookRecord = Omit<Book, "id"> & { objectID: string };

/* --- 1. OUR books → Algolia (admin key: may write) --- */
export async function indexBooks(books: Book[]) {
  const client = algoliasearch(APP_ID, process.env.ALGOLIA_ADMIN_KEY ?? "", { timeouts });

  const records: BookRecord[] = books.map(({ id, ...book }) => ({ ...book, objectID: String(id) }));

  // The same objectID again replaces the record: new and changed books are the same call
  await client.saveObjects({ indexName: INDEX, objects: records, waitForTasks: true });
  return records.length;
}

// When a book is deleted in the shop
export async function removeBook(id: number) {
  const client = algoliasearch(APP_ID, process.env.ALGOLIA_ADMIN_KEY ?? "", { timeouts });
  await client.deleteObjects({ indexName: INDEX, objectIDs: [String(id)] });
}

/* --- 2. Free text → OUR books (search key: may only search) --- */
export async function searchBooks(query: string, page: number): Promise<{ books: Book[]; totalPages: number }> {
  const client = algoliasearch(APP_ID, process.env.ALGOLIA_SEARCH_KEY ?? "", { timeouts });

  const response = await client.searchSingleIndex<BookRecord>({
    indexName: INDEX,
    searchParams: {
      query,
      page: page - 1, // Algolia counts from 0
      hitsPerPage: 3,
    },
  });

  // Algolia's model → our model
  const books = response.hits.map((hit) => ({
    id: Number(hit.objectID),
    title: hit.title,
    author: hit.author,
    category: hit.category,
    description: hit.description,
    price: hit.price,
    stock: hit.stock,
  }));
  return { books, totalPages: response.nbPages ?? 0 };
}
