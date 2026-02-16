const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const DB = require('./dbe');
const db = new DB();

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    let pathname = decodeURIComponent(parsedUrl.pathname);
    let body = '';

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.statusCode = 200;
        res.end();
        return;
    }

    if (req.method === 'GET' && pathname === '/') {
        const filePath = path.join(__dirname, 'index.html');
        if (fs.existsSync(filePath)) {
            res.setHeader('Content-Type', 'text/html');
            fs.createReadStream(filePath).pipe(res);
        } else {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'index.html not found' }));
        }
        return;
    }

    try {
        if (req.method === 'GET') {
            let sql;
            switch (pathname) {
                case '/api/faculties':
                    sql = 'SELECT * FROM FACULTY';
                    break;
                case '/api/pulpits':
                    sql = 'SELECT * FROM PULPIT';
                    break;
                case '/api/subjects':
                    sql = 'SELECT * FROM SUBJECT';
                    break;
                case '/api/auditoriumstypes':
                    sql = 'SELECT * FROM AUDITORIUM_TYPE';
                    break;
                case '/api/auditoriums':
                    sql = 'SELECT * FROM AUDITORIUM';
                    break;
                default:
                    res.statusCode = 404;
                    res.end(JSON.stringify({ error: 'Not found' }));
                    return;
            }

            const result = await db.execute(sql);
            res.statusCode = 200;
            res.end(JSON.stringify(result.recordset));
            return;
        }

        if (['POST', 'PUT'].includes(req.method)) {
            req.on('data', chunk => body += chunk);
            await new Promise(resolve => req.on('end', resolve));
            const data = JSON.parse(body || '{}');

            let sql, params = {};

            if (req.method === 'POST') {
                switch (pathname) {
                    case '/api/faculties':
                        sql = 'INSERT INTO FACULTY (FACULTY, FACULTY_NAME) VALUES (@FACULTY, @FACULTY_NAME)';
                        params = { FACULTY: data.FACULTY, FACULTY_NAME: data.FACULTY_NAME };
                        break;
                    case '/api/pulpits':
                        sql = 'INSERT INTO PULPIT (PULPIT, PULPIT_NAME, FACULTY) VALUES (@PULPIT, @PULPIT_NAME, @FACULTY)';
                        params = { PULPIT: data.PULPIT, PULPIT_NAME: data.PULPIT_NAME, FACULTY: data.FACULTY };
                        break;
                    case '/api/subjects':
                        sql = 'INSERT INTO SUBJECT (SUBJECT, SUBJECT_NAME, PULPIT) VALUES (@SUBJECT, @SUBJECT_NAME, @PULPIT)';
                        params = { SUBJECT: data.SUBJECT, SUBJECT_NAME: data.SUBJECT_NAME, PULPIT: data.PULPIT };
                        break;
                    case '/api/auditoriumstypes':
                        sql = 'INSERT INTO AUDITORIUM_TYPE (AUDITORIUM_TYPE, AUDITORIUM_TYPENAME) VALUES (@AUDITORIUM_TYPE, @AUDITORIUM_TYPENAME)';
                        params = { AUDITORIUM_TYPE: data.AUDITORIUM_TYPE, AUDITORIUM_TYPENAME: data.AUDITORIUM_TYPENAME };
                        break;
                    case '/api/auditoriums':
                        sql = 'INSERT INTO AUDITORIUM (AUDITORIUM, AUDITORIUM_NAME, AUDITORIUM_CAPACITY, AUDITORIUM_TYPE) VALUES (@AUDITORIUM, @AUDITORIUM_NAME, @AUDITORIUM_CAPACITY, @AUDITORIUM_TYPE)';
                        params = {
                            AUDITORIUM: data.AUDITORIUM,
                            AUDITORIUM_NAME: data.AUDITORIUM_NAME,
                            AUDITORIUM_CAPACITY: data.AUDITORIUM_CAPACITY,
                            AUDITORIUM_TYPE: data.AUDITORIUM_TYPE
                        };
                        break;
                    default:
                        res.statusCode = 404;
                        res.end(JSON.stringify({ error: 'Not found' }));
                        return;
                }
            } else if (req.method === 'PUT') {
                switch (pathname) {
                    case '/api/faculties':
                        sql = 'UPDATE FACULTY SET FACULTY_NAME = @FACULTY_NAME WHERE FACULTY = @FACULTY';
                        params = { FACULTY: data.FACULTY, FACULTY_NAME: data.FACULTY_NAME };
                        break;
                    case '/api/pulpits':
                        sql = 'UPDATE PULPIT SET PULPIT_NAME = @PULPIT_NAME, FACULTY = @FACULTY WHERE PULPIT = @PULPIT';
                        params = { PULPIT: data.PULPIT, PULPIT_NAME: data.PULPIT_NAME, FACULTY: data.FACULTY };
                        break;
                    case '/api/subjects':
                        sql = 'UPDATE SUBJECT SET SUBJECT_NAME = @SUBJECT_NAME, PULPIT = @PULPIT WHERE SUBJECT = @SUBJECT';
                        params = { SUBJECT: data.SUBJECT, SUBJECT_NAME: data.SUBJECT_NAME, PULPIT: data.PULPIT };
                        break;
                    case '/api/auditoriumstypes':
                        sql = 'UPDATE AUDITORIUM_TYPE SET AUDITORIUM_TYPENAME = @AUDITORIUM_TYPENAME WHERE AUDITORIUM_TYPE = @AUDITORIUM_TYPE';
                        params = { AUDITORIUM_TYPE: data.AUDITORIUM_TYPE, AUDITORIUM_TYPENAME: data.AUDITORIUM_TYPENAME };
                        break;
                    case '/api/auditoriums':
                        sql = 'UPDATE AUDITORIUM SET AUDITORIUM_NAME = @AUDITORIUM_NAME, AUDITORIUM_CAPACITY = @AUDITORIUM_CAPACITY, AUDITORIUM_TYPE = @AUDITORIUM_TYPE WHERE AUDITORIUM = @AUDITORIUM';
                        params = {
                            AUDITORIUM: data.AUDITORIUM,
                            AUDITORIUM_NAME: data.AUDITORIUM_NAME,
                            AUDITORIUM_CAPACITY: data.AUDITORIUM_CAPACITY,
                            AUDITORIUM_TYPE: data.AUDITORIUM_TYPE
                        };
                        break;
                    default:
                        res.statusCode = 404;
                        res.end(JSON.stringify({ error: 'Not found' }));
                        return;
                }
            }

            const result = await db.execute(sql, params);

            if (result.rowsAffected > 0) {
                res.statusCode = req.method === 'POST' ? 201 : 200;
                res.end(JSON.stringify({ success: true, rowsAffected: result.rowsAffected }));
            } else {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'No rows affected' }));
            }
            return;
        }

        if (req.method === 'DELETE') {
            const match = pathname.match(/^\/api\/(faculties|pulpits|subjects|auditoriumstypes|auditoriums)\/([^\/]+)$/);
            if (!match) {
                res.statusCode = 404;
                res.end(JSON.stringify({ error: 'Not found' }));
                return;
            }

            const entity = match[1].toUpperCase();
            const key = match[2];
            let sql, paramName;

            switch (entity) {
                case 'FACULTIES':
                    sql = 'DELETE FROM FACULTY WHERE FACULTY = @key';
                    paramName = 'key';
                    break;
                case 'PULPITS':
                    sql = 'DELETE FROM PULPIT WHERE PULPIT = @key';
                    paramName = 'key';
                    break;
                case 'SUBJECTS':
                    sql = 'DELETE FROM SUBJECT WHERE SUBJECT = @key';
                    paramName = 'key';
                    break;
                case 'AUDITORIUMSTYPES':
                    sql = 'DELETE FROM AUDITORIUM_TYPE WHERE AUDITORIUM_TYPE = @key';
                    paramName = 'key';
                    break;
                case 'AUDITORIUMS':
                    sql = 'DELETE FROM AUDITORIUM WHERE AUDITORIUM = @key';
                    paramName = 'key';
                    break;
                default:
                    res.statusCode = 404;
                    res.end(JSON.stringify({ error: 'Not found' }));
                    return;
            }

            const result = await db.execute(sql, { [paramName]: key });

            if (result.rowsAffected > 0) {
                res.statusCode = 200;
                res.end(JSON.stringify({ success: true, deletedKey: key, rowsAffected: result.rowsAffected }));
            } else {
                res.statusCode = 404;
                res.end(JSON.stringify({ error: 'Record not found' }));
            }
            return;
        }

        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Not found' }));

    } catch (err) {
        console.error('Server error:', err);
        res.statusCode = 500;
        res.end(JSON.stringify({ error: 'Internal server error' }));
    }
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`server running at http://localhost:${PORT}`);
});

process.on('SIGINT', async () => {
    console.log('\nЗакрытие сервера...');
    await db.close();
    process.exit(0);
});