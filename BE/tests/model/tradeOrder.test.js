const { describe, it } = require('node:test')
const assert = require('node:assert')
const {
  validateOrderBody,
  validateOrderPrice,
  buildOrderFromBody,
} = require('../../models/tradeOrder')

describe('validateOrderBody', () => {
  it('accepts valid limit buy order', () => {
    const body = {
      side: 'buy',
      type: 'limit',
      amount: 1.5,
      price: 99000,
      pair: 'BTCUSD',
    }
    const r = validateOrderBody(body)
    assert.strictEqual(r.valid, true)
    assert.strictEqual(r.errors.length, 0)
  })

  it('accepts valid market order (no price required)', () => {
    const body = {
      side: 'sell',
      type: 'market',
      amount: 0.1,
      pair: 'ETHUSD',
    }
    const r = validateOrderBody(body)
    assert.strictEqual(r.valid, true)
  })

  it('rejects invalid side', () => {
    const r = validateOrderBody({
      side: 'invalid',
      type: 'limit',
      amount: 1,
      price: 1,
      pair: 'BTCUSD',
    })
    assert.strictEqual(r.valid, false)
    assert.ok(r.errors.some((e) => e.includes('side')))
  })

  it('rejects invalid type', () => {
    const r = validateOrderBody({
      side: 'buy',
      type: 'invalid',
      amount: 1,
      price: 1,
      pair: 'BTCUSD',
    })
    assert.strictEqual(r.valid, false)
    assert.ok(r.errors.some((e) => e.includes('type')))
  })

  it('rejects amount <= 0', () => {
    const r = validateOrderBody({
      side: 'buy',
      type: 'limit',
      amount: 0,
      price: 1,
      pair: 'BTCUSD',
    })
    assert.strictEqual(r.valid, false)
    assert.ok(r.errors.some((e) => e.includes('greater than 0')))
  })

  it('rejects invalid pair', () => {
    const r = validateOrderBody({
      side: 'buy',
      type: 'limit',
      amount: 1,
      price: 1,
      pair: 'INVALID',
    })
    assert.strictEqual(r.valid, false)
    assert.ok(r.errors.some((e) => e.includes('pair')))
  })

  it('rejects amount with more than 2 decimal places', () => {
    const r = validateOrderBody({
      side: 'buy',
      type: 'limit',
      amount: 1.123,
      price: 1,
      pair: 'BTCUSD',
    })
    assert.strictEqual(r.valid, false)
    assert.ok(r.errors.some((e) => e.includes('2 decimal')))
  })
})

describe('validateOrderPrice', () => {
  const btcPrice = 100150.4

  it('accepts buy limit when price < market', () => {
    const r = validateOrderPrice('limit', 'buy', 99000, 'BTCUSD')
    assert.strictEqual(r.valid, true)
  })

  it('rejects buy limit when price >= market', () => {
    const r = validateOrderPrice('limit', 'buy', btcPrice, 'BTCUSD')
    assert.strictEqual(r.valid, false)
    assert.ok(r.error.includes('lower'))
  })

  it('accepts sell limit when price > market', () => {
    const r = validateOrderPrice('limit', 'sell', 101000, 'BTCUSD')
    assert.strictEqual(r.valid, true)
  })

  it('rejects sell limit when price <= market', () => {
    const r = validateOrderPrice('limit', 'sell', 99000, 'BTCUSD')
    assert.strictEqual(r.valid, false)
    assert.ok(r.error.includes('higher'))
  })

  it('accepts buy stop when price > market', () => {
    const r = validateOrderPrice('stop', 'buy', 101000, 'BTCUSD')
    assert.strictEqual(r.valid, true)
  })

  it('rejects buy stop when price <= market', () => {
    const r = validateOrderPrice('stop', 'buy', 99000, 'BTCUSD')
    assert.strictEqual(r.valid, false)
    assert.ok(r.error.includes('higher'))
  })

  it('accepts sell stop when price < market', () => {
    const r = validateOrderPrice('stop', 'sell', 99000, 'BTCUSD')
    assert.strictEqual(r.valid, true)
  })

  it('rejects sell stop when price >= market', () => {
    const r = validateOrderPrice('stop', 'sell', 101000, 'BTCUSD')
    assert.strictEqual(r.valid, false)
    assert.ok(r.error.includes('lower'))
  })

  it('market order has no price validation', () => {
    const r = validateOrderPrice('market', 'buy', 999999, 'BTCUSD')
    assert.strictEqual(r.valid, true)
  })
})

describe('buildOrderFromBody', () => {
  it('builds order with id and timestamps', () => {
    const body = {
      side: 'buy',
      type: 'limit',
      amount: 1,
      price: 99000,
      pair: 'BTCUSD',
    }
    const order = buildOrderFromBody(body, 'id-1', '2024-01-01T00:00:00.000Z', '2024-01-01T00:00:00.000Z')
    assert.strictEqual(order.id, 'id-1')
    assert.strictEqual(order.side, 'buy')
    assert.strictEqual(order.type, 'limit')
    assert.strictEqual(order.amount, 1)
    assert.strictEqual(order.price, 99000)
    assert.strictEqual(order.status, 'open')
    assert.strictEqual(order.pair, 'BTCUSD')
    assert.strictEqual(order.deletedAt, null)
  })

  it('market order has price null', () => {
    const body = { side: 'buy', type: 'market', amount: 1, pair: 'BTCUSD' }
    const order = buildOrderFromBody(body, 'id-2', 'now', 'now')
    assert.strictEqual(order.price, null)
  })
})
