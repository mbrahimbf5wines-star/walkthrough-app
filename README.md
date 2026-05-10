# Walkthrough

Mobile-first property inspection app for field staff. Replaces CompanyCam for on-site walkthroughs — inspectors fill out room-by-room condition reports and submit them as formatted email reports.

## Features

- PIN-protected access (default: `2569`)
- 15 pre-loaded rooms per inspection
- Room status: Good / Needs Attention / Urgent / N/A
- Notes + photo upload per room (photos stored in Vercel Blob)
- Draft save to localStorage; resume anytime
- Summary view with issues highlighted at top
- HTML email report via Resend

## Stack

- Next.js 16 (App Router, TypeScript)
- Tailwind CSS v4
- Vercel Blob (photo storage)
- Resend (email delivery)

## Local Development

### 1. Install dependencies

```bash
npm install
```

### 2. Set environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in:
- `RESEND_API_KEY` — from resend.com/api-keys
- `BLOB_READ_WRITE_TOKEN` — from Vercel dashboard (Blob storage)
- `AUTH_PIN` — default is `2569`

### 3. Run the dev server

```bash
npm run dev
```

Open http://localhost:3000 — you'll be prompted for the PIN.

**Note:** Photo uploads require `BLOB_READ_WRITE_TOKEN` to be set. Without it, photos are stored as local object URLs (visible in-session only). All other features work without env vars.

## Deploy to Vercel

### 1. Push to GitHub

```bash
git add .
git commit -m "Initial commit"
git push
```

### 2. Import in Vercel

1. Go to vercel.com/new
2. Import your GitHub repo
3. Framework preset: **Next.js** (auto-detected)
4. Click **Deploy**

### 3. Add environment variables

In your Vercel project settings -> **Environment Variables**:

| Name | Value |
|------|-------|
| `RESEND_API_KEY` | Your Resend API key |
| `BLOB_READ_WRITE_TOKEN` | Auto-set when you add Blob storage |
| `AUTH_PIN` | `2569` (or your chosen PIN) |

### 4. Add Vercel Blob storage

In your Vercel project -> **Storage** tab -> **Create Database** -> **Blob**.
The `BLOB_READ_WRITE_TOKEN` will be automatically added to your project environment.

### 5. Configure Resend sender (optional)

By default, emails send from `onboarding@resend.dev` (works for testing).
To send from your own domain, verify it in Resend and update the `from` field in `app/api/submit/route.ts`.

## App Flow

1. **Login** — enter 4-digit PIN (default: 2569)
2. **Home** — start a new walkthrough or resume a draft
3. **Setup** — enter property address and inspector name
4. **Inspection** — tap each room to expand, set status, add notes and photos
5. **Summary** — review all rooms (urgent/attention rooms highlighted first)
6. **Submit** — sends formatted HTML email, marks walkthrough as Submitted

## PIN

Default PIN: **2569**

To change it, set the `AUTH_PIN` environment variable. The PIN is validated server-side — changing it requires a redeploy.
