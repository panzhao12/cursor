<template>
  <div id="app">
    <div class="app-header">
      <h1>Vue Component Library - Basic Example</h1>
      <p>This example demonstrates basic usage with a simple user management interface.</p>
    </div>

    <div class="app-content">
      <!-- User Table -->
      <section class="section">
        <DataTable
          :data="users"
          :columns="userColumns"
          :loading="loading"
          :error="error"
          title="Users"
          @sort-change="handleSort"
        >
          <template #header>
            <button @click="showCreateModal = true" class="btn btn-primary">
              Add User
            </button>
          </template>

          <template #actions="{ row }">
            <button @click="editUser(row)" class="btn btn-small">Edit</button>
            <button @click="deleteUser(row.id)" class="btn btn-small btn-danger">Delete</button>
          </template>
        </DataTable>
      </section>

      <!-- Create/Edit User Modal -->
      <Modal
        v-model:show="showCreateModal"
        :title="editingUser ? 'Edit User' : 'Create New User'"
        width="600px"
      >
        <DynamicForm
          :fields="userFormFields"
          :initial-data="editingUser || {}"
          :loading="formLoading"
          :submit-label="editingUser ? 'Update User' : 'Create User'"
          @submit="handleUserSubmit"
          @cancel="closeModal"
        />
      </Modal>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useResource } from '@lib/composables/useApi'
import type { TableColumn, FormField } from '@lib/types'

// Mock API configuration
const api = useResource<User>('users', { baseUrl: 'http://localhost:3001' })

interface User {
  id: number
  name: string
  email: string
  role: string
  createdAt?: string
}

// State
const users = ref<User[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const showCreateModal = ref(false)
const editingUser = ref<User | null>(null)
const formLoading = ref(false)

// Table configuration
const userColumns: TableColumn[] = [
  { key: 'id', label: 'ID', width: '80px', sortable: true },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { 
    key: 'role', 
    label: 'Role', 
    sortable: true,
    formatter: (value) => value.charAt(0).toUpperCase() + value.slice(1)
  },
  { 
    key: 'createdAt', 
    label: 'Created', 
    sortable: true,
    formatter: (value) => value ? new Date(value).toLocaleDateString() : ''
  }
]

// Form configuration
const userFormFields: FormField[] = [
  {
    name: 'name',
    label: 'Full Name',
    type: 'text',
    required: true,
    placeholder: 'Enter full name'
  },
  {
    name: 'email',
    label: 'Email Address',
    type: 'email',
    required: true,
    placeholder: 'Enter email address'
  },
  {
    name: 'role',
    label: 'Role',
    type: 'select',
    required: true,
    options: [
      { value: 'user', label: 'User' },
      { value: 'admin', label: 'Administrator' },
      { value: 'moderator', label: 'Moderator' }
    ]
  }
]

// Methods
const loadUsers = async () => {
  loading.value = true
  error.value = null
  
  try {
    const response = await api.list()
    if (response) {
      users.value = response.data
    }
  } catch (err) {
    error.value = 'Failed to load users'
    console.error('Error loading users:', err)
  } finally {
    loading.value = false
  }
}

const handleUserSubmit = async (userData: Partial<User>) => {
  formLoading.value = true
  
  try {
    if (editingUser.value) {
      // Update existing user
      const response = await api.update(editingUser.value.id, userData)
      if (response) {
        const index = users.value.findIndex(u => u.id === editingUser.value!.id)
        if (index !== -1) {
          users.value[index] = response.data
        }
      }
    } else {
      // Create new user
      const response = await api.create(userData)
      if (response) {
        users.value.push(response.data)
      }
    }
    
    closeModal()
  } catch (err) {
    console.error('Error saving user:', err)
  } finally {
    formLoading.value = false
  }
}

const editUser = (user: User) => {
  editingUser.value = user
  showCreateModal.value = true
}

const deleteUser = async (userId: number) => {
  if (confirm('Are you sure you want to delete this user?')) {
    try {
      await api.delete(userId)
      users.value = users.value.filter(u => u.id !== userId)
    } catch (err) {
      console.error('Error deleting user:', err)
    }
  }
}

const closeModal = () => {
  showCreateModal.value = false
  editingUser.value = null
}

const handleSort = (key: string, order: 'asc' | 'desc') => {
  console.log(`Sorting by ${key} in ${order} order`)
  // In a real app, you might want to sort on the server side
}

// Load data on mount
onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
#app {
  min-height: 100vh;
  background-color: #f9fafb;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.app-header {
  background: white;
  padding: 32px 24px;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 32px;
}

.app-header h1 {
  margin: 0 0 8px 0;
  font-size: 32px;
  font-weight: 700;
  color: #1f2937;
}

.app-header p {
  margin: 0;
  color: #6b7280;
  font-size: 16px;
}

.app-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.section {
  margin-bottom: 32px;
}

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.2s;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.btn-primary:hover {
  background-color: #2563eb;
}

.btn-small {
  padding: 4px 12px;
  font-size: 12px;
  background: white;
  color: #374151;
  border-color: #d1d5db;
  margin-right: 8px;
}

.btn-small:hover {
  background-color: #f9fafb;
}

.btn-danger {
  color: #dc2626;
  border-color: #dc2626;
}

.btn-danger:hover {
  background-color: #fef2f2;
}
</style>