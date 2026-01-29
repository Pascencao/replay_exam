/**
 * Store en memoria para trade orders.
 * Los datos se pierden al reiniciar el servidor.
 */

export interface Order {
  id: string
  side: string
  type: string
  amount: number
  price: number
  status?: string
  pair: string
  createdAt: string
  updatedAt: string
}

const orders = new Map<string, Order>()

export function addOrder(order: Order): Order {
  orders.set(order.id, order)
  return order
}

export function getOrderById(id: string): Order | null {
  return orders.get(id) ?? null
}

export function getAllOrders(): Order[] {
  return Array.from(orders.values())
}

export function hasOrder(id: string): boolean {
  return orders.has(id)
}
