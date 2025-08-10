// Example configuration for user management mock server
const { MockConfigBuilder, SchemaBuilder, CommonSchemas } = require('../../mock-server')

const config = new MockConfigBuilder()
  .port(3001)
  .cors('*', true)
  
  // Add RESTful user management endpoints
  .addRESTResource('users', CommonSchemas.User, {
    basePath: '/api',
    listCount: 15,
    includeTimestamps: true
  })
  
  // Add custom authentication endpoints
  .addEndpoint({
    path: '/api/auth/login',
    method: 'POST',
    response: {
      schema: SchemaBuilder.object({
        token: SchemaBuilder.string({ format: 'uuid' }),
        user: CommonSchemas.User,
        expiresIn: SchemaBuilder.number(3600, 86400)
      }),
      status: 200
    }
  })
  
  .addEndpoint({
    path: '/api/auth/logout',
    method: 'POST',
    response: {
      schema: SchemaBuilder.object({
        success: SchemaBuilder.boolean(),
        message: SchemaBuilder.string()
      }),
      status: 200
    }
  })
  
  // Add user stats endpoint
  .addEndpoint({
    path: '/api/users/stats',
    method: 'GET',
    response: {
      schema: SchemaBuilder.object({
        totalUsers: SchemaBuilder.number(100, 1000),
        activeUsers: SchemaBuilder.number(50, 800),
        newUsersToday: SchemaBuilder.number(0, 20),
        usersByRole: SchemaBuilder.object({
          admin: SchemaBuilder.number(1, 10),
          moderator: SchemaBuilder.number(5, 50),
          user: SchemaBuilder.number(50, 500)
        })
      })
    }
  })

  .build()

const { createMockServer } = require('../../mock-server')

const server = createMockServer(config)
server.start().then(() => {
  console.log('🎭 User management mock server is ready!')
  console.log('💡 Try these endpoints:')
  console.log('   GET    http://localhost:3001/api/users')
  console.log('   POST   http://localhost:3001/api/users')
  console.log('   POST   http://localhost:3001/api/auth/login')
  console.log('   GET    http://localhost:3001/api/users/stats')
})