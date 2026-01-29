const express = require('express')
const cors = require('cors')
const swaggerUi = require('swagger-ui-express')

const { createSwaggerSpec } = require('./config/swagger')
const tradeOrdersRouter = require('./routes/tradeOrders')

const port = process.env.PORT || 3000
const swaggerSpec = createSwaggerSpec(port)
const app = express()

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ message: 'Trade Orders API', docs: '/api-docs' })
})

app.get('/api-docs/', swaggerUi.setup(swaggerSpec))
app.use('/api-docs', ...swaggerUi.serve)

app.use('/trade_orders', tradeOrdersRouter)
app.use('/api/trade_orders', tradeOrdersRouter)

app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    path: req.path,
    message: 'Rutas: GET /, GET /api-docs, GET|POST /trade_orders, GET|PUT|DELETE /trade_orders/:id',
  })
})

module.exports = { app, port }
