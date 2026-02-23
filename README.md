<p align="center">
  <img src="https://img.shields.io/badge/Voxa-AI%20Audio%20Intelligence-06b6d4?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTEyIDJhMyAzIDAgMCAwLTMgM3Y3YTMgMyAwIDAgMCA2IDBWNWEzIDMgMCAwIDAtMy0zWiIvPjxwYXRoIGQ9Ik0xOSAxMGE3IDcgMCAwIDEtMTQgMCIvPjxsaW5lIHgxPSIxMiIgeDI9IjEyIiB5MT0iMTkiIHkyPSIyMiIvPjxsaW5lIHgxPSI4IiB4Mj0iMTYiIHkxPSIyMiIgeTI9IjIyIi8+PC9zdmc+" alt="Voxa" />
</p>

<h1 align="center">Voxa — AI-Powered Audio Intelligence</h1>

<p align="center">
  <em>Upload audio recordings  →  Get instant AI transcriptions  →  Chat with your content  →  Export professional reports</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Python-3.12+-3776AB?logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/PostgreSQL-15+-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/NVIDIA-NIM%20%2B%20Riva-76B900?logo=nvidia&logoColor=white" alt="NVIDIA" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
</p>

---

## 📌 Overview

**Voxa** is a full-stack AI audio intelligence platform that transforms audio recordings into searchable, analyzable knowledge. Upload any audio file, and Voxa will transcribe it using NVIDIA Riva's Whisper model, generate AI-powered summaries and insights, and let you have a contextual conversation about the content using a RAG (Retrieval-Augmented Generation) chat system.

## ✨ Features

| Feature                     | Description                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------------- |
| 🎙️ **Audio Transcription**  | Upload MP3, WAV, or other audio files — automatically transcribed via NVIDIA Riva Whisper ASR |
| 🧠 **AI Insights**          | Auto-generated summaries and topic tags powered by NVIDIA NIM                                 |
| 💬 **Context-Aware Chat**   | Ask questions about your recordings — RAG-powered responses with transcript context           |
| 📄 **PDF Export**           | Export professional PDF reports with title, summary, tags, and full transcript                |
| 🔍 **Search & Filter**      | Real-time search by title, filter by status, sort by date or name                             |
| 🗑️ **Recording Management** | Create, view, and delete recordings with cascade data cleanup                                 |
| 🔐 **Authentication**       | JWT-based auth with secure login/register                                                     |
| 🌙 **Premium Dark UI**      | Glassmorphism design, framer-motion animations, fully responsive                              |
| ✍️ **Markdown Chat**        | AI responses render with full markdown support (code blocks, lists, tables)                   |

## 🏗️ Architecture

```
voxa-app/
├── backend/                  # FastAPI + Python
│   ├── app/
│   │   ├── api/
│   │   │   ├── routers/
│   │   │   │   ├── ai.py         # Transcription & insight generation
│   │   │   │   ├── auth.py       # JWT authentication
│   │   │   │   ├── chat.py       # RAG chat system
│   │   │   │   ├── insights.py   # Audio insights CRUD
│   │   │   │   ├── recordings.py # Recording management
│   │   │   │   └── users.py      # User profile
│   │   │   └── deps.py           # Dependency injection
│   │   ├── models/               # SQLModel database models
│   │   ├── config.py             # App configuration
│   │   ├── database.py           # Async PostgreSQL setup
│   │   └── main.py               # FastAPI app entry point
│   ├── requirements.txt
│   └── .env                      # Environment variables
│
├── frontend/                 # Next.js 16 + React 19
│   ├── app/
│   │   ├── (auth)/               # Login & Register pages
│   │   └── (dashboard)/
│   │       ├── dashboard/        # Main dashboard
│   │       ├── recordings/       # Recordings list with search/filter
│   │       ├── recording/[id]/   # Recording detail + transcript + chat
│   │       └── settings/         # User settings
│   ├── components/
│   │   ├── chat/                 # RecordingChat component
│   │   ├── layout/               # Sidebar, AppShell
│   │   ├── recordings/           # TranscriptView
│   │   └── ui/                   # GlassCard, AudioPlayer, etc.
│   ├── lib/
│   │   ├── api.ts                # API client functions
│   │   └── mock-data.ts          # Fallback mock data
│   └── package.json
└── README.md
```

## 🛠️ Tech Stack

### Frontend

- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI:** React 19 + Tailwind CSS 4
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Markdown:** react-markdown + remark-gfm
- **PDF:** jsPDF
- **Typography:** @tailwindcss/typography

### Backend

- **Framework:** FastAPI (async)
- **ORM:** SQLModel + SQLAlchemy 2.0 (async)
- **Database:** PostgreSQL + asyncpg
- **Auth:** JWT (python-jose + passlib/bcrypt)
- **AI/ML:**
  - NVIDIA Riva — Whisper ASR for audio transcription
  - NVIDIA NIM — LLM for insights & chat (via Agno framework)
- **Audio Processing:** imageio-ffmpeg (FFmpeg subprocess)

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+
- **Python** 3.12+
- **PostgreSQL** 15+
- **NVIDIA API Key** (for AI features)

### 1. Clone the Repository

```bash
git clone https://github.com/ikhwanand/voxa-app.git
cd voxa-app
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
.\venv\Scripts\activate
# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env with your credentials (see Environment Variables below)

# Start the server
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`.

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Start dev server
npm run dev
```

The app will be available at `http://localhost:3000`.

### 4. Database Setup

Make sure PostgreSQL is running, then create the database:

```sql
CREATE DATABASE voxa;
```

The tables are auto-created on first server start via SQLModel.

## 🔑 Environment Variables

### Backend (`backend/.env`)

| Variable                 | Description                   | Example                                                      |
| ------------------------ | ----------------------------- | ------------------------------------------------------------ |
| `DATABASE_URL`           | PostgreSQL connection string  | `postgresql+asyncpg://postgres:postgres@localhost:5432/voxa` |
| `SECRET_KEY`             | JWT signing secret            | `your-super-secret-key`                                      |
| `NVIDIA_API_KEY`         | NVIDIA NIM API key (for LLM)  | `nvapi-...`                                                  |
| `NVIDIA_WHISPER_API_KEY` | NVIDIA Riva API key (for ASR) | `nvapi-...`                                                  |

### Frontend (`frontend/.env.local`)

| Variable              | Description          | Example                 |
| --------------------- | -------------------- | ----------------------- |
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:8000` |

## 📡 API Endpoints

| Method   | Endpoint                             | Description                     |
| -------- | ------------------------------------ | ------------------------------- |
| `POST`   | `/api/v1/auth/register`              | Register a new user             |
| `POST`   | `/api/v1/auth/login`                 | Login and get JWT token         |
| `GET`    | `/api/v1/auth/me`                    | Get current user profile        |
| `GET`    | `/api/v1/recordings/`                | List all recordings             |
| `POST`   | `/api/v1/recordings/`                | Create a new recording          |
| `GET`    | `/api/v1/recordings/{id}`            | Get recording details           |
| `DELETE` | `/api/v1/recordings/{id}`            | Delete recording + related data |
| `GET`    | `/api/v1/recordings/{id}/transcript` | Get transcript segments         |
| `POST`   | `/api/v1/ai/transcribe`              | Upload & transcribe audio       |
| `POST`   | `/api/v1/ai/generate-insights/{id}`  | Generate AI insights            |
| `GET`    | `/api/v1/insights/recording/{id}`    | Get insights for recording      |
| `GET`    | `/api/v1/chat/{id}/messages`         | Get chat history                |
| `POST`   | `/api/v1/chat/{id}/messages`         | Send message & get AI response  |
| `DELETE` | `/api/v1/chat/{id}/clear`            | Clear chat history              |

## 📸 Screenshots

> Coming soon — Run the app locally to see the full UI!

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with ❤️ using <strong>Next.js</strong>, <strong>FastAPI</strong>, and <strong>NVIDIA AI</strong>
</p>
