# TAL3AB Q8 — لا تلعب بروحك · Never play alone

The website for TAL3AB Q8. Players use it on their phones (it can be added to the
home screen like an app). Venue owners use it on laptops. It runs on **Vercel**
and stores everything in **Supabase**.

---

## 🧠 The 30-second explanation

| Piece | What it is | Like… |
|---|---|---|
| **Next.js** | The website itself (pages, buttons) | The stadium |
| **Vercel** | The computer on the internet that shows the website to everyone | The land the stadium sits on |
| **Supabase** | Database + logins + live chat | The locker room with every player's file |
| **Tailwind** | Styling (colours, spacing) | The paint and the kit |
| **next-intl** | Arabic ⇄ English | The translator |

---

## 📁 Where everything lives

```
tal3ab-q8/
├── messages/             ← EVERY sentence on the site, twice
│   ├── ar.json              (Arabic)
│   └── en.json              (English)
├── public/               ← logo icon + "install on phone" file
├── src/
│   ├── app/[locale]/     ← the PAGES. [locale] = "ar" or "en" in the address
│   │   ├── page.tsx         landing page          → /ar
│   │   ├── login/           phone number + code   → /ar/login
│   │   ├── (app)/           the player area with the bottom tab bar
│   │   │   ├── home/          feed of matches      → /ar/home
│   │   │   ├── discover/      search + filters     → /ar/discover
│   │   │   ├── create/        create match/event   → /ar/create
│   │   │   ├── groups/        running & cycling    → /ar/groups
│   │   │   ├── me/            profile              → /ar/me
│   │   │   ├── match/[id]/    one match (+ share links)
│   │   │   ├── venue/[id]/    one venue
│   │   │   └── group/[id]/    one group
│   │   ├── portal/          venue owners' dashboard → /ar/portal
│   │   └── admin/           your team's control room → /ar/admin
│   ├── app/api/payments/webhook/   ← the payment "doorbell"
│   ├── components/       ← reusable pieces: logo, Sadu border, match card, tab bar
│   ├── i18n/             ← language settings (Arabic is the default)
│   ├── lib/core/         ← THE BUSINESS RULES (refunds, money, levels, reliability)
│   ├── lib/supabase/     ← how the site talks to Supabase
│   └── proxy.ts          ← the bouncer: language + login check on every visit
├── supabase/
│   ├── migrations/       ← the database tables + security rules
│   └── seed.sql          ← starter data (Kuwait's areas)
└── scripts/check-migrations.mjs  ← proves the database rules work
```

### Colours & fonts
Colours come from the **Frontend Design boards** (exact values read from the PDF)
and live in `src/app/globals.css`. Use them as Tailwind classes:

| Class | Colour | Used for |
|---|---|---|
| `navy` | #0B1D3F | header, titles, dark buttons |
| `navy-2` | #122D52 | match hero card |
| `teal` | #00B3A6 | main buttons, active tab, avatars |
| `copper` | #C1784A | prices, "spots left" badges |
| `peach` | #E9B27E | "Q8" in the header |
| `cream` | #F9F6F0 | cards and input fields |
| `beige` | #F1E5D3 | big hero cards |
| `muted` | #66758A | small grey text |

Change a colour once in `globals.css` and every page follows.
Fonts: **Inter** (English) and **Almarai** (Arabic), loaded automatically.
The star logo in `src/components/brand/StarLogo.tsx` (used on the public
landing page) is a code-drawn stand-in from the brand guide.

---

## ▶️ Commands

> On this computer, PowerShell blocks `npm`, so type **`npm.cmd`** instead.

| Command | What it does |
|---|---|
| `npm.cmd install` | Download all the building blocks (first time only) |
| `npm.cmd run dev` | Run the site on your computer → open http://localhost:3000 |
| `npm.cmd test` | Check the business rules (refunds, prices, phone numbers…) |
| `npm.cmd run db:check` | Check the database rules (women-only, no double booking…) |
| `npm.cmd run typecheck` | Check the code for mistakes |
| `npm.cmd run build` | Build the site exactly like Vercel will |

---

## 🔌 Connecting the real services (step by step)

### 1. Supabase ✅ connected (Dec 2026)
Project **tal3ab-q8** (Frankfurt). Both migrations in `supabase/migrations/` and the 20 areas
from `supabase/seed.sql` are already installed. `.env.local` holds the URL + public key.
The Onboarding screen already reads its area list from the real database.

Still for you to do:
1. **Secret key** (only needed for payments later): Supabase → **Project Settings → API Keys** →
   copy the *secret* key into `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` yourself. Never paste it in chat.
2. **SMS login**: **Authentication → Sign In / Providers → Phone** → turn on, connect Twilio.
   Then set `AUTH_REQUIRED=true` so private pages (/me, /pay, /create…) ask people to log in.
3. **Make yourself admin** after your first login: **Table editor → profiles** → your row → `role` = `admin`.

New database changes = a new file in `supabase/migrations/` (never edit an old one), checked with `npm.cmd run db:check`.

### 2. GitHub + Vercel
1. Create a private repository on github.com and push this folder.
2. vercel.com → **Add New Project** → pick the repository → it detects Next.js automatically.
3. **Settings → Environment Variables** → add the same values as `.env.local` (including `AUTH_REQUIRED`).
4. Deploy. Every time you push code, Vercel updates the site automatically.

---

## ✅ What's done vs. what's next

| Built in the scaffold | Comes next (12-week roadmap) |
|---|---|
| All pages exist in Arabic + English, right-to-left | Weeks 1–2: profile setup, level quiz screen |
| Phone login screen (works once Supabase + SMS are connected) | Weeks 3–4: create-match form, Discover filters, venue pages |
| Full database: 23 tables, security rules, join/leave/waitlist | Weeks 5–6: payments (Tap or MyFatoorah), receipts |
| Business rules + 27 automatic tests | Weeks 7–8: chat screen, notifications, share links |
| Database checks (26 situations) | Weeks 9–10: padel open matches, groups, calendar |
| Payment doorbell (rejects fake messages) | Weeks 11–12: venue portal, admin tools, launch |
