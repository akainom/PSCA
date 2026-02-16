const http = require('http');

const handlePOST = (response, request) => {
let body = '';
request.on('data', chunk => {
    body += chunk;
});

request.on('end', () => {
    response.end(
    `<h1>Method: ${request.method}</h1>` +
    `<h1>Uri: ${request.url}</h1>` +                  
    `<h1>UserAgent: ${request.headers['user-agent']}</h1>` +
    `<h1>POST Body: ${body}</h1>`);
})
}
const handleGET = (response, request) => {
    response.end(
    `<h1>Method: ${request.method}</h1>` +
    `<h1>Uri: ${request.url}</h1>` +                  
    `<h1>Headers: ${Object.entries(request.headers).map(([key, value]) => `<br/>${key}: ${value}`).join(' ')}</h1>`);
}

const host = '127.0.0.1';
const port = 5000;
const server = http.createServer((request,response)=>
{
    response.statusCode = 200;
    response.setHeader('Content-Type','text/html');
    if (request.method === "POST") {handlePOST(response, request);}
    else if (request.method === "GET") {handleGET(response, request);}
})

server.listen(port,host, () => console.log(`Server running at ${host + ':' + port}`));