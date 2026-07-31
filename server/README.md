# DocuGen AI - Backend

Handles file uploads, AI-generated document content, and PDF export for the
DocuGen AI frontend. This replaces the mocked logic in `src/lib/generateDocument.js`
and `src/lib/exportDoc.js` on the frontend with a real backend.

## Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env` and set `AI_PROVIDER` to `openai` or `gemini`, then fill in the
matching API key. If no key is set, the server still runs and falls back to
a local mock generator (splits input text across sections) so the rest of
the app can be developed/demoed without an API key.

Run it:

```bash
npm start        # normal run
npm run dev       # auto-restarts on file changes
```

Server runs on `http://localhost:5000` by default (`PORT` in `.env`).

## Endpoints

### `GET /api/health`
Quick check that the server is up and which provider is configured.

### `POST /api/generate`
Generates a structured document from either an uploaded file or pasted text.

- `multipart/form-data`: `file` (pdf/docx/txt/md/csv/json, max 20MB) + `type`
- or JSON body: `{ "type": "...", "rawText": "..." }`

`type` must be one of the values in `src/config/docTypes.js` (kept in sync
with the frontend's document types: Meeting Minutes, Project Report, SOP,
Technical Documentation, User Manual).

Returns:
```json
{
  "title": "string",
  "type": "string",
  "sections": [{ "heading": "string", "list": false, "content": "string" }],
  "wordCount": 0,
  "pages": 1,
  "generatedBy": "openai | gemini | mock"
}
```

### `POST /api/export/pdf`
Body: the document object returned by `/api/generate`. Streams back a PDF
file (`Content-Disposition: attachment`).

## How it works

- `src/middleware/upload.js` - Multer config (memory storage, file type/size limits)
- `src/services/fileParser.js` - extracts text from pdf (`pdf-parse`) / docx (`mammoth`) / plain text
- `src/services/aiService.js` - builds the prompt, calls OpenAI or Gemini, falls back to a mock generator if no key is set or the API call fails
- `src/services/pdfService.js` - renders the document to PDF with PDFKit
- `src/config/docTypes.js` - single source of truth for section names per doc type

## Testing

```bash
npm run test:ai    # generates all 5 doc types, checks section structure and content
npm run test:pdf   # generates a real PDF file to test/sample_output.pdf and checks it's valid
```

Both work without an API key (they exercise the mock fallback). To test
against a real provider, set the key in `.env` first.
