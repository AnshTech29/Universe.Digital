# Universe.Digital — Technology E-Commerce & Business Management Platform

Built for **ASUS Premium Store - UNIVERSE** (Bhayandar West, Maharashtra).

## Overview
Universe.Digital is a full-stack technology e-commerce storefront and business administration platform built with Next.js App Router, TypeScript, Tailwind CSS, Prisma ORM, and Framer Motion.

### Key Capabilities
- **Storefront with Dynamic Category Themes:**
  - Homepage (`#090909` + Burnt Orange `#FF6A00`)
  - Gaming (`/category/gaming` — `#07070F` + RGB Purple/Cyan)
  - Business (`/category/business` — `#F8FAFC` light + Royal Blue)
  - Creator (`/category/creator` — Charcoal + Violet/Magenta)
  - Student (`/category/student` — Light + Teal/Emerald)
  - Desktops & Workstations (`/category/desktops` — Industrial Slate + Amber)
- **Live Database-Backed Catalog & Search:** Category, brand, budget, RAM, storage, GPU, availability filters, sorting, and instant search suggestions.
- **Transactional Checkout & Inventory Sync:** Atomic Prisma transactions deduct stock on order placement, record `InventoryMovement` audit logs, prevent overselling, and restore stock on cancellations/returns.
- **Razorpay Integration Adapter:** Supports UPI, Cards, Net Banking, Pay at Store, and COD (runs in verified Sandbox Mode until live merchant keys are configured).
- **Sell Your Device (`/sell-your-device`):** Customers submit specs and photos; admins review, send offers, or acquire devices directly into inventory.
- **Admin Console (`/admin/dashboard`):** Protected by HMAC-signed HTTP-only session cookies, `scrypt` password hashing, rate limiting, and `ADMIN` RBAC.
- **WhatsApp & Email Broadcast Center (`/admin/broadcasts`):** Consent-filtered (`emailOptIn` / `whatsappOptIn`) campaign builder with Image/PDF attachments and per-recipient delivery logs (Resend + WhatsApp Cloud API adapters with Sandbox Mode).

## Environment Variables
Copy `.env.example` to `.env` and configure:
- `DATABASE_URL` — Defaults to `file:./dev.db` for local SQLite; switch Prisma `provider` to `postgresql` for Supabase/PostgreSQL.
- `SESSION_SECRET` — Strong random secret for signing session cookies.
- `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD`, `INITIAL_ADMIN_NAME` — Used by `prisma/seed.ts` to create the initial admin user.
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` — Optional live Razorpay keys (uses Sandbox Mode when unset).
- `RESEND_API_KEY`, `EMAIL_FROM` — Optional Resend API key for live email broadcasts.
- `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN` — Optional Meta WhatsApp Cloud API credentials.

## Local Development & Database Setup
```bash
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

## Verification & Production Build
```bash
npm run typecheck
npm run build
npm run start
```
