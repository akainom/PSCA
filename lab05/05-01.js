const http = require('http');
const url = require('url');
const fs = require('fs');
const dbe = require('./db_module');

process.stdout.isTTY = true;

const host = '127.0.0.1';
const port = 5000;

let shutdown_timer = 0;
let commit_interval = 0;
let stat_timer = 0;
let is_collecting = false;
let req_count = 0;
let commits_count = 0;
let stat_start = '';
let stat_end = '';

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
    } catch(err) {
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
    } catch(err) {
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
    } catch(err) {
        console.log(err.message);
        res.statusCode = 400;
        res.statusMessage = 'Bad Request';
        res.end(JSON.stringify({message: err.message}));
    }
});

db.on('COMMIT', async(req, shit) => {});

const server = http.createServer((request, response) => {
    if (is_collecting == '1') {
        req_count++;
    }

    let parsedURL = url.parse(request.url, true);

    if (parsedURL.pathname === '/' && request.method === 'GET') {
        response.setHeader('Content-Type', 'text/html');
        fs.readFile(__dirname + '/index.html', (err, data) => {
            if (err) {
                response.statusCode = 500;
                response.end('Error loading HTML file');
            } else {
                response.end(data);
            }
        });
        return;
    }

    if (parsedURL.pathname === '/api/ss') {
        response.setHeader('Content-Type', 'application/json');
        let statsJSON = {
            start: stat_start,
            finish: stat_end,
            requests: req_count,
            commits: commits_count
        };
        response.end(JSON.stringify(statsJSON));
    }

    if (request.method == 'DELETE' && !parsedURL.query.id) {
        response.setHeader('Content-Type', 'application/json');
        response.statusCode = 400;
        response.end(JSON.stringify({msg: 'invalid query(missing id)'}));
        return;
    }
    
    let data = '';
    request.on('data', (chunk) => {
        data += String(chunk);
    });

    request.on('end', () => {
        console.log(`data: ${data}`);

        if (request.method == 'POST' && !data) {
            response.statusCode = 400;
            response.end(JSON.stringify({msg: 'empty POST body'}));
            return;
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
                    response.end(JSON.stringify({error: 'Method not allowed'}));
                    break;
                }
            }
        } else {
            response.statusCode = 404;
            response.end(JSON.stringify({error: 'Not found'}));
        }
    });
});

server.listen(port, host, () => { 
    console.log(`Server running at ${host}:${port}/`); 
});

process.stdin.setEncoding('utf-8');

process.stdin.on('data', (data) => {
    data = data.trim();
    const parts = data.split(' ');
    const cmd = parts[0];
    const parm = parts[1];

    if (parm) { 
        var sec = parseInt(parm);
        if (isNaN(sec) || sec <= 0) {
            console.log('parameter is invalid');
            return;
        }
    }

    switch(cmd) {
        case 'sd':
            if (shutdown_timer !== 0) {
                clearTimeout(shutdown_timer);
                shutdown_timer = 0;
            }
            if (!parm) {
                console.log('shutdown timer cleared');
                break;
            }
            shutdown_timer = setTimeout(() => {
                console.log('server shutting down...');
                process.exit(0);
            }, sec * 1000);
            console.log(`sd: shutdown timer set for ${sec} seconds`);
            break;

        case 'sc':
            if (commit_interval !== 0) {
                clearInterval(commit_interval);
                commit_interval = 0;
            }
            if (!parm) {
                console.log('commit interval cleared');
                break;
            }
            commit_interval = setInterval(async () => {
                commits_count++;
                console.log("sc: commiting...");
                await db.commit();
                db.emit('COMMIT');
            }, sec * 1000);
            commit_interval.unref();
            console.log(`sc: commit interval set at ${sec} seconds`);
            break;

        case 'ss':
            if (stat_timer !== 0) {
                clearTimeout(stat_timer);
                stat_timer = 0;
            }
            if (!parm) {
                is_collecting = false;
                stat_end = new Date().toISOString();
                console.log(`ss: statistics collection stopped
                    requests: ${req_count}
                    commits: ${commits_count}`);
                break;
            }
            is_collecting = true;
            req_count = 0;
            commits_count = 0;
            stat_start = new Date().toISOString();
            stat_end = '';
            stat_timer = setTimeout(() => {
                is_collecting = false;
                stat_end = new Date().toISOString();
                console.log(`ss: statistics collected for ${sec} seconds:
                    requests: ${req_count}
                    commits: ${commits_count}`);
            }, sec * 1000);
            stat_timer.unref();
            console.log('ss: collecting statistics...');
            break;

        default:
            console.log('unknown command');
    }
});