const http = require('http');
const url = require('url');
const { MongoClient } = require('mongodb');

const uri = "mongodb://127.0.0.1:27017/BSTU";
const client = new MongoClient(uri);

let db;

async function connectDB() {
    if (db) return db;
    await client.connect();
    db = client.db('BSTU');
    return db;
}

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    let pathname = decodeURIComponent(parsedUrl.pathname);
    let body = '';

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.statusCode = 200;
        res.end();
        return;
    }

    try {
        const database = await connectDB();

        const faculties = database.collection('bstu.faculty');
        const pulpits = database.collection('bstu.pulpit');

        if (req.method === 'GET') {
            if (pathname === '/api/faculties') {
                const list = await faculties.find({}).toArray();
                res.statusCode = 200;
                res.end(JSON.stringify(list));
                return;
            }
            if (pathname === '/api/pulpits') {
                const list = await pulpits.find({}).toArray();
                res.statusCode = 200;
                res.end(JSON.stringify(list));
                return;
            }
        }

        if (req.method === 'POST') {
            req.on('data', chunk => body += chunk);
            await new Promise(r => req.on('end', r));
            const data = JSON.parse(body || '{}');

            if (pathname === '/api/faculties') {
                const result = await faculties.insertOne(data);
                res.statusCode = result.acknowledged ? 201 : 400;
                res.end(JSON.stringify(result.acknowledged ? { ...data, _id: result.insertedId } : { error: 'failed' }));
                return;
            }
            if (pathname === '/api/pulpits') {
                const result = await pulpits.insertOne(data);
                res.statusCode = result.acknowledged ? 201 : 400;
                res.end(JSON.stringify(result.acknowledged ? { ...data, _id: result.insertedId } : { error: 'failed' }));
                return;
            }
        }

        if (req.method === 'PUT') {
            req.on('data', chunk => body += chunk);
            await new Promise(r => req.on('end', r));
            const data = JSON.parse(body || '{}');

            if (pathname === '/api/faculties') {
                const code = data.faculty;
                if (!code) {
                    res.statusCode = 400;
                    res.end(JSON.stringify({ error: 'no code' }));
                    return;
                }
                delete data._id;
                const result = await faculties.updateOne({ faculty: code }, { $set: data });
                if (result.modifiedCount) {
                    const updated = await faculties.findOne({ faculty: code });
                    res.statusCode = 200;
                    res.end(JSON.stringify(updated));
                } else {
                    res.statusCode = 404;
                    res.end(JSON.stringify({ error: 'not found' }));
                }
                return;
            }

            if (pathname === '/api/pulpits') {
                const code = data.pulpit;
                if (!code) {
                    res.statusCode = 400;
                    res.end(JSON.stringify({ error: 'no code' }));
                    return;
                }
                delete data._id;
                const result = await pulpits.updateOne({ pulpit: code }, { $set: data });
                if (result.modifiedCount) {
                    const updated = await pulpits.findOne({ pulpit: code });
                    res.statusCode = 200;
                    res.end(JSON.stringify(updated));
                } else {
                    res.statusCode = 404;
                    res.end(JSON.stringify({ error: 'not found' }));
                }
                return;
            }
        }

        if (req.method === 'DELETE') {
            const match = pathname.match(/^\/api\/(faculties|pulpits)\/(.+)$/);
            if (!match) {
                res.statusCode = 404;
                res.end(JSON.stringify({ error: 'not found' }));
                return;
            }

            const coll = match[1] === 'faculties' ? faculties : pulpits;
            const code = match[2];

            const deleted = await coll.findOneAndDelete(
                match[1] === 'faculties' ? { faculty: code } : { pulpit: code }
            );

            if (deleted) {
                res.statusCode = 200;
                res.end(JSON.stringify(deleted));
            } else {
                res.statusCode = 404;
                res.end(JSON.stringify({ error: 'not found' }));
            }
            return;
        }

        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'not found' }));

    } catch (err) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: 'server error' }));
    }
});

const PORT = 5000;
server.listen(PORT, () => console.log(`server running at http://localhost:${PORT}`));

process.on('SIGINT', async () => {
    console.log('closing mongodb connection...')
    await client.close();
    process.exit();
});