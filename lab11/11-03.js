const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 4000 });

wss.on('connection', (ws) => {
    ws.isAlive = true;
    console.log('client connected. total clients:', wss.clients.size);
    
    ws.on('pong', () => {
        ws.isAlive = true;
    });

    ws.on('close', () => {
        console.log('client disconnected. total clients:', wss.clients.size);
    });
});

let messageCount = 0;

const broadcastInterval = setInterval(() => {
    messageCount++;
    const message = `11-03-server: ${messageCount}`;
    
    wss.clients.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(message);
        }
    });
}, 15000);

const pingInterval = setInterval(() => {
    let aliveClients = 0;
    
    wss.clients.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
            if (ws.isAlive === false) {
                return ws.terminate();
            }

            ws.isAlive = false;
            ws.ping();
            aliveClients++;
        }
    });
    console.log(`[ping check] working connections: ${aliveClients}`);
}, 5000);

wss.on('close', () => {
    clearInterval(broadcastInterval);
    clearInterval(pingInterval);
    console.log('server closed.');
});
