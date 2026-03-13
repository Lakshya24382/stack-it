const http = require('http');
const dotenv = require('dotenv');

dotenv.config();

const app = require('./server/src/app');
const { initSocket } = require('./server/src/socket/socketServer');

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`)
})

const server = http.createServer(app);

initSocket(server);

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`StackIt backend listening on port ${PORT}`);
});

