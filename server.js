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

function sanitizeName(rawName, fallbackId) {
    if (typeof rawName !== 'string') return `Player-${fallbackId.slice(0, 4)}`;
    const cleaned = rawName.trim().slice(0, 18);
    return cleaned || `Player-${fallbackId.slice(0, 4)}`;
}

function sanitizeColor(rawColor, fallbackColor) {
    if (typeof rawColor === 'number' && Number.isFinite(rawColor)) {
        return Math.max(0, Math.min(0xffffff, Math.floor(rawColor)));
    }
    if (typeof rawColor === 'string') {
        const hex = rawColor.replace('#', '').trim();
        if (/^[0-9a-fA-F]{6}$/.test(hex)) {
            return parseInt(hex, 16);
        }
    }
    return fallbackColor;
}

wss.on('connection', (ws) => {
    const id = Math.random().toString(36).substring(2, 9);
    const defaultColor = colors[Math.floor(Math.random() * colors.length)];

    players[id] = {
        id,
        name: `Player-${id.slice(0, 4)}`,
        x: 0,
        y: 5,
        z: 0,
        ry: 0,
        scale: 1,
        color: defaultColor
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

        if (msg.type === 'profile' && players[id]) {
            players[id].name = sanitizeName(msg.name, id);
            players[id].color = sanitizeColor(msg.color, players[id].color);
            broadcast({
                type: 'profile',
                id,
                name: players[id].name,
                color: players[id].color
            }, ws);
        } else if (msg.type === 'move' && players[id]) {
            players[id].x = msg.x;
            players[id].y = msg.y;
            players[id].z = msg.z;
            players[id].ry = msg.ry;
            if (typeof msg.scale === 'number') players[id].scale = msg.scale;
            broadcast({ type: 'update', player: players[id] }, ws);
        } else if (msg.type === 'troll') {
            broadcast(msg, ws);
        } else if (msg.type === 'chat' && typeof msg.text === 'string' && players[id]) {
            const text = msg.text.trim().slice(0, 140);
            if (text) {
                broadcast({
                    type: 'chat',
                    id,
                    name: players[id].name,
                    color: players[id].color,
                    text
                });
            }
        }
    });

    ws.on('close', () => {
        const leftPlayer = players[id];
        delete players[id];
        broadcast({ type: 'leave', id, name: leftPlayer ? leftPlayer.name : undefined });
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});