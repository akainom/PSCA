const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const querystring = require('querystring');
const formidable = require('formidable');

const host = '127.0.0.1';
const port = 5000;
const staticDirectory = path.join(__dirname, 'static');

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    
    console.log(`Request: ${req.method} ${pathname}`);

    if (pathname === '/connection' && req.method === 'GET') {
        if (parsedUrl.query.set) {
            const newTimeout = parseInt(parsedUrl.query.set);
            server.keepAliveTimeout = newTimeout * 1000; 
            res.setHeader('Content-Type', 'text/html');
            res.end(`<h1>new KeepAliveTimeout=${newTimeout} sec</h1>`);
        } else {
            res.setHeader('Content-Type', 'text/html');
            res.end(`<h1>current KeepAliveTimeout: ${server.keepAliveTimeout / 1000} sec</h1>`);
        }
    }

    else if (pathname === '/headers' && req.method === 'GET') {
        let response = '<h1>Headers:</h1><ul>';
        for (const [key, value] of Object.entries(req.headers)) {
            response += `<li><b>${key}:</b> ${value}</li>`;
        }
        response += '</ul>';
        
        res.setHeader('X-Custom-Header', 'MyCustomValue');
        res.setHeader('X-Student-Name', 'PSKP Student');
        res.setHeader('Content-Type', 'text/html');
        
        response += '<h1>Заголовки ответа:</h1><ul>';
        res.getHeaderNames().forEach(name => {
            response += `<li><b>${name}:</b> ${res.getHeader(name)}</li>`;
        });
        response += '</ul>';
        
        res.end(response);
    }

    else if (pathname === '/parameter' && req.method === 'GET') {
        const x = parseFloat(parsedUrl.query.x);
        const y = parseFloat(parsedUrl.query.y);
        
        if (!isNaN(x) && !isNaN(y)) {
            const sum = x + y;
            const diff = x - y;
            const product = x * y;
            const quotient = y !== 0 ? x / y : 'деление на ноль';
            
            res.setHeader('Content-Type', 'text/html');
            res.end(`
                <h1>Результаты для x=${x}, y=${y}:</h1>
                <p>Сумма: ${sum}</p>
                <p>Разность: ${diff}</p>
                <p>Произведение: ${product}</p>
                <p>Частное: ${quotient}</p>
            `);
        } else {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'text/html');
            res.end('<h1>Ошибка: x и y должны быть числами</h1>');
        }
    }

    else if (pathname.startsWith('/parameter/') && req.method === 'GET') {
        const parts = pathname.split('/');
        if (parts.length === 4) {
            const x = parseFloat(parts[2]);
            const y = parseFloat(parts[3]);
            
            if (!isNaN(x) && !isNaN(y)) {
                const sum = x + y;
                const diff = x - y;
                const product = x * y;
                const quotient = y !== 0 ? x / y : 'деление на ноль';
                
                res.setHeader('Content-Type', 'text/html');
                res.end(`
                    <h1>Результаты для x=${x}, y=${y}:</h1>
                    <p>Сумма: ${sum}</p>
                    <p>Разность: ${diff}</p>
                    <p>Произведение: ${product}</p>
                    <p>Частное: ${quotient}</p>
                `);
            } else {
                res.setHeader('Content-Type', 'text/html');
                res.end(`<h1>URI: ${pathname}</h1>`);
            }
        }
    }

    else if (pathname === '/close' && req.method === 'GET') {
        res.setHeader('Content-Type', 'text/html');
        res.end('<h1>Сервер будет остановлен через 10 секунд</h1>');
        
        setTimeout(() => {
            console.log('Сервер останавливается...');
            server.close();
            process.exit(0);
        }, 10000);
    }

    else if (pathname === '/socket' && req.method === 'GET') {
        const clientAddress = req.socket.remoteAddress;
        const clientPort = req.socket.remotePort;
        const serverAddress = req.socket.localAddress;
        const serverPort = req.socket.localPort;
        
        res.setHeader('Content-Type', 'text/html');
        res.end(`
            <h1>Информация о сокете:</h1>
            <p>Клиент: ${clientAddress}:${clientPort}</p>
            <p>Сервер: ${serverAddress}:${serverPort}</p>
        `);
    }

    else if (pathname === '/req-data' && req.method === 'GET') {
        res.setHeader('Content-Type', 'text/html');
        fs.createReadStream(path.join(__dirname, 'form.html')).pipe(res);
    }

    else if (pathname === '/req-data' && req.method === 'POST') {
        let body = '';
        let chunkCount = 0;
        
        req.on('data', (chunk) => {
            body += chunk.toString();
            chunkCount++;
            console.log(`Получен chunk ${chunkCount}, размер: ${chunk.length} байт`);
        });
        
        req.on('end', () => {
            const parsedBody = querystring.parse(body);
            res.setHeader('Content-Type', 'text/html');
            res.end(`
                <head>
                <meta charset="utf-8"/>
                </head>
                <h1>Обработка завершена</h1>
                <p>Получено chunks: ${chunkCount}</p>
                <p>Общий размер: ${body.length} байт</p>
                <p>Сообщение: ${parsedBody.message || 'нет'}</p>
            `);
        });
    }

    else if (pathname === '/resp-status' && req.method === 'GET') {
        const code = parseInt(parsedUrl.query.code) || 200;
        const message = parsedUrl.query.mess || 'OK';
        
        res.statusCode = code;
        res.statusMessage = message;
        res.setHeader('Content-Type', 'text/html');
        res.end(`<h1>Статус: ${code} ${message}</h1>`);
    }

    else if (pathname === '/formparameter' && req.method === 'GET') {
        res.setHeader('Content-Type', 'text/html');
        fs.createReadStream(path.join(__dirname, 'form.html')).pipe(res);
    }

    else if (pathname === '/formparameter' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', () => {
            const params = querystring.parse(body);
            let response = '<head><meta charset="utf-8"/></head><h1>Полученные параметры:</h1><ul>';
            
            for (const [key, value] of Object.entries(params)) {
                response += `<li><b>${key}:</b> ${Array.isArray(value) ? value.join(', ') : value}</li>`;
            }
            response += '</ul>';
            
            res.setHeader('Content-Type', 'text/html');
            res.end(response);
        });
    }

    else if (pathname === '/json' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', () => {
            try {
                const requestData = JSON.parse(body);
                
                const __comment = requestData.__comment || '';
                const x_plus_y = (requestData.x || 0) + (requestData.y || 0);
                const concatination_s_o = (requestData.s || '') + ': ' + 
                    (requestData.o ? 
                        Object.values(requestData.o).join(', ') : 
                        '{}');
                const length_m = Array.isArray(requestData.m) ? requestData.m.length : 0;
                
                const responseData = {
                    "__comment": "Ответ. " + __comment,
                    "x_plus_y": x_plus_y,
                    "Concatination_s_o": concatination_s_o,
                    "Length_m": length_m
                };
                
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(responseData, null, 2));
            } catch (error) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });
    }

    else if (pathname === '/xml' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', () => {
            try {
                const xMatches = body.match(/<x\s+value="([^"]*)"\s*\/>/g) || [];
                const mMatches = body.match(/<m\s+value="([^"]*)"\s*\/>/g) || [];
                
                let sum = 0;
                xMatches.forEach(match => {
                    const value = parseFloat(match.match(/value="([^"]*)"/)[1]);
                    if (!isNaN(value)) sum += value;
                });
                
                let concat = '';
                mMatches.forEach(match => {
                    const value = match.match(/value="([^"]*)"/)[1];
                    concat += value;
                });
                
                const responseXML = `<?xml version="1.0" encoding="UTF-8"?>
                                        <response>
                                            <sum>${sum}</sum>
                                            <concat>${concat}</concat>
                                        </response>`;
                
                res.setHeader('Content-Type', 'application/xml');
                res.end(responseXML);
            } catch (error) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'text/xml');
                res.end('<?xml version="1.0"?><error>Invalid XML</error>');
            }
        });
    }

    else if (pathname === '/files' && req.method === 'GET') {
        fs.readdir(staticDirectory, (err, files) => {
            if (err) {
                res.statusCode = 500;
                res.end('Error reading directory');
                return;
            }
            
            const fileCount = files.length;
            res.setHeader('X-static-files-count', fileCount);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ 
                message: `Количество файлов в static: ${fileCount}`,
                files: files 
            }));
        });
    }

    else if (pathname.startsWith('/files/') && req.method === 'GET') {
        const filename = pathname.split('/')[2];
        const filePath = path.join(staticDirectory, filename);
        
        fs.access(filePath, fs.constants.F_OK, (err) => {
            if (err) {
                res.statusCode = 404;
                res.end('File not found');
                return;
            }
            
            const ext = path.extname(filename).toLowerCase().slice(1);
            const mimeTypes = {
                html: "text/html", 
                css : "text/css",
                js  : "text/javascript",
                png : "image/png",
                json: "application/json",
                gif : "image/gif",
                mp4 : "video/mp4",
                txt : "text/plain",
                xml:  "application/xml"
            };
            
            res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
            res.setHeader('Content-Disposition',`attachment; filename="${filename}"`);
            res.setHeader('x-ext', ext)      
            fs.createReadStream(filePath).pipe(res);
        });
    }

    else if (pathname === '/upload' && req.method === 'GET') {
        res.setHeader('Content-Type', 'text/html');
        fs.createReadStream(path.join(__dirname, 'upload.html')).pipe(res);
    }
    
    else if (pathname === '/upload' && req.method === 'POST') {
        let form = new formidable.IncomingForm();
        form.parse(req, (err,fields,files)=>
        {
          if(err)
          {
            res.statusCode = 400;
            res.end('file upload error');
            return;
          }
          let uploadedFile = files.fileUpload[0];
          if( !uploadedFile )
          {
            res.statusCode = 400;
            res.end('file was not uploaded');
            return;
          }

          let newFilePath = path.join(staticDirectory,uploadedFile.originalFilename);
          fs.rename(uploadedFile.filepath,newFilePath,err =>
          {
            if(err)
            {
              res.statusCode = 400;
              res.end('file rename/save error');
              return;
            }
          res.setHeader('Content-Type','text/plain');
          res.statusCode = 200;
          res.end('file uploaded successfully');
          });



        });
        return;
    }

    else if (pathname === '/upload-raw' && req.method === 'GET') {
        res.setHeader('Content-Type', 'text/html');
        fs.createReadStream(path.join(__dirname, 'upload-raw.html')).pipe(res);
    }

    else if (pathname === '/upload-raw' && req.method === 'POST') {
        let rawBody = '';

        req.on('data', chunk => {
            rawBody += chunk.toString('utf-8');
        });

        req.on('end', () => {
            console.log('Raw multipart body:');
            console.log(rawBody); 
        });

    }

    else {
        res.statusCode = 404;
        res.end('Not Found');
    }
});

server.listen(port, host, () => {
    console.log(`server running at ${host}:${port}`);
});