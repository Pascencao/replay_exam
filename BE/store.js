const orders = new Map()

function addOrder(order) {
  orders.set(order.id, order)
  return order
}

function getOrderById(id, includeDeleted = false) {
  const order = orders.get(id) ?? null
  if (!order) return null
  if (!includeDeleted && order.deletedAt) return null
  return order
}

function getAllOrders(includeDeleted = false) {
  const list = Array.from(orders.values())
  return includeDeleted ? list : list.filter((o) => !o.deletedAt)
}

function getOrdersPaginated(options = {}) {
  const { page = 1, limit = 10, includeDeleted = false } = options
  const all = getAllOrders(includeDeleted)
  const total = all.length
  const totalPages = Math.ceil(total / limit) || 1
  const p = Math.max(1, Math.min(page, totalPages))
  const offset = (p - 1) * limit
  const items = all.slice(offset, offset + limit)
  return {
    items,
    pagination: {
      page: p,
      limit,
      total,
      totalPages,
    },
  }
}

function updateOrder(id, updates) {
  const order = orders.get(id)
  if (!order || order.deletedAt) return null
  const updated = { ...order, ...updates, updatedAt: new Date().toISOString() }
  orders.set(id, updated)
  return updated
}

function softDeleteOrder(id) {
  const order = orders.get(id)
  if (!order) return null
  if (order.deletedAt) return order
  const deletedAt = new Date().toISOString()
  const updated = { ...order, deletedAt, updatedAt: deletedAt }
  orders.set(id, updated)
  return updated
}

function hasOrder(id, includeDeleted = false) {
  const order = orders.get(id)
  if (!order) return false
  return includeDeleted || !order.deletedAt
}

module.exports = {
  addOrder,
  getOrderById,
  getAllOrders,
  getOrdersPaginated,
  updateOrder,
  softDeleteOrder,
  hasOrder,
}
