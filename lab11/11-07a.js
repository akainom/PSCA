const RPC = require('rpc-websockets').Client;

const ws = new RPC('ws://localhost:4000');

process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {

    let event = chunk.trim().toUpperCase();
    if (event === "A" || event === "B" || event === "C") {
      console.log(`sent ${event}`);
      ws.notify(event);
    }
});