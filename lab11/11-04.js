const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 4000 });
let messageCounter = 0;

wss.on('connection', (ws) => {
    console.log('client connected');

    ws.on('message', (data) => {
        try {
            const clientMessage = JSON.parse(data.toString());
            
            if (clientMessage.client && clientMessage.timestamp) {
                messageCounter++;
                const serverMessage = {
                    server: messageCounter,
                    client: clientMessage.client,
                    timestamp: clientMessage.timestamp
                };
                
                ws.send(JSON.stringify(serverMessage));
                console.log(`Sent response ${messageCounter} to: ${clientMessage.client}`);
            } else {
                ws.send(JSON.stringify({ error: "Invalid JSON format" }));
            }
        } catch (e) {
            console.error('error processing message:', e.message);
        }
    });

    ws.on('close', () => {
        console.log('client disconnected');
    });
});