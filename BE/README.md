# Trade Orders API

API REST para gestionar órdenes de trading (`trade_order`). Backend en Node.js con Express, store en memoria, validaciones de precio por tipo de orden y documentación Swagger.

## Requisitos

- Node.js >= 18
- pnpm (recomendado) o npm

## Instalación y ejecución local

```bash
# Instalar dependencias
pnpm install

# Modo desarrollo (reinicio automático)
pnpm run dev

# Modo producción
pnpm start
```

El servidor queda en **http://localhost:3000**.

- **Swagger UI**: http://localhost:3000/api-docs
- **Raíz**: http://localhost:3000

## Tests

```bash
pnpm test
```

Se ejecutan tests unitarios del modelo, del store y de los endpoints (estos últimos requieren `pnpm install` previo).

## Especificación

### Modelo `trade_order`

| Campo      | Tipo     | Descripción                                      |
|-----------|----------|--------------------------------------------------|
| id        | UUID     | Identificador único (generado por el servidor)   |
| side      | string   | `"buy"` \| `"sell"`                               |
| type      | string   | `"limit"` \| `"market"` \| `"stop"`               |
| amount    | decimal  | Máx. 2 decimales, > 0                            |
| price     | decimal  | Máx. 5 decimales; no aplica para `market`        |
| status    | string   | `"open"` \| `"cancelled"` \| `"executed"` (default: `"open"`) |
| pair      | string   | `"BTCUSD"` \| `"EURUSD"` \| `"ETHUSD"`           |
| createdAt | timestamp| Fecha de creación                                |
| updatedAt | timestamp| Fecha de última actualización                    |

### Precios de referencia (validación)

- **BTCUSD**: 100150.4
- **EURUSD**: 1.035
- **ETHUSD**: 3310

### Reglas de validación de precio

- **Limit**: compra → precio < mercado; venta → precio > mercado.
- **Market**: no se valida precio (se ejecuta al precio de mercado).
- **Stop**: compra → precio > mercado; venta → precio < mercado.

### Endpoints

| Método | Ruta               | Descripción                    |
|--------|---------------------|--------------------------------|
| POST   | /trade_orders       | Crear orden                    |
| GET    | /trade_orders       | Listar órdenes (paginado)      |
| GET    | /trade_orders/:id   | Obtener una orden por id       |
| PUT    | /trade_orders/:id   | Actualizar orden               |
| DELETE | /trade_orders/:id   | Soft delete de una orden       |

**Paginación** (GET /trade_orders): `?page=1&limit=10` (default: page=1, limit=10).

**Soft delete**: DELETE no borra el registro; se marca con `deletedAt`. Las listas y el GET por id no devuelven órdenes eliminadas.

## Estructura del proyecto

```
├── config/
│   └── marketPrices.js   # Precios de pares y helpers
├── models/
│   └── tradeOrder.js     # Validaciones y build de órdenes
├── controllers/
│   └── tradeOrdersController.js
├── routes/
│   └── tradeOrders.js
├── tests/
│   ├── model/
│   │   └── tradeOrder.test.js
│   ├── store.test.js
│   └── routes/
│       └── tradeOrders.test.js
├── store.js              # Store en memoria (soft delete, paginación)
├── app.js                # Express app + Swagger
└── index.js              # Arranque del servidor
```

## Ejemplo de petición (crear orden)

```bash
curl -X POST http://localhost:3000/trade_orders \
  -H "Content-Type: application/json" \
  -d '{
    "side": "buy",
    "type": "limit",
    "amount": 1.5,
    "price": 99000,
    "pair": "BTCUSD"
  }'
```

Respuesta esperada: **201** con el objeto de la orden (incluye `id`, `createdAt`, `updatedAt`).
