const crypto = require('crypto')
const store = require('../store')
const {
  validateOrderBody,
  validateOrderPrice,
  buildOrderFromBody,
} = require('../models/tradeOrder')

function create(req, res) {
  try {
    const body = req.body
    const bodyValidation = validateOrderBody(body)
    if (!bodyValidation.valid) {
      return res.status(400).json({ error: bodyValidation.errors.join('; ') })
    }
    const priceValidation = validateOrderPrice(body.type, body.side, body.price, body.pair)
    if (!priceValidation.valid) {
      return res.status(400).json({ error: priceValidation.error })
    }
    const now = new Date().toISOString()
    const id = crypto.randomUUID()
    const order = buildOrderFromBody(body, id, now, now)
    store.addOrder(order)
    return res.status(201).json(order)
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' })
  }
}

function list(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1)
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10))
    const result = store.getOrdersPaginated({ page, limit })
    return res.status(200).json(result)
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' })
  }
}

function getById(req, res) {
  try {
    const order = store.getOrderById(req.params.id)
    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }
    return res.status(200).json(order)
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' })
  }
}

function update(req, res) {
  try {
    const order = store.getOrderById(req.params.id)
    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }
    const body = req.body
    const allowed = ['side', 'type', 'amount', 'price', 'status', 'pair']
    const updates = {}
    for (const key of allowed) {
      if (body[key] !== undefined) updates[key] = body[key]
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' })
    }
    const bodyValidation = validateOrderBody({ ...order, ...updates })
    if (!bodyValidation.valid) {
      return res.status(400).json({ error: bodyValidation.errors.join('; ') })
    }
    if (updates.type !== undefined || updates.side !== undefined || updates.price !== undefined || updates.pair !== undefined) {
      const type = updates.type ?? order.type
      const side = updates.side ?? order.side
      const price = updates.price ?? order.price
      const pair = updates.pair ?? order.pair
      if (type !== 'market') {
        const priceValidation = validateOrderPrice(type, side, price, pair)
        if (!priceValidation.valid) {
          return res.status(400).json({ error: priceValidation.error })
        }
      }
    }
    if (updates.amount !== undefined) updates.amount = Number(updates.amount)
    if (updates.price !== undefined && updates.type !== 'market') updates.price = Number(updates.price)
    const updated = store.updateOrder(req.params.id, updates)
    return res.status(200).json(updated)
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' })
  }
}

function remove(req, res) {
  try {
    const order = store.getOrderById(req.params.id, true)
    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }
    if (order.deletedAt) {
      return res.status(200).json({ message: 'Order already deleted', order })
    }
    const deleted = store.softDeleteOrder(req.params.id)
    return res.status(200).json({ message: 'Order deleted', order: deleted })
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' })
  }
}

module.exports = {
  create,
  list,
  getById,
  update,
  remove,
}
