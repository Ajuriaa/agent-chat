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

# Ejemplo de cómo usar la función
log_message("Programmer", "Feature X is finished, asking the supervisor to check it.")
log_message("Supervisor", "Approved, requiring commiting permission.")