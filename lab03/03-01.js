const http = require('http');
const host = ('127.0.0.1');
const port = 5000;
const prompt = require('prompt');
prompt.start();
const states = ['norm', 'test', 'idle', 'stop'];
let currentState = 'norm';

prompt.message = '';

const handleInput = () => {
    process.stdout.write(`\ncurrent state: ${currentState}\nnew state: `);
}

const server = http.createServer((request, response) => {
    response.statusCode = 500;
    response.setHeader('Content-Type', 'text/plain');

    if (request.method == 'GET') {
        response.setHeader('Content-Type', 'text/html');
        response.statusCode = 200;

        response.end(`<h1>State: ${currentState}</h1>`);
    }

    else {
        response.end('Invalid usage');
    }


})
server.listen(port, host, () => {
    console.log(`Server running at ${host}:${port}`);
    handleInput();
})

process.stdin.on('data', (data) => {
    const input = data.toString().trim();

    if (input == 'exit') {
        process.stdout.write('exiting...');
        server.close();
        process.exit(0);
    }

    if (states.includes(input)) {
        process.stdout.write(`${currentState}->${input}`);
        currentState = input;
        handleInput();
    }
    else {
        process.stderr.write(`wrong state ${input}!`);
        handleInput();
        return;
    }
})