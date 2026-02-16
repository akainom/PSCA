const RPC = require('rpc-websockets').Client;

const ws = new RPC('ws://localhost:4000');

async function callrpc(method, params) {
    try {
        const result = await ws.call(method, params);
        console.log(`${method}\\${params}: ${result}`);
        return result;
    } catch (err) {
        console.log(`${method} error:`, err.message || err);
        return null;
    }
}

ws.on('open', async () => {
    console.log('connected');
        console.log(`auth result: ${await ws.login({login:'user', password:'pass'})}`);

        await callrpc('square', [3]);
        await callrpc('square', [5, 4]);
        
        await callrpc('sum', [2]);
        await callrpc('sum', [2, 4, 6, 8, 10]);
        
        await callrpc('mul', [3]);
        await callrpc('mul', [3, 5, 7, 9, 11, 13]);
        
        await callrpc('fib', [1]);
        await callrpc('fib', [2]);
        await callrpc('fib', [7]);
        
        await callrpc('fact', [0]);
        await callrpc('fact', [5]);
        await callrpc('fact', [10]);

        ws.close();
});

ws.on('error', (error) => {
    console.error('Connection error:', error);
});

ws.on('close', () => {
    console.log('Disconnected from server');
});