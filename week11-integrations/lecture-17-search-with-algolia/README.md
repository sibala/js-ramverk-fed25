# Integration 1: search with Algolia (Products)

## Video links
- [02 - Algolia slides and code walkthrough](https://medieinstitutet.sharepoint.com/sites/FED25D/_layouts/15/stream.aspx?id=%2Fsites%2FFED25D%2FDelade%20dokument%2F09%20JavaScript%20Ramverk%2FRecordings%2FJavaScript%20Ramverk%2D20261203%5F102155%2DMeeting%20Recording%2Emp4&referrer=StreamWebApp%2EWeb&referrerScenario=AddressBarCopied%2Eview%2E5d9624f3%2Dae3b%2D4048%2D8a64%2D0eb233bdb809)(29m)


## Goals

After this walkthrough you can:

- explain the adapter pattern, and why only one file knows the service
- explain why the search is a copy, and why the database is still the truth
- explain why the search page can be a Server Component
- validate what comes from outside with Zod
- explain what a timeout is, and what the customer sees when Algolia is down
- steer your agent when you plan your own search

## 1. Theory

`algolia-slides.md`. The adapter pattern, Zod and error handling are explained here, and used again in the other two.

## 2. Code walkthrough: `algolia-walkthrough/`

Create a free account at [algolia.com](https://www.algolia.com). The index is made the first time you send books to it.

```bash
cd algolia-walkthrough
cp .env.example .env   # keys: dashboard.algolia.com → Settings → API Keys
npm install
npm run dev            # http://localhost:3000
```

Show the files in this order:

| File | What to look at |
|---|---|
| 1. `lib/integrations/search.ts` | The adapter: two keys, our model ↔ Algolia's, timeouts |
| 2. `app/page.tsx` | The search page on the server: Zod, try/catch, the list |
| 3. `app/api/search/index/route.ts` | Sends all books to Algolia. **Not protected here**: your shop must check the login |

`lib/data.ts` is only the example books.

Try it:

1. `POST http://localhost:3000/api/search/index` in Insomnia sends the 8 books to Algolia
2. `http://localhost:3000/?q=hobit` finds The Hobbit, in spite of the typo

See it fail:

- `/?page=banana` → "That search isn't valid."
- Change a letter in `ALGOLIA_SEARCH_KEY`, restart, and search → a message, not a crash
- Change a letter in `ALGOLIA_ADMIN_KEY`, restart, and index → 502

## 3. Reading

- [JavaScript API client](https://www.algolia.com/doc/libraries/sdk/install#javascript)
- [Add, update and delete records](https://www.algolia.com/doc/guides/sending-and-managing-data/send-and-update-your-data/how-to/incremental-updates)
- [Searchable attributes](https://www.algolia.com/doc/guides/managing-results/must-do/searchable-attributes/)
- [API keys](https://www.algolia.com/doc/guides/security/api-keys/)
- [Zod](https://zod.dev)
- [Next.js: Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
