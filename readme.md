<div align="center">
  <a href="https://billflow-pink.vercel.app/">
    <img src="frontend/public/images/logo.svg" alt="BillFlow Logo" width="120" height="120" />
  </a>

  <h1 align="center">BillFlow</h1>

  <p align="center">
    <strong>Modern B2B SaaS Invoicing, Tax Compliance & Client Management Platform</strong>
  </p>

  <p align="center">
    <a href="https://billflow-pink.vercel.app/"><strong>Live Demo »</strong></a>
    &nbsp;·&nbsp;
    <a href="#-key-features">Features</a>
    &nbsp;·&nbsp;
    <a href="#-getting-started">Local Setup</a>
    &nbsp;·&nbsp;
    <a href="#-architecture">Architecture</a>
  </p>

  <p align="center">
    <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
  </p>
</div>

---

## 📖 Overview

**BillFlow** is a full-stack B2B SaaS platform engineered to simplify invoicing, tax compliance, and client operations. Built with a high-contrast dark UI, it pairs a **Next.js (App Router)** frontend with an asynchronous **FastAPI** and **PostgreSQL** backend—giving businesses real-time split-screen invoice creation, automated VAT/SSCL tax & service charge calculations, and deterministic multi-page A4 PDF generation.

🔗 **Live Application:** [https://billflow-pink.vercel.app/](https://billflow-pink.vercel.app/)

<p align="center">
  <img src="frontend/public/images/hero-dashboard.png" alt="BillFlow Analytics Dashboard" width="100%" />
</p>

---

## ✨ Key Features

### 🧾 Split-Screen Invoice Engine & Multi-Page A4 PDF Export
* **Real-Time A4 Preview:** Live synchronization between form inputs (client, line items, dates, taxes, charges) and the printable A4 document sheet.
* **Deterministic Multi-Page Slicing:** Automatically paginates long item lists across A4 sheets with `< 1/N >` navigation controls and compact continuation headers.
* **Client-Side PDF Generation:** One-click multi-page PDF export powered by `html2canvas-pro` and `jsPDF`, preserving custom business logos and letterhead colors.

<p align="center">
  <img src="frontend/public/images/hero-invoice.png" alt="BillFlow Split-Screen Invoice Creator" width="100%" />
</p>

### 📊 Interactive Analytics Dashboard
* **Timeframe KPI Cards:** Real-time **Total Revenue** and **Outstanding Balance** metrics across `Today`, `Week-to-date`, `Month-to-date`, `Year-to-date`, and `All`.
* **Period-over-Period Trends:** Automated percentage variance indicators comparing current vs. previous intervals.
* **Skeleton Loading States:** Layout-matched skeleton loaders for smooth perceived performance.

### 🔄 Invoice Lifecycle & Global Quick-Search
* **Status Workflows:** Manage `Draft`, `Pending`, `Paid`, and `Overdue` invoices with date-aware validation and inline 3-dot quick status transitions.
* **Row-Click Side Preview & Modal:** Inspect any invoice directly from the Invoice Editor table or open a full-screen preview modal.
* **Global Topbar Search:** Instant debounced dropdown search across invoice IDs, amounts, dates, and statuses from anywhere in the app.

<p align="center">
  <img src="frontend/public/images/status-workflow.png" alt="BillFlow Status Workflow" width="49%" />
  <img src="frontend/public/images/compliance-preview.png" alt="BillFlow Tax Compliance" width="49%" />
</p>

### 👥 Client Directory & Business Branding
* **Client CRM:** Full CRUD management with Grid views, instant clipboard copy with toast notifications, and one-click **Email, Call, and WhatsApp** actions.
* **Dynamic Tax & Charge Rules:** Configure reusable percentage or fixed tax rules (e.g., VAT, SSCL, Service Charge) in Business Settings.
* **Cloudflare R2 Media Storage:** Upload custom company logos and configure custom letterhead hex colors.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js (App Router), TypeScript, Tailwind CSS, Shadcn UI, Lucide Icons |
| **Forms & Data** | React Hook Form, Zod, TanStack Table |
| **PDF & Graphics** | `html2canvas-pro`, `jsPDF`, Custom WebGL Shaders |
| **Backend** | Python 3.11+, FastAPI, SQLAlchemy, Pydantic |
| **Database & Storage** | PostgreSQL, Cloudflare R2 (S3-compatible object storage) |
| **DevOps & Hosting** | Docker, GitHub Actions CI/CD, Vercel (Frontend) |

---

## 🏗️ Architecture

```text
billflow/
├── .github/workflows/       # CI/CD deployment pipeline for backend
├── backend/                 # FastAPI REST API
│   ├── core/                # Security, JWT utilities, environment config
│   ├── crud/                # Database query & mutation layer
│   ├── models/              # SQLAlchemy ORM models
│   ├── routers/             # Modular API endpoints (auth, clients, invoices, settings)
│   ├── schemas/             # Pydantic request/response validation schemas
│   ├── utils/               # Cloudflare R2 storage integration
│   ├── Dockerfile           # Production container definition
│   └── main.py              # FastAPI application entrypoint
└── frontend/                # Next.js App Router application
    ├── app/                 # Route groups ((root), (auth), (app)) & loading states
    ├── components/          # Shared UI primitives, DataTable, Topbar, Sidebar
    ├── features/            # Domain modules (auth, clients, dashboard, invoices, settings)
    ├── lib/                 # Server actions, API fetcher, KPI calculations, Zod schemas
    └── public/images/       # SVG branding & UI showcase assets
```

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** 18+ and **npm**
* **Python** 3.11+
* **PostgreSQL** 15+
* **Cloudflare R2** bucket credentials *(optional for logo uploads)*

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/billflow.git
cd billflow
```

### 2. Backend Setup (FastAPI)
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file inside `backend/`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/billflow
SECRET_KEY=your_super_secret_jwt_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

# Optional: Cloudflare R2 Storage
R2_ACCOUNT_ID=your_r2_account_id
R2_ACCESS_KEY_ID=your_r2_access_key
R2_SECRET_ACCESS_KEY=your_r2_secret_key
R2_BUCKET_NAME=billflow-logos
R2_PUBLIC_URL=https://pub-xxxx.r2.dev
```

Run the FastAPI server:
```bash
uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup (Next.js)
```bash
cd ../frontend
npm install
```

Create a `.env.local` file inside `frontend/`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🗺️ Roadmap

- [x] Full-stack authentication (Login, Signup, Forgot/Reset Password)
- [x] Timeframe-based Dashboard KPIs with period-over-period trends
- [x] Client directory with one-click Mail, Call, WhatsApp & Clipboard copy
- [x] Split-screen Invoice Creator & Editor with live A4 preview
- [x] Dynamic multi-page A4 slicing & multi-page PDF export
- [x] Custom letterhead color & Cloudflare R2 logo upload
- [ ] Direct email dispatch of generated PDF invoices
- [ ] Automated recurring billing & scheduled payment reminders
- [ ] Multi-currency support & CSV/Excel financial exports

---

## 👨‍💻 Author

**Sashin Deemantha** — Full-Stack Developer & UI/UX Designer

* Live Demo: [billflow-pink.vercel.app](https://billflow-pink.vercel.app/)
* Built with Next.js, TypeScript, FastAPI, and PostgreSQL.