# Claims Check

Paste a supplement or cosmetics label and marketing copy (or upload a photo/PDF
of the label) and get back a color-coded risk report: which claims are likely
FDA/FTC violations, which need a disclaimer or evidence, and which are fine —
each with the rule it maps to and a suggested compliant rewrite.

This is a **pre-launch gut-check, not legal advice.**

## Stack

- **Next.js (App Router, TypeScript)** — one project, frontend + backend.
- **Groq** (`llama-3.3-70b-versatile` by default) does claim extraction and
  classification, grounded against a curated ruleset per category
  (`src/lib/rules/`) — the model proposes, the ruleset constrains, and every
  flag cites the rule that fired.
- **tesseract.js** OCRs uploaded label images (PNG/JPG/WEBP).
- **pdf-parse** extracts text from PDFs with a text layer. Scanned/image-only
  PDFs aren't OCR'd yet — you'll get a message suggesting you upload the page
  as an image instead.
- A dependency-free **JSON-file store** (`data/history.json`, gitignored) keeps
  a local history of past checks so you can revisit a report later. No native
  modules (which crash on some hosts), no accounts, no auth — this is a
  single-user tool.

The Groq API key lives only on the server (read from the environment) and is
never sent to the browser.

## Setup

```bash
cp .env.example .env.local
# then put your Groq key in .env.local — get one free at https://console.groq.com/keys
npm install
npm run dev
```

Open http://localhost:3000.

## Project layout

```
src/
  app/
    page.tsx            check UI (paste/upload → run → report)
    history/             list + detail pages for past checks
    api/
      categories/         GET  list of product categories
      check/               POST run a check, save it, return the report
      extract/             POST OCR an image or extract text from a PDF
      history/              GET list / DELETE clear all
      history/[id]/          GET one / DELETE one
  lib/
    rules/                 the curated per-category ruleset (the real moat —
                            refine this as you learn from real labels)
    groq.ts                server-only Groq client
    db.ts                   JSON-file history store
    ocr.ts / pdf.ts         text extraction
```

## What's deliberately out of scope (v1)

- Multi-country support — US FDA/FTC only.
- Pixel-level artwork/layout compliance (font sizes, panel placement) — the
  engine checks text presence only, never physical layout.
- OCR for scanned (image-only) PDFs — upload those pages as images instead.
- Accounts, teams, PLM integrations.

## Deploying to Render

This repo ships a `render.yaml` blueprint for a **free** web service.

1. Push this repo to GitHub.
2. In Render: **New → Blueprint**, pick the repo. Render reads `render.yaml`.
3. Set the one secret it asks for — `GROQ_API_KEY` — in the dashboard. (The
   model defaults to `llama-3.3-70b-versatile`; override `GROQ_MODEL` if you
   want.)
4. Deploy. Render builds with `npm ci && npm run build` and serves with
   `npm run start` on the port it provides.

Things to know about the free plan:

- **History is ephemeral.** `data/history.json` lives on the local disk, which
  Render wipes on every deploy and whenever the service sleeps after ~15 min of
  inactivity. The check flow itself is unaffected — only saved history resets.
  To make it durable, move to a paid instance, attach a disk, and set
  `DATA_DIR` to the disk's mount path (the code already honors it).
- **Cold starts.** A sleeping free service takes ~30–60s to wake on the first
  request.
- **OCR is memory-hungry.** Image OCR (tesseract.js) can be tight within the
  free tier's 512 MB. Text paste and PDF text extraction are light; if OCR
  gets killed, that's the constraint to watch.

Node version is pinned via `.node-version` (22.11.0).

## The one risk this is designed around

A false "green" that gets a brand a warning letter is the worst possible
outcome for a tool like this. The ruleset leans cautious (uncertain → higher
risk level), every flag cites its rule so a human can verify it, and the UI
frames this everywhere as an automated pre-review, not legal sign-off.
