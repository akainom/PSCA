const RPC = require('rpc-websockets').Client

const client = new RPC('ws://localhost:3000')

client.on('open', () => {
    client.subscribe('notification')
})

client.on('notification', (msg) => {
    msg.ts = new Date(msg.ts);
    console.log('notification:', msg)
})
