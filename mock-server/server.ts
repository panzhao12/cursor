import express from 'express'
import cors from 'cors'
import bodyParser from 'body-parser'
import { MockConfig, MockEndpoint } from './types'
import { DataGenerator } from './data-generator'

export class MockServer {
  private app: express.Application
  private config: MockConfig
  private dataGenerator: DataGenerator

  constructor(config: MockConfig) {
    this.app = express()
    this.config = config
    this.dataGenerator = DataGenerator.getInstance()
    this.setupMiddleware()
    this.setupRoutes()
  }

  private setupMiddleware(): void {
    // CORS setup
    const corsOptions = {
      origin: this.config.cors?.origin || '*',
      credentials: this.config.cors?.credentials || false,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-requested-with']
    }
    this.app.use(cors(corsOptions))

    // Body parser
    this.app.use(bodyParser.json({ limit: '50mb' }))
    this.app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }))

    // Request logging
    this.app.use((req, res, next) => {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
      next()
    })

    // Global middleware
    if (this.config.globalMiddleware) {
      this.config.globalMiddleware.forEach(middleware => {
        this.app.use(middleware)
      })
    }
  }

  private setupRoutes(): void {
    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        endpoints: this.config.endpoints.map(e => `${e.method} ${e.path}`)
      })
    })

    // Setup configured endpoints
    this.config.endpoints.forEach(endpoint => {
      this.setupEndpoint(endpoint)
    })

    // Catch-all for undefined routes
    this.app.use('*', (req, res) => {
      res.status(404).json({
        error: 'Endpoint not found',
        availableEndpoints: this.config.endpoints.map(e => `${e.method} ${e.path}`)
      })
    })
  }

  private setupEndpoint(endpoint: MockEndpoint): void {
    const method = endpoint.method.toLowerCase() as keyof express.Application

    // Apply endpoint-specific middleware
    const middlewares = endpoint.middleware || []

    const handler = async (req: express.Request, res: express.Response) => {
      try {
        // Apply delay if specified
        if (endpoint.response.delay) {
          await new Promise(resolve => setTimeout(resolve, endpoint.response.delay))
        }

        // Generate response data
        let responseData
        if (endpoint.response.schema.type === 'array' || endpoint.response.count) {
          const count = endpoint.response.count || 10
          responseData = this.dataGenerator.generateList(endpoint.response.schema, count)
        } else {
          responseData = this.dataGenerator.generate(endpoint.response.schema)
        }

        // Set status code
        const statusCode = endpoint.response.status || 200

        // Handle different HTTP methods
        switch (endpoint.method) {
          case 'POST':
          case 'PUT':
          case 'PATCH':
            // Echo back the request body along with generated data for mutations
            responseData = {
              ...req.body,
              id: this.dataGenerator.generate({ type: 'string', format: 'uuid' }),
              ...responseData,
              updatedAt: new Date().toISOString()
            }
            break
          case 'DELETE':
            responseData = {
              success: true,
              id: req.params.id || this.dataGenerator.generate({ type: 'string', format: 'uuid' }),
              deletedAt: new Date().toISOString()
            }
            break
        }

        res.status(statusCode).json(responseData)
      } catch (error) {
        console.error('Error generating mock response:', error)
        res.status(500).json({
          error: 'Internal server error',
          message: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    // Register the route with middleware
    if (middlewares.length > 0) {
      this.app[method](endpoint.path, ...middlewares, handler)
    } else {
      this.app[method](endpoint.path, handler)
    }

    console.log(`Registered endpoint: ${endpoint.method} ${endpoint.path}`)
  }

  public start(): Promise<void> {
    return new Promise((resolve) => {
      const port = this.config.port || 3001
      this.app.listen(port, () => {
        console.log(`🚀 Mock server running on port ${port}`)
        console.log(`📋 Available endpoints:`)
        this.config.endpoints.forEach(endpoint => {
          console.log(`   ${endpoint.method} http://localhost:${port}${endpoint.path}`)
        })
        console.log(`🏥 Health check: http://localhost:${port}/health`)
        resolve()
      })
    })
  }

  public getApp(): express.Application {
    return this.app
  }
}

// Factory function for easier usage
export function createMockServer(config: MockConfig): MockServer {
  return new MockServer(config)
}