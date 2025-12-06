const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end('<h1>Test Server Working!</h1><p>Your project setup is fine.</p>');
});

server.listen(4000, () => {
  console.log('Test server running at http://localhost:4000');
});