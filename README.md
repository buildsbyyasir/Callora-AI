# Callora — AI Knowledge & Voice Assistant

Callora is a browser-based AI assistant that answers questions from uploaded PDF/TXT documents using retrieval-augmented generation (RAG). Users can type questions or speak through their browser microphone, then hear answers read aloud.

> **MVP scope:** one simple web page, one in-memory knowledge base, basic RAG chat, and browser microphone/speaker interaction. This is not a production call-centre agent, telephony system, or multi-tenant SaaS product.

## Features

- Responsive single-page chat interface.
- Upload up to five text-based PDF/TXT files, maximum 10 MB per file.
- Extract document text and split it into chunks (1,000 characters with 150-character overlap).
- Generate OpenAI embeddings and store vectors in a local FAISS index (with a NumPy fallback).
- Retrieve the top four relevant chunks for each question.
- Generate document-grounded answers using the OpenAI API.
- Show the source filenames used for answers when available.
- Return a clear fallback when uploaded documents do not contain an answer.
- Keep conversation history for the current browser session.
- Browser Speech Recognition (STT), with an editable transcript before sending.
- Browser SpeechSynthesis (TTS), including spoken-response toggle and stop control.
- Clear and rebuild the knowledge base.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python 3.10+ and FastAPI |
| LLM | OpenAI API |
| Embeddings | OpenAI Embeddings API |
| RAG orchestration | LangChain text splitters |
| Vector search | FAISS (NumPy fallback) |
| Speech-to-text | Browser Web Speech API |
| Text-to-speech | Browser SpeechSynthesis API |

## Requirements

- Python 3.10 or newer (Python 3.11 recommended).
- An OpenAI API key with access to the configured chat and embedding models.
- Current Chrome or Edge recommended for browser speech recognition.

## Quick start — Windows

1. Download or clone this repository.
2. Open the project folder.
3. Run `run_windows.bat`.
4. Copy your OpenAI key into the generated `.env` file as `OPENAI_API_KEY`.
5. Restart `run_windows.bat`.
6. Open <http://127.0.0.1:8000> in Chrome or Edge.

## Quick start — macOS / Linux

```bash
chmod +x run.sh
./run.sh
```

The script creates a virtual environment, installs dependencies, copies `.env.example` to `.env` if needed, and starts the server. Add your OpenAI key to `.env`, then restart the script.

## Configuration

The server reads the following environment variables:

```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
MIN_SIMILARITY=0.22
```

The OpenAI key is used only by the backend. Never place a real key in source code, frontend JavaScript, screenshots, documentation, or Git commits. The `.env` file is ignored by Git; only `.env.example` with placeholder values should be committed.

OpenAI API usage charges are separate from hosting or development costs.

## User flow

1. Open the Callora demo page.
2. Upload up to five PDF/TXT files and wait for **Knowledge base ready**.
3. Ask a question by typing or pressing the microphone button.
4. Review/edit the recognized voice transcript, then send it.
5. Callora retrieves relevant document chunks and generates an answer.
6. The UI displays source filenames where available.
7. If spoken responses are enabled, the browser reads the answer aloud.
8. Use **Stop speaking** to stop playback, or **Clear** to replace the knowledge base.

## API endpoints

- `GET /api/health` — service and knowledge-base status.
- `POST /api/upload` — multipart upload; repeat the `files` field for multiple documents.
- `POST /api/chat` — JSON body: `{"message":"...","session_id":"..."}`.
- `DELETE /api/knowledge-base` — clear uploaded files, vector index, and in-memory session history.

Interactive API documentation is available at <http://127.0.0.1:8000/docs> while the server is running.

## QA checklist

| ID | Test | Expected result |
|---|---|---|
| QA-01 | Start using README instructions | App starts without undocumented steps |
| QA-02 | Upload text PDF and TXT | Files accepted; knowledge base ready |
| QA-03 | Upload unsupported or over-10-MB file | Clear rejection message |
| QA-04 | Ask a question answered in a file | Relevant answer and source filename |
| QA-05 | Ask a question absent from files | Not-found fallback; no invented document answer |
| QA-06 | Ask related follow-up questions | Current-session context retained |
| QA-07 | Allow microphone and speak | Editable transcript appears |
| QA-08 | Deny microphone / unsupported browser | Helpful error; typed chat remains available |
| QA-09 | Enable TTS and stop playback | Answer is spoken and stop control works |
| QA-10 | Inspect frontend/repository for key | No real key in frontend or committed files |
| QA-11 | Remove/invalid key and retry | Safe, readable configuration/API error |
| QA-12 | Check desktop and mobile widths | Core controls remain visible and usable |

Run the automated helper tests with:

```bash
python -m pip install -r requirements.txt
python -m pytest -q
```

## Limitations and security notes

- This is a local evaluation MVP. Uploaded documents, vectors, and chat sessions are held in server memory and are cleared when the server restarts.
- No authentication or authorization is included. Do not expose the app publicly without adding authentication, rate limiting, persistent-storage controls, and deployment hardening.
- Document excerpts and user questions are sent to the OpenAI API for embeddings and answer generation. Do not upload sensitive documents unless this data flow is approved.
- Text-based PDFs are supported; scanned/image-only PDFs and OCR are not included.
- Browser voice input depends on browser support and microphone permission. Chrome/Edge are recommended.
- **Voice is browser-only.** Phone calls, SIP/PSTN, Twilio, WhatsApp calling, call transfers, real-time streaming voice, and interruption/barge-in are not included.
- User accounts, multi-tenancy, billing, subscriptions, production deployment, monitoring, and backups are not included.

## Project structure

```text
callora/
├── .github/
│   └── workflows/
│       └── tests.yml
├── app/
│   ├── main.py
│   └── static/
│       ├── app.js
│       ├── index.html
│       └── styles.css
├── tests/
│   └── test_helpers.py
├── .env.example
├── .gitignore
├── pyproject.toml
├── requirements.txt
├── run.sh
├── run_windows.bat
└── README.md
```

## Brand

Product name: **Callora**. Proposed domain: **Callora.ai**. Domain registration and DNS configuration are separate from this source-code repository.
