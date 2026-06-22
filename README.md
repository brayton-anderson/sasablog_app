# SupaBlog 🚀

A full-stack, realtime blog built with **Next.js 14** (App Router) and **Supabase** —
the capstone project for the 5-Day Supabase Masterclass.

---

## Features

| Feature | Implementation |
|---|---|
| 🔐 GitHub & Google OAuth | Supabase Auth UI + GoTrue |
| ✍️ Create & publish posts | PostgREST insert with RLS |
| 🖼 Image upload | Supabase Storage (post-images bucket) |
| ⚡ Live comment feed | Supabase Realtime (postgres_changes) |
| 🔢 Word count | Edge Function (Deno) |
| 🛡 Row-Level Security | All tables + storage protected |
| 🚀 Deploy | Vercel (zero-config) |

---

## Tech Stack

- **Framework**: Next.js 14 (App Router, Server Components)
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime, Edge Functions)
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Deployment**: Vercel + Supabase Cloud

---

## Project Structure

```
supablog/
├── app/
│   ├── auth/callback/route.ts     # OAuth callback handler
│   ├── auth-pages/login/page.tsx  # Login page
│   ├── blog/
│   │   ├── new/page.tsx           # Create post (protected)
│   │   └── slug/page.tsx          # Post detail + live comments
│   ├── globals.css
│   ├── layout.tsx                 # Root layout with Navbar
│   └── page.tsx                   # Home feed (Server Component)
├── components/
│   ├── AuthForm.tsx               # Supabase Auth UI wrapper
│   ├── CommentFeed.tsx            # Realtime comments (Client Component)
│   ├── HeroSection.tsx            # Landing hero
│   ├── NavBar.tsx                 # Sticky navigation
│   ├── NewPostForm.tsx            # Post form with image upload
│   └── PostCard.tsx               # Feed card component
├── lib/supabase/
│   ├── client.ts                  # Browser client (anon key)
│   └── server.ts                  # Server client (SSR-safe)
├── supabase/
│   ├── functions/word-count/      # Edge Function
│   └── migrations/                # Database schema SQL
├── types/index.ts                 # Shared TypeScript types
├── middleware.ts                  # Auth route protection
└── .env.local.example             # Required environment variables
```

---

## Quick Start

### 1. Clone & install

```bash
git clone <your-repo-url> supablog
cd supablog
npm install
```

### 2. Create your Supabase project

1. Go to [supabase.com](https://supabase.com) → New Project
2. Copy your **Project URL** and **anon key** from Settings → API

### 3. Set environment variables

```bash
cp .env.local.example .env.local
# Edit .env.local with your Supabase credentials
```

### 4. Run the database migration

```bash
# Option A — Supabase CLI
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push

# Option B — paste supabase/migrations/001_initial_schema.sql
#             into Supabase Dashboard → SQL Editor → Run
```

### 5. Enable OAuth providers

In **Supabase Dashboard → Authentication → Providers**:
- Enable **GitHub** → paste your GitHub OAuth App credentials
- Enable **Google** → paste your Google OAuth credentials

### 6. Deploy the Edge Function

```bash
npx supabase functions deploy word-count
```

### 7. Run locally

```bash
npm run dev
# http://localhost:3000
```

---

## Deploy to Vercel

```bash
# Push to GitHub first
git init && git add . && git commit -m "initial commit"
git remote add origin <YOUR_GITHUB_REPO>
git push -u origin main
```

Then:
1. Go to [vercel.com/new](https://vercel.com/new) → Import from GitHub
2. Add environment variables in Vercel Dashboard → Settings → Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. Deploy!

**Important**: After deploy, add your Vercel URL to Supabase:
- Dashboard → Authentication → URL Configuration
- Add `https://your-app.vercel.app/auth/callback` as a Redirect URL

---

## Database Schema

```
auth.users (Supabase managed)
    │
    ├── profiles (1:1)
    │     id, email, display_name, avatar_url, bio
    │
    ├── posts (1:N)
    │     id, title, slug, content, image_url, published, word_count
    │     RLS: public read if published, owner write
    │
    └── comments (1:N via posts)
          id, post_id, user_id, body
          RLS: public read on published posts, auth insert
```

---

## RLS Policies Summary

| Table | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| `profiles` | Public | Trigger only | Owner | — |
| `posts` | Published = public; Owner = all | Auth + owner | Owner | Owner |
| `comments` | On published posts | Auth + on published post | — | Owner |
| `storage.objects` | Public | Auth + own folder | Owner | Owner |

---

## Edge Function: word-count

**Endpoint**: `POST /functions/v1/word-count`

**Request**:
```json
{ "content": "Your post content here..." }
```

**Response**:
```json
{
  "words": 142,
  "characters": 721,
  "reading_time_minutes": 1,
  "sentences": 12,
  "paragraphs": 4,
  "readability_score": 68
}
```

**Invoke from app**:
```ts
const { data } = await supabase.functions.invoke('word-count', {
  body: { content: postContent }
})
```

---

## Customisation Ideas

- Add `pgvector` extension for AI-powered semantic search
- Wire a Stripe Edge Function for paid subscriptions
- Add a rich text editor (e.g. Tiptap) replacing the textarea
- Build a dashboard page showing the author's own posts/drafts
- Add post tags with a many-to-many `post_tags` table
- Implement likes with a `likes` table + optimistic UI

---

Built with ❤️ during the 5-Day Supabase Masterclass.
