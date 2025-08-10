# Quick Start Guide

Get up and running with the Vue Component Library and Mock Backend in minutes!

## 🚀 1. Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd vue-component-library

# Install dependencies
npm install
```

## 🎭 2. Start the Mock Backend

Choose one of the pre-configured mock servers:

### Basic User Management
```bash
npm run mock-server
# Runs on http://localhost:3001
```

### E-commerce Example
```bash
node examples/mock-configs/ecommerce-server.js
# Runs on http://localhost:3002
```

### Custom User Management (Advanced)
```bash
node examples/mock-configs/user-management-server.js
# Runs on http://localhost:3001 with authentication endpoints
```

## 🖥️ 3. Run the Example Application

```bash
# In a new terminal
cd examples/basic
npm install
npm run dev
# Opens http://localhost:5173
```

## 🧪 4. Test the API

### Basic Endpoints
```bash
# Get all users
curl http://localhost:3001/api/users

# Get a specific user
curl http://localhost:3001/api/users/1

# Create a new user
curl -X POST http://localhost:3001/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","role":"user"}'

# Update a user
curl -X PUT http://localhost:3001/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"John Smith","email":"johnsmith@example.com"}'

# Delete a user
curl -X DELETE http://localhost:3001/api/users/1
```

### Health Check
```bash
curl http://localhost:3001/health
```

## 🔧 5. Create Your Own Mock Server

1. **Create a new server file:**
```javascript
// my-mock-server.js
const { MockConfigBuilder, SchemaBuilder, CommonSchemas } = require('./mock-server')

const config = new MockConfigBuilder()
  .port(3003)
  .cors('*', true)
  .addRESTResource('tasks', SchemaBuilder.object({
    id: SchemaBuilder.string({ format: 'uuid' }),
    title: SchemaBuilder.string({ length: 30 }),
    description: SchemaBuilder.string({ length: 100 }),
    completed: SchemaBuilder.boolean(),
    priority: SchemaBuilder.enum(['low', 'medium', 'high']),
    dueDate: SchemaBuilder.date(),
    assignee: CommonSchemas.User
  }))
  .build()

const { createMockServer } = require('./mock-server')
const server = createMockServer(config)
server.start()
```

2. **Run your server:**
```bash
node my-mock-server.js
```

## 📱 6. Use Components in Your Vue App

```vue
<template>
  <div>
    <!-- Data Table -->
    <DataTable
      :data="tasks"
      :columns="taskColumns"
      :loading="loading"
      title="My Tasks"
    >
      <template #actions="{ row }">
        <button @click="markComplete(row.id)">
          {{ row.completed ? 'Undo' : 'Complete' }}
        </button>
      </template>
    </DataTable>

    <!-- Add Task Form -->
    <DynamicForm
      :fields="taskFields"
      title="Add New Task"
      @submit="createTask"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { DataTable, DynamicForm, useResource } from '@lib/index'

const api = useResource('tasks', { baseUrl: 'http://localhost:3003' })
const tasks = ref([])
const loading = ref(false)

const taskColumns = [
  { key: 'title', label: 'Title', sortable: true },
  { key: 'priority', label: 'Priority', sortable: true },
  { key: 'completed', label: 'Status', formatter: (val) => val ? 'Done' : 'Pending' },
  { key: 'dueDate', label: 'Due Date', formatter: (date) => new Date(date).toLocaleDateString() }
]

const taskFields = [
  { name: 'title', label: 'Task Title', type: 'text', required: true },
  { name: 'description', label: 'Description', type: 'textarea' },
  { name: 'priority', label: 'Priority', type: 'select', options: [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ]},
  { name: 'dueDate', label: 'Due Date', type: 'date' }
]

const loadTasks = async () => {
  loading.value = true
  const response = await api.list()
  if (response) tasks.value = response.data
  loading.value = false
}

const createTask = async (taskData) => {
  const response = await api.create(taskData)
  if (response) tasks.value.push(response.data)
}

const markComplete = async (id) => {
  const task = tasks.value.find(t => t.id === id)
  if (task) {
    const response = await api.update(id, { completed: !task.completed })
    if (response) {
      const index = tasks.value.findIndex(t => t.id === id)
      tasks.value[index] = response.data
    }
  }
}

onMounted(loadTasks)
</script>
```

## 🎯 7. Next Steps

### Explore More Examples
- Check out `examples/basic/` for a complete user management interface
- Look at the e-commerce mock server for complex data relationships
- Study the TypeScript types in `src/types/` for advanced usage

### Customize Your Schema
- Use `SchemaBuilder` to create complex nested data structures
- Add custom formats and validation
- Implement custom data generators

### Advanced Features
- Add authentication middleware
- Implement pagination on the server side
- Create custom endpoints for complex business logic
- Use the `useApi` composable for non-REST APIs

## 🆘 Troubleshooting

### Port Already in Use
```bash
# Find what's using the port
lsof -i :3001

# Kill the process
kill -9 <PID>
```

### CORS Issues
The mock server includes CORS headers by default, but if you need custom CORS:

```javascript
const config = new MockConfigBuilder()
  .cors(['http://localhost:5173', 'http://localhost:3000'], true)
  .build()
```

### Data Not Loading
1. Check that the mock server is running
2. Verify the base URL in your API configuration
3. Check browser console for network errors
4. Use the `/health` endpoint to verify server status

## 📚 Documentation Links

- [Full README](./README.md) - Complete documentation
- [Component API](./docs/components.md) - Detailed component props and events
- [Mock Server API](./docs/mock-server.md) - Advanced mock server configuration
- [Examples](./examples/) - Working example projects

Happy coding! 🎉