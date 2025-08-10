export interface MockDataSchema {
  type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'date' | 'enum' | 'nested'
  properties?: Record<string, MockDataSchema>
  items?: MockDataSchema
  format?: string
  min?: number
  max?: number
  length?: number
  values?: any[]
  required?: boolean
  pattern?: string
  faker?: string // Faker.js method name
  custom?: () => any
}

export interface MockEndpoint {
  path: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  response: {
    schema: MockDataSchema
    count?: number // For arrays
    delay?: number // Response delay in ms
    status?: number
  }
  middleware?: ((req: any, res: any, next: any) => void)[]
}

export interface MockConfig {
  port?: number
  baseUrl?: string
  endpoints: MockEndpoint[]
  globalMiddleware?: ((req: any, res: any, next: any) => void)[]
  cors?: {
    origin?: string | string[]
    credentials?: boolean
  }
}

export interface GeneratedData {
  [key: string]: any
}