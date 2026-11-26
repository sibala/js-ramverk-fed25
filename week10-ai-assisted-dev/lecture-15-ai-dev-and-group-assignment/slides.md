---
marp: true
paginate: true
title: Lecture 15 – From plan to product, AI-first
---

# Lecture 15

## From plan to product, AI-first

Book Shelf from scratch, and your group project

---

## Today

1. Your new role: from coder to strategist
2. The flow: plan → implement → verify, and the traps each step solves
3. The tools: Matt Pocock's skills, one ticket at a time
4. Verify in practice: tests and your own eyes
5. Live: Book Shelf, three ways
6. The group project: stage 1

From the ideas to the tools. The result: `book-app-ai-dev-example/`, and its `README.md`

---

# 1. Your new role

---

## The agent writes the code. So what do you do?

The agent can write a route, a page and its tests in a minute. **You**:

- decide what to build, and why
- decide how the system is split, and where the parts meet
- give the agent one ticket at a time
- check what it built
- can explain every line on the presentation

> You're responsible for the code, even when the agent wrote it

---

## Tactical or strategic?

<style scoped>table { font-size: 0.8em; }</style>

From John Ousterhout's *A Philosophy of Software Design*,

| Tactical programming | Strategic programming |
|---|---|
| get the next feature working, fast | think about the whole system, and where it's going |
| "it works, done" | "will this still be easy to change next month?" |
| each shortcut is small, together they're a mess | invest a little now, save a lot later |

> An agent is the fastest tactical programmer you'll ever meet

---

## The agent is tactical. You are the strategist

Left alone, the agent:

- solves the prompt in front of it, not the product
- adds a new helper, a new pattern or a new library, ticket after ticket
- never asks "does this fit with the rest?"

Ousterhout calls that a **tactical tornado**: a lot of code, fast, that nobody can change later

> Typing code is no longer the slow part. **Design** is

---

## What the strategist owns

<style scoped>table { font-size: 0.85em; }</style>

| You decide | Where it's written |
|---|---|
| what to build, for whom, and why | `docs/PRD.md` |
| the data | `docs/ER.md` |
| how the work is split, and where the parts meet | the tickets and their touchpoints |
| the rules every change follows | `AGENTS.md` |
| what "done" means | the acceptance criteria, and the tests |

The agent writes the code **inside** these decisions. It doesn't make them

---

# 2. The flow: plan → implement → verify

---

## Three steps, every time

<style scoped>pre { font-size: 0.75em; }</style>

```
  PLAN  ─────────────▶  IMPLEMENT  ─────────────▶  VERIFY
  what, and why         the agent builds           is it what we planned?
  what "done" means     one small slice            tests, browser, the diff
    ▲                                                  │
    └──────────── wrong? fix the plan, not the code ◀──┘
```

Whatever the tool, the skills or the prompt style: it's always these three. Each step exists because of a **trap**: a way agents fail

> Skip one, and the other two can't save you

---

## 1. Plan: decide before anyone codes

**What it does:** turns an idea into decisions, written in files: what to build, for whom, which data, which slices, and what "done" means

**Why it matters:**

- the agent can only do well what it understands. The plan removes the guessing
- a mistake in the plan costs a sentence to fix. The same mistake in the code costs a day
- the plan is in files, so every new chat starts with the whole picture

> Most of the quality of the result is decided here, before the first line of code

---

## Trap: the agent only knows what you tell it

<style scoped>table { font-size: 0.85em; }</style>

A vague prompt:

> Build a book page with reviews

| It doesn't know … | … so it guesses |
|---|---|
| you use Next.js **16**, not 14 | writes Next.js 14 code from its training data |
| what your tables are called | picks its own names, and maybe a new library |
| a file belongs to someone else in the group | changes it anyway |
| what "done" means | builds something you didn't mean, and you ask again |


---

## Trap: the yes-machine

The agent is trained to obey, and to make you happy. It wants to say **yes**:

- it agrees with your idea, even a bad one
- it does exactly what you asked, even when you asked for the wrong thing

It seldom says "this is a bad idea" or "I don't know", unless you make room for it

---

## How planning solves them

<style scoped>table { font-size: 0.8em; }</style>

| Trap | What the plan does | How |
|---|---|---|
| **Guessing** | writes down what the agent can't know | `AGENTS.md`, `PRD.md`, `ER.md`, the ticket |
| **The yes-machine** | turns it around: the agent asks, you decide | `/grill-me`, with a recommended answer you can say no to |

> `/implement ticket 10 in docs/tickets/books.md`. Plan it first and wait for my OK.

Nothing left to guess: the ticket says **what** and **done when**, the PRD **why**, `AGENTS.md` the rules

---

## A good prompt has four parts

<style scoped>table { font-size: 0.8em; }</style>

Like a manager briefing a colleague:

| Part | Ask yourself | In the project |
|---|---|---|
| **The job** | what should be done? The whole task, not the next click | the ticket |
| **Why** | what is it for? Then the agent makes the small choices the way you would | the user story: "so that …" |
| **Rules** | what mustn't happen? Only what really matters, with the reason | `AGENTS.md` |
| **Done when** | how do we know it works? Checks the agent can run itself | the acceptance criteria |

> The plan files are already most of the prompt. Each prompt points at a ticket

---

## 2. Implement: one small slice at a time

**What it does:** the agent builds one ticket: the table, the API, the page and the tests, working end to end

**Why it matters:**

- a small slice fits in the agent's attention, and in your review
- every slice works on its own: you see progress, and can stop anywhere
- you stay in charge: read the agent's plan for the ticket **before** it writes code

> Small steps you can check beat big steps you have to trust

---

## Trap: the dumb zone

<style scoped>table { font-size: 0.85em; }</style>

Everything in the chat takes up the **context window**: your prompts, every file the agent reads, everything it writes, every test output

| The smart zone | The dumb zone |
|---|---|
| early in the chat | the chat has grown long |
| follows the plan and the rules | forgets the rules from the start, mixes up files, repeats old mistakes |

Quality drops **long before** the window is full. Rule of thumb: stay under about **150 000 tokens**, however big the window is

> A bigger context window doesn't make a smarter agent

---

## Trap: one-shotting

<style scoped>pre { font-size: 0.65em; }</style>

*"Build the whole app"* in one chat. Most of the work happens in the dumb zone

```
one chat  │ smart ░░░░│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ dumb zone ▓▓▓▓▓▓▓▓▓│
          │  plan     │  ticket 1 … ticket 16, fixes, more fixes ...           │
```

- a huge diff that nobody can review
- one mistake early, built on by everything after it
- the tokens, and your weekly quota, run out on fixes

---

## How a multi-phase plan solves them

<style scoped>pre { font-size: 0.65em; }</style>

Split the work into small phases, and **clear the context** between them

```
chat 1    │ smart ░░░░░░│  plan → PRD.md, ER.md, tickets/    (saved in files)
                  /clear
chat 2    │ smart ░░░░░░│  ticket 10 → commit
                  /clear
chat 3    │ smart ░░░░░░│  ticket 11 → commit                ...
```

- **One phase = one new chat**: the plan, then one ticket at a time
- The plan is in **files**, so a new chat reads it again in seconds
- Point at the files that matter, don't paste half the project
- A chat getting long anyway? `/handoff` sums it up, and a new chat continues

> The tickets aren't just for splitting the work between people. They're how the agent stays smart

---

## Planning saves money, and mistakes

<style scoped>table { font-size: 0.8em; }</style>

Every prompt costs **tokens**: what you write, every file the agent reads, and everything it writes.

| Vague, one-shot | Planned, in phases |
|---|---|
| reads many files to understand the project | reads the plan and the files you point at |
| guesses, you correct, it tries again: 3–4 rounds | right the first time, more often |
| your weekly quota runs out on Wednesday | it lasts the week |

> One round of correcting costs as much as the first try. A plan is cheaper than a fix

---

## 3. Verify: trust, but check

<style scoped>table { font-size: 0.8em; }</style>

**What it does:** checks the slice against the ticket. The agent says "done" whether it is or not

| How you check | What it gives you |
|---|---|
| **acceptance criteria** | a clear finish line: the ticket is done when they pass, not when the agent says so |
| **tests** | fast feedback: when something breaks, you see what and where, right away |
| **tests, on every ticket** | a safety net: code that works today keeps working when new code arrives |
| **the browser** | what the user actually sees. Tests don't catch everything |
| **reading the diff** | you know what changed, and you can explain it |

> Not verified = not done

---

## Tests keep working code working

<style scoped>pre { font-size: 0.65em; }</style>

Ticket 3 adds reviews. On the way, the agent changes `getBook()`, which the book page from ticket 1 also uses

```
ticket 1  book page   ✓ ─┐
ticket 2  search      ✓  ├─ all tests run on every ticket
ticket 3  reviews     ✓  │
          book page   ✗ ─┘  getBook() changed → the old test fails → fixed before the commit
```

- **without tests:** you find out a week later
- **with tests:** the agent sees the red test itself, and fixes it in the same chat

> Every test you write today guards every ticket after it

---

## Recap: each step, and the traps it solves

<style scoped>table { font-size: 0.8em; }</style>

| Step | Trap | The answer |
|---|---|---|
| **Plan** | guessing, the yes-machine | PRD, ER, tickets, `AGENTS.md`, `/grill-me` |
| **Implement** | the dumb zone, one-shotting | a multi-phase plan: one ticket per new chat |
| **Verify** | "done" that isn't, new code breaking old code, code you can't explain | acceptance criteria, tests on every ticket, the browser, read and explain the diff |

> The flow isn't bureaucracy. It's the answer to how agents fail

---

# 3. The tools: skills, one ticket at a time

---

## Two levels

<style scoped>pre { font-size: 0.55em; }</style>

```
ONCE, TOGETHER                              PER TICKET, one at a time, a new chat each
┌──────────────────────────┐                ┌──────────────────────────────────────┐
│ set up: repo, AGENTS.md, │                │ 1. PLAN     /implement → read plan   │
│         skills           │                │ 2. IMPLEMENT let the agent build     │
│ /grill-me                │                │ 3. VERIFY   tests + by hand          │
│ design in Figma          │                │             + explain the diff       │
│ /to-spec   PRD.md, ER.md │ ─────────────▶ │                                      │
│ /to-tickets  one file    │                │ 4. COMMIT   + the prompt log         │
│              per role    │                └───────────────────┬──────────────────┘
│ show the teacher         │                                    │       ▲
└──────────────────────────┘                                    └───────┘
                                                                 the next ticket
```

The plan is big and made once. Each loop is small

---

## Skills: a way of working you can take with you

[Matt Pocock's skills](https://github.com/mattpocock/skills): small, open source instruction files. You install them in the repo, or as a plugin in the Claude chat, and start them with a command in the agent's chat

```bash
npx skills@latest add mattpocock/skills --copy -a claude-code -s grill-me to-spec ...
```

- No terminal agent? At claude.ai: **Plugins**, search for *Skills For Real Engineers*, and **Add**
- They work in most agents: Claude Code, Codex, Cursor, Copilot …
- The same skills at your next job, or your LIA

---

## The skills we use

<style scoped>table { font-size: 0.75em; }</style>

| Skill | When | What it does |
|---|---|---|
| `/grill-me` | planning | interviews you, round by round, each question with a recommended answer |
| `/to-spec` | after the grilling | writes what you decided: `docs/PRD.md` and `docs/ER.md` |
| `/to-tickets` | after the spec | thin slices that work end to end, with what blocks what |
| `/implement` | each ticket | builds one ticket from the plan |
| `/code-review` | before a pull request | checks the diff against the rules and the ticket |
| `/diagnosing-bugs` | something is broken | finds the cause, instead of guessing at fixes |
| `/handoff` | a long chat | a summary, so a new chat can continue |
| `/teach` | you don't understand something | short lessons, in a folder of their own |

---

## `/grill-me`: you decide what about

Write after `/grill-me` what **you** want to think through, in your own words:

- the whole idea: *"a book catalogue with reviews, for three people"*
- one part: *"the checkout"*, *"the tables"*
- how to split the work, or how to test
- something you're unsure of

It asks in rounds, and recommends an answer to each question. **Answer yourselves**: a plan you only nodded at is the agent's plan, not yours

> The skill decides **how** it asks. You decide **what** about

---

## `constraints.md`: what's already decided

The teacher's fixed decisions, pasted at the end of `AGENTS.md`. Every skill reads it, so the grilling won't ask about them

| Section | Says |
|---|---|
| Stack, Security | Next.js 16, Supabase, `sql`, keys only on the server |
| Level | code a student can explain line by line |
| Verify | integration tests and checks by hand, for every ticket |
| Working on a ticket | plan first, only your files, no new libraries |
| **The plan** | what the PRD, the ER and the tickets look like |

> `/to-spec, following "The plan" in AGENTS.md`: the same shape, whatever tool you use

---

## The PRD: a user story

**R2. Write a review**
As a user, I want to rate and comment on a book, **so that** others can see what I think.

- [ ] A logged-in user sees a form with a rating 1–5 and a comment, and the review shows up after sending
- [ ] A visitor sees a "log in to write a review" link instead
- [ ] `POST /api/books/:id/reviews` with a rating of 7 gives 400

**Who** and **why**: the agent makes better choices. **The criteria**: it knows when it's done

---

## Story ids: a prefix per role

**R2** = the **R**eviews role's second story. The id is a short prefix for the role that builds it, and a number

- Usually the role's first letter: **U** Users, **B** Books, **R** Reviews. You only approve them
- Two roles with the same letter, like **P**roducts and **P**ayments? Then the grilling asks you for a longer one: **P** and **PAY**

The id is how everything points at one story:

- the ticket: `**User stories:** R2`
- the prompt: *"the criteria in R2"*
- the test name: `R2: posting a review without login gives 401`

---

## The tickets: one file per role

<style scoped>pre { font-size: 0.7em; }</style>

```
docs/tickets/00-day-1.md    01        everyone, together
docs/tickets/users.md       02–08     Users
docs/tickets/books.md       09–13     Books
docs/tickets/reviews.md     14–16     Reviews
```

- **A vertical slice**: the table, the API, the page and its tests, working on its own
- **One owner** per ticket
- **Blocked by**: only what really has to be done first
- **Touchpoints**, where the roles meet, come early: `getCurrentUser()`, `<ReviewsSection bookId={id} />`

> Agree on the touchpoints, and nobody waits for anybody

---

## Everything in place before the first ticket

| Path | What |
|---|---|
| `AGENTS.md` | the agent's rules, with `constraints.md` in it |
| `docs/PRD.md` | user stories and acceptance criteria |
| `docs/ER.md` | the tables |
| `docs/design/` | the graphic profile, and mockups if you made them |
| `docs/tickets/` | one file per role |
| `docs/prompts/` | one prompt log per role |

**Then show the plan to the teacher**, before anyone codes

---

## The loop, per ticket

<style scoped>section</style>

1. **Plan**: a new chat, `/implement ticket 10 in docs/tickets/books.md`. Read the plan: the right files? Server or client? Nobody else's files? Fix the **plan**, not the code
2. **Implement**: one ticket, not the whole role at once
3. **Verify**
   - the tests: `npm test`, and break the code once to see one fail
   - by hand: every acceptance criterion in the browser
   - *"Explain the diff to me, file by file"*. Can't explain it? Don't commit it
4. **Commit**: `Ticket 10: View one book`. And the prompt log

---

## The prompt log

`docs/prompts/<role>.md`, one entry per ticket:

```markdown
## Ticket 10: View one book

> /implement ticket 10 in docs/tickets/books.md …

**The answer:** what the agent planned and built, in two or three sentences.

**Changes:** what you had to fix or ask again, and why.
```

You need it for the **reflection**, and for the presentation: "a time the agent got it wrong"

---

## When the answer is wrong

- A bad answer is often feedback on **your prompt**. What was missing? Add it, and run it again in a new chat
- Good feedback says three things: what's off, why, and what good looks like
  - not: "wrong, try again"
  - but: "rating 7 gives 201. Anyone can POST without our form, so check it on the server. It should give 400"
- Don't know why it did that? **Ask it**
- Too advanced? *"Simpler. Handle the errors the PRD lists, nothing more"*
- Don't give up after one bad answer. Steering is the skill

---

## When something changes

| What | Do |
|---|---|
| You learn something new about the product | update the PRD |
| You need a new column | `docs/ER.md` first, then `setup.sql` |
| The agent breaks a rule twice | add the rule to `AGENTS.md` |
| A touchpoint changes | tell the group first |
| A test turns red | is it the code, or the requirement, that changed? |

> The plan isn't finished on day 1. It's kept up to date

---

## Server or client?

<style scoped>section </style>

Start **without** `"use client"`. Add it when the file uses:

| What | Examples |
|---|---|
| React hooks | `useState`, `useEffect` |
| Next hooks | `useRouter`, `usePathname`, `useSearchParams` |
| events | `onClick`, `onChange`, `onSubmit` |
| the browser | `localStorage`, `window` |

> Then move **only that part** into its own file with `"use client"`, like `ReviewForm.tsx`

---

# 4. Verify in practice

---

## What is a test?

An acceptance criterion that the **computer** can check

> `GET /api/books/:id` for a book that does not exist gives 404

```ts
test('B3: GET /api/books/:id returns 404 for a book that does not exist', async () => {
  const response = await getBook(randomUUID())

  expect(response.status).toBe(404)
})
```

`npm test` runs every test. Green: it works. Red: something broke, and the test says what

---

## Why tests, with an agent?

With Insomnia, **you** click and read the answer. With a test:

- the **agent** can run the check itself, read what failed, and fix it, before it hands over
- "done when" becomes a command: `npm test`
- what you checked last week is checked again, **every time**

> The agent works faster than you can click. Tests let it check its own work

---

## Three kinds of tests

<style scoped>table { font-size: 0.75em; }</style>

| | Unit | Integration | End-to-end (E2E) |
|---|---|---|---|
| **Tests** | one function, on its own | a route or a page with its neighbours: request in → response out | the whole app in a real browser, like a user |
| **For** | logic with many cases: a sum, a discount | every ticket: status codes, who may do what, what a page shows | the most important flow |
| **Example** | `cartTotal(items)` gives 147 | `POST .../reviews` with rating 7 gives 400, `/books?q=dune` shows Dune | open a book, write a review, see it |
| **Tool** | Vitest | Vitest | Playwright |

**We use integration tests**, one for every ticket: through its Route Handler, or its page when it has none. Never add code only to test it

---

## Tests and your eyes: both

<style scoped>table { font-size: 0.85em; }</style>

| By hand | Tests |
|---|---|
| says it's **right** | says it's **still** as when you checked |
| what you see: the look, the flow, the texts | what must be exact: status codes, who may do what |
| once per ticket | every time, and the agent can read the result |

Routes that read the login are tested with `fetch` against `npm run dev`, because the login lives in a cookie

---

## Learn what you don't understand: `/teach`

The agent wrote something you can't explain yet? Don't commit it: learn it first

```bash
npx skills@latest add mattpocock/skills -g -s teach
mkdir ~/learn-nextjs && cd ~/learn-nextjs
```

`/teach Server Components and when to use "use client"`

- It asks **why** you want to learn it, and builds short lessons around that
- It saves them in that folder, so you can come back

---

# 5. Live: Book Shelf, three ways

---

## Same way of working, three tools

<style scoped>table { font-size: 0.8em; }</style>

| Route | Plan in | Build in | Needs |
|---|---|---|---|
| **A. Codex** | Codex CLI, with skills | Codex CLI | ChatGPT Plus or an OpenAI key |
| **B. Claude Code** | Claude Code CLI, with skills | Claude Code CLI | Claude Pro or an Anthropic key |
| **C. Claude chat + editor** | the chat at claude.ai, with the plugin *Skills For Real Engineers* | Antigravity or Copilot in VS Code | a free Claude account |

- The files in `docs/` and `AGENTS.md` look the same in every route
- Everyone in a group can use a different route

> Learn the way of working

---

## The commands, side by side

<style scoped>table { font-size: 0.75em; }</style>

| | A. Codex | B. Claude Code | C. Claude chat + editor |
|---|---|---|---|
| Interview | `$grill-me` | `/grill-me` | `/grill-me` + `constraints.md` |
| Spec | `$to-spec` | `/to-spec` | `/to-spec` |
| Tickets | `$to-tickets` | `/to-tickets` | `/to-tickets` |
| A ticket | `$implement ticket 10 …` | `/implement ticket 10 …` | *Read AGENTS.md … and ticket 10 …* |
| Review | `$code-review since main` | `/code-review since main` | *Review the diff since main …* |

Every step, in `instructions.md`, part 3

---

## Git, as a group

- One **commit** per ticket, with a message that says what it does: `Ticket 10: View one book`
- One **branch** per ticket
- A **pull request** that someone else in the group reviews
- `AGENTS.md`, `setup.sql`, `layout.tsx` and `package.json` only through a pull request
- The git history shows who did what

---

# 6. The group project

---

## An e-shop, in groups of 3

**Stage 1** (24/11 – 1/12): a customer can

- see the products and filter them by category
- put a product in a cart, and check out
- register, log in, and see their profile and order history

**Stage 2** (1/12 – 11/12): integrations with external services

**Grill stage 1 only.** Stage 2 gets its own grilling later, when you start it. Want an admin panel? Add it the same way: an extra grilling, once the rest works. Each new grilling adds to the same PRD, ER and tickets: it doesn't start over

How you split the work, and where your parts meet, you decide in the grilling

---

## In your e-shop, check extra carefully

- **The cart** lives in the browser: only ids and quantities
- **The total** is counted on the server, with the prices from the **database**
- **An order and its rows** are saved together, or not at all

> If the agent takes the price from the browser, anyone can buy for 1 kr

---

## Today

1. Groups
2. Pick a route, set up the project, and install the skills
3. Start the grilling, for stage 1 only: about whatever you want to think through first
4. Show the teacher your plan before you write any code

Everyone makes their own `.env`. Never in git, never in a prompt

---

## Next

- Lecture 16: authentication with Supabase Auth
- Stage 1 check-in: 1/12
