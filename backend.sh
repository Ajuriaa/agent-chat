#!/bin/bash

# Navigate to backend directory
cd "$(dirname "$0")/backend"

# Activate virtual environment if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi

# Run the FastAPI server
uvicorn app:app --host 0.0.0.0 --port 8000 --reload