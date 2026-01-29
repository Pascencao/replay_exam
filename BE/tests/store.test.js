const { describe, it } = require('node:test')
const assert = require('node:assert')
const crypto = require('crypto')
const store = require('../store')

function makeOrder(overrides = {}) {
  const id = overrides.id ?? crypto.randomUUID()
  return {
    id,
    side: 'buy',
    type: 'limit',
    amount: 1,
    price: 99000,
    status: 'open',
    pair: 'BTCUSD',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    deletedAt: null,
    ...overrides,
  }
}

describe('store', () => {
  it('addOrder and getOrderById', () => {
    const order = makeOrder()
    store.addOrder(order)
    const found = store.getOrderById(order.id)
    assert.ok(found)
    assert.strictEqual(found.id, order.id)
    assert.strictEqual(found.side, 'buy')
  })

  it('getOrderById returns null for missing id', () => {
    const found = store.getOrderById('non-existent-id-' + crypto.randomUUID())
    assert.strictEqual(found, null)
  })

  it('getOrdersPaginated returns pagination structure', () => {
    const result = store.getOrdersPaginated({ page: 1, limit: 10 })
    assert.ok(Array.isArray(result.items))
    assert.ok(result.pagination)
    assert.strictEqual(typeof result.pagination.page, 'number')
    assert.strictEqual(typeof result.pagination.limit, 'number')
    assert.strictEqual(typeof result.pagination.total, 'number')
    assert.strictEqual(typeof result.pagination.totalPages, 'number')
  })

  it('softDeleteOrder sets deletedAt and getOrderById excludes deleted', () => {
    const order = makeOrder()
    store.addOrder(order)
    const deleted = store.softDeleteOrder(order.id)
    assert.ok(deleted.deletedAt)
    const found = store.getOrderById(order.id)
    assert.strictEqual(found, null)
    const foundIncludingDeleted = store.getOrderById(order.id, true)
    assert.ok(foundIncludingDeleted)
    assert.ok(foundIncludingDeleted.deletedAt)
  })

  it('updateOrder updates fields', () => {
    const order = makeOrder()
    store.addOrder(order)
    const updated = store.updateOrder(order.id, { status: 'cancelled' })
    assert.strictEqual(updated.status, 'cancelled')
    const found = store.getOrderById(order.id)
    assert.strictEqual(found.status, 'cancelled')
  })

  it('hasOrder returns true for existing order', () => {
    const order = makeOrder()
    store.addOrder(order)
    assert.strictEqual(store.hasOrder(order.id), true)
  })

  it('hasOrder returns false for deleted order by default', () => {
    const order = makeOrder()
    store.addOrder(order)
    store.softDeleteOrder(order.id)
    assert.strictEqual(store.hasOrder(order.id), false)
    assert.strictEqual(store.hasOrder(order.id, true), true)
  })
})
