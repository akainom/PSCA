const http = require('http');
const host = '127.0.0.1';
const port = 8000;
const fs = require('fs');

const server = http.createServer((request,response)=> {
        response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    response.statusCode = 500;
    if (request.method === "GET" && request.url === "/fetch") {
        handleGET(request, response);
    }
    else {
        response.statusCode = 405;
        response.end(`Method not allowed.`)
    }
})

const handleGET = (request, response) => {
    const filePath = __dirname + "\\fetch.html"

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

server.listen(port,host, () => console.log(`Server listening on ${host + ':' + port}`));