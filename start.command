#!/bin/bash
# Serves the site on http://localhost:8765 so Camp Radio (YouTube) can play. Close this window to stop.
cd "$(dirname "$0")"
(sleep 1; open "http://localhost:8765/") &
python3 -m http.server 8765
