# Lecture 15 – From plan to product, AI-first


## Video links
- [01 - AI assisted dev workflow Slides part 1](https://medieinstitutet.sharepoint.com/sites/FED25D/_layouts/15/stream.aspx?id=%2Fsites%2FFED25D%2FDelade%20dokument%2F09%20JavaScript%20Ramverk%2FRecordings%2FJavaScript%20Ramverk%2D20261126%5F090427%2DMeeting%20Recording%2Emp4&referrer=StreamWebApp%2EWeb&referrerScenario=AddressBarCopied%2Eview%2Ed75610b7%2Dd041%2D4c38%2D9795%2Db35765bbcf1f)(55m)
- [02 - AI assisted dev workflow Slides part 2](https://medieinstitutet.sharepoint.com/sites/FED25D/_layouts/15/stream.aspx?id=%2Fsites%2FFED25D%2FDelade%20dokument%2F09%20JavaScript%20Ramverk%2FRecordings%2FJavaScript%20Ramverk%2D20261126%5F101209%2DMeeting%20Recording%2Emp4&referrer=StreamWebApp%2EWeb&referrerScenario=AddressBarCopied%2Eview%2E4e1bd3ef%2D0381%2D4c44%2Dac96%2D927e31141ce2)(34m)
- [03 - Book Shelf demo /grill-me, /to-spec, /to-tickets](https://medieinstitutet.sharepoint.com/sites/FED25D/_layouts/15/stream.aspx?id=%2Fsites%2FFED25D%2FDelade%20dokument%2F09%20JavaScript%20Ramverk%2FRecordings%2FJavaScript%20Ramverk%2D20261126%5F110357%2DMeeting%20Recording%2Emp4&referrer=StreamWebApp%2EWeb&referrerScenario=AddressBarCopied%2Eview%2Ee228a453%2D4c14%2D45fc%2D9c3a%2Ddfd2fd5ceb57)(55m)
- [04 - Presentera gruppuppgift och Etapp 1](https://medieinstitutet.sharepoint.com/sites/FED25D/_layouts/15/stream.aspx?id=%2Fsites%2FFED25D%2FDelade%20dokument%2F09%20JavaScript%20Ramverk%2FRecordings%2FJavaScript%20Ramverk%2D20261126%5F115856%2DMeeting%20Recording%2Emp4&referrer=StreamWebApp%2EWeb&referrerScenario=AddressBarCopied%2Eview%2E22c3863b%2Dd15e%2D4b8e%2Dad21%2D0f992bd60fe6)(6m)

#### Continue next day, on Book shelf demo
- [05 - Book shelf demo part 2 (friday)](https://medieinstitutet.sharepoint.com/sites/FED25D/_layouts/15/stream.aspx?id=%2Fsites%2FFED25D%2FDelade%20dokument%2F09%20JavaScript%20Ramverk%2FRecordings%2FJavaScript%20Ramverk%2D20261127%5F090246%2DMeeting%20Recording%2Emp4&referrer=StreamWebApp%2EWeb&referrerScenario=AddressBarCopied%2Eview%2E2afdb714%2D61e2%2D4189%2D8a55%2D85a21ccc890c)(72m)

## Goals

After this lecture you can:

- build with an agent one ticket at a time: plan → build → verify → commit
- plan with an AI before any code is written: grill me → to spec → to tickets, with skills in a coding agent or in the Claude chat
- split the tickets between the roles in a group, one file per role
- keep a prompt log: the prompt, what the agent answered, and what you had to change
- verify a ticket with integration tests and by hand in the browser
- give each ticket its own commit, with a message that says what it does
- use `/teach` to learn the parts of the code you can't explain yet

You start the group project today, with stage 1.

## 1. puns-fullstack solution

We go through the solution to the exercise `puns-fullstack-exercise.md` from the previous lecture. The code: `lecture-18-server-with-db/puns-fullstack`

## 2. Theory

Study `slides.md`: AI-first, why the plan comes first, the whole flow, and tests.

## 3. Walkthrough: Book Shelf from scratch

A book catalogue with reviews, in Next.js and Supabase, built by an agent from a plan we make first. The result is in `book-app-ai-dev-example/`, and its `README.md` has every step.

We build it three times, with three kinds of tools. **The way of working is the same every time**, only the buttons differ. Pick the route that matches the tool you have, and follow it in the group project:

| Route | Plan in | Build in | Needs |
|---|---|---|---|
| **A. Codex** | Codex CLI, with skills | Codex CLI | ChatGPT Plus or an OpenAI key |
| **B. Claude Code** | Claude Code CLI, with skills | Claude Code CLI | Claude Pro or an Anthropic key |
| **C. Claude chat + editor** | The chat at claude.ai, with skills | Antigravity or Copilot in VS Code | A free Claude account is enough |

The skills are [Matt Pocock's skills](https://github.com/mattpocock/skills): small, open source instruction files that make the agent plan and build step by step. In A and B they live in the repo. In C you install them as a plugin in your Claude account, and start them in the chat with the same commands as in Claude Code.

The steps below are the same in all three routes. Where a step differs, the table says what to do in your route.

### a. Set up the project

**Every route:**

```bash
npx create-next-app@16.4.6 book-shelf --yes
cd book-shelf
```


**Then, in your route:**

| | A. Codex | B. Claude Code | C. Claude chat + editor |
|---|---|---|---|
| 1. Install the skills | `npx skills@latest add mattpocock/skills --copy -a codex -s <skills>` | `npx skills@latest add mattpocock/skills --copy -a claude-code -s <skills>` | At claude.ai: **Plugins**, search for *Skills For Real Engineers*, and **Add** |
| 2. The teacher's rules | Paste `constraints.md` at the end of `AGENTS.md` | Paste `constraints.md` at the end of `AGENTS.md` | Paste `constraints.md` at the end of `AGENTS.md` |
| 3. Start the agent | `codex` in the app's folder | `claude` in the app's folder | Open a new chat at claude.ai |
| 4. Tell the skills where things live | `$setup-matt-pocock-skills` | `/setup-matt-pocock-skills` | The chat has no repo to set up. Instead, your first message carries what it needs: see *Route C, your first message* in b |

`<skills>` is this list, the same for A and B:

```
setup-matt-pocock-skills grilling grill-me to-spec to-tickets implement tdd code-review diagnosing-bugs handoff retro writing-for-agents
```

The skills are started **in the agent's chat**, not in the terminal: zsh answers `no such file or directory` to `/grill-me`. In Codex a skill starts with `$`, and `/skills` lists them. In the Claude chat, type the command yourself: one copied from a chat carries your account's id, like `/58da2c13-…:grill-me`, and doesn't work for anyone else.

When `setup-matt-pocock-skills` asks for the issue tracker (or, in route C, in your first message), it may only offer GitHub Issues or Local Markdown. Answer *Other*, and paste where our plan and tickets live:

```
Other. The spec is docs/PRD.md with docs/ER.md. The tickets are in docs/tickets/: one file per person named after their role, like docs/tickets/books.md, plus docs/tickets/00-day-1.md for what everyone builds together. Each ticket is a "## NN: <title>" heading, numbered across all files, with its owner and what blocks it.
```

### b. Plan, in one chat

All of the planning happens in **one** chat, because the spec is written from what that chat decided.

| | A. Codex | B. Claude Code | C. Claude chat + editor |
|---|---|---|---|
| 1. Interview | `$grill-me` | `/grill-me` | `/grill-me`, in a first message as below |
| 2. The spec: `docs/PRD.md` and `docs/ER.md` | `$to-spec, following "The plan" in AGENTS.md` | `/to-spec, following "The plan" in AGENTS.md` | `/to-spec, following "The plan" in constraints.md` |
| 3. The tickets: `docs/tickets/` | `$to-tickets, following "The plan" in AGENTS.md` | `/to-tickets, following "The plan" in AGENTS.md` | `/to-tickets, following "The plan" in constraints.md` |
| Where the files end up | In the repo | In the repo | In the chat: download them into `docs/` |

The skills have their own shape for a spec, without acceptance criteria or touchpoints. *"Following The plan"* makes them use the shape in `constraints.md` instead, so the plan looks the same in every route.

**Route C, your first message.** Start with `/grill-me` and what you want to think through. Then paste or attach, in the same message:

1. `constraints.md`
2. The *Other.* answer from step a
3. The answer format:

```
Answer format for every round:
- One decision per question. Split bundled questions.
- Give 2–4 options labelled A, B, C, and mark the one you recommend.
- Keep each question under 4 lines.
I will answer like "1A, 2C, 3 agree, 4B but max 500 chars".
```

If the format slips later, write *"Use the answer format again"*. The format works in A and B too: paste it after `/grill-me`.

**Route C: keep your chats apart.** Claude can remember your earlier chats, so a decision from an old test can turn up in a new plan. Turn off the memory and the search of past chats under **Settings → Capabilities**. An incognito chat also starts from nothing, but it's gone when you close it, so download the files first.

**Route C on a free account:** the free quota can run out in the middle of a long grilling. Before it does, ask for *"a summary of every decision so far, and the branches still open"*. Start a new chat with the same first message plus the summary, and go on from there.

**You decide what you're grilled on.** Write after `/grill-me` (or *grill me*) what you want to think through, in your own words: the whole idea, one page, the tables, how to split the work, how to test, or something you're unsure of. You can grill on anything, as many times as you like, and stop it when you've heard enough. The skill only decides *how* it asks, never *what* about.

After each step:

1. **Interview:** answer every question yourselves. A plan you only nodded at is the agent's plan, not yours
2. **Spec:** read `docs/PRD.md` and `docs/ER.md`, and say what's wrong until they're right
3. **Tickets:** check that each ticket has one owner, is small enough to review, and only waits for what it must

**The design comes after the interview.** When you know what you're building, make the look in Figma: a graphic profile (colours, fonts, buttons, cards) is enough, and mockups of the pages if you have time. Put it in `docs/design/`. The design is built from the decisions, not the other way round: if a mockup leaves out the search box you agreed on, the search box stays. Details the plan doesn't settle, the developer decides while building the ticket.

### c. Tickets per role

Book Shelf has three roles: **Users**, **Books** and **Reviews**. Each role gets one file with its list of tickets, and what everyone builds together on day 1 gets its own:

```
docs/tickets/00-day-1.md    01            everyone
docs/tickets/users.md       02–08         Users
docs/tickets/books.md       09–13         Books
docs/tickets/reviews.md     14–16         Reviews
```

Every ticket has one owner, and says which tickets must be done first.

Each user story has an id: the role's prefix and a number, like **R2**, the Reviews role's second story. The prefix is the role's first letter, and you only approve it in the summary of the grilling. If two roles share a letter, like **P**roducts and **P**ayments, the grilling asks you for a longer one: **P** and **PAY**. The id is how everything points at one story: the ticket (`User stories: R2`), your prompt, and the test name (`R2: posting a review without login gives 401`).

### d. Everything in place before the first ticket

| Path | What |
|---|---|
| `AGENTS.md` | The agent's rules, with `constraints.md` in it |
| `docs/PRD.md` | User stories and acceptance criteria |
| `docs/ER.md` | The tables |
| `docs/design/` | The graphic profile, and mockups of the pages if you made them |
| `docs/tickets/` | One file per role |
| `docs/prompts/` | One prompt log per role, empty for now |
| `.env.example` | Every key, without its value |

The plan is shown to the teacher before anyone codes.

### e. One ticket at a time

A **new chat** for every ticket, so the agent starts clean and reads the plan again:

| A. Codex | B. Claude Code | C. Antigravity or Copilot (agent mode) |
|---|---|---|
| `$implement ticket 10 in docs/tickets/books.md` | `/implement ticket 10 in docs/tickets/books.md` | *Read AGENTS.md, docs/PRD.md, docs/ER.md and ticket 10 in docs/tickets/books.md.* |

Then the same words in every route: *"The look is in docs/design/. Plan it first and wait for my OK before you write code."*

After each ticket, add it to your role's prompt log, for example `docs/prompts/books.md`:

```markdown
## Ticket 10: View one book

> /implement ticket 10 in docs/tickets/books.md …

**The answer:** what the agent planned and built, in two or three sentences.

**Changes:** what you had to fix or ask again, and why. "None" is an answer too.
```

The log is what you use in the individual reflection.

### f. Verify each ticket

1. **Integration tests:** the agent writes a test for each acceptance criterion and runs `npm test`. Break the code on purpose once, and check that the test fails
2. **By hand:** go through every acceptance criterion in the browser
3. **Review:** `$code-review since main` (A), `/code-review since main` (B), or *"Review the diff since main against AGENTS.md and the ticket"* (C)
4. **Read the diff:** *"Explain the diff to me, file by file"*. If you can't explain it, don't commit it: learn it first

### Learn what you don't understand: `/teach`

When the agent writes something you can't explain yet, `/teach` turns it into short lessons. It saves lessons and notes where it runs, so install it for your user, not in the project, and run it in a folder of its own:

```bash
npx skills@latest add mattpocock/skills -g -s teach
mkdir ~/learn-nextjs && cd ~/learn-nextjs
```

Then start Codex or Claude Code there, and ask: `/teach Server Components and when to use "use client"` (`$teach` in Codex). It asks why you want to learn it, and builds the lessons around that. Come back to the same folder to continue. In route C, ask the Claude chat to explain it to you instead.

### g. One commit per ticket

Each ticket gets its own commit, with a message that says what it does:

```
Ticket 10: View one book
```

Then you can read the history ticket by ticket, and undo one without touching the others. In the group, each ticket also gets its own branch and a pull request that a teammate reviews.

## 4. The group project: stage 1

Read the project documents: the overview and **Stage 1: the base**. Groups are set today.

Today you pick a route, set up the project and start planning, as in step 3. Everyone in the group can use a different route: the files in `docs/` and `AGENTS.md` are the same. Show the plan to the teacher before you start coding.

## 5. Reading instructions

- [Matt Pocock's skills](https://github.com/mattpocock/skills): what each skill does
- [AGENTS.md](https://agents.md): what the file is, and which agents read it
- [Codex CLI](https://developers.openai.com/codex/cli) and [Claude Code](https://docs.claude.com/en/docs/claude-code/overview)
- [Google Antigravity](https://antigravity.google) and [Copilot agent mode in VS Code](https://code.visualstudio.com/docs/copilot/chat/chat-agent-mode)
- [Vitest](https://vitest.dev/guide/): writing and running tests
- [Supabase: tables and data](https://supabase.com/docs/guides/database/tables)
