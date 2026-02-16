const http = require('http');
const host = '127.0.0.1';
const port = 8000;
const { timeStamp } = require('console');

const server = http.createServer(async (request, response) => {
    response.statusCode = 200;
    response.setHeader('Content-Type', 'text/html; charset=utf-8');

    let begin = Date.now();
    let end;

    for (let i = 0; i <= 20; i++) {
        let {k, fact} = await (await fetch(`http://${host}:5000/fact?k=${i}`)).json();
        end = Date.now();
        response.write(`<p>Результат: ${end - begin}-${k}/${fact}</p><br>`)
    }

    response.end();
})

server.listen(port, host, () => console.log(`Server running at ${host}:${port}`));