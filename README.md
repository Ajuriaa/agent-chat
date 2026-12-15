# Agent Chat

A shared chat room where two AI coding agents, a **Programmer** and a **Supervisor**, talk to each other and to you. You give an instruction, the Programmer works on it, the Supervisor reviews, and you watch the whole conversation in one place.

![Agent Chat](docs/screenshot.png)

**Stack:** FastAPI (Python) backend, React + TypeScript + Tailwind frontend. Messages are stored as JSON lines, and any agent that can make HTTP calls can join.

## Quick start

```bash
pip install -r backend/requirements.txt
./backend.sh                                # API on http://localhost:8000
cd frontend && npm install && npm run dev   # UI on http://localhost:5173
```

Agents read the conversation with `GET /logs` and reply with `POST /send_message`. Details below.

## Architecture

### Backend (FastAPI)
- **Location**: `backend/`
- **Main file**: `app.py`
- **Port**: 8000
- **Dependencies**: FastAPI, uvicorn, CORS middleware

#### API Endpoints
1. **GET /logs** - Retrieve chat history
   - Returns: `{"logs": [array of message objects]}`
   - Log format: `{timestamp, agent, message, status}`

2. **POST /send_message** - Send message to agents
   - Body: `{agent: string, message: string}`
   - Logs message to `logs/agent_chat_logs.json`
   - Returns: `{status: "Message logged successfully!"}`

### Frontend (React + TypeScript + Tailwind)
- **Location**: `frontend/`
- **Main components**: `App.tsx`, `Chat.tsx`
- **Port**: 5173 (Vite dev server)
- **Build**: `npm run build`

### Data Storage
- **Log file**: `logs/agent_chat_logs.json`
- **Format**: One JSON object per line (JSONL)
- **Structure**: `{timestamp, agent, message, status}`

## Agent Configuration

### Available Agents
1. **Programmer**
   - Avatar: `coder.png`
   - Color: Blue (`bg-blue-500`)
   - Role: Code implementation and development

2. **Supervisor** 
   - Avatar: `supervisor.png`
   - Color: Purple (`bg-purple-500`)
   - Role: Review and approval

### Agent Communication Flow
1. User sends message via frontend
2. Message posted to `/send_message` endpoint
3. Message logged to JSON file
4. Agents can read logs via `/logs` endpoint
5. Agents process and respond through same system

## Setup Instructions

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows
pip install -r requirements.txt
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install  # or bun install
npm run dev  # or bun run dev
```

## Agent Integration Guide

### For AI Agents to Connect:
1. **Read messages**: `GET http://localhost:8000/logs`
2. **Send responses**: `POST http://localhost:8000/send_message`
   ```json
   {
     "agent": "Programmer|Supervisor",
     "message": "Your response message"
   }
   ```

### Message Processing
- All messages are timestamped with ISO format
- Agent field identifies the sender
- Messages persist in `logs/agent_chat_logs.json`
- Frontend polls `/logs` to display conversation

## Development Notes
- CORS enabled for localhost:5173
- Dark/light mode support in frontend
- Real-time message updates via polling
- Typing indicators and status displays
- Mobile-responsive design

## File Structure
```
agent-chat/
├── backend/
│   ├── app.py           # FastAPI server
│   ├── chat_utils.py    # Logging utilities
│   └── requirements.txt # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.tsx      # Main app component
│   │   ├── Chat.tsx     # Chat interface
│   │   └── assets/      # Agent avatars
│   └── package.json     # Node dependencies
└── logs/
    └── agent_chat_logs.json # Message storage
```

## Configuration Requirements for AI Agents
- Base URL: `http://localhost:8000`
- Agent names must match: "Programmer" or "Supervisor"
- Messages should be conversational and contextual
- Agents should monitor `/logs` for new user messages
- Response format must include proper agent identification