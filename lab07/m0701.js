const url = require("url");
const fs = require("fs");
const path = require("path");

const extensions = ["html", "css", "js", "png", "docx", "json", "xml", "mp4"];
const mimeTypes = [
  "text/html",
  "text/css",
  "text/javascript",
  "image/png",
  "application/msword",
  "application/json",
  "application/xml",
  "video/mp4",
];

function staticHandler(staticDirectory, req, res) {
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.end();
    return; 
  }

  const parsedUrl = url.parse(req.url);
  let pathname = decodeURIComponent(parsedUrl.pathname);
  console.log(pathname);

  let extension = path.extname(pathname).slice(1).toLowerCase();

  if (!extensions.includes(extension)) {
    res.statusCode = 404;
    res.end("file extension not supported");
    return;
  }

  let fullpath = staticDirectory + pathname;

  fs.stat(fullpath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.statusCode = 404;
      res.setHeader("Content-Type", "text/html");
      res.end("<h1>file not found </h1>");
      return;
    }

    res.statusCode = 200;
    res.setHeader("Content-Type", mimeTypes[extensions.indexOf(extension)]);
    
    const readStream = fs.createReadStream(fullpath);
    readStream.pipe(res);
    
    readStream.on('error', (err) => {
      console.error('Stream error:', err);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.end('File read error');
      }
    });
    
    console.log(`returned ${pathname}`);
  });
}

module.exports = staticHandler;