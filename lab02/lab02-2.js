const http = require('http');
const host = '127.0.0.1';
const port = 5000;
const fs = require('fs');

const server = http.createServer((request,response)=>
{
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    response.statusCode = 200;
    response.setHeader('Content-Type','text/plain');
    if (request.method === "GET" && request.url === "/png") {handleGET(response, request);}
    else {response.statusCode = 405; response.end(`Method not allowed.`)}
})

const handleGET = (response, request) => {
    const filePath = __dirname + '\\picture.png';
    console.log(filePath);
    fs.readFile(filePath, (err, data) => {
        if (err) {
            response.statusCode = 404;
            response.end('File not found');
            return;
        }

        response.statusCode = 200;
        response.setHeader('Content-Type', 'image/png');
        response.end(data);
    });


}

server.listen(port,host, () => console.log(`Server listening on ${host + ':' + port}`));