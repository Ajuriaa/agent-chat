from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json
from datetime import datetime

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5555", "http://127.0.0.1:5555"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request model for message sending
class MessageRequest(BaseModel):
    agent: str
    message: str

# Ruta para obtener los logs del chat
@app.get("/logs")
async def get_logs():
    import os
    log_file = os.path.join(os.path.dirname(os.path.dirname(__file__)), "logs", "agent_chat_logs.json")
    try:
        with open(log_file, "r") as f:
            logs = [json.loads(line) for line in f if line.strip()]
        return {"logs": logs}
    except FileNotFoundError:
        return {"logs": []}

# Ruta para enviar un mensaje entre agentes
@app.post("/send_message")
async def send_message(request: MessageRequest):
    import os
    log_file = os.path.join(os.path.dirname(os.path.dirname(__file__)), "logs", "agent_chat_logs.json")
    
    log_entry = {
        "timestamp": datetime.now().isoformat(),
        "agent": request.agent,
        "message": request.message,
        "status": "info"
    }
    # Guardamos el mensaje en el log
    with open(log_file, "a") as f:
        json.dump(log_entry, f)
        f.write("\n")
        f.flush()
    return {"status": "Message logged successfully!"}
