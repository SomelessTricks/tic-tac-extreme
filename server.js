// Tic Tac Extreme - Online Server
// Run with: node server.js

const { WebSocketServer } = require("ws");
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;

const httpServer = http.createServer((req, res) => {
  if (req.url === "/" || req.url === "/index.html") {
    const filePath = path.join(__dirname, "tic-tac-extreme.html");
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end("tic-tac-extreme.html not found.");
        return;
      }
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(data);
    });
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
});

const wss = new WebSocketServer({ server: httpServer });
const rooms = {};

function generateCode() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function send(ws, data) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(data));
  }
}

wss.on("connection", (ws) => {
  ws.roomCode = null;
  ws.role = null;

  ws.on("message", (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    if (msg.type === "create") {
      let code;
      do { code = generateCode(); } while (rooms[code]);
      rooms[code] = { host: ws, guest: null };
      ws.roomCode = code;
      ws.role = "host";
      send(ws, { type: "created", code });
    }

    else if (msg.type === "join") {
      const code = msg.code;
      const room = rooms[code];
      if (!room) { send(ws, { type: "error", message: "Room not found." }); return; }
      if (room.guest) { send(ws, { type: "error", message: "Room is full." }); return; }
      room.guest = ws;
      ws.roomCode = code;
      ws.role = "guest";
      send(ws, { type: "joined", code });
      send(room.host, { type: "opponent_joined" });
    }

    else if (msg.type === "move") {
      const room = rooms[ws.roomCode];
      if (!room) return;
      const opponent = ws.role === "host" ? room.guest : room.host;
      send(opponent, { type: "move", index: msg.index });
    }

    else if (msg.type === "restart") {
      const room = rooms[ws.roomCode];
      if (!room) return;
      const opponent = ws.role === "host" ? room.guest : room.host;
      send(opponent, { type: "restart" });
    }

    else if (msg.type === "chat") {
      const room = rooms[ws.roomCode];
      if (!room) return;
      const opponent = ws.role === "host" ? room.guest : room.host;
      send(opponent, { type: "chat", message: msg.message.slice(0, 100) });
    }
  });

  ws.on("close", () => {
    const code = ws.roomCode;
    if (!code || !rooms[code]) return;
    const room = rooms[code];
    const opponent = ws.role === "host" ? room.guest : room.host;
    send(opponent, { type: "opponent_left" });
    delete rooms[code];
  });
});

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log("========================================");
  console.log("  Tic Tac Extreme Server Running");
  console.log(`  Local:   http://localhost:${PORT}`);
  console.log("========================================");
});
