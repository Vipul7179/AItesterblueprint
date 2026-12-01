# AItester — AI Automation Testing Frameworks, QA Agents & Career Tools

A comprehensive repository of modern **UI test automation frameworks**, **AI-powered QA agents**, **n8n workflows**, **reusable prompt engineering templates**, and **career management SaaS applications**.

---

## Table of Contents

- [Projects & Modules Overview](#projects--modules-overview)
- [Directory Structure](#directory-structure)
- [1. Playwright Automation Framework](#1-playwright-automation-framework)
- [2. Selenium Automation Framework](#2-selenium-automation-framework)
- [3. Intelligent Test Planning AI Agent (Chapter 4)](#3-intelligent-test-planning-ai-agent-chapter-4)
- [4. n8n Jira AI Agents (Chapter 5)](#4-n8n-jira-ai-agents-chapter-5)
- [5. JobFitTracker — Career Journal SaaS (Chapter 6)](#5-jobfittracker--career-journal-saas-chapter-6)
- [6. Prompt Engineering Frameworks & Reusable QA Templates](#6-prompt-engineering-frameworks--reusable-qa-templates)
- [7. Root Deployment & Verification Scripts](#7-root-deployment--verification-scripts)
- [Environment Variables & Configuration](#environment-variables--configuration)
- [API Integrations & External Services](#api-integrations--external-services)
- [Current Development Status](#current-development-status)
- [Future Roadmap](#future-roadmap)
- [Contributing](#contributing)

---

## Projects & Modules Overview

| Project / Module | Location | Core Stack | Purpose |
| :--- | :--- | :--- | :--- |
| **Playwright Automation Framework** | [`PlaywrightFramework/`](./PlaywrightFramework) | Playwright, TypeScript, Node.js | POM-based UI automation with accessibility-first locators & custom reporting |
| **Selenium Automation Framework** | [`SeleniumFramework/`](./SeleniumFramework) | Selenium WebDriver, Mocha, TypeScript | Semantic locator POM framework with headed/headless execution & HTML/JSON reports |
| **Intelligent Test Planning AI Agent** | [`Chapter_4_AI_Agents_Basics_Vibecoding/01_Intelligent_Test_Planning_AIAgent/`](./Chapter_4_AI_Agents_Basics_Vibecoding/01_Intelligent_Test_Planning_AIAgent) | Node.js, Jira REST API, Groq, Ollama, Vercel | Full-stack web app converting Jira issues into structured QA test plans ([Live Demo](https://ai-jira-test-plan-generator.vercel.app)) |
| **n8n Jira AI Agents** | [`Chapter_5_AIAgents_n8n/`](./Chapter_5_AIAgents_n8n) | n8n, LangChain, Groq, Jira Software Tool | Conversational n8n workflows for Jira test planning and QA-to-Jira ticket creation |
| **JobFitTracker** | [`Chapter_6_Branding_and_Profile_building_with_AI_Agent/JobFItTracker/`](./Chapter_6_Branding_and_Profile_building_with_AI_Agent/JobFItTracker) | Next.js 15, TypeScript, Tailwind CSS, Supabase, IndexedDB, `@dnd-kit`, Recharts, Framer Motion | Multi-user & Guest-mode career journal with Kanban board, custom columns, analytics, and 3D Ant Assistant |
| **RICE-POT & Reuse Templates** | [`RICE_POT_Template/`](./RICE_POT_Template), [`Reuse-Templates/`](./Reuse-Templates) | Markdown Prompt Frameworks | Structured QA prompt templates for test cases, bug reports, API testing, and anti-hallucination |

---

## Directory Structure

```text
AItester/
├── PlaywrightFramework/
│   ├── CHAPTER-3/                         # CLEAR & START prompt framework docs and login test cases
│   ├── Prompts/                           # Anti-hallucination rules
│   ├── src/
│   │   ├── pages/                         # Page Object Models (LoginPage.ts)
│   │   └── reporters/                     # Custom test reporter (CustomReporter.ts)
│   ├── tests/                             # valid-login.spec.ts, invalid-login.spec.ts
│   ├── config.ts
│   ├── package.json
│   ├── playwright.config.ts
│   └── README.md
│
├── SeleniumFramework/
│   ├── reports/                           # Generated headed/headless HTML & JSON test reports
│   ├── scripts/                           # Custom test runner (run.cjs)
│   ├── src/
│   │   ├── core/                          # Browser lifecycle & semantic locators
│   │   ├── pages/                         # Page Object Models (LoginPage.ts)
│   │   └── reporting/                     # Reporter utility (reporter.cjs)
│   ├── tests/                             # Mocha hooks & login test specs
│   ├── .env.example
│   ├── config.ts
│   ├── package.json
│   └── README.md
│
├── Chapter_4_AI_Agents_Basics_Vibecoding/
│   └── 01_Intelligent_Test_Planning_AIAgent/
│       ├── 00_Design/                     # Architecture/UI reference image
│       ├── 01_Plan/                       # RicePot_Framework.md & TestPlan_Template.md
│       ├── 02_Implementation/
│       │   ├── api/                       # Vercel serverless handlers (index.js, jiraService.js, testPlanGenerator.js, sessionCrypto.js)
│       │   ├── public/                    # Production static frontend (index.html, app.js, styles.css, favicon.svg)
│       │   ├── src/                       # Local backend server & frontend source
│       │   ├── Jira_AIAgent.json          # n8n workflow export
│       │   ├── Prompt_TPCreator.md        # System prompt for test plan generation
│       │   ├── package.json
│       │   ├── vercel.json                # Vercel SPA & API rewrites
│       │   └── README.md
│       ├── Test Case Creation AI Agent.json
│       └── Test Strategy Builder AI Agent.json
│
├── Chapter_5_AIAgents_n8n/
│   ├── 01_JiraAgent/
│   │   └── 1_Jira_AIAgent (1).json        # n8n chat trigger + Groq + Jira Read Agent
│   └── 02_CreateJira_AIAgent/
│       └── Plan.md                        # Architecture & RICE-POT plan for QA-to-Jira Ticket Creator
│
├── Chapter_6_Branding_and_Profile_building_with_AI_Agent/
│   ├── JobFItTracker/
│   │   ├── public/                        # SVG favicon
│   │   ├── src/
│   │   │   ├── app/                       # Next.js App Router pages (/, /dashboard, /job-board, /applications, /follow-ups, /calendar, /analytics, /resumes, /fit-analyzer, /settings, /onboarding, /auth/*, /privacy, /terms)
│   │   │   ├── components/                # UI modules (assistant/, auth/, dashboard/, kanban/, jobs/, calendar/, analytics/, resumes/, settings/, onboarding/, landing/, layout/, ui/)
│   │   │   ├── hooks/                     # Central state & optimistic sync hook (useJobTracker.tsx)
│   │   │   ├── lib/                       # Supabase clients, IndexedDB store, Fit Analyzer, Web Audio sound, date helpers
│   │   │   ├── types/                     # TypeScript interfaces & column/status definitions
│   │   │   └── middleware.ts              # Auth session refresh & Guest/Protected route guard
│   │   ├── supabase/migrations/           # PostgreSQL schema, RLS policies, Storage bucket & custom columns migrations (001–004)
│   │   ├── .env.example
│   │   ├── next.config.ts
│   │   ├── package.json
│   │   ├── Prompt_JobTracker.md
│   │   └── README.md
│   └── Resume_Review_JD_Tailored_Resume_Builder.md
│
├── Reuse-Templates/                       # Reusable QA & API testing prompt templates
├── RICE_POT_Template/                     # RICE-POT Playwright & Selenium templates
├── .env.example                           # Root environment template for Jira/Groq/Vercel scripts
├── .gitignore
├── deploy_to_vercel.js                    # Automated Vercel REST deployment script
├── disable_protection.js                  # Vercel project protection helper
├── inspect_vercel.js                      # Vercel project & deployment inspector
├── test_northstar.js                      # Vercel API diagnostics
├── verify_live.js                         # Live deployment health verifier
└── README.md
```

---

## 1. Playwright Automation Framework

- **Technology:** Playwright, TypeScript, Node.js
- **Project folder:** [`PlaywrightFramework/`](./PlaywrightFramework)
- **Key Features:**
  - Page Object Model (POM) architecture (`src/pages/LoginPage.ts`)
  - Accessibility-first locators (`getByRole`, `getByLabel`, etc.)
  - Valid and invalid login UI test suites (`tests/valid-login.spec.ts`, `tests/invalid-login.spec.ts`)
  - Headed and headless execution
  - Custom reporting (`src/reporters/CustomReporter.ts`) and Playwright HTML reports

### Setup & Commands

```bash
cd PlaywrightFramework
npm install
npx playwright install

# Run all tests (headless)
npm test

# Run tests in headed mode
npm run test:headed

# Run specific suites
npm run test:valid
npm run test:invalid

# Open HTML report
npm run test:report
```

---

## 2. Selenium Automation Framework

- **Technology:** Selenium WebDriver, Mocha, TypeScript, `@testing-library/dom`, `tsx`
- **Project folder:** [`SeleniumFramework/`](./SeleniumFramework)
- **Key Features:**
  - Page Object Model (POM) with semantic locator resolution (`src/core/semantic-locator.ts`)
  - Browser lifecycle management (`src/core/browser.ts`)
  - Automated valid and invalid login UI tests (`tests/valid-login.spec.ts`, `tests/invalid-login.spec.ts`)
  - Custom runner (`scripts/run.cjs`) and HTML/JSON reporting (`src/reporting/reporter.cjs`)

### Setup & Commands

```bash
cd SeleniumFramework
npm install
cp .env.example .env

# Typecheck
npm run typecheck

# Run all tests
npm test

# Run headed or filtered tests
npm run test:headed
npm run test:valid
npm run test:invalid
```

---

## 3. Intelligent Test Planning AI Agent (Chapter 4)

- **Project folder:** [`Chapter_4_AI_Agents_Basics_Vibecoding/01_Intelligent_Test_Planning_AIAgent/02_Implementation/`](./Chapter_4_AI_Agents_Basics_Vibecoding/01_Intelligent_Test_Planning_AIAgent/02_Implementation)
- **Live Production URL:** [https://ai-jira-test-plan-generator.vercel.app](https://ai-jira-test-plan-generator.vercel.app)
- **Key Features & Architecture:**
  - Fetches Jira issues via **Jira Cloud REST API v3** (`api/jiraService.js` / `src/backend/jiraService.js`).
  - Generates structured QA test plans using **Groq (`llama-3.3-70b-versatile`)** or **Ollama** local LLMs (`api/testPlanGenerator.js`).
  - **Per-User Encrypted Session Settings:** Stores user-entered Jira & AI credentials in AES-256-GCM encrypted HTTP-only cookies (`api/sessionCrypto.js`) with zero secret leakage in public responses.
  - Supports client-side routing (`/settings`, `/`) via `vercel.json` rewrites.
  - Also includes standalone n8n workflow exports in Chapter 4 for **Test Case Creation** and **Test Strategy Builder**.

### Setup & Commands

```bash
cd Chapter_4_AI_Agents_Basics_Vibecoding/01_Intelligent_Test_Planning_AIAgent/02_Implementation
npm start
```

Runs the local Node.js backend and frontend server (see the project's [`README.md`](./Chapter_4_AI_Agents_Basics_Vibecoding/01_Intelligent_Test_Planning_AIAgent/02_Implementation/README.md) for configuration details).

---

## 4. n8n Jira AI Agents (Chapter 5)

- **Project folder:** [`Chapter_5_AIAgents_n8n/`](./Chapter_5_AIAgents_n8n)
- **Included Workflows & Plans:**
  - [`01_JiraAgent/1_Jira_AIAgent (1).json`](./Chapter_5_AIAgents_n8n/01_JiraAgent/1_Jira_AIAgent%20%281%29.json): Importable n8n workflow combining `@n8n/n8n-nodes-langchain.chatTrigger`, `AI Agent`, `Groq Chat Model`, and `Get an issue in Jira Software` using a RICE-POT system prompt.
  - [`02_CreateJira_AIAgent/Plan.md`](./Chapter_5_AIAgents_n8n/02_CreateJira_AIAgent/Plan.md): Implementation plan for a conversational QA-to-Jira ticket creator with human-in-the-loop confirmation before calling Jira creation tools.

---

## 5. JobFitTracker — Career Journal SaaS (Chapter 6)

- **Project folder:** [`Chapter_6_Branding_and_Profile_building_with_AI_Agent/JobFItTracker/`](./Chapter_6_Branding_and_Profile_building_with_AI_Agent/JobFItTracker)
- **Stack:** Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Supabase (`@supabase/supabase-js`, `@supabase/ssr`), IndexedDB (`idb`), `@dnd-kit`, Recharts, Framer Motion, Lucide React, Sonner.
- **Key Features:**
  - **Paper-Inspired Design System:** Warm ivory background with subtle horizontal notebook ruling, Manrope headings, Inter body text, Cream Paper & Dark Ink themes.
  - **Dual Mode (Cloud Account + Guest Mode):**
    - **Authenticated Mode:** Supabase Auth (Sign Up, Sign In, Email Callback, Forgot/Reset Password), PostgreSQL persistence with Row Level Security (RLS), and private `resumes` Storage bucket with signed URLs.
    - **Guest Mode:** Immediate access without registration using local IndexedDB (`DB_VERSION = 2`), plus safe **Guest-to-Account Migration** dialog when signing in later.
  - **Job Board & Custom Columns:** 6 default stages (`Wishlist`, `Applied`, `Follow-up`, `Interview`, `Offer`, `Rejected`) + `+ Add Column` (create, rename, reorder, delete-with-card-migration), optimistic drag-and-drop with rollback, and Web Audio wooden-tap sound feedback (with Settings toggle).
  - **Animated 3D Clay Ant Assistant:** Custom SVG mascot (`AntMascot.tsx`) with 9 expression states, oversized pencil, sage backpack/sneakers, interactive 7-step tutorial, and context-aware per-page tips.
  - **Full Career Suite:** Dashboard analytics, My Applications table (search, status filter, sort), Follow-ups & integrated Calendar view, Smart Keyword Job Fit Analyzer, Resume Library, and JSON Export/Import.

### Setup & Commands

```bash
cd Chapter_6_Branding_and_Profile_building_with_AI_Agent/JobFItTracker
npm install
cp .env.example .env.local
# Populate NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local

# Run development server
npm run dev

# Production build & start
npm run build
npm start
```

> **Supabase Database Setup:** Execute the SQL scripts in [`supabase/migrations/`](./Chapter_6_Branding_and_Profile_building_with_AI_Agent/JobFItTracker/supabase/migrations) in order (`001_initial_schema.sql` → `004_custom_columns.sql`) via the Supabase SQL Editor, and add `/auth/callback` to Supabase Auth Redirect URLs.

---

## 6. Prompt Engineering Frameworks & Reusable QA Templates

- [`RICE_POT_Template/`](./RICE_POT_Template): Role, Instructions, Context, Example, Parameters, Output, Tone templates for Playwright and Selenium automation generation plus anti-hallucination comparisons.
- [`Reuse-Templates/`](./Reuse-Templates): Ready-to-use prompt templates for API testing (`Authentication`, `Contract`, `Error Handling`, `Performance`, `Validation`, `REST Suite`), bug report creation/review, PRD-to-test-cases, regression suites, security test cases, and context builders.
- [`Chapter_6_Branding_and_Profile_building_with_AI_Agent/Resume_Review_JD_Tailored_Resume_Builder.md`](./Chapter_6_Branding_and_Profile_building_with_AI_Agent/Resume_Review_JD_Tailored_Resume_Builder.md): Prompt guide for JD-tailored resume review.

---

## 7. Root Deployment & Verification Scripts

Located in the repository root for managing the Chapter 4 Vercel deployment using `process.env.VERCEL_TOKEN` (or local Vercel CLI auth):
- [`deploy_to_vercel.js`](./deploy_to_vercel.js): Packs and deploys the Chapter 4 application to Vercel via REST API and writes the live URL.
- [`inspect_vercel.js`](./inspect_vercel.js): Inspects Vercel account, teams, and project metadata.
- [`disable_protection.js`](./disable_protection.js): Configures Vercel deployment protection settings.
- [`verify_live.js`](./verify_live.js) & [`test_northstar.js`](./test_northstar.js): Verifies live Vercel endpoints and API responses.

---

## Environment Variables & Configuration

Each module uses its own `.env.example` template (never commit `.env` or `.env.local` files):

| Scope | File | Variables |
| :--- | :--- | :--- |
| **Root / Chapter 4** | [`.env.example`](./.env.example) | `JIRA_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN`, `GROQ_API_KEY`, `VERCEL_TOKEN`, `VERCEL_TEAM_ID`, `VERCEL_PROJECT_NAME` |
| **Selenium Framework** | [`SeleniumFramework/.env.example`](./SeleniumFramework/.env.example) | `VWO_EMAIL`, `VWO_PASSWORD`, `VWO_SUCCESS_URL`, `VWO_SUCCESS_HEADING`, `VWO_REJECTION_MESSAGE`, `TEST_TIMEOUT_MS` |
| **JobFitTracker** | [`JobFItTracker/.env.example`](./Chapter_6_Branding_and_Profile_building_with_AI_Agent/JobFItTracker/.env.example) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |

---

## API Integrations & External Services

- **Atlassian Jira Cloud REST API v3:** Issue retrieval and connection validation for AI test plan generation.
- **Groq API & Ollama:** Cloud (`llama-3.3-70b-versatile`) and local LLM inference for test plan generation.
- **Supabase (PostgreSQL, Auth, SSR, Storage):** Multi-user authentication, RLS-protected tables, and private signed-URL resume storage in JobFitTracker.
- **Vercel:** Serverless hosting for both the Intelligent Test Planning AI Agent and JobFitTracker.

---

## Current Development Status

- **PlaywrightFramework & SeleniumFramework:** Complete and runnable against configured target environments.
- **Chapter 4 Test Planning AI Agent:** Deployed live on Vercel ([ai-jira-test-plan-generator.vercel.app](https://ai-jira-test-plan-generator.vercel.app)) with encrypted per-user session settings.
- **Chapter 5 n8n Agents:** `1_Jira_AIAgent (1).json` ready for n8n import; `02_CreateJira_AIAgent/Plan.md` documented for implementation.
- **Chapter 6 JobFitTracker:** Production Next.js build verified (`npm run build` passing) with Supabase migrations `001`–`004`, Guest Mode, Custom Columns, and 3D Ant Assistant.

---

## Future Roadmap

- Implement the importable n8n workflow JSON for `Chapter_5_AIAgents_n8n/02_CreateJira_AIAgent/`.
- Add optional Supabase Realtime subscriptions in JobFitTracker for instant cross-tab/cross-device live updates without refresh.
- Expand AI-assisted JD keyword matching in JobFitTracker with optional user-provided LLM keys.

---

## Contributing

1. Keep each project's dependencies isolated inside its own folder (`package.json`).
2. Never commit `.env`, `.env.local`, API keys, tokens, or personal credentials.
3. Run the relevant project's typecheck, build, or test suite before opening a pull request.
