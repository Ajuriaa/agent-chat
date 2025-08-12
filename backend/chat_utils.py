import json
from datetime import datetime

# Función para guardar los mensajes en el archivo de logs
def log_message(agent, message, status="info"):
    log_entry = {
        "timestamp": datetime.now().isoformat(),
        "agent": agent,
        "message": message,
        "status": status
    }
    with open("logs/agent_chat_logs.json", "a") as f:
        json.dump(log_entry, f)
        f.write("\n")
        f.flush()

# Use this function to log messages from agents
# Example: log_message("Programmer", "Task completed successfully")