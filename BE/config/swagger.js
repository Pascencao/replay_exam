function createSwaggerSpec(port) {
  return {
    openapi: '3.0.0',
    info: {
      title: 'Trade Orders API',
      version: '1.0.0',
      description: 'RESTful API para gestionar órdenes de trading (trade_order).',
    },
    servers: [{ url: `http://localhost:${port}`, description: 'Local' }],
    paths: {
      '/trade_orders': {
        post: {
          summary: 'Crear orden',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['side', 'type', 'amount', 'price', 'pair'],
                  properties: {
                    side: { type: 'string', enum: ['buy', 'sell'] },
                    type: { type: 'string', enum: ['limit', 'market', 'stop'] },
                    amount: { type: 'number', description: 'Máx. 2 decimales' },
                    price: { type: 'number', description: 'Máx. 5 decimales; no requerido para market' },
                    status: { type: 'string', enum: ['open', 'cancelled', 'executed'], default: 'open' },
                    pair: { type: 'string', enum: ['BTCUSD', 'EURUSD', 'ETHUSD'] },
                  },
                },
              },
            },
          },
          responses: { 201: { description: 'Orden creada' }, 400: { description: 'Error de validación' } },
        },
        get: {
          summary: 'Listar órdenes (paginado)',
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
          ],
          responses: { 200: { description: 'Lista paginada' } },
        },
      },
      '/trade_orders/{id}': {
        get: {
          summary: 'Obtener orden por id',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: { 200: { description: 'Orden' }, 404: { description: 'No encontrada' } },
        },
        put: {
          summary: 'Actualizar orden',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    side: { type: 'string', enum: ['buy', 'sell'] },
                    type: { type: 'string', enum: ['limit', 'market', 'stop'] },
                    amount: { type: 'number' },
                    price: { type: 'number' },
                    status: { type: 'string', enum: ['open', 'cancelled', 'executed'] },
                    pair: { type: 'string', enum: ['BTCUSD', 'EURUSD', 'ETHUSD'] },
                  },
                },
              },
            },
          },
          responses: { 200: { description: 'Orden actualizada' }, 404: { description: 'No encontrada' } },
        },
        delete: {
          summary: 'Eliminar orden (soft delete)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: { 200: { description: 'Orden eliminada' }, 404: { description: 'No encontrada' } },
        },
      },
    },
  }
}

module.exports = { createSwaggerSpec }
