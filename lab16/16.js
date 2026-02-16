const sql = require('mssql');
const fs = require('fs');
const {buildSchema,graphql} = require('graphql');
const http = require('http');
const config = {
    user:'coolguy33',
    password:'Password123!',
    server: 'LEKSUS',
    database: 'univercity',
    options: {
        trustServerCertificate: true,
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};
const {DB,resolver, connectToDb} = require('./resolver');

const schema = buildSchema(fs.readFileSync('./scheme.gql').toString());

const server = http.createServer(async (req,res)=>
{
    if(req.method === 'POST' && req.url === '/graph')
    {
        let body = '';
        req.on('data',(chunk)=>
        {
            body+=chunk.toString();
        });
        req.on('end',async ()=>
        {
            try
            {
                const {query, variables } = JSON.parse(body);

                const pool = await connectToDb();
                const db = new DB(pool);

                const result = await graphql({
                    schema,
                    source:query,
                    rootValue:resolver,
                    contextValue:db,
                    variableValues:variables
                });
                await pool.close();

                res.statusCode = 200;
                res.setHeader('Content-Type','application/json');
                res.end(JSON.stringify(result));
            }
            catch(e)
            {
                console.log('err: ',e);
                 res.statusCode = 500;
                res.setHeader('Content-Type','application/json');
                res.end(JSON.stringify({error:e}));
            }
        });
    }
    else
    {
        res.statusCode = 405;
        res.end('method not allowed, post only');
    }
});
server.listen(3000,()=>
{
    console.log('server started at port 3000');
})