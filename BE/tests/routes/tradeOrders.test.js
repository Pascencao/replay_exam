process.env.PORT = process.env.PORT || '3001'
const { describe, it, before, after } = require('node:test')
const assert = require('node:assert')
const http = require('http')
const { app, port } = require('../../app')

let server
const baseUrl = `http://localhost:${port}`

function request(method, path, body) {
  const url = new URL(path, baseUrl)
  return new Promise((resolve, reject) => {
    const opts = { method, hostname: 'localhost', port, path: url.pathname + url.search }
    if (body) {
      opts.headers = { 'Content-Type': 'application/json' }
    }
    const req = http.request(opts, (res) => {
      let data = ''
      res.on('data', (chunk) => { data += chunk })
      res.on('end', () => {
        try {
          res.body = data ? JSON.parse(data) : {}
        } catch {
          res.body = {}
        }
        resolve(res)
      })
    })
    req.on('error', reject)
    if (body) req.write(JSON.stringify(body))
    req.end()
  })
}

before(() => {
  server = app.listen(port)
})

after(() => {
  if (server) server.close()
})

describe('POST /trade_orders', () => {
  it('creates order and returns 201', async () => {
    const body = {
      side: 'buy',
      type: 'limit',
      amount: 1,
      price: 99000,
      pair: 'BTCUSD',
    }
    const res = await request('POST', '/trade_orders', body)
    assert.strictEqual(res.statusCode, 201)
    const data = res.body
    assert.ok(data.id)
    assert.strictEqual(data.side, 'buy')
    assert.strictEqual(data.type, 'limit')
    assert.strictEqual(data.amount, 1)
    assert.strictEqual(data.price, 99000)
    assert.strictEqual(data.pair, 'BTCUSD')
    assert.strictEqual(data.status, 'open')
    assert.ok(data.createdAt)
    assert.ok(data.updatedAt)
  })

  it('accepts market order without price', async () => {
    const body = {
      side: 'sell',
      type: 'market',
      amount: 0.5,
      pair: 'ETHUSD',
    }
    const res = await request('POST', '/trade_orders', body)
    assert.strictEqual(res.statusCode, 201)
    assert.strictEqual(res.body.type, 'market')
    assert.strictEqual(res.body.price, null)
  })

  it('returns 400 for invalid side', async () => {
    const res = await request('POST', '/trade_orders', {
      side: 'invalid',
      type: 'limit',
      amount: 1,
      price: 99000,
      pair: 'BTCUSD',
    })
    assert.strictEqual(res.statusCode, 400)
    assert.ok(res.body.error)
  })

  it('returns 400 for buy limit price >= market', async () => {
    const res = await request('POST', '/trade_orders', {
      side: 'buy',
      type: 'limit',
      amount: 1,
      price: 100200,
      pair: 'BTCUSD',
    })
    assert.strictEqual(res.statusCode, 400)
    assert.ok(res.body.error.includes('lower'))
  })
})

describe('GET /trade_orders', () => {
  it('returns paginated list', async () => {
    const res = await request('GET', '/trade_orders')
    assert.strictEqual(res.statusCode, 200)
    assert.ok(Array.isArray(res.body.items))
    assert.ok(res.body.pagination)
    assert.strictEqual(typeof res.body.pagination.page, 'number')
    assert.strictEqual(typeof res.body.pagination.totalPages, 'number')
  })
})

describe('GET /trade_orders/:id', () => {
  it('returns 200 and order when found', async () => {
    const created = await request('POST', '/trade_orders', {
      side: 'buy',
      type: 'limit',
      amount: 1,
      price: 99000,
      pair: 'BTCUSD',
    })
    const id = created.body.id
    const res = await request('GET', `/trade_orders/${id}`)
    assert.strictEqual(res.statusCode, 200)
    assert.strictEqual(res.body.id, id)
  })

  it('returns 404 when not found', async () => {
    const res = await request('GET', '/trade_orders/00000000-0000-0000-0000-000000000000')
    assert.strictEqual(res.statusCode, 404)
    assert.ok(res.body.error)
  })
})

describe('PUT /trade_orders/:id', () => {
  it('updates order and returns 200', async () => {
    const created = await request('POST', '/trade_orders', {
      side: 'buy',
      type: 'limit',
      amount: 1,
      price: 99000,
      pair: 'BTCUSD',
    })
    const id = created.body.id
    const res = await request('PUT', `/trade_orders/${id}`, { status: 'cancelled' })
    assert.strictEqual(res.statusCode, 200)
    assert.strictEqual(res.body.status, 'cancelled')
  })

  it('returns 404 when order not found', async () => {
    const res = await request('PUT', '/trade_orders/00000000-0000-0000-0000-000000000000', {
      status: 'cancelled',
    })
    assert.strictEqual(res.statusCode, 404)
  })
})

describe('DELETE /trade_orders/:id', () => {
  it('soft deletes and returns 200', async () => {
    const created = await request('POST', '/trade_orders', {
      side: 'buy',
      type: 'limit',
      amount: 1,
      price: 99000,
      pair: 'BTCUSD',
    })
    const id = created.body.id
    const res = await request('DELETE', `/trade_orders/${id}`)
    assert.strictEqual(res.statusCode, 200)
    assert.ok(res.body.order.deletedAt)
    const getRes = await request('GET', `/trade_orders/${id}`)
    assert.strictEqual(getRes.statusCode, 404)
  })

  it('returns 404 when order not found', async () => {
    const res = await request('DELETE', '/trade_orders/00000000-0000-0000-0000-000000000000')
    assert.strictEqual(res.statusCode, 404)
  })
})
