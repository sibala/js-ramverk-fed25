---
marp: true
theme: default
paginate: true
style: |
  section { font-size: 26px; }
  pre { font-size: 0.8em; }
---

# Search with Algolia

## Integrations in Next.js, part 2

The Products role

---

# The challenge: Stripe, Algolia... everywhere

```tsx
// app/page.tsx
const response = await client.searchSingleIndex({ indexName: "books", ... });
response.hits.map((hit) => <li key={hit.objectID}>{hit.title}</li>)
```

- Every page must know `hits`, `objectID` and the keys
- Change service, and you change every page
- A timeout or an error has to be handled in every place

---

# The adapter pattern

```
page / route  ──►  lib/integrations/search.ts  ──►  Algolia
 our model          THE ADAPTER                     their model
 { id, title }                                      { objectID, _highlightResult }
```

Like a travel adapter: your plug on one side, their socket on the other.

- **One file per service** in `lib/integrations/`, and only that file imports their library
- It translates **their model ↔ our model**
- It sets the **timeout**, and throws when something fails
- Change service: rewrite **one file**

---

# With the adapter

```tsx
// app/page.tsx: knows nothing about Algolia
const result = await searchBooks(q, page);

result.books.map((book) => <li key={book.id}>{book.title}</li>)
```

**Check it in your own project:** search the code for `from "algoliasearch"`. It may only be found in `lib/integrations/search.ts`.

---

# Why not just SQL?

```sql
select * from books where title ilike '%hobit%'   -- 0 hits
```

| The customer expects | `ilike` gives |
|---|---|
| "hobit" finds The Hobbit | Nothing |
| The best hit first | No order by how well it fits |
| Fast, also with many books | It often has to read every row |

A search service is built for this, so we **integrate** it.

---

# The search service is a copy

```
                 index (write)
Database  ─────────────────────►  Algolia
(the truth)                       (a copy, made for searching)
                                      ▲
Server Component ── searchBooks() ────┘  search (read)
```

- Algolia only knows what **we have sent** to it
- The price, the stock and the order always come from the **database**

---

# Index, record and objectID

| Database | Algolia |
|---|---|
| Table | **Index** |
| Row | **Record** |
| Primary key | **objectID** (text) |

```ts
{ objectID: String(book.id), title: book.title, price: book.price, stock: book.stock }
```

Send the same `objectID` again, and the record is **replaced**, not duplicated. That's called an **upsert**.

---

# Two keys

| Key | May | Used |
|---|---|---|
| **Admin API Key** | Write, change, delete | Only on the server, when indexing |
| **Search API Key** | Only search | On the server, when searching |

- Keys are in `.env`. In Next.js, `NEXT_PUBLIC_` means **sent to the browser**
- The admin key is **never** `NEXT_PUBLIC_`
- We use both only on the server, so neither needs it

---

# Keeping the copy in sync

| What happens | 1. Database | 2. Algolia |
|---|---|---|
| First time | Read all | `saveObjects(all)` |
| New or changed book | Insert or update | `saveObjects([book])` |
| **Paid order** (the webhook) | Stock goes down | `saveObjects(the books in the order)` |
| Deleted book | Delete | `deleteObjects([id])` |

**The database first.** If that fails, don't touch Algolia.

Algolia down? The book is saved anyway. Only the search is behind: **say so, and index again later**.

---

# No admin panel in your shop?

Then only the **stock** changes from the app, and the webhook does that. You also need:

1. **A way to index everything**, when you have seeded or changed the books
2. **The search**

That way must not be open to everyone. `POST /api/search/index` without a login check lets anyone run it.

> A question for your grilling: a script you run yourselves, or a route only an admin can call?

---

# Express or Next.js?

| Earlier: Express | Now: Next.js |
|---|---|
| React → `fetch` → route → Algolia | Server Component → adapter → Algolia |
| `useState`, `useEffect`, loading | `await searchBooks(...)` in the page |
| `req.query` | `await searchParams` |

A normal form with `<input name="q">` opens `/?q=hobit`. No client code, and every search has its own URL.

**When is a Route Handler needed?** When a Client Component searches, for example while you type.

---

# Never trust data from outside

`/?page=banana` · `/?page=-5` · `/?q=` + 10 000 letters

TypeScript can't help: it only checks **your** code, before it runs. What the user sends comes **while** it runs.

**Zod** checks the data while the app runs, against rules you write.

---

# Zod

```ts
import { z } from "zod";

export const SearchParams = z.object({
  q: z.string().max(100).default(""),
  page: z.coerce.number().int().min(1).default(1),
});
```

- Everything in a URL is **text**: `page=2` is `"2"`. `z.coerce.number()` makes it `2`
- `.default()` is used when it's missing
- Anything else is an error, also a page of 0

---

# Zod: use the result

```ts
const result = SearchParams.safeParse(values);

// In a page: show a message
if (!result.success) return <p>That search isn't valid.</p>;

// In a route: answer 400
if (!result.success) return Response.json({ error: "..." }, { status: 400 });

result.data.page   // a number, and TypeScript knows it
```

`safeParse` doesn't throw. **400** means *you* sent something wrong.

---

# What if Algolia is slow?

> Every call has a timeout. If the service is down, the user gets an understandable message, and the shop doesn't crash.

```ts
algoliasearch(APP_ID, KEY, {
  timeouts: { connect: 1_000, read: 2_000, write: 5_000 }, // ms, per try
});
```

Algolia tries several of its servers, so the total can be a bit longer.

Without a timeout, the customer looks at an empty page, and your server waits too.

---

# Error handling in three steps

| Where | What it does |
|---|---|
| **Adapter** `lib/integrations/search.ts` | Lets the error **throw** |
| **Route or page** | **Catches** it and logs the details. A route answers **502** |
| **What the customer sees** | "The search isn't working right now. Try again later." |

- The details go to **our** log, never to the customer
- **400**: you sent something wrong · **502**: the service behind us failed
- The rest of the shop must work: the customer can still browse and buy

---

# Why doesn't my new book show up?

- Writing to Algolia is a **task** that runs in the background
- `waitForTasks: true` waits until it's done
- The same search can still be answered from a cache for a short while

The copy can be a little behind. That's called **eventual consistency**.

---

# Code walkthrough: `algolia-walkthrough`

1. `lib/integrations/search.ts`: the adapter. Two keys, our model ↔ theirs, timeouts
2. `app/page.tsx`: the search page, on the server, with Zod
3. `app/api/search/index/route.ts`: send all books to Algolia

---

# Steer your agent: the grilling

Decide these **before** the tickets:

- Search on the shop's page or on a page of its own?
- Which fields to search, and in which order?
- Does the category filter work together with the search?
- Who may index, and how?
- What does the page show when Algolia is down, and when nothing is found?
- How long may a search take?
- What if Algolia shows the wrong stock?

---

# Steer your agent: in the tickets

- [ ] "hobit" finds The Hobbit
- [ ] `/?page=banana` shows a message, not a crash
- [ ] With a wrong key in `.env`, the page shows a message and the shop works
- [ ] Only `lib/integrations/search.ts` imports `algoliasearch`
- [ ] No key is `NEXT_PUBLIC_`
- [ ] Indexing is a script, not an open address. With an admin panel: 401 without an admin
- [ ] After a paid order, Algolia has the new stock

Ticket 1: the adapter and the index. Ticket 2: the search page.

---

# Steer your agent: look for this in the diff

| The agent often... | Ask for |
|---|---|
| Makes the whole page `"use client"` | Server Component + GET form |
| Puts the admin key in the browser | Keys only in the adapter |
| Returns Algolia's `hits` as they are | Our model |
| Forgets that pages start at 0 | `page - 1` in the adapter |
| Uses `catch {}` with nothing in it | Log it, and show a message |
| Reads the price or stock for the order from Algolia | The database |
