const http = require('http');
const host = '127.0.0.1';
const port = 5000;
const fs = require('fs');

const server = http.createServer((request,response)=>
{
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    response.statusCode = 500;
    if (request.method === "GET" && request.url === "/xmlhttprequest") {handleXmlHttp(response, request)}
    else if (request.method === "GET" && request.url === "/api/name") {handleGET(response, request);}
    else {response.statusCode = 405; response.end(`Method not allowed.`)}
})

const handleXmlHttp = (response, request) => {
    const filePath = __dirname + '\\xmlhttp.html';
        console.log(filePath);
        fs.readFile(filePath, (err, data) => {
            if (err) {
                response.statusCode = 404;
                response.end('File not found');
                return;
            }
    
            response.statusCode = 200;
            response.setHeader('Content-Type', 'text/html');
            response.end(data);
        });
}

const handleGET = (response, request) => {
    const text = 'Paskin Vladislav';

    response.setHeader('Content-Type', 'text/plain');
    response.statusCode = 200;
    response.end(text);
}

server.listen(port,host, () => console.log(`Server listening on ${host + ':' + port}`));