const http = require('http');
const url = require('url');
const host = '127.0.0.1';
const port = 5000;

const factorial = (num, callback) => {
    if (num === 1 || num === 0 || typeof num !== 'number') {
        return setImmediate(() => callback(1));
    }
    fetch().then(()=>{})
    setImmediate(() => {
        factorial(num - 1, (result) => {
            callback(num * result);
        });
    });
}

const server = http.createServer((request, response) => {
    const parsedURL = url.parse(request.url);

    if (request.method == 'GET' && parsedURL.pathname === '/fact') {
        response.statusCode = 200;
        response.setHeader('Content-Type', 'application/json');

        let num = parseInt(url.parse(request.url, true).query.k);
        
        factorial(num, (fact) => {
            let json = JSON.stringify({k: num, fact: fact});
            response.end(json);
        });
    }
    else {
        response.end('Invalid usage');
    }
});

server.listen(port, host, () => {
    console.log(`Server running at ${host}:${port}`);
});