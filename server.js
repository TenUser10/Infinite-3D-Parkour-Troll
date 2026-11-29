const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname, 'public')));

const players = {};
const colors = [0xff4d4d, 0x4dff88, 0x4da6ff, 0xffd24d, 0xd24dff, 0xff884d, 0x00ffff];

function broadcast(data, exceptWs = null) {
    const raw = JSON.stringify(data);
    wss.clients.forEach(client => {
        if (client !== exceptWs && client.readyState === WebSocket.OPEN) {
            client.send(raw);
        }
    });
}

wss.on('connection', (ws) => {
    const id = Math.random().toString(36).substring(2, 9);
    const color = colors[Math.floor(Math.random() * colors.length)];

    players[id] = {
        id,
        x: 0,
        y: 5,
        z: 0,
        ry: 0,
        scale: 1,
        color
    };

    ws.send(JSON.stringify({ type: 'init', id, players }));
    broadcast({ type: 'join', player: players[id] }, ws);

    ws.on('message', (message) => {
        let msg;
        try {
            msg = JSON.parse(message);
        } catch {
            return;
        }

        if (msg.type === 'move' && players[id]) {
            players[id].x = msg.x;
            players[id].y = msg.y;
            players[id].z = msg.z;
            players[id].ry = msg.ry;
            if (typeof msg.scale === 'number') players[id].scale = msg.scale;
            broadcast({ type: 'update', player: players[id] }, ws);
        } else if (msg.type === 'troll') {
            broadcast(msg, ws);
        } else if (msg.type === 'chat' && typeof msg.text === 'string') {
            const text = msg.text.trim().slice(0, 140);
            if (text) {
                broadcast({
                    type: 'chat',
                    id,
                    color,
                    text
                });
            }
        }
    });

    ws.on('close', () => {
        delete players[id];
        broadcast({ type: 'leave', id });
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});