#!/bin/bash

# Navigate to script directory
cd "$(dirname "$0")"

echo "Starting Flask backend on port 5001 (for local development)..."

# Start Flask backend in the background on port 5001 to avoid macOS service on 5000
PORT=5001 python3 server.py &
FLASK_PID=$!

sleep 1

echo "Flask started (PID: $FLASK_PID)."
echo "Open the project in VS Code and use Live Server to view the frontend, or open index.html directly in your browser."
echo "Frontend will probe ports 5000 and 5001 automatically."
echo "To stop the backend: kill $FLASK_PID"

# Keep the script running so the background process PID remains known to the user
wait $FLASK_PID
