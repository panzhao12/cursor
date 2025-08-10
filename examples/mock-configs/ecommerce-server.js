// Example configuration for e-commerce mock server
const { MockConfigBuilder, SchemaBuilder, CommonSchemas } = require('../../mock-server')

const config = new MockConfigBuilder()
  .port(3002)
  .cors('*', true)
  
  // Products
  .addRESTResource('products', CommonSchemas.Product, {
    basePath: '/api',
    listCount: 25,
    includeTimestamps: true
  })
  
  // Orders
  .addRESTResource('orders', CommonSchemas.Order, {
    basePath: '/api',
    listCount: 20,
    includeTimestamps: true
  })
  
  // Categories
  .addRESTResource('categories', SchemaBuilder.object({
    id: SchemaBuilder.string({ format: 'uuid' }),
    name: SchemaBuilder.string({ length: 15 }),
    description: SchemaBuilder.string({ length: 50 }),
    parentId: SchemaBuilder.string({ format: 'uuid' }),
    level: SchemaBuilder.number(0, 3),
    productCount: SchemaBuilder.number(0, 100),
    isActive: SchemaBuilder.boolean()
  }), {
    basePath: '/api',
    listCount: 10
  })
  
  // Shopping cart endpoints
  .addEndpoint({
    path: '/api/cart',
    method: 'GET',
    response: {
      schema: SchemaBuilder.object({
        items: SchemaBuilder.array(
          SchemaBuilder.object({
            productId: SchemaBuilder.string({ format: 'uuid' }),
            product: CommonSchemas.Product,
            quantity: SchemaBuilder.number(1, 5),
            addedAt: SchemaBuilder.date()
          }),
          3
        ),
        total: SchemaBuilder.number(50, 500),
        itemCount: SchemaBuilder.number(1, 10)
      })
    }
  })
  
  .addEndpoint({
    path: '/api/cart/add',
    method: 'POST',
    response: {
      schema: SchemaBuilder.object({
        success: SchemaBuilder.boolean(),
        item: SchemaBuilder.object({
          productId: SchemaBuilder.string({ format: 'uuid' }),
          quantity: SchemaBuilder.number(1, 5)
        }),
        cartTotal: SchemaBuilder.number(50, 500)
      })
    }
  })
  
  // Product search endpoint
  .addEndpoint({
    path: '/api/products/search',
    method: 'GET',
    response: {
      schema: SchemaBuilder.array(CommonSchemas.Product, 10),
      count: 10
    }
  })
  
  // Analytics endpoints
  .addEndpoint({
    path: '/api/analytics/sales',
    method: 'GET',
    response: {
      schema: SchemaBuilder.object({
        totalRevenue: SchemaBuilder.number(10000, 100000),
        totalOrders: SchemaBuilder.number(100, 1000),
        averageOrderValue: SchemaBuilder.number(50, 200),
        topProducts: SchemaBuilder.array(
          SchemaBuilder.object({
            productId: SchemaBuilder.string({ format: 'uuid' }),
            name: SchemaBuilder.string({ length: 20 }),
            sales: SchemaBuilder.number(10, 500),
            revenue: SchemaBuilder.number(1000, 10000)
          }),
          5
        ),
        salesByMonth: SchemaBuilder.array(
          SchemaBuilder.object({
            month: SchemaBuilder.string({ length: 10 }),
            sales: SchemaBuilder.number(1000, 10000),
            orders: SchemaBuilder.number(50, 500)
          }),
          12
        )
      })
    }
  })
  
  // Inventory endpoints
  .addEndpoint({
    path: '/api/inventory/low-stock',
    method: 'GET',
    response: {
      schema: SchemaBuilder.array(
        SchemaBuilder.object({
          productId: SchemaBuilder.string({ format: 'uuid' }),
          name: SchemaBuilder.string({ length: 20 }),
          currentStock: SchemaBuilder.number(0, 10),
          minimumStock: SchemaBuilder.number(5, 20),
          category: SchemaBuilder.enum(['electronics', 'clothing', 'books', 'home', 'sports'])
        }),
        8
      )
    }
  })

  .build()

const { createMockServer } = require('../../mock-server')

const server = createMockServer(config)
server.start().then(() => {
  console.log('🛒 E-commerce mock server is ready!')
  console.log('💡 Try these endpoints:')
  console.log('   GET    http://localhost:3002/api/products')
  console.log('   GET    http://localhost:3002/api/orders')
  console.log('   GET    http://localhost:3002/api/categories')
  console.log('   GET    http://localhost:3002/api/cart')
  console.log('   GET    http://localhost:3002/api/analytics/sales')
  console.log('   GET    http://localhost:3002/api/inventory/low-stock')
})