import { books } from "@/lib/data";
import { indexBooks } from "@/lib/integrations/search";

// POST /api/search/index   Sends all books to Algolia
// NOT PROTECTED here. In your shop: only an admin, or a script you run yourselves.
export async function POST() {
  try {
    const indexed = await indexBooks(books); // in your shop: the books from the database
    return Response.json({ indexed });
  } catch (error) {
    console.error(error); // the details go to our log
    return Response.json({ error: "The search service isn't working. Try again later." }, { status: 502 });
  }
}
