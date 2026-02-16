const http = require('http');
const url = require('url');
const host = '127.0.0.1';
const port = 5000;
const dbe = require('./db_module');

const db = new dbe();

db.on('GET', async(res) => {
    console.log('GET DB');

    res.statusCode = 200;
    res.statusMessage = 'OK';

    res.end(JSON.stringify(await db.select()));
});

db.on('POST', async(res, data) => {
    console.log('POST DB');

    try {
        let inserted = await db.insert(JSON.parse(data));

        res.statusCode = 201;
        res.statusMessage = 'Created';
        res.end(JSON.stringify(inserted));
    }

    catch(err) {
        console.log(err.message);

        res.statusCode = 400;
        res.statusMessage = 'Bad Request';
        res.end(JSON.stringify({message: err.message}));
    }
});

db.on('PUT', async(res, data) => {
    console.log('PUT DB');

    try {
        let updated = await db.update(JSON.parse(data));

        res.statusCode = 200;
        res.statusMessage = 'OK';
        res.end(JSON.stringify(updated));
    }

    catch(err) {
        console.log(err.message);

        if (err.cause == 'invalid_id') {
            res.statusCode = 404;
            res.statusMessage = 'Not Found';
            res.end(JSON.stringify({message: err.message}));
        }

        if (err.cause == 'invalid_data') {
            res.statusCode = 400;
            res.statusMessage = 'Bad Request';
            res.end(JSON.stringify({message: err.message}));
        }
    }
});

db.on('DELETE', async(res, id) => {
    console.log('DELETE DB');

    try {
        let deleted = await db.delete(id);

        res.statusCode = 200;
        res.statusMessage = 'OK';
        res.end(JSON.stringify(deleted));
    }

    catch(err) {
        console.log(err.message);

        res.statusCode = 400;
        res.statusMessage = 'Bad Request';
        res.end(JSON.stringify({message: err.message}));
    }
});

const server = http.createServer((request, response) => {
    response.setHeader('Content-Type', 'application/json');

    let parsedURL = url.parse(request.url, true);

    if (!parsedURL.pathname == '/api/db') {
        response.statusCode = 404;
        response.end(JSON.stringify({msg: 'invalid path'}));
    }

    if (request.method == 'DELETE' && !parsedURL.query.id) {
        response.statusCode = 400;
        response.end(JSON.stringify({msg: 'invalid query(missing id)'}));
    }
    
    let data = '';
    request.on('data', (chunk) => {
        data += String(chunk);
    })    

    request.on('end', () => {
        if (request.method == 'POST' && !data) {
            response.statusCode = 400;
            response.end(JSON.stringify({msg: 'empty POST body'}));
        }

        if (parsedURL.pathname == '/api/db') {
            switch(request.method) {
                case 'GET': {
                    db.emit('GET', response);
                    break;
                }

                case 'POST': {
                    db.emit('POST', response, data);
                    break;
                }

                case 'PUT': {
                    db.emit('PUT', response, data);
                    break;
                }

                case 'DELETE': {
                    const id = parseInt(parsedURL.query.id);
                    db.emit('DELETE', response, id);
                    break;
                }

                default: {
                    response.statusCode = 405;
                    break;
                }
            }
        }
    })
});

server.listen(port, host, () => { console.log(`Server running at ${host}:${port}`) });