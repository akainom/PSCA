const WebSocket = require('ws');

const clientName = process.argv[2]; 

if (!clientName) { console.log('usage: 11-04a.js <name>'); process.exit(0);}
const ws = new WebSocket('ws://localhost:4000');

ws.on('open', () => {
    console.log(`client ${clientName} connected to server`);

    const clientMessage = {
        client: clientName,
        timestamp: Date.now()
    };

    ws.send(JSON.stringify(clientMessage));
    console.log(`client ${clientName} sent:`, JSON.stringify(clientMessage));
});

ws.on('message', (data) => {
    console.log(`client ${clientName} received: ${data.toString()}`);
});

ws.on('error', (err) => {
    console.log(`client ${clientName} error: ${err.message}`);
});