const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');

let savePath = path.join(__dirname, "clientside\\downloaded_file.txt");

const ws = new WebSocket('ws://localhost:4000');

ws.on('open', () => {
    console.log('connected to server');
    ws.send('give me a file');
});

ws.on('message', (data) => {
    if (typeof data === 'string' || data instanceof String) {
        console.log(`server message: ${data}`);
        return;
    }
    
    fs.writeFile(savePath, data, err => {
        if (err) {
            console.log('write file error');
        } else {
            console.log(`file saved successfully to ${savePath}`);
        }
        ws.close();
    });
});

ws.on('error', (err) => {
    console.log(`WebSocket error: ${err.message}`);
});