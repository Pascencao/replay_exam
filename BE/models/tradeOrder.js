const { getMarketPrice, isValidPair, VALID_PAIRS } = require('../config/marketPrices')

const SIDES = ['buy', 'sell']
const TYPES = ['limit', 'market', 'stop']
const STATUSES = ['open', 'cancelled', 'executed']

function validateOrderBody(body) {
  const errors = []
  const { side, type, amount, price, status, pair } = body

  if (!side || !SIDES.includes(side)) {
    errors.push('side must be "buy" or "sell"')
  }
  if (!type || !TYPES.includes(type)) {
    errors.push('type must be "limit", "market" or "stop"')
  }

  const amountNum = Number(amount)
  if (amount == null || amount === '' || Number.isNaN(amountNum)) {
    errors.push('amount is required and must be a number')
  } else if (amountNum <= 0) {
    errors.push('amount must be greater than 0')
  } else if (decimalPlaces(amount) > 2) {
    errors.push('amount must have at most 2 decimal places')
  }

  const priceNum = Number(price)
  if (type !== 'market') {
    if (price == null || price === '' || Number.isNaN(priceNum)) {
      errors.push('price is required for limit and stop orders')
    } else if (decimalPlaces(price) > 5) {
      errors.push('price must have at most 5 decimal places')
    }
  }

  if (status != null && !STATUSES.includes(status)) {
    errors.push('status must be "open", "cancelled" or "executed"')
  }

  if (!pair || typeof pair !== 'string') {
    errors.push('pair is required')
  } else if (!isValidPair(pair)) {
    errors.push(`pair must be one of: ${VALID_PAIRS.join(', ')}`)
  }

  return { valid: errors.length === 0, errors }
}

function validateOrderPrice(type, side, price, pair) {
  if (type === 'market') return { valid: true }
  const marketPrice = getMarketPrice(pair)
  if (marketPrice == null) return { valid: false, error: 'Invalid pair' }
  const p = Number(price)
  if (Number.isNaN(p)) return { valid: false, error: 'Invalid price' }

  if (type === 'limit') {
    if (side === 'buy' && p >= marketPrice) {
      return { valid: false, error: 'Buy limit order price must be lower than current market price' }
    }
    if (side === 'sell' && p <= marketPrice) {
      return { valid: false, error: 'Sell limit order price must be higher than current market price' }
    }
  }
  if (type === 'stop') {
    if (side === 'buy' && p <= marketPrice) {
      return { valid: false, error: 'Buy stop order price must be higher than current market price' }
    }
    if (side === 'sell' && p >= marketPrice) {
      return { valid: false, error: 'Sell stop order price must be lower than current market price' }
    }
  }
  return { valid: true }
}

function decimalPlaces(value) {
  const s = String(value)
  const i = s.indexOf('.')
  return i === -1 ? 0 : s.length - i - 1
}

function buildOrderFromBody(body, id, createdAt, updatedAt) {
  return {
    id,
    side: body.side,
    type: body.type,
    amount: Number(body.amount),
    price: body.type === 'market' ? null : Number(body.price),
    status: body.status ?? 'open',
    pair: body.pair,
    createdAt,
    updatedAt,
    deletedAt: null,
  }
}

module.exports = {
  SIDES,
  TYPES,
  STATUSES,
  validateOrderBody,
  validateOrderPrice,
  buildOrderFromBody,
}
