# Letshego DAS Condolence Card

A responsive React + TypeScript condolence-card website for Isaiah Onyango, designed for deployment on Vercel.

## 1. Run locally

```bash
npm install
npm run dev
```

The page renders in preview mode until Supabase is configured. In preview mode, the two existing notes (Peter N. Kiriro and Kelvin Waweru) are displayed, but the form will not claim to save submissions.

## 2. Connect Supabase

1. Create a Supabase project.
2. Open **SQL Editor** in the Supabase dashboard.
3. Run the complete contents of `supabase/schema.sql`.
4. Open **Project Settings → API** and copy the Project URL and anon/public key.
5. Copy `.env.example` to `.env.local`.
6. Set:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
7. Restart the local dev server.

The public form inserts unapproved messages. Only approved messages are readable publicly. Review submissions in Supabase **Table Editor → condolence_messages**, then set `approved` to `true` for messages you wish to publish. Do not expose a Supabase service-role key in the frontend.

## 3. Deploy to Vercel

1. Push this project to a private or public GitHub repository.
2. Sign in to Vercel and choose **Add New → Project**.
3. Import the repository.
4. Vercel should detect Vite automatically. Build command: `npm run build`; output directory: `dist`.
5. In Vercel Project Settings → Environment Variables, add the same two `VITE_` Supabase values.
6. Deploy. After deployment, use the generated Vercel URL as the single link to share with colleagues.

## 4. Brand assets

The app currently uses a typographic “L” brand mark rather than an unverified logo file. To use an approved official Letshego logo, add the supplied authorised logo asset to `public/` and replace the typographic mark in `src/App.tsx` with an image. Do not use a scraped or altered logo.

## 5. Notes

- The page includes the initial messages from Peter N. Kiriro and Kelvin Waweru as supplied.
- The second example message from the earlier draft is not treated as a real submission.
- The date/deadline shown is Friday, 8 January 2027.
- The “Print card” control opens the browser print dialog; choose “Save as PDF” to create a PDF.
- The site does not contain an admin dashboard. Message moderation is done through the secured Supabase dashboard.
- The public form is intentionally not protected by a CAPTCHA or rate-limit function in this starter. Before sharing widely, consider enabling Supabase/edge-function rate limiting or adding a CAPTCHA to reduce spam.
