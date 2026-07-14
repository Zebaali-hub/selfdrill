# selfdrill

A resume-driven interview question generation engine. Upload any resume — yours, a teammate's, a friend's in a completely different discipline — and selfdrill parses it into structured signal, then *generates* interview questions from that signal using a rule-based template engine. It does not ship with a bank of pre-written questions tied to any one person. Feed it a backend resume and it interrogates your Kafka/Postgres tradeoffs; feed it a frontend resume and it interrogates your rendering performance and state management choices, off the exact same code.

Live demo: _add your GitHub Pages URL here after deploying_

## Why this exists

Most "interview prep" tools are either a static question bank (same 50 questions for everyone) or an LLM wrapper that costs money per generation and can hallucinate a question about a technology you never used. selfdrill takes a third path: a **deterministic, rule-based engine** that reads what's actually on your resume and constructs questions from a maintained library of interview techniques + a large tech/tradeoff dictionary. No API calls, no billing risk, no server. It runs entirely in your browser and is free to host forever on GitHub Pages.

The interesting engineering problem here isn't the UI — it's building a parser and generation engine that **generalizes**. See [Validation](#validation-proof-of-generalization) below for two structurally different resumes producing structurally different question sets from the same code path.

## Architecture

```
Resume (PDF or pasted text)
        │
        ▼
┌───────────────────┐
│   Parser module    │   src/parser/
│                     │
│  pdfExtract.ts      │  client-side PDF → text, via pdf.js (no server)
│  keywordExtractor.ts│  regex/dictionary matching: skills, years of
│                     │  experience (date-range math), companies, education
│  nlpExtractor.ts    │  compromise (lightweight NLP) — reconstructs whole
│                     │  bullets from PDF line-wraps, keeps ones that start
│                     │  with an action verb, detects metrics, parses the
│                     │  Projects section into {name, techStack, description}
│  seniority.ts       │  derives a seniority tier from years + title keywords
│  index.ts           │  orchestrates the above into one ResumeData object
└───────────────────┘
        │
        ▼  ResumeData JSON  (skills, achievements, projects, years, seniority…)
        │
        ▼  ← user reviews & corrects extracted data before continuing
        │
┌───────────────────┐
│  Generation engine  │   src/engine/
│                     │
│  5 techniques, each a pure function (ResumeData, Tier) → Question[]:
│
│  resumeAchievementDrill   — any bullet with a metric becomes a
│                             "walk me through YOUR contribution" question
│  techTradeoffProbe        — any tech with a maintained alternative becomes
│                             a "why X over Y" question (Kafka↔RabbitMQ,
│                             Postgres↔Mongo, REST↔GraphQL, Redux↔Zustand…)
│  projectArchitectureDefense — any project with a 3+ item tech stack gets
│                             a whole-architecture question + a "why this
│                             tool, what breaks without it" question per tech
│  conceptDepthProbe        — a maintained library of CS/backend/frontend
│                             concepts (indexing, ACID, MVCC, caching,
│                             event-driven architecture, rendering
│                             performance, state management…), each fires
│                             only if the resume's skills imply it
│  scenarioScalingProbe     — "traffic grew Nx overnight, what breaks
│                             first" — templated on the project's ACTUAL
│                             stack, N scales with the chosen tier
└───────────────────┘
        │
        ▼  Question[] tagged by round + tier
        │
   Practice UI (timer, follow-up reveal, answer notes, self-rating)
        │
        ▼
   localStorage session log → Dashboard (weekly activity, breakdown
   by round, needs-revisit queue)
```

### Static vs. dynamic rounds

Not every round should be resume-driven — "reverse a linked list" doesn't depend on anyone's resume. selfdrill draws a hard line between the two:

| Kind | Rounds | Source |
|---|---|---|
| **Static** | DSA, Java Core, Spring/Backend Fundamentals, Database/SQL | Maintained question banks in `src/data/staticBanks/`, each entry tagged with which tier(s) it applies to |
| **Dynamic** | Resume Defense, Project Architecture, Tech Tradeoffs, Scaling Scenarios | Generated live from parsed resume data by the 5 techniques in `src/engine/techniques/` |

### Tier scaling

The same extracted resume data generates different depth at `startup` / `mid` / `tier1`. This isn't three separate question sets — it's the same technique functions taking a `tier` parameter and changing what they ask. At `tier1`, `tech-tradeoff-probe` doesn't just ask "why X over Y", it also asks you to argue the *other* side — a scenario where the "wrong" choice would actually be correct. `scenario-scaling-probe` scales its load multiplier (10x → 50x → 500x) and, at `tier1`, adds a follow-up about what you'd change *now* to make a future migration cheaper.

### Extending the engine

Everything is designed to be extended without touching generation logic:

- **New technology**: add one entry to `src/data/techDictionary.ts` (canonical name + aliases + category).
- **New tradeoff pair**: add one entry to `src/data/alternativesMap.ts`.
- **New concept**: add one entry to `src/data/conceptLibrary.ts` with the skills that should trigger it.
- **New technique**: add a file to `src/engine/techniques/` implementing the `Technique` interface (`(resume, tier) => Question[]`) and register it in `src/engine/engine.ts`.
- **New static bank question**: add a `StaticQuestionSeed` to the relevant file in `src/data/staticBanks/`.

## Tech stack

- **React 19 + TypeScript**, built with **Vite** — static output, deployable anywhere including GitHub Pages
- **pdf.js** (`pdfjs-dist`) — client-side PDF text extraction, no server round-trip
- **compromise** — lightweight, dependency-free NLP for sentence/verb detection (chosen specifically because it runs client-side with no model download, unlike spaCy which needs a Python backend)
- **localStorage** — session log + last-parsed resume persistence; no accounts, no backend, no database
- Zero paid APIs. Zero server. Zero billing risk.

## Running locally

```bash
npm install
npm run dev
```

Then open the printed local URL. To type-check and produce a production build:

```bash
npm run build     # tsc -b && vite build → dist/
npm run preview   # serve the production build locally
```

## Validation: proof of generalization

Two structurally different resumes were run through the identical parser + engine code (see `README` git history / `/scripts` if you re-run this yourself by pasting resume text into the app):

1. **Zeba Ali** — 4 years backend engineering at Oracle. Skills: Java, Spring Boot, Kafka, PostgreSQL, Redis, Kubernetes. Projects: OrderFlow (Saga orchestration, Kafka, Kubernetes), Log Intelligence Tool, Database Stress Testing Framework.
2. **Priya Nair** *(constructed test fixture)* — 3.5 years frontend engineering. Skills: React, TypeScript, Next.js, Redux, GraphQL, Tailwind CSS. Projects: TaskFlow (React/Redux/GraphQL kanban board), DesignKit (component library), Recipe Finder (Next.js).

Same engine, same code path, different output:

- Zeba's **tech-tradeoffs** round asked about Kafka vs. RabbitMQ, Kubernetes vs. ECS, Redis vs. Memcached, and Saga Pattern vs. two-phase commit.
- Priya's **tech-tradeoffs** round — generated by the exact same `techTradeoffProbe` function — asked about Redux vs. Context+useReducer, REST vs. GraphQL, Next.js vs. a client-rendered SPA, and Zustand vs. Redux.
- Zeba's **concept-depth-probe** questions covered MVCC, indexing, and event-driven architecture (triggered by her Postgres/Kafka skills).
- Priya's covered React rendering performance, state management boundaries, and accessible component design (triggered by her React/Redux/Accessibility skills) — plus indexing/ACID/MVCC questions too, because she also listed PostgreSQL on one project, which is exactly the intended behavior: the engine reacts to whatever is actually there, not to a persona.

Neither resume's questions were hand-written — both came from the same 5 techniques reading different `ResumeData` objects.

## Deployment (GitHub Pages)

Repo: `Zebaali-hub/selfdrill`. `vite.config.ts` is already set to `base: "/selfdrill/"` for a GitHub Pages project site, and `gh-pages` is wired up as the deploy tool. From the project root:

```bash
git init
git add .
git commit -m "Initial commit: selfdrill resume-driven interview engine"
git branch -M main
git remote add origin https://github.com/Zebaali-hub/selfdrill.git
git push -u origin main

npm install
npm run deploy
```

`npm run deploy` runs `predeploy` (a production build) automatically, then publishes `dist/` to the `gh-pages` branch via the `gh-pages` package. After the first deploy, enable Pages in the repo settings (Settings → Pages → Source: `gh-pages` branch) if it isn't picked up automatically. The site will be live at:

```
https://zebaali-hub.github.io/selfdrill/
```

## Project structure

```
selfdrill/
├── src/
│   ├── types.ts                  # shared ResumeData / Question / etc. types
│   ├── parser/                   # resume → ResumeData
│   │   ├── pdfExtract.ts
│   │   ├── keywordExtractor.ts
│   │   ├── nlpExtractor.ts
│   │   ├── seniority.ts
│   │   └── index.ts
│   ├── engine/                   # ResumeData → Question[]
│   │   ├── engine.ts
│   │   ├── types.ts
│   │   └── techniques/
│   │       ├── resumeAchievementDrill.ts
│   │       ├── techTradeoffProbe.ts
│   │       ├── projectArchitectureDefense.ts
│   │       ├── conceptDepthProbe.ts
│   │       └── scenarioScalingProbe.ts
│   ├── data/
│   │   ├── techDictionary.ts     # extensible tech keyword dictionary
│   │   ├── alternativesMap.ts    # tradeoff pairs (Kafka↔RabbitMQ, etc.)
│   │   ├── conceptLibrary.ts     # CS/backend/frontend concept bank
│   │   └── staticBanks/          # DSA / Java Core / Backend / SQL banks
│   ├── components/                # UploadScreen, ExtractedDataConfirm,
│   │                               # RoundTierSelector, PracticeFlow, Dashboard
│   ├── lib/storage.ts             # localStorage helpers
│   └── App.tsx
├── vite.config.ts
└── package.json
```
