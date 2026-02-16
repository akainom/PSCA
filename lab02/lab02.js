const http = require('http');
const host = '127.0.0.1';
const port = 5000;
const fs = require('fs');

const server = http.createServer((request,response)=>
{
    response.statusCode = 200;
    response.setHeader('Content-Type','text/html');
    if (request.method === "GET" && request.url === "/html") {handleGET(response, request);}
    else {response.statusCode = 405; response.end(`Method not allowed.`)}
})

const handleGET = (response, request) => {
    const filePath = __dirname + '\\index.html';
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

server.listen(port,host, () => console.log(`Server running at ${host + ':' + port}`));