const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');

let fileToSend = path.join(__dirname, "download\\download.txt");

const wss = new WebSocket.Server({ port: 4000 });

wss.on('connection', (ws) => {
    console.log('connection');

    ws.on('message', (data) => {
        console.log(`received: ${data.toString()}`);
        
        fs.readFile(fileToSend, (err, fileData) => {
            if (err) {
                console.log('read file error');
                ws.send('server read file error');
                return;
            }
            
            ws.send(fileData);
            console.log('file sent');
        });
    });

    ws.on('close', () => {
        console.log('client disconnected');
    });
});