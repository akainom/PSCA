const async = require('async');
const rpcWS = require('rpc-websockets').Client;

let ws = new rpcWS('ws://localhost:4000');

ws.on('open', () => {
    console.log('connected');

    const results = [];

    ws.login({login: "user", password: "pass"}).then(() => {
        async.parallel({
            square1: (cb) => {
                ws.call('square', [3])
                    .then(result => cb(null, result))
                    .catch(err => cb(err));
            },
            square2: (cb) => {
                ws.call('square', [5, 4])
                    .then(result => cb(null, result))
                    .catch(err => cb(err));
            },
            mul1: (cb) => {
                ws.call('mul', [3,5,7,9,11,13])
                    .then(result => cb(null, result))
                    .catch(err => cb(err));
            },
            fib: (cb) => {
                ws.call('fib', [7])
                    .then(result => cb(null, result))
                    .catch(err => cb(err));
            },
            mul2: (cb) => {
                ws.call('mul', [2, 4, 6])
                    .then(result => cb(null, result))
                    .catch(err => cb(err));
            }
        }, async (e, r) => {
            if (e) console.log('e =', e);
            else {
                let sum1 = await ws.call('sum', [r.square1, r.square2, r.mul1]);
                
                let finalResult = sum1 + r.fib.reduce((acc, val) => acc + val) * r.mul2;
    
                console.log('Final Result:', finalResult);
            }
            ws.close();
        })
    })
})