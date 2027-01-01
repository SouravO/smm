#!/bin/zsh -l
# Double-click to start the app on this computer and open it. Close the window to stop it.
# Port 3000 is fixed: Facebook login returns there.
cd "$(dirname "$0")/frontend" || exit 1
url=http://localhost:3000
if curl -s -o /dev/null --max-time 20 $url/login; then open $url; exit; fi
[ -d node_modules ] || npm install || exit 1
(for i in {1..60}; do curl -s -o /dev/null --max-time 20 $url/login && { open $url; break; }; sleep 1; done) &
npm run dev -- -p 3000
