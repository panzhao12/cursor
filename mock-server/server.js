// Simple example server setup for quick testing
// This will be replaced by compiled TypeScript in production

const express = require('express')
const cors = require('cors')

const app = express()
const PORT = 3001

// Basic CORS and JSON parsing
app.use(cors())
app.use(express.json())

// Sample data for different domain types
const sampleData = {
  users: [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'admin' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'user' }
  ],
  products: [
    { id: 1, name: 'Laptop', price: 999.99, category: 'electronics', inStock: true },
    { id: 2, name: 'T-Shirt', price: 29.99, category: 'clothing', inStock: false }
  ],
  orders: [
    { id: 1, userId: 1, total: 999.99, status: 'shipped', items: [{ productId: 1, quantity: 1 }] }
  ]
}

// Generic routes for any resource
app.get('/api/:resource', (req, res) => {
  const resource = req.params.resource
  const data = sampleData[resource] || []
  res.json(data)
})

app.get('/api/:resource/:id', (req, res) => {
  const resource = req.params.resource
  const id = parseInt(req.params.id)
  const data = sampleData[resource] || []
  const item = data.find(item => item.id === id)
  
  if (item) {
    res.json(item)
  } else {
    res.status(404).json({ error: 'Item not found' })
  }
})

app.post('/api/:resource', (req, res) => {
  const resource = req.params.resource
  if (!sampleData[resource]) {
    sampleData[resource] = []
  }
  
  const newItem = {
    id: Date.now(), // Simple ID generation
    ...req.body,
    createdAt: new Date().toISOString()
  }
  
  sampleData[resource].push(newItem)
  res.status(201).json(newItem)
})

app.put('/api/:resource/:id', (req, res) => {
  const resource = req.params.resource
  const id = parseInt(req.params.id)
  const data = sampleData[resource] || []
  const index = data.findIndex(item => item.id === id)
  
  if (index !== -1) {
    data[index] = { ...data[index], ...req.body, updatedAt: new Date().toISOString() }
    res.json(data[index])
  } else {
    res.status(404).json({ error: 'Item not found' })
  }
})

app.delete('/api/:resource/:id', (req, res) => {
  const resource = req.params.resource
  const id = parseInt(req.params.id)
  const data = sampleData[resource] || []
  const index = data.findIndex(item => item.id === id)
  
  if (index !== -1) {
    data.splice(index, 1)
    res.json({ success: true, id, deletedAt: new Date().toISOString() })
  } else {
    res.status(404).json({ error: 'Item not found' })
  }
})

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    availableResources: Object.keys(sampleData)
  })
})

app.listen(PORT, () => {
  console.log(`🚀 Basic mock server running on port ${PORT}`)
  console.log(`📋 Available endpoints:`)
  console.log(`   GET    http://localhost:${PORT}/api/{resource}`)
  console.log(`   GET    http://localhost:${PORT}/api/{resource}/{id}`)
  console.log(`   POST   http://localhost:${PORT}/api/{resource}`)
  console.log(`   PUT    http://localhost:${PORT}/api/{resource}/{id}`)
  console.log(`   DELETE http://localhost:${PORT}/api/{resource}/{id}`)
  console.log(`🏥 Health check: http://localhost:${PORT}/health`)
  console.log(`📊 Sample resources: ${Object.keys(sampleData).join(', ')}`)
})