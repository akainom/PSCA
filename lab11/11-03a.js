const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:4000');

ws.on('open', () => {
    console.log(`client ${process.pid} connected to server`);
});

ws.on('message', (data) => {
    console.log(`client ${process.pid} received: ${data.toString()}`);
});

ws.on('close', () => {
    console.log(`client ${process.pid} disconnected`);
});

ws.on('error', (err) => {
    console.log(`client ${process.pid} error: ${err.message}`);
});