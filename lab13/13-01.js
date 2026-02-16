const net = require('net');

let host = '127.0.0.1';
let port = 40000;

net.createServer((socket)=>
{
    console.log('server started, port:' + port);

    socket.on('data',(data)=>
    {
        console.log(`from ${socket.remoteAddress}: ${data}`);
        socket.write(`ECHO ${data}`);
    });
}).listen(port,host);