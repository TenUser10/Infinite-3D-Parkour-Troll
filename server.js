const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const players = new Map();

wss.on('connection', (ws) => {
    const id = Math.random().toString(36).substring(2, 9);
    const color = Math.floor(Math.random() * 0xffffff);
    players.set(id, { id, x: 0, y: 5, z: 0, ry: 0, color });

    ws.send(JSON.stringify({
        type: 'init',
        id,
        players: Object.fromEntries(players)
    }));

    broadcast({ type: 'join', player: players.get(id) }, ws);

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            if (data.type === 'move' && players.has(id)) {
                const p = players.get(id);
                p.x = data.x;
                p.y = data.y;
                p.z = data.z;
                p.ry = data.ry;
                broadcast({ type: 'update', player: p }, ws);
            } else if (data.type === 'troll') {
                broadcast({ ...data, sender: id }, ws);
            }
        } catch (e) {}
    });

    ws.on('close', () => {
        players.delete(id);
        broadcast({ type: 'leave', id });
    });
});

function broadcast(data, excludeWs = null) {
    const msg = JSON.stringify(data);
    wss.clients.forEach((client) => {
        if (client !== excludeWs && client.readyState === WebSocket.OPEN) {
            client.send(msg);
        }
    });
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});