const { app, port } = require('./app')

const server = app.listen(port, '127.0.0.1')

server.on('error', (err) => {
  process.exit(1)
})
