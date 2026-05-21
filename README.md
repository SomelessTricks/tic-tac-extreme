# Tic Tac Extreme 🎮

A feature-rich Tic Tac Toe game with online multiplayer, AI, and timers.

## Files
- `tic-tac-extreme.html` — the game frontend
- `server.js` — the WebSocket server
- `package.json` — Node.js config

## How to Run Locally
```bash
npm install
node server.js
```
Then open http://localhost:3000

## How to Deploy on Railway
1. Push these files to a GitHub repo
2. Go to railway.app and sign in with GitHub
3. Click New Project → Deploy from GitHub repo
4. Select your repo — Railway auto-deploys it!
5. Go to Settings → Networking → Generate Domain
6. Share that URL with friends to play online

## Features
- 🤖 AI with 4 difficulty levels (Easy, Medium, Hard, Impossible)
- 🌐 Online multiplayer (play from anywhere)
- 👥 Local two-player mode
- ⏱ Match timer + turn timer
- 💬 In-game chat (online mode)
- 📳 Vibration feedback (mobile)
- 🎬 Animated intro sequence
