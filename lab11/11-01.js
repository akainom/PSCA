const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');

let filesdir = path.join(__dirname, "upload");

const wss = new  WebSocket.Server({port:4000});

wss.on('connection',(ws)=>
{
    console.log('connection');

    ws.on('message',(data)=>
    {
        const filename = `${Date.now()}_file.txt`;
        const filepath = path.join(filesdir,filename);

        fs.writeFile(filepath,data,err=>
        {
            if(err)
            {
                console.log(err);
                ws.send('write file error');
            }
            else
            {
                console.log('file saved');
                ws.send('write file successfull');
            }
        });
    });
    ws.on('close',()=>
    {
        console.log('client disconnected');
    })
});