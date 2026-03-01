# Terra Studio -- Botanical Prompt Atelier

An image generation studio with a guided prompt builder. Build prompts step-by-step (Subject, Setting, Details, Lighting, Atmosphere, Style) and generate images via Black Forest Labs FLUX.2 [klein]. Images are stored in Supabase and displayed in a persistent gallery.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Motion (framer-motion)
- **Backend:** Supabase Edge Functions (Deno)
- **Image Gen API:** BFL FLUX.2 [klein] 9B
- **Storage:** Supabase Storage (S3-compatible)
- **Database:** Supabase Postgres
- **Hosting:** Vercel (static SPA)

## Architecture

```
Browser (React SPA)
  │
  ├── Prompt Builder UI ──► synthesizes flowing prose prompt
  │
  ├── supabase.functions.invoke('generate-image')
  │     │
  │     └── Supabase Edge Function
  │           ├── POST api.bfl.ai/v1/flux-2-klein-9b
  │           ├── Poll polling_url until Ready (~20-40s)
  │           ├── Download image from BFL temp URL
  │           ├── Upload to Supabase Storage (generations bucket)
  │           ├── INSERT into generations table
  │           └── Return { id, image_url, prompt, ... }
  │
  └── supabase.from('generations').select() ──► Gallery
```

## Project Structure

```
src/
  App.tsx                      Router + PinGate wrapper
  main.tsx                     Entry point
  index.css                    Tailwind + fonts + animations
  components/
    PinGate.tsx                Session-based PIN gate (see Access Control below)
  lib/
    supabase.ts                Browser Supabase client
  hooks/
    usePromptBuilder.ts        Prompt builder state, presets, synthesizer, generation call
    useGenerations.ts          Gallery data fetching
  pages/
    Studio3.tsx                Main UI (Organic/Botanical theme)

supabase/
  config.toml                  Local Supabase config
  migrations/
    20260228..._create_generations.sql   Storage bucket + table + RLS policies
  functions/
    generate-image/
      index.ts                 Edge Function (BFL → Storage → DB)

vercel.json                    SPA routing rewrites
.env.example                   Template for environment variables
```

## Local Development

### Prerequisites

- [Bun](https://bun.sh) (package manager + runtime)
- [Supabase CLI](https://supabase.com/docs/guides/cli) (`npx supabase` works too)
- A Supabase project (free tier is fine)
- A BFL API key from [api.bfl.ai](https://api.bfl.ai)

### Setup

```bash
# 1. Install dependencies
bun install

# 2. Copy env template and fill in your values
cp .env.example .env
# Edit .env with your Supabase project URL and publishable key

# 3. Link to your Supabase project
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF

# 4. Push database migration (creates table + storage bucket)
npx supabase db push

# 5. Deploy the Edge Function
npx supabase functions deploy generate-image

# 6. Set BFL API key as a Supabase secret
npx supabase secrets set BFL_API_KEY=your_bfl_key

# 7. Run dev server
bun dev
```

### Environment Variables

| Variable | Where | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | `.env` (frontend) | Supabase project URL (`https://xxx.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | `.env` (frontend) | Publishable key (safe for browser) |
| `BFL_API_KEY` | Supabase secret (server) | BFL API key (never in frontend code) |
| `SUPABASE_URL` | Auto-injected into Edge Functions | |
| `SUPABASE_SERVICE_ROLE_KEY` | Auto-injected into Edge Functions | |

## Deploy to Vercel

### First Deploy

```bash
# Initialize git (if not done)
git init && git add . && git commit -m "initial commit"

# Push to GitHub
gh repo create terra-studio --public --push --source .

# Option A: Import via vercel.com dashboard (easiest)
# Go to vercel.com, click "Import Project", select the repo

# Option B: CLI
npx vercel
```

### Vercel Environment Variables

In your Vercel project dashboard (Settings > Environment Variables), add:

- `VITE_SUPABASE_URL` = `https://hfrhzkuayxnxoyqmdjzg.supabase.co`
- `VITE_SUPABASE_ANON_KEY` = your publishable key

Vercel auto-detects Vite and uses the correct build command (`bun run build`) and output directory (`dist`).

### After Deploy

The `vercel.json` file handles SPA routing (all paths serve `index.html`). No additional config needed.

## Supabase Dashboard Reference

- **Project URL:** `https://hfrhzkuayxnxoyqmdjzg.supabase.co`
- **API Keys:** Dashboard > Settings > API (or the new API Keys page)
  - Publishable key = `VITE_SUPABASE_ANON_KEY` (safe for browser)
  - Secret key = service role key (never use in frontend)
- **Storage:** Dashboard > Storage > `generations` bucket
- **Database:** Dashboard > Table Editor > `generations` table
- **Edge Functions:** Dashboard > Edge Functions > `generate-image`
- **Logs:** Dashboard > Edge Functions > `generate-image` > Logs (debug generation issues here)

## Prompt Builder Guide

The UI guides users through six steps to build a high-quality prompt:

1. **Subject** -- What the image is about (front-loaded for strongest impact)
2. **Setting** -- Where the scene takes place
3. **Details** -- Specific visual elements, textures, materials
4. **Lighting** -- Source, quality, direction, temperature (marked as "highest impact")
5. **Atmosphere** -- Mood and emotional tone
6. **Style & Film** -- Camera/film simulation, editorial style

The hook synthesizes these into flowing prose (not keyword lists), following BFL's prompting best practices. Presets are available for quick selection in each category.

## Database Schema

```sql
-- generations table
id          uuid        (PK, auto-generated)
prompt      text        (the full synthesized prompt)
lighting    text        (lighting section value, nullable)
style       text        (style section value, nullable)
image_url   text        (public Supabase Storage URL)
storage_path text       (path within the generations bucket)
width       int         (default 1024)
height      int         (default 768)
created_at  timestamptz (auto-set)
```

## Access Control

The app is protected by a 4-digit PIN gate (`src/components/PinGate.tsx`). Users must enter the correct PIN before the studio is accessible.

- **Default PIN:** `1234`
- **Persistence:** Stored in `sessionStorage` -- lasts until the browser tab is closed. No re-entry needed during a session.
- **Scope:** Client-side only. This is a casual access barrier, not cryptographic security. The PIN is visible in the source code.

### Changing the PIN

Edit the `CORRECT_PIN` constant in `src/components/PinGate.tsx`:

```typescript
const CORRECT_PIN = '1234'  // change this
```

## Common Tasks

### Adding a new preset option
Edit `PRESETS` in `src/hooks/usePromptBuilder.ts`. Each section key has an array of preset strings.

### Changing the BFL model
Edit `supabase/functions/generate-image/index.ts`, change the endpoint from `/v1/flux-2-klein-9b` to `/v1/flux-2-klein-4b` (faster, lower quality) and redeploy: `npx supabase functions deploy generate-image`.

### Changing image dimensions
Update the `width`/`height` values in the `handleGenerate` callback in `src/hooks/usePromptBuilder.ts`.

### Viewing Edge Function logs
```bash
npx supabase functions logs generate-image
```
Or check the Supabase Dashboard > Edge Functions > generate-image > Logs.
