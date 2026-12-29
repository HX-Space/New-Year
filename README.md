# Alphaa New Year 2027 gifts

An employee enters a name, email and country, the gift box opens, and a card shows their gift. Gifts and results live in one Google Sheet.
Arabic guide: [README.ar.md](README.ar.md)

## 1. Set up the sheet (once)

1. Create a Google Sheet and open **Extensions > Apps Script**.
2. In **Project Settings**, turn on **Show "appsscript.json" manifest file in editor**.
3. Paste `google/Code.gs` and `google/appsscript.json` into the files with the same names. Save.
4. In **Project Settings > Script Properties**, add `SHARED_SECRET` with a long random text (40 characters or more).
5. Run the `setup` function and accept the permissions. Two tabs appear: `Gifts` and `Responses`.
6. Choose **Deploy > New deployment > Web app** with **Execute as: Me** and **Who has access: Anyone**. Copy the address ending in `/exec`.

If **Anyone** is missing, the Google Workspace admin has blocked it. Use another account or ask them to allow it.

## 2. Gifts

`Gifts` has three columns: `Egypt`, `UAE` and `Other` (every other country). Write one gift per row under its column. Edits apply at once, with no redeploy. Keep the column names.

- The choice is random and the same gift can go to several people. There is no stock limit.
- To make a gift more likely, list it on more than one row.
- Each email gets one gift. Coming back shows the same gift.
- To let an email try again, delete its whole row in `Responses`.

## 3. Deploy to Vercel

Import the project and add these **Environment Variables**:

- `SHEET_WEBAPP_URL`: the `/exec` address
- `SHEET_SHARED_SECRET`: the same value as `SHARED_SECRET`

After changing `Code.gs`, use **Deploy > Manage deployments > Edit > New version** so the address stays the same.

## Run it on this computer

Run `npm install`, then copy `.env.example` to `.env.local`. To try it without Google, use `http://127.0.0.1:3528/exec` and `local-mock-only`, then run `npm run mock` and `npm run dev`. The site is at `http://localhost:3527`, Arabic at `/ar`.

Tests: `npm run build`, then `npm test`.

## Artwork

The logo is `public/art/logo-mark.svg`; the word Alphaa is text in `src/components/gift-experience.tsx`. The white logo on the box is part of the picture. To change the pictures, replace the files in `design/layers` and run `node scripts/build-art.mjs`.
