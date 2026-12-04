<div align="center">

# ✨ Harbor & Pine - AI Customer Support Automation

### 🧠 Intelligent Gmail Triage, Knowledge-Base Grounded Replies & Human-in-the-Loop Escalation

<img 
    src="logo.svg" 
    alt="Harbor & Pine Support Logo" 
    width="120" 
    height="120" 
/>

**An End-to-End AI Customer Support Pipeline & Admin Dashboard**

Automatically classify incoming support emails, ground answers in a live Supabase knowledge base, enforce deterministic business rules in Python, and manage everything from a sleek React dashboard.

[![Python](https://img.shields.io/badge/Python-3.13+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Pydantic AI](https://img.shields.io/badge/Pydantic_AI-E92063?style=for-the-badge&logo=pydantic&logoColor=white)](https://ai.pydantic.dev/)
[![Gemini AI](https://img.shields.io/badge/Gemini_3.5-AI-2563EB?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)

[🚀 Features](#-features) • [🏗️ Architecture](#%EF%B8%8F-architecture) • [🛠️ Tech Stack](#%EF%B8%8F-tech-stack) • [⚙️ Installation](#%EF%B8%8F-installation--local-development) • [🧪 Evaluations](#-evaluations) • [☁️ Deployment](#%EF%B8%8F-deployment-100-free-tier-setup)

</div>

<br/>

---

## 🎯 Overview

> **"The models propose, Python decides."**
>
> Built for **Harbor & Pine** (an Amazon home & outdoor storefront), this system polls a Gmail inbox, triages customer threads with **Gemini 3.5 Flash Lite**, drafts grounded replies with a **Gemini 3.5 Flash** tool-using agent, and applies deterministic Python rules before sending a single email.

---

## 💎 What Makes This Different

<table>
<tr>
<td width="33%" align="center">
<img src="https://img.icons8.com/fluency/96/artificial-intelligence.png" width="64" alt="AI-First Triage" />

**⚡ Fast AI Triage**

`gemini-3.5-flash-lite` classifies the thread section, detects customer language, and catches immediate escalation triggers.
</td>
<td width="33%" align="center">
<img src="https://img.icons8.com/fluency/96/book-shelf.png" width="64" alt="Knowledge Base Grounded" />

**📚 Tool-Grounded Agent**

`gemini-3.5-flash` queries Supabase via `list_sections` and `get_section` tools and validates replies against brand and safety rules.
</td>
<td width="33%" align="center">
<img src="https://img.icons8.com/fluency/96/shield.png" width="64" alt="Deterministic Guardrails" />

**🛡️ Deterministic Guardrails**

Python rules (`resolve_issue` & `decide`) prevent hallucinated promises, enforce valve-check steps, and compute `proposed_action`.
</td>
</tr>
</table>

<br/>

---

## 🚀 Features

### 🤖 AI Pipeline & Gmail Automation

<details open>
<summary><b>Click to explore backend & AI capabilities</b></summary>

<br/>

| Feature | Description | Impact |
|---------|-------------|--------|
| **🛡️ Loop & Bulk-Mail Guards** | Skips `SENT` messages, own-address emails, `Auto-Submitted`, and `bulk` / `list` / `junk` mail (`app/guards.py`) | Zero self-reply loops |
| **🧾 Idempotent Event Tracking** | Claims every `gmail_message_id` in Supabase `events` with retry tracking (`MAX_ATTEMPTS = 3`) | Safe restarts & retries |
| **🤝 Human-in-the-Loop Handover** | Escalated threads get a localized holding reply, the `needs-human` Gmail label, and `proposed_action` in Supabase | Clean agent-to-human handoff |
| **🔄 Transient Error Retries** | Exponential-backoff retries via `tenacity` on `429` rate limits and `503` unavailability (`app/ai/retry.py`) | Resilient Gemini calls |
| **📖 Live Knowledge Base** | Six Markdown sections (`paddle-boards`, `shelving`, `returns-and-warranty`, `shipping`, `brand-and-tone`, `escalation-rules`) editable live | Zero-deploy policy updates |

</details>

<br/>

### 🖥️ Admin Dashboard (`dashboard/`)

<table>
<tr>
<td width="50%">

#### 📊 Events Monitor
```text
✓ Real-time list of processed, skipped & failed emails
✓ One-click "Check inbox now" (POST /api/poll)
✓ Full AI Reasoning & AI Response Sent inspector
✓ Attempt counts & error diagnostics
```

</td>
<td width="50%">

#### 💬 Tickets & Conversations
```text
✓ Filter by All, Escalated, or Answered
✓ Highlighted Proposed Action callout banners
✓ Full received customer emails & AI replies
✓ Sender metadata & timestamps
```

</td>
</tr>
<tr>
<td width="50%">

#### 📚 Knowledge Base Editor
```text
✓ Section-grouped navigation sidebar
✓ Live title & Markdown content editor
✓ Instant persistence to Supabase Postgres
✓ Immediate effect on the next AI reply
```

</td>
<td width="50%">

#### 🎨 Modern UI & Experience
```text
✓ Blue-themed design matching logo.svg
✓ Roboto Condensed typography throughout
✓ Light & Dark mode with View Transitions
✓ Responsive layout & clean status badges
```

</td>
</tr>
</table>

---

## 🔄 Email Processing & Escalation Flow

| Stage | Component | Outcome |
|-------|-----------|---------|
| **1. Guard Check** | `app/guards.py` | Skips `SENT`, self-emails, auto-replies, and bulk/list mail |
| **2. Triage** | `app/ai/classifier.py` | Picks KB section, detects language, flags `needs_human` triggers |
| **3. Agent Draft** | `app/ai/agent.py` | Reads `brand-and-tone`, `escalation-rules`, and topic section via DB tools |
| **4. Business Rules** | `app/ai/rules.py` | Maps product `Issue` facts to `valve-check`, `ask-details`, or warehouse `proposed_action` |
| **5. Final Decision** | `app/ai/decide.py` | Sends AI reply (`answered`) OR sends holding note + `needs-human` label (`escalated`) |

---

## 🏗️ Architecture

```text
  📩 Gmail Inbox (unprocessed: -label:ai-processed)
       │
       ▼
  ⏱️ app/poller.py (or FastAPI lifespan background thread)
       │
       ├─► 🛡️ app/guards.py       ──► Skip auto-replies, bulk mail, own messages
       ├─► 🗄️ app/db.py           ──► Claim event & upsert ticket/message in Supabase
       │
       ▼
  🧠 app/ai/decide.py
       ├─► 1. classifier.py       ──► Gemini 3.5 Flash Lite (section, language, needs_human)
       ├─► 2. agent.py            ──► Gemini 3.5 Flash + DB tools (get_section, list_sections)
       └─► 3. rules.py            ──► Python decides: reply vs escalate + proposed_action
       │
       ▼
  📤 Gmail Reply + Labels (`ai-processed`, plus `needs-human` if escalated)
       ▲
       │  🔐 HTTP Basic Auth + CORS (/api/*)
  🖥️ dashboard/ (React + Vite + Tailwind v4 on Vercel or served by FastAPI)
```

---

## 🛠️ Tech Stack

<table>
<tr>
<td width="50%" valign="top">

### **🐍 Python Backend & AI**
- **Runtime & Package Manager:** Python 3.13+, `uv`
- **API Framework:** FastAPI + Uvicorn
- **AI Orchestration:** `pydantic-ai-slim[google]`
- **Models:** `google:gemini-3.5-flash-lite` & `google:gemini-3.5-flash`
- **Gmail Integration:** `google-api-python-client`, `google-auth`
- **Database Driver:** `psycopg[binary]` (Supabase PostgreSQL)
- **Resilience & Evals:** `tenacity`, `pydantic-evals`

</td>
<td width="50%" valign="top">

### **⚛️ React Admin Dashboard**
- **Framework:** React 19 + TypeScript 5 + Vite
- **Styling:** Tailwind CSS v4 + `@tailwindcss/vite`
- **UI Primitives:** Radix UI (`tabs`, `label`, `slot`), `class-variance-authority`
- **Icons & Font:** `lucide-react`, Google Fonts (`Roboto Condensed`)
- **Theme Engine:** Custom Light/Dark mode with `document.startViewTransition`

</td>
</tr>
</table>

<div align="center">

[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Pydantic](https://img.shields.io/badge/Pydantic-Validation-E92063?style=flat-square&logo=pydantic)](https://docs.pydantic.dev/)
[![Vite](https://img.shields.io/badge/Vite-Bundler-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Render](https://img.shields.io/badge/Render-API_Hosting-46E3B7?style=flat-square&logo=render&logoColor=black)](https://render.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Dashboard_Hosting-000000?style=flat-square&logo=vercel)](https://vercel.com/)

</div>

---

## 📁 Project Structure

```text
ai-customer-assist/
├── app/
│   ├── ai/
│   │   ├── agent.py          # Support agent with KB tools & output validator
│   │   ├── classifier.py     # Email triage & escalation classifier
│   │   ├── decide.py         # Sync/async decision orchestrator
│   │   ├── retry.py          # Exponential backoff for 429/503 model errors
│   │   ├── rules.py          # Deterministic replacement & escalation rules
│   │   └── schemas.py        # Pydantic models (Classification, Issue, AgentReply, Decision)
│   ├── config.py             # Pydantic Settings loaded from .env
│   ├── db.py                 # Supabase Postgres queries & KB helpers
│   ├── gmail.py              # Gmail API wrapper, label management & thread formatting
│   ├── guards.py             # Auto-reply, self-mail & bulk-mail filters
│   ├── main.py               # FastAPI app, Basic Auth API routes, CORS & background poller
│   ├── pipeline.py           # Message processing lifecycle
│   └── poller.py             # Standalone polling loop
├── dashboard/                # React + Vite + Tailwind admin UI
├── evals/                    # Golden email dataset & pydantic-evals runner
├── knowledge_base/           # 6 Markdown files seeded into Supabase
├── playground/               # Local pipeline test script (no Gmail required)
├── scripts/                  # Gmail OAuth helper, check script & KB seeder
├── supabase/migrations/      # Postgres schema (events, tickets, messages, knowledge_base)
├── logo.svg                  # Blue-themed application logo & favicon
└── pyproject.toml            # Python dependencies & uv configuration
```

---

## 🗄️ Database Schema & API Routes

### Postgres Tables (`supabase/migrations/20261203102942_create_tables.sql`)
- `events` — Tracks `gmail_message_id`, `status` (`processing` | `processed` | `skipped` | `failed`), `attempts`, `error`, `result` (`jsonb`), and timestamps.
- `tickets` — Groups conversations by `gmail_thread_id` with `customer_email`, `subject`, `category`, `status` (`open` | `answered` | `escalated`), and `proposed_action`.
- `messages` — Stores every incoming (`in`) and outgoing (`out`) message linked to a ticket.
- `knowledge_base` — Stores `section`, `title`, and `content` entries (unique on `(section, title)`).

### FastAPI Endpoints (`app/main.py`)
- `GET /health` — Public health check (`{"status": "ok"}`).
- `GET /api/login` — Validates HTTP Basic credentials.
- `GET /api/events` — Lists recent email processing events.
- `GET /api/tickets` — Lists support tickets ordered by `updated_at`.
- `GET /api/tickets/{ticket_id}/messages` — Lists all messages in a ticket thread.
- `GET /api/knowledge-base` — Lists all knowledge base entries.
- `PUT /api/knowledge-base/{entry_id}` — Updates a knowledge base entry's title and content.
- `POST /api/poll` — Triggers an immediate inbox poll cycle.

---

## ⚙️ Installation & Local Development

### Prerequisites
- **Python 3.13+** and [`uv`](https://docs.astral.sh/uv/)
- **Node.js 20+** and `npm`
- **Supabase** project (with `DATABASE_URL`)
- **Google Cloud** OAuth credentials (`credentials.json`) for Gmail API
- **Google Gemini** API key (`GEMINI_API_KEY`)

### 1. Clone & Install Backend
```bash
git clone https://github.com/Veek932/customer_support_automation.git
cd ai-customer-assist
uv sync
```

### 2. Configure `.env`
Copy `.env.example` to `.env` and fill in your credentials:
```env
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REFRESH_TOKEN=...
DATABASE_URL=postgresql://...

GEMINI_API_KEY=...
CLASSIFIER_MODEL=google:gemini-3.5-flash-lite
AGENT_MODEL=google:gemini-3.5-flash

POLL_INTERVAL_SECONDS=30
DASHBOARD_USERNAME=admin
DASHBOARD_PASSWORD=your-strong-password
PYDANTIC_AI_NO_BANNER=1
```

### 3. Seed the Knowledge Base
```bash
uv run python -m scripts.seed_knowledge_base
```

### 4. Install & Run Dashboard + API Locally
```bash
# Terminal 1 — FastAPI backend (port 8000, includes background poller)
uv run fastapi dev app/main.py

# Terminal 2 — React dashboard (port 5173, proxies /api to 127.0.0.1:8000)
cd dashboard
npm install
npm run dev
```

Optional: test the AI pipeline on a sample question without touching Gmail:
```bash
uv run python playground/try_pipeline.py
```

---

## 🧪 Evaluations

Run the 18-case golden email suite with `pydantic_evals` (runs on a single event loop with `max_concurrency=1` and automatic `429`/`503` retries):

```bash
uv run python -m evals.run_evals
```

---

## ☁️ Deployment (100% Free Tier Setup)

### 1. Backend + Poller on Render (Free Web Service)
1. Push the repository to GitHub.
2. In **Render Dashboard** → **Env Groups**, create `ai-customer-assist-env` with all keys from `.env` plus `PYTHON_VERSION=3.13.0`.
3. Create a **New Web Service** connected to your repo:
   - **Build Command:** `pip install uv && uv sync --frozen`
   - **Start Command:** `uv run uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path:** `/health`
   - Link **`ai-customer-assist-env`**.
4. Set up a free **UptimeRobot** `HTTP(s)` monitor pinging `https://<your-render-service>.onrender.com/health` every **5 minutes** so the Free Web Service stays awake and keeps polling 24/7.

### 2. Admin Dashboard on Vercel (Free)
1. In **Vercel** → **Add New Project** → import the same GitHub repo.
2. Set **Root Directory** to `dashboard` (Framework: `Vite`, Build Command: `npm run build`, Output Directory: `dist`).
3. Add Environment Variable:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com` (no trailing slash)
4. Deploy and sign in with `DASHBOARD_USERNAME` and `DASHBOARD_PASSWORD`.

---

## 📊 Key Highlights

- ⚡ **Zero-Cost 24/7 Hosting** — Single Render Free Web Service + UptimeRobot + Vercel + Supabase
- 📚 **6 Knowledge Base Sections** — Live-editable from the dashboard without redeploying
- 🧪 **18 Golden Eval Cases** — Automated regression checks with `pydantic_evals`
- 🔒 **Strict Guardrails** — No promised refunds/shipments, no AI leaks, and human takeover via `needs-human`

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome. Fork the repository, create a feature branch, and open a pull request.

---

## 🧑‍💻 Meet The Developer

<div align="center">

### 💜 Built with Passion by [Vivek](https://github.com/Vivek-736)

[![GitHub](https://img.shields.io/badge/GitHub-Vivek--736-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Vivek-736)

</div>