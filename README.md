# Vue Component Library with Flexible Mock Backend

A comprehensive Vue.js component library with an integrated, highly flexible mock backend system that can adapt to any data type and project requirements.

## 🌟 Features

### Component Library
- **DataTable**: Flexible data table with sorting, pagination, searching, and custom formatting
- **DynamicForm**: Auto-generating forms based on field configurations with validation
- **Modal**: Accessible modal dialogs with customizable content
- **LoadingSpinner**: Configurable loading indicators
- **Composables**: Reactive API handling with `useApi` and `useResource`

### Mock Backend System
- **Schema-based Data Generation**: Define data structures and generate realistic mock data
- **RESTful API Support**: Automatic CRUD endpoint generation
- **Flexible Data Types**: Support for strings, numbers, booleans, dates, enums, arrays, and nested objects
- **Custom Formats**: Built-in formats for emails, names, phones, addresses, UUIDs, and more
- **Configurable Endpoints**: Custom middleware, delays, and response codes
- **Type-safe**: Full TypeScript support throughout

## 🚀 Quick Start

### Installation

```bash
npm install @your-org/vue-component-library
```

### Basic Usage

```vue
<template>
  <div>
    <!-- Data Table -->
    <DataTable
      :data="users"
      :columns="columns"
      :loading="loading"
      title="Users"
    />
    
    <!-- Dynamic Form -->
    <DynamicForm
      :fields="userFields"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup>
import { DataTable, DynamicForm, useResource } from '@your-org/vue-component-library'

// API integration
const api = useResource('users', { baseUrl: 'http://localhost:3001' })

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role' }
]

const userFields = [
  { name: 'name', label: 'Name', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'role', label: 'Role', type: 'select', options: [
    { value: 'user', label: 'User' },
    { value: 'admin', label: 'Admin' }
  ]}
]
</script>
```

## 📚 Component Documentation

### DataTable

Flexible data table component with built-in features:

```vue
<DataTable
  :data="items"
  :columns="columns"
  :loading="loading"
  :error="error"
  title="My Data"
  :searchable="true"
  :paginated="true"
  :page-size="20"
  @sort-change="handleSort"
>
  <template #header>
    <button>Add Item</button>
  </template>
  
  <template #actions="{ row }">
    <button @click="edit(row)">Edit</button>
    <button @click="delete(row.id)">Delete</button>
  </template>
</DataTable>
```

**Props:**
- `data`: Array of data objects
- `columns`: Array of column definitions
- `loading`: Boolean loading state
- `error`: Error message string
- `title`: Table title
- `searchable`: Enable/disable search (default: true)
- `paginated`: Enable/disable pagination (default: true)
- `pageSize`: Number of items per page (default: 10)

### DynamicForm

Auto-generating form component:

```vue
<DynamicForm
  :fields="formFields"
  :initial-data="editData"
  :loading="submitting"
  title="User Form"
  submit-label="Save User"
  @submit="handleSubmit"
  @cancel="handleCancel"
/>
```

**Field Types:**
- `text`, `email`, `password`: Text inputs
- `number`: Number input with min/max validation
- `date`: Date picker
- `textarea`: Multi-line text
- `select`: Dropdown with options
- `checkbox`: Boolean checkbox
- `radio`: Radio button group

## 🎭 Mock Backend System

### Quick Setup

1. **Install dependencies:**
```bash
npm install express cors body-parser lodash
```

2. **Create a mock server:**
```javascript
const { MockConfigBuilder, SchemaBuilder, CommonSchemas } = require('./mock-server')

const config = new MockConfigBuilder()
  .port(3001)
  .cors('*', true)
  .addRESTResource('users', CommonSchemas.User)
  .build()

const { createMockServer } = require('./mock-server')
const server = createMockServer(config)
server.start()
```

3. **Start the server:**
```bash
node your-mock-server.js
```

### Schema Definition

Define data structures using the SchemaBuilder:

```javascript
const userSchema = SchemaBuilder.object({
  id: SchemaBuilder.string({ format: 'uuid' }),
  name: SchemaBuilder.string({ format: 'name' }),
  email: SchemaBuilder.string({ format: 'email' }),
  age: SchemaBuilder.number(18, 80),
  role: SchemaBuilder.enum(['user', 'admin', 'moderator']),
  active: SchemaBuilder.boolean(),
  tags: SchemaBuilder.array(SchemaBuilder.string({ length: 8 }), 5),
  profile: SchemaBuilder.object({
    bio: SchemaBuilder.string({ length: 100 }),
    avatar: SchemaBuilder.string({ format: 'url' }),
    joinDate: SchemaBuilder.date()
  })
})
```

### Built-in Schemas

The library includes common schemas:

```javascript
const { CommonSchemas } = require('./mock-server')

// Available schemas:
CommonSchemas.User      // User with basic fields
CommonSchemas.Product   // E-commerce product
CommonSchemas.Order     // Order with items
CommonSchemas.Post      // Blog post/article
```

### Custom Endpoints

Create custom endpoints for specific needs:

```javascript
const config = new MockConfigBuilder()
  .addEndpoint({
    path: '/api/analytics/dashboard',
    method: 'GET',
    response: {
      schema: SchemaBuilder.object({
        totalUsers: SchemaBuilder.number(1000, 10000),
        revenue: SchemaBuilder.number(50000, 500000),
        orders: SchemaBuilder.array(CommonSchemas.Order, 5),
        charts: SchemaBuilder.object({
          userGrowth: SchemaBuilder.array(
            SchemaBuilder.number(0, 100), 12
          ),
          salesByCategory: SchemaBuilder.object({
            electronics: SchemaBuilder.number(1000, 5000),
            clothing: SchemaBuilder.number(500, 3000),
            books: SchemaBuilder.number(200, 1000)
          })
        })
      }),
      delay: 1000 // Add realistic delay
    }
  })
```

### Data Formats

Support for various data formats:

```javascript
SchemaBuilder.string({ format: 'email' })      // john@example.com
SchemaBuilder.string({ format: 'name' })       // John Doe
SchemaBuilder.string({ format: 'phone' })      // (555) 123-4567
SchemaBuilder.string({ format: 'address' })    // 123 Main St
SchemaBuilder.string({ format: 'url' })        // https://example.com
SchemaBuilder.string({ format: 'uuid' })       // 550e8400-e29b-41d4...
SchemaBuilder.string({ format: 'color' })      // #FF5733
SchemaBuilder.string({ format: 'currency' })   // $123.45
```

## 🛠️ Examples

### Basic User Management

```bash
# Start the basic example
cd examples/basic
npm install
npm run dev

# In another terminal, start the mock server
npm run mock-server
```

### E-commerce Dashboard

```bash
# Start the e-commerce mock server
node examples/mock-configs/ecommerce-server.js
```

### Custom Project Setup

1. **Create your schema:**
```javascript
const projectSchema = SchemaBuilder.object({
  id: SchemaBuilder.string({ format: 'uuid' }),
  title: SchemaBuilder.string({ length: 25 }),
  description: SchemaBuilder.string({ length: 100 }),
  status: SchemaBuilder.enum(['planning', 'active', 'completed', 'cancelled']),
  priority: SchemaBuilder.enum(['low', 'medium', 'high', 'urgent']),
  assignees: SchemaBuilder.array(CommonSchemas.User, 3),
  deadline: SchemaBuilder.date(),
  budget: SchemaBuilder.number(1000, 100000),
  tags: SchemaBuilder.array(SchemaBuilder.string({ length: 10 }), 5)
})
```

2. **Create mock server:**
```javascript
const config = new MockConfigBuilder()
  .port(3003)
  .addRESTResource('projects', projectSchema)
  .addEndpoint({
    path: '/api/projects/:id/tasks',
    method: 'GET',
    response: {
      schema: SchemaBuilder.array(taskSchema, 10)
    }
  })
  .build()
```

3. **Use in Vue component:**
```vue
<template>
  <DataTable
    :data="projects"
    :columns="projectColumns"
    :loading="api.isLoading.value"
    title="Projects"
  />
</template>

<script setup>
const api = useResource('projects', { baseUrl: 'http://localhost:3003' })
const projects = ref([])

const projectColumns = [
  { key: 'title', label: 'Title', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'priority', label: 'Priority', sortable: true },
  { key: 'deadline', label: 'Deadline', formatter: (date) => new Date(date).toLocaleDateString() }
]

onMounted(async () => {
  const response = await api.list()
  if (response) projects.value = response.data
})
</script>
```

## 🔧 Advanced Configuration

### Custom Data Generation

```javascript
const customSchema = SchemaBuilder.object({
  businessId: SchemaBuilder.custom(() => {
    return `BIZ-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
  }),
  coordinates: SchemaBuilder.object({
    latitude: SchemaBuilder.number(-90, 90),
    longitude: SchemaBuilder.number(-180, 180)
  }),
  metadata: SchemaBuilder.custom(() => ({
    source: 'api',
    generated: new Date().toISOString(),
    version: '1.0'
  }))
})
```

### Middleware

Add custom middleware for authentication, logging, etc.:

```javascript
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  next()
}

const config = new MockConfigBuilder()
  .addGlobalMiddleware(authMiddleware)
  .addEndpoint({
    path: '/api/protected/data',
    method: 'GET',
    response: { schema: dataSchema },
    middleware: [additionalMiddleware]
  })
```

## 📦 Build and Distribution

```bash
# Build the library
npm run build

# Run tests
npm test

# Lint code
npm run lint

# Type check
npm run type-check
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

MIT License - see LICENSE file for details.

## 🔗 Related Projects

- [Vue.js](https://vuejs.org/) - The Progressive JavaScript Framework
- [TypeScript](https://www.typescriptlang.org/) - JavaScript with syntax for types
- [Vite](https://vitejs.dev/) - Next Generation Frontend Tooling
- [Express.js](https://expressjs.com/) - Fast, unopinionated web framework for Node.js