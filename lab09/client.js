const http = require("http");
const fs = require("fs/promises");
const fstream = require('fs');
const path = require('path');

function task1() {
    console.log("task 09-01: Basic GET request");
    
    http.get('http://localhost:5000/task1', (res) => {
        console.log("Status Code:", res.statusCode);
        console.log("Status Message:", res.statusMessage);

        const socket = res.socket;
        console.log("Remote IP:", socket.remoteAddress);
        console.log("Remote Port:", socket.remotePort);

        let body = '';
        res.setEncoding('utf-8');
        res.on('data', (chunk) => {
            body += chunk;
        });

        res.on('end', () => {
            console.log("Response Body:", body);
            console.log('------------------------------------------------------');
            setTimeout(task2, 100);
        });
    }).on('error', (err) => {
        console.error('Error with TASK1:', err.message);
    });
}

function task2() {
    console.log("task 09-02: GET with numeric parameters");
    
    http.get('http://localhost:5000/task2?x=4&y=5', (res) => {
        console.log("Status Code:", res.statusCode);

        let body = '';
        res.setEncoding('utf-8');
        res.on('data', (chunk) => {
            body += chunk;
        });

        res.on('end', () => {
            console.log("Response Body:", body);
            console.log('------------------------------------------------------');
            setTimeout(task3, 100);
        });
    }).on('error', (err) => {
        console.error('Error with TASK2:', err.message);
    });
}

function task3() {
    console.log("task 09-03: POST with parameters");
    
    let options = {
        hostname: 'localhost',
        port: 5000,
        path: '/task3?x=ta&y=sk&s=3',
        method: 'POST',
    };
    
    let request = http.request(options, (res) => {
        console.log("Status Code:", res.statusCode);

        let body = '';
        res.setEncoding('utf-8');
        res.on('data', (chunk) => {
            body += chunk;
        });

        res.on('end', () => {
            console.log("Response Body:", body);
            console.log('------------------------------------------------------');
            setTimeout(task4, 100);
        });
    }).on('error', (err) => {
        console.error('Error with TASK3:', err.message);
    });
    
    request.end();
}

async function task4() {
    console.log("task 09-04: POST with JSON data");
    
    try {
        const data = {
            "__comment": "Запрос. Лабораторная работа 10.",
            "x": 1,
            "y": 2,
            "s": "Сообщение",
            "m": ["a", "b", "c", "d"],
            "o": {"surname": "Иванов", "name": "Иван"}
        }
        
        let options = {
            hostname: 'localhost',
            port: 5000,
            path: '/task4',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        };
        
        let request = http.request(options, (res) => {
            console.log("Status Code:", res.statusCode);

            let body = '';
            res.setEncoding('utf-8');
            res.on('data', (chunk) => {
                body += chunk;
            });

            res.on('end', () => {
                console.log("Response Body:", body);
                console.log('------------------------------------------------------');
                setTimeout(task5, 100);
            });
        }).on('error', (err) => {
            console.error('Error with TASK4:', err.message);
        });
        
        request.write(JSON.stringify(data));
        request.end();
        
    } catch (err) {
        console.error('Error reading JSON file:', err.message);
        setTimeout(task5, 100);
    }
}

async function task5() {
    console.log("task 09-05: POST with XML data");
    
    try {
        const xmlPath = path.join(__dirname, 'files/data.xml');

        let filedata = await fs.readFile(xmlPath, 'utf-8');
        console.log('XML data length:', filedata.length);
        
        let options = {
            hostname: 'localhost',
            port: 5000,
            path: '/task5',
            method: 'POST',
            headers: {
                'Content-Type': 'application/xml',
                'Content-Length': Buffer.byteLength(filedata, 'utf8'),
            }
        };
        
        let request = http.request(options, (res) => {
            console.log("Status Code:", res.statusCode);

            let body = '';
            res.setEncoding('utf-8');
            res.on('data', (chunk) => {
                console.log('response chunk');
                body += chunk;
            });

            res.on('end', () => {
                console.log("Response Body:", body);
                console.log('------------------------------------------------------');
                setTimeout(task6, 100);
            });
        }).on('error', (err) => {
            console.error('Error with TASK5:', err.message);
            setTimeout(task6, 100);
        });
        
        request.write(filedata, 'utf-8');
        request.end();
        console.log(`Request :\n${request}\t sent.`);
        
    } catch (err) {
        console.error('Error reading XML file:', err.message);
        setTimeout(task6, 100);
    }
}

function task6() {
    console.log("task 09-06: POST with text file");
    
    let options = {
        hostname: 'localhost',
        port: 5000,
        path: '/task6',
        method: 'POST',
    };

    let request = http.request(options, (res) => {
        console.log("Status Code:", res.statusCode);

        let body = '';
        res.setEncoding('utf-8');
        res.on('data', (chunk) => {
            body += chunk;
        });

        res.on('end', () => {
            console.log("Response Body:", body);
            console.log('------------------------------------------------------');
            setTimeout(task7, 100);
        });
    }).on('error', (err) => {
        console.error('Error with TASK6:', err.message);
        setTimeout(task7, 100);
    });

    let stream = fstream.createReadStream(path.join(__dirname, 'files/myfile.txt'));
    stream.pipe(request);
}

function task7() {
    console.log("task 09-07: POST with PNG file");
    
    let options = {
        hostname: 'localhost',
        port: 5000,
        path: '/task7',
        method: 'POST',
    };

    let request = http.request(options, (res) => {
        console.log("Status Code:", res.statusCode);

        let body = '';
        res.setEncoding('utf-8');
        res.on('data', (chunk) => {
            body += chunk;
        });

        res.on('end', () => {
            console.log("Response Body:", body);
            console.log('------------------------------------------------------');
            setTimeout(task8, 100);
        });
    }).on('error', (err) => {
        console.error('Error with TASK7:', err.message);
        setTimeout(task8, 100);
    });

    let stream = fstream.createReadStream(path.join(__dirname, 'files/myfile.png'));
    stream.pipe(request);
}

function task8() {
    console.log("task 09-08: GET with file download");
    
    http.get('http://127.0.0.1:5000/task8', (res) => {
        let contentDisposition = res.headers["content-disposition"];
        let filename = contentDisposition.substring(contentDisposition.indexOf('filename')).slice("filename=".length);

        let filepath = path.join(__dirname, "clientside", `downloaded_${filename}`);
        let filestream = fstream.createWriteStream(filepath);

        res.pipe(filestream);
        filestream.on('finish', () => {
            console.log("File saved on client side");
            console.log('------------------------------------------------------');
        });
    });
}

task1();