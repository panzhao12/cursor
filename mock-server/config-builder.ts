import { MockConfig, MockEndpoint, MockDataSchema } from './types'

export class MockConfigBuilder {
  private config: MockConfig

  constructor() {
    this.config = {
      port: 3001,
      baseUrl: '',
      endpoints: [],
      cors: {
        origin: '*',
        credentials: false
      }
    }
  }

  public port(port: number): MockConfigBuilder {
    this.config.port = port
    return this
  }

  public baseUrl(url: string): MockConfigBuilder {
    this.config.baseUrl = url
    return this
  }

  public cors(origin: string | string[], credentials: boolean = false): MockConfigBuilder {
    this.config.cors = { origin, credentials }
    return this
  }

  public addEndpoint(endpoint: MockEndpoint): MockConfigBuilder {
    this.config.endpoints.push(endpoint)
    return this
  }

  public addGlobalMiddleware(middleware: (req: any, res: any, next: any) => void): MockConfigBuilder {
    if (!this.config.globalMiddleware) {
      this.config.globalMiddleware = []
    }
    this.config.globalMiddleware.push(middleware)
    return this
  }

  // Convenience methods for common endpoint types
  public addRESTResource(
    resourceName: string,
    schema: MockDataSchema,
    options?: {
      basePath?: string
      listCount?: number
      includeTimestamps?: boolean
    }
  ): MockConfigBuilder {
    const basePath = options?.basePath || '/api'
    const resourcePath = `${basePath}/${resourceName}`
    const listCount = options?.listCount || 10
    const includeTimestamps = options?.includeTimestamps !== false

    // Add timestamps to schema if requested
    let enhancedSchema = schema
    if (includeTimestamps && schema.type === 'object' && schema.properties) {
      enhancedSchema = {
        ...schema,
        properties: {
          ...schema.properties,
          createdAt: { type: 'date', required: true },
          updatedAt: { type: 'date', required: true }
        }
      }
    }

    // GET /resource - List all items
    this.addEndpoint({
      path: resourcePath,
      method: 'GET',
      response: {
        schema: enhancedSchema,
        count: listCount
      }
    })

    // GET /resource/:id - Get single item
    this.addEndpoint({
      path: `${resourcePath}/:id`,
      method: 'GET',
      response: {
        schema: enhancedSchema
      }
    })

    // POST /resource - Create new item
    this.addEndpoint({
      path: resourcePath,
      method: 'POST',
      response: {
        schema: enhancedSchema,
        status: 201
      }
    })

    // PUT /resource/:id - Update item
    this.addEndpoint({
      path: `${resourcePath}/:id`,
      method: 'PUT',
      response: {
        schema: enhancedSchema
      }
    })

    // DELETE /resource/:id - Delete item
    this.addEndpoint({
      path: `${resourcePath}/:id`,
      method: 'DELETE',
      response: {
        schema: {
          type: 'object',
          properties: {
            success: { type: 'boolean', required: true },
            id: { type: 'string', required: true },
            deletedAt: { type: 'date', required: true }
          }
        }
      }
    })

    return this
  }

  public build(): MockConfig {
    return { ...this.config }
  }
}

// Schema builder helpers
export class SchemaBuilder {
  public static object(properties: Record<string, MockDataSchema>): MockDataSchema {
    return {
      type: 'object',
      properties
    }
  }

  public static array(items: MockDataSchema, maxCount: number = 10): MockDataSchema {
    return {
      type: 'array',
      items,
      max: maxCount
    }
  }

  public static string(options?: {
    format?: string
    length?: number
    pattern?: string
  }): MockDataSchema {
    return {
      type: 'string',
      ...options
    }
  }

  public static number(min: number = 0, max: number = 100): MockDataSchema {
    return {
      type: 'number',
      min,
      max
    }
  }

  public static boolean(): MockDataSchema {
    return {
      type: 'boolean'
    }
  }

  public static date(): MockDataSchema {
    return {
      type: 'date'
    }
  }

  public static enum(values: any[]): MockDataSchema {
    return {
      type: 'enum',
      values
    }
  }

  public static custom(generator: () => any): MockDataSchema {
    return {
      type: 'string', // fallback type
      custom: generator
    }
  }
}

// Predefined common schemas
export const CommonSchemas = {
  User: SchemaBuilder.object({
    id: SchemaBuilder.string({ format: 'uuid' }),
    firstName: SchemaBuilder.string({ format: 'firstname' }),
    lastName: SchemaBuilder.string({ format: 'lastname' }),
    email: SchemaBuilder.string({ format: 'email' }),
    phone: SchemaBuilder.string({ format: 'phone' }),
    address: SchemaBuilder.string({ format: 'address' }),
    avatar: SchemaBuilder.string({ format: 'url' }),
    isActive: SchemaBuilder.boolean(),
    role: SchemaBuilder.enum(['admin', 'user', 'moderator'])
  }),

  Product: SchemaBuilder.object({
    id: SchemaBuilder.string({ format: 'uuid' }),
    name: SchemaBuilder.string({ length: 15 }),
    description: SchemaBuilder.string({ length: 50 }),
    price: SchemaBuilder.number(10, 1000),
    currency: SchemaBuilder.string({ format: 'currency' }),
    category: SchemaBuilder.enum(['electronics', 'clothing', 'books', 'home', 'sports']),
    inStock: SchemaBuilder.boolean(),
    tags: SchemaBuilder.array(SchemaBuilder.string({ length: 8 }), 5),
    imageUrl: SchemaBuilder.string({ format: 'url' })
  }),

  Order: SchemaBuilder.object({
    id: SchemaBuilder.string({ format: 'uuid' }),
    userId: SchemaBuilder.string({ format: 'uuid' }),
    status: SchemaBuilder.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
    total: SchemaBuilder.number(20, 500),
    currency: SchemaBuilder.string({ format: 'currency' }),
    items: SchemaBuilder.array(
      SchemaBuilder.object({
        productId: SchemaBuilder.string({ format: 'uuid' }),
        quantity: SchemaBuilder.number(1, 5),
        price: SchemaBuilder.number(10, 100)
      }),
      3
    ),
    shippingAddress: SchemaBuilder.string({ format: 'address' })
  }),

  Post: SchemaBuilder.object({
    id: SchemaBuilder.string({ format: 'uuid' }),
    title: SchemaBuilder.string({ length: 25 }),
    content: SchemaBuilder.string({ length: 200 }),
    authorId: SchemaBuilder.string({ format: 'uuid' }),
    authorName: SchemaBuilder.string({ format: 'name' }),
    tags: SchemaBuilder.array(SchemaBuilder.string({ length: 10 }), 4),
    likes: SchemaBuilder.number(0, 1000),
    published: SchemaBuilder.boolean(),
    publishedAt: SchemaBuilder.date()
  })
}