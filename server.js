const http = require('http');
const dotenv = require('dotenv');

dotenv.config();

const app = require('./server/src/app');
const { initSocket } = require('./server/src/socket/socketServer');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// initialize socket.io
initSocket(server);

// start server
server.listen(PORT, () => {
  console.log(`StackIt backend running on port ${PORT}`);
});