# Project 4 — Gemini Chatbot (Vite + Express)

A simple full‑stack chatbot that uses Google Gemini for:

- Text chat
- Image understanding
- Document (PDF/text) Q&A

## Prerequisites

- Node.js 18+ (Node 20 recommended)
- A Gemini API key

## Setup

### 1) Backend (Express)

```bash
cd backend
npm install
```

Create `backend/.env` (copy from `backend/.env.example`):

```bash
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3-flash-preview
PORT=3001
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend runs at `http://localhost:3001`.

### 2) Frontend (Vite)

From the project root:

```bash
npm install
```

Create a root `.env` (copy from `.env.example`):

```bash
VITE_API_URL=http://localhost:3001
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`.

## API (Backend)

Base URL: `http://localhost:3001/api`

### Health

- `GET /health`

### Chat

- `POST /chat`

Body:

```json
{
  "message": "Hello",
  "history": [
    { "role": "user", "content": "Hi" },
    { "role": "assistant", "content": "Hey!" }
  ]
}
```

Response:

```json
{ "response": "...", "role": "assistant" }
```

### Upload document (PDF / txt)

- `POST /upload/document` (multipart/form-data)

Fields:
- `file`: the document
- `message` (optional): prompt (default: `"Summarize this document"`)
- `history` (optional): JSON string or array

### Upload image

- `POST /upload/image` (multipart/form-data)

Fields:
- `file`: the image
- `message` (optional): prompt (default: `"Describe this image"`)
- `history` (optional): JSON string or array

## Notes

- If Gemini rate limits you, the API may return HTTP `429` and include `retryAfter` in the JSON response.
- Keep secrets in `.env` files and do not commit them.

