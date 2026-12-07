<p align="center">
  <img src="frontend/public/images/logo.svg" alt="BillFlow Logo" width="420"/>
</p>

# 💼 Welcome to BillFlow – B2B SaaS Invoicing & Tax Compliance Platform

## 🌐 Project Overview

**BillFlow** is a modern, full-stack B2B SaaS invoicing and client management platform built for businesses that need fast, accurate billing without spreadsheet chaos. Designed with a sleek dark-mode interface, BillFlow streamlines the entire invoicing lifecycle—from managing client directories and custom tax rules to generating multi-page, print-ready A4 PDF invoices in real time.

Whether you are tracking revenue across custom timeframes, applying dynamic VAT/SSCL taxes and service charges, or updating invoice statuses on the fly, BillFlow keeps your financial workflow organized, compliant, and effortless.

---

## 🛠️ Built With

### Frontend
- **Next.js (App Router)**
- **TypeScript**
- **Tailwind CSS**
- **Shadcn UI & Lucide Icons**
- **React Hook Form & Zod**
- **TanStack Table**
- **html2canvas & jsPDF** (Multi-page A4 PDF Generation)

### Backend & Infrastructure
- **Python & FastAPI**
- **PostgreSQL & SQLAlchemy**
- **Pydantic** (Schema Validation)
- **JWT Authentication**
- **Cloudflare R2** (Logo & Media Storage)
- **Docker & GitHub Actions** (CI/CD Deployment)

---

## 🚀 Features & Functions

### 🔐 User Authentication & Security
- Secure signup, login, and JWT-based session management
- Password reset and recovery workflow
- Protected application routes and server-side session handling

### 📊 Interactive Analytics Dashboard
- Real-time KPI cards for **Total Revenue** and **Outstanding Balance**
- Timeframe filtering (**Today, WTD, MTD, YTD, All**) with period-over-period percentage trend indicators
- Recent Invoices overview with search, status filtering, and skeleton loading states

### 🧾 Split-Screen Invoice Creator & Editor
- Real-time **A4 Live Preview** synchronized with form inputs
- **Dynamic Multi-Page A4 Slicing** with `< 1/N >` page navigation for long item lists
- One-click **Multi-Page PDF Export** matching your exact business letterhead and theme color
- Automated **Subtotal, Tax (VAT/SSCL), Service Charge, and Grand Total** calculations
- Full lifecycle status workflows (**Draft, Pending, Paid, Overdue**) with inline 3-dot status transitions and confirmation dialogs

### 👥 Client Management
- Full CRUD client directory with Grid and List views
- Direct one-click **Email, Phone, and WhatsApp** actions
- Instant **Copy Client Details** to clipboard with toast notifications

### 🎨 Business Profile & Branding Settings
- Customizable business profile (address, VAT/Tax ID, multiple contact numbers, website)
- Dynamic **Tax & Service Charge** rule builder (Percentage or Fixed amounts)
- Custom **Letterhead Color** picker and **Business Logo** uploader backed by Cloudflare R2

### 🔍 Global Search & Navigation
- Instant **Topbar Global Invoice Search** with live dropdown results and direct routing
- Responsive sidebar navigation and dynamic breadcrumbs

---

## 🌟 Coming Soon

We're actively planning future enhancements:
- Automated recurring invoices & payment reminders
- Direct email delivery of PDF invoices to clients
- Multi-currency support and exportable financial reports (CSV/Excel)
- Role-based team access (RBAC)

---

## ✅ Tasks

1. **Landing Page** :heavy_check_mark:
   - Hero section, features showcase, compliance preview, and status workflow visuals :heavy_check_mark:
   - Responsive navbar and CTA routing :heavy_check_mark:
2. **Authentication** :heavy_check_mark:
   - Login, Signup, Forgot Password, and Reset Password flows :heavy_check_mark:
3. **Dashboard** :heavy_check_mark:
   - Timeframe-based KPI cards with trend calculations :heavy_check_mark:
   - Searchable & filterable Recent Invoices table :heavy_check_mark:
   - Skeleton loading states :heavy_check_mark:
4. **Clients Management** :heavy_check_mark:
   - Add, Edit, and Delete clients with confirmation modals :heavy_check_mark:
   - Quick Mail, Call, WhatsApp, and Copy-to-Clipboard actions :heavy_check_mark:
5. **Invoice Creator & Editor** :heavy_check_mark:
   - Split-screen editor with real-time A4 preview :heavy_check_mark:
   - Dynamic multi-page A4 slicing & multi-page PDF download :heavy_check_mark:
   - Row-click side preview, full-screen modal, and inline status menu :heavy_check_mark:
6. **Settings & Branding** :heavy_check_mark:
   - Business profile & dynamic tax/charge rules :heavy_check_mark:
   - Custom letterhead theme & logo upload :heavy_check_mark:
7. **Future Upgrades** :x:
   - Automated email invoice dispatch :x:
   - Recurring billing scheduler :x:

---

## 👨‍💻 Author & Collaborator

- 🧑‍💻 **Sashin Deemantha** – Full-Stack Development, UI/UX Design, Architecture & Branding

---

## 🤝 Get Involved

Contributions, issues, and feature requests are welcome!  
📩 Feel free to open an issue or submit a pull request to help improve BillFlow.

---

## 📬 Contact & Support

Have questions, feedback, or collaboration ideas?  
Reach out via GitHub or LinkedIn!

---

## 📢 Disclaimer

BillFlow is built for business invoicing and portfolio demonstration purposes. Users are responsible for verifying local tax compliance and regulatory requirements before issuing official financial documents.

---

Thank you for checking out **BillFlow**! 🎉  
Built to make B2B invoicing faster, cleaner, and stress-free.