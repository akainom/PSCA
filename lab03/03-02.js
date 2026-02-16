const http = require('http');
const url = require('url');
const host = ('127.0.0.1');
const port = 5000;


const factorial = (num) => {
    if (num === 1 || num === 0 || typeof num !== 'number') {
        return 1;
    }
    
    return num * factorial(num - 1);
}

const server = http.createServer((request, response) => {
    const parsedURL = url.parse(request.url);

    if (request.method == 'GET' && parsedURL.pathname === '/fact') {
        response.statusCode = 200;
        response.setHeader('Content-Type', 'application/json');

        let num = parseInt(url.parse(request.url, true).query.k);
        let fact = factorial(num);
        let json = JSON.stringify({k: num, fact: fact});

        response.end(json);
    }

    else {
        response.end('Invalid usage');
    }


})
server.listen(port, host, () => {
    console.log(`Server running at ${host}:${port}`);
})