# Callora — AI Chatbot & Browser Voice Agent

Callora is a lightweight browser-based AI assistant. Upload PDF/TXT documents, ask questions grounded in those documents using retrieval-augmented generation (RAG), and interact using browser speech input and spoken responses.

## MVP scope

This repository contains a local evaluation MVP: one web page, one in-memory knowledge base, basic document-grounded chat, and browser microphone/speaker interaction. It is not a production call-centre, telephone agent, multi-tenant SaaS, or WhatsApp integration.

## Features

- Single-page responsive chat interface.
- Upload up to 5 text-based PDF/TXT files (maximum 10 MB each).
- Extract document text and split it into chunks (1,000 characters, 150-character overlap).
- Generate OpenAI embeddings.
- Store vectors in a local FAISS index (NumPy cosine-similarity fallback if FAISS is unavailable).
- Retrieve the top 4 document chunks for each question.
- Generate answers grounded in retrieved document context.
- Display source filenames alongside answers.
- Use a fixed fallback when uploaded documents do not contain an answer.
- Keep a short conversation history per browser session.
- Browser Speech Recognition (STT) with editable transcript.
- Browser SpeechSynthesis (TTS) with spoken-response toggle and stop control.
- Clear and rebuild the knowledge base.

## Technology

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python 3.10+ and FastAPI |
| Chat and embeddings | OpenAI API |
| Text splitting | LangChain text splitters |
| Vector search | FAISS / NumPy fallback |
| Speech input | Browser Web Speech API |
| Speech output | Browser SpeechSynthesis API |

## Requirements

- Python 3.10+ (Python 3.11 recommended).
- OpenAI API key with access to the configured chat and embedding models.
- Current Chrome or Edge recommended for microphone speech recognition.

## Run locally

### Windows

1. Run `run_windows.bat` once. It creates a virtual environment, installs requirements, creates `.env` from `.env.example` if needed, and starts the app.
2. Stop the server with Ctrl+C.
3. Add your key to `.env` as `OPENAI_API_KEY=your_real_key`.
4. Run `run_windows.bat` again.
5. Open <http://127.0.0.1:8000>.

### macOS / Linux

1. Run `bash run.sh` once.
2. Stop the server with Ctrl+C.
3. Add your key to `.env` as `OPENAI_API_KEY=your_real_key`.
4. Run `bash run.sh` again.
5. Open <http://127.0.0.1:8000>.

### Manual setup

```bash
python -m venv .venv
# Activate the environment:
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env  # Windows PowerShell: Copy-Item .env.example .env
# Edit .env and set OPENAI_API_KEY
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Interactive API documentation is available at <http://127.0.0.1:8000/docs>.

## Environment configuration

The server reads the following variables from `.env`:

```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
MIN_SIMILARITY=0.22
```

**Keep real credentials private.** The API key is read only by the backend. Never put a real key in frontend JavaScript, source files, screenshots, documentation, or Git commits. The `.env` file is ignored by Git; commit only `.env.example` with the placeholder value. OpenAI API usage charges are separate from development/hosting costs.

## API endpoints

- `GET /` — application interface.
- `GET /api/health` — backend and knowledge-base status.
- `POST /api/upload` — multipart upload; repeat the `files` field to upload multiple PDF/TXT documents.
- `POST /api/chat` — JSON body: `{"message":"...","session_id":"..."}`.
- `DELETE /api/knowledge-base` — clear uploaded documents, vector index, and current in-memory chat sessions.

## QA checklist

| ID | Test | Expected result |
|---|---|---|
| QA-01 | Start using README instructions | App starts |
| QA-02 | Upload a text PDF and TXT file | Files accepted; knowledge base ready |
| QA-03 | Upload unsupported or over-10-MB file | Clear rejection message |
| QA-04 | Ask a question answered in an uploaded document | Relevant answer and source filename |
| QA-05 | Ask a question absent from the documents | Fixed not-found response |
| QA-06 | Ask related follow-up questions | Session context retained |
| QA-07 | Allow microphone and speak | Editable transcript appears |
| QA-08 | Deny microphone / unsupported browser | Useful error; typed chat still works |
| QA-09 | Enable spoken response and stop playback | Speech starts and stop control works |
| QA-10 | Inspect source and repository for API key | No real key is committed or exposed |
| QA-11 | Remove/invalid key and retry | Clear configuration/API error |
| QA-12 | Check desktop and mobile widths | Core controls remain usable |

Run automated helper tests:

```bash
python -m pip install -r requirements.txt
python -m pytest -q
```

## Limitations and security notes

- This is a local MVP. Uploaded documents, vectors, and chat sessions are held in server memory and are cleared when the server restarts.
- Authentication and authorization are not included. Do not expose this app publicly without adding authentication, rate limiting, persistent-storage controls, and deployment hardening.
- Document excerpts and user questions are sent to the OpenAI API for embeddings and answer generation. Do not upload sensitive documents unless that data flow is approved.
- Text-based PDFs are supported. Scanned/image-only PDFs, OCR, and spreadsheets are not included.
- Voice input is browser-based and depends on browser support and microphone permission. Chrome/Edge are recommended.
- Telephone calls, SIP/PSTN, Twilio, WhatsApp calling, real-time streaming voice, call transfers, and interruption/barge-in are not included.
- User accounts, multi-tenancy, billing, subscriptions, production deployment, monitoring, and backups are not included.

## Project structure

```text
callora/
├── .github/workflows/tests.yml
├── app/
│   ├── main.py
│   └── static/
│       ├── app.js
│       ├── index.html
│       └── styles.css
├── tests/test_helpers.py
├── .env.example
├── .gitignore
├── pyproject.toml
├── requirements.txt
├── run.sh
├── run_windows.bat
└── README.md
```

Product name: **Callora**. Proposed domain: **Callora.ai**. Domain registration and DNS setup are separate from this repository.
