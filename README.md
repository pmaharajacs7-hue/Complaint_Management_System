# கிராம குறைதீர்ப்பு மையம் (Village Complaint Management System)

Tamil-language website where villagers submit complaints and the village president replies with a written solution and an optional image.

- **Villagers:** login with phone number → upload Aadhaar once → submit complaint (up to 200 words + optional image) → see the president's reply in "தீர்வுகள்".
- **President:** login with phone number + password → see all complaints with the villager's Aadhaar image → reply with text + optional image → set status (நிலுவையில் / நடவடிக்கையில் / தீர்க்கப்பட்டது).

Built with Next.js, Supabase (free database + private image storage) and Vercel (free hosting).

---

## Setup (about 20 minutes, all free)

### 1. Create the Supabase database
1. Go to https://supabase.com, sign up, click **New project** (choose a strong database password; region: Mumbai / South Asia).
2. Open **SQL Editor → New query**, paste the whole content of `supabase/schema.sql`, click **Run**.
   This creates the tables and a **private** image bucket called `uploads`.
3. Open **Project Settings → API** and copy:
   - **Project URL** → `SUPABASE_URL`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret!)

### 2. Run it on your computer
```bash
cp .env.example .env.local     # then fill in the values
npm install
npm run dev                    # open http://localhost:3000
```
`.env.local` values:

| Name | What to put |
|---|---|
| `SUPABASE_URL` | Project URL from step 1 |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key from step 1 |
| `PRESIDENT_PHONE` | President's 10-digit phone number |
| `PRESIDENT_PASSWORD` | A strong password only the president knows |
| `SESSION_SECRET` | Random text, 32+ characters (`openssl rand -hex 32`) |

### 3. Put it online (Vercel)
1. Upload this folder to a GitHub repository (the `.gitignore` already keeps secrets out).
2. Go to https://vercel.com → **Add New → Project** → import the repository.
3. Under **Environment Variables**, add the same five values as above.
4. Click **Deploy**. You get a link like `https://your-village.vercel.app` to share with villagers (you can add a custom domain later).

To change the president's password or phone later: edit the environment variable in Vercel and redeploy.

---

## How it protects data
- Images are stored in a **private** bucket and shown only through links that expire after 1 hour.
- The Aadhaar image is shown **only** on the president's complaint page. Villagers cannot view it again and cannot see anyone else's complaints.
- The database is locked; only the server can read or write it.
- Login cookies are signed and `httpOnly`.

## Known limits (be aware)
- **Phone-number-only login has no OTP.** Anyone who knows a villager's number can log in as them and see that person's complaints and replies (not the Aadhaar image). If this becomes a problem, add SMS OTP (e.g. via MSG91 or Firebase Phone Auth).
- The president's password check has a small delay on wrong tries but no lockout.
- Free tiers: Supabase pauses a project after 7 days of no activity (open the dashboard to wake it, or upgrade); storage is 1 GB, which is thousands of compressed photos.
- Photos are shrunk on the villager's phone before upload (max 1600 px) to save data and storage.

## Project layout
```
supabase/schema.sql          database tables + private bucket
src/app/actions.ts           all server actions (login, upload Aadhaar, complaint, solution)
src/app/user/...             villager pages
src/app/president/...        president pages
src/components/forms.tsx     forms (word counter, validation messages)
src/components/ImageField.tsx  photo picker with compression
src/lib/                     database, session cookies, image storage helpers
```
