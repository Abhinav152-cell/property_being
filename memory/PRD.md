# Property Being — PRD

## Original Problem Statement
Build "Property Being", a property management (rental) website for Indore, Madhya Pradesh, **without payment integration**. Marketing content provided for Home, About, Services, Areas Served, Contact, and List Your Property pages. Lead forms must save to a database and be viewable via a password-protected admin dashboard. Include a browsable property listings showcase.

## Architecture
- **Frontend**: React 19 (CRA/craco), Tailwind, framer-motion, lucide-react, sonner. Dark "luxury + organic" theme (Playfair Display + Outfit).
- **Backend**: FastAPI + Motor (MongoDB). All routes prefixed `/api`.
- **Auth**: Custom JWT (httpOnly cookies: access 15m + refresh 7d), bcrypt hashing, admin seeded from env on startup.
- **DB collections**: `users`, `leads`, `properties` (seeded).

## User Personas
1. NRI / landlord / busy professional — browses services & properties, submits lead forms.
2. Admin (Property Being team) — logs in to view/manage leads.

## Core Requirements (static)
- Marketing pages with provided content and real contact info (phone 9589814208, email pranayguptavds@gmail.com).
- Lead capture (Contact + List Your Property) persisted to DB.
- Property listings showcase with Rent/Sale filters.
- Protected admin dashboard: stats, lead list, status updates, delete, search, tab filters.
- No payment integration.

## Implemented (2026-07-28)
- ✅ Home (hero, bento services, why-choose, areas, testimonial, CTA), About, Services, Properties, Contact, List Your Property pages.
- ✅ Navbar (glass sticky), Footer, WhatsApp FAB.
- ✅ Backend: auth (login/me/logout/refresh), POST /api/leads, admin leads GET/PATCH/DELETE, admin stats, properties GET (+filters), seeded 6 properties + admin.
- ✅ Admin login + dashboard (sidebar, topbar, stat cards, lead cards, status select, delete, search, tabs).
- ✅ Tested end-to-end: 16/16 backend pytest + all frontend flows passing.

## Credentials
Admin: admin@propertybeing.com / PropertyBeing@2026 (see /app/memory/test_credentials.md)

## Backlog / Next
- **P1**: Email notification to admin on new lead (Resend integration).
- **P1**: Admin-managed property CRUD (add/edit/remove listings from dashboard).
- **P2**: Property detail page with image gallery + enquiry form.
- **P2**: Export leads to CSV; change admin password from UI.
- **P2**: Suppress `/api/auth/me` 401 console noise on public pages.
