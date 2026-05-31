# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Google Apps Script (GAS) scaffold for uploading PDFs/CSVs via a Spreadsheet modal dialog, extracting data with the Gemini API, and saving results to Google Sheets + Drive. Managed locally with [clasp](https://github.com/google/clasp).

## Commands

```bash
npm run clasp:login      # Authenticate with Google (first-time setup)
npm run clasp:push       # Deploy local src/ to Google Apps Script
npm run clasp:pull       # Pull current GAS code back to src/
npm run clasp:open       # Open the script in the browser editor
npm run clasp:status     # Show which files differ between local and GAS
```

There is no local test runner. Testing is done by pushing to GAS and running in the browser/Spreadsheet.

## Script Properties (set in GAS Project Settings → Script Properties)

| Key | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Gemini API key used by `readPdf` |
| `DRIVE_FOLDER_ID` | No | Drive folder ID for saved PDFs; defaults to My Drive root |

## Architecture

All source files live in `src/` and map directly to GAS files after `clasp push`.

### Server-side (GAS)

**`webpage.js`** — Entry points for the Spreadsheet UI:
- `onOpen()` registers the custom menu ("オリジナルメニュー") in the Spreadsheet.
- `showPDFUploaderModal()` / `showcsvUploaderModal()` open modal dialogs using `HtmlService`.
- `include(filename)` is a template helper that injects an HTML file's content inline (used for `Stylesheet.html`).

**`pdf_upload.js`** — The primary file to customize per use case:
- `readPdf(form)` — Sends the uploaded PDF to Gemini API with `OCR_PROMPT` and returns structured JSON `{ documentType, fields[], notes }`. The `fields` array is dynamic (whatever Gemini extracts).
- `saveRecord(form)` — Receives the user-confirmed data as `form.dataJson` (stringified JSON) plus `form.pdf`, saves the PDF to Drive, then appends a row to the active sheet. If the sheet is empty, it writes headers from the `data` object's keys first.

### Client-side (HtmlService)

**`pdf_upload_form.html`** — Modal UI with three steps managed by `showStep(step)`:
1. `select` — File picker
2. `preview` — PDF rendered via pdf.js (CDN: `pdfjs-dist@5.7.284`)
3. `edit` — Editable form built from `readPdf`'s `fields` array; user confirms then saves

Communication with the server uses `google.script.run.withSuccessHandler().withFailureHandler()[fnName](form)`, wrapped in Promises by `runServer(functionName)`.

**`Stylesheet.html`** — Shared CSS, injected into HTML templates via `<?!= include('Stylesheet'); ?>`.

**`csv_upload_form.html`** — Placeholder; CSV upload logic is not yet implemented.

**`appsscript.json`** — GAS manifest. Timezone: `Asia/Tokyo`, runtime: V8, webapp runs as `USER_DEPLOYING` with access `MYSELF`.

## Customizing for a New Document Type

This is a scaffold — the intended workflow is to adapt `pdf_upload.js` per use case:

1. **`OCR_PROMPT`** — Describe which fields Gemini should extract (e.g., 納品日, 商品名, 数量, 金額).
2. **`readPdf` → `responseSchema`** — Optionally constrain the schema to fixed fields instead of a generic array.
3. **`saveRecord` → `data` object** — Map `fieldValues['項目名']` keys to the spreadsheet columns you want.

The front-end (`pdf_upload_form.html`) auto-renders whatever `fields` the server returns, so it typically needs no changes when only the extraction logic changes.
