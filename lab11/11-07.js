const RPC = require('rpc-websockets').Server;

const rpc = new RPC({
    port: 4000
});

rpc.register('A', () => {
    console.log('notification A');
}).public();

rpc.register('B', () => {
    console.log('notification B');
}).public();

rpc.register('C', () => {
    console.log('notification C');
}).public();

