<template>
  <div class="data-table">
    <!-- Header -->
    <div v-if="title || $slots.header" class="table-header">
      <h3 v-if="title" class="table-title">{{ title }}</h3>
      <slot name="header"></slot>
    </div>

    <!-- Filters and search -->
    <div v-if="searchable || $slots.filters" class="table-controls">
      <input
        v-if="searchable"
        v-model="searchQuery"
        type="text"
        placeholder="Search..."
        class="search-input"
      />
      <slot name="filters"></slot>
    </div>

    <!-- Loading state -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <span>Loading...</span>
    </div>

    <!-- Error state -->
    <div v-else-if="error" class="error-state">
      <span class="error-icon">⚠️</span>
      <span>{{ error }}</span>
    </div>

    <!-- Table -->
    <div v-else class="table-container">
      <table class="table">
        <thead>
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              :class="[
                'table-header-cell',
                column.align && `text-${column.align}`,
                column.sortable && 'sortable'
              ]"
              :style="{ width: column.width }"
              @click="column.sortable && sort(column.key)"
            >
              {{ column.label }}
              <span
                v-if="column.sortable"
                class="sort-indicator"
                :class="{
                  'sort-asc': sortKey === column.key && sortOrder === 'asc',
                  'sort-desc': sortKey === column.key && sortOrder === 'desc'
                }"
              >
                ↕️
              </span>
            </th>
            <th v-if="$slots.actions" class="actions-header">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in paginatedData" :key="getRowKey(row, index)" class="table-row">
            <td
              v-for="column in columns"
              :key="column.key"
              :class="['table-cell', column.align && `text-${column.align}`]"
            >
              <slot
                :name="`cell-${column.key}`"
                :value="getNestedValue(row, column.key)"
                :row="row"
                :column="column"
              >
                {{ formatValue(getNestedValue(row, column.key), column, row) }}
              </slot>
            </td>
            <td v-if="$slots.actions" class="actions-cell">
              <slot name="actions" :row="row" :index="index"></slot>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Empty state -->
      <div v-if="filteredData.length === 0" class="empty-state">
        <slot name="empty">
          <span class="empty-icon">📭</span>
          <p>No data available</p>
        </slot>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="paginated && filteredData.length > pageSize" class="pagination">
      <button
        :disabled="currentPage === 1"
        @click="currentPage = 1"
        class="pagination-btn"
      >
        First
      </button>
      <button
        :disabled="currentPage === 1"
        @click="currentPage--"
        class="pagination-btn"
      >
        Previous
      </button>
      
      <span class="pagination-info">
        Page {{ currentPage }} of {{ totalPages }}
        ({{ filteredData.length }} total items)
      </span>
      
      <button
        :disabled="currentPage === totalPages"
        @click="currentPage++"
        class="pagination-btn"
      >
        Next
      </button>
      <button
        :disabled="currentPage === totalPages"
        @click="currentPage = totalPages"
        class="pagination-btn"
      >
        Last
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { TableColumn } from '../types'

interface Props {
  data: any[]
  columns: TableColumn[]
  title?: string
  loading?: boolean
  error?: string | null
  searchable?: boolean
  paginated?: boolean
  pageSize?: number
  rowKey?: string | ((row: any) => string | number)
}

const props = withDefaults(defineProps<Props>(), {
  searchable: true,
  paginated: true,
  pageSize: 10,
  rowKey: 'id'
})

const emit = defineEmits<{
  'row-click': [row: any]
  'sort-change': [key: string, order: 'asc' | 'desc']
}>()

// Search and filtering
const searchQuery = ref('')
const sortKey = ref<string>('')
const sortOrder = ref<'asc' | 'desc'>('asc')
const currentPage = ref(1)

// Computed properties
const filteredData = computed(() => {
  let filtered = [...props.data]

  // Apply search filter
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase().trim()
    filtered = filtered.filter(row =>
      props.columns.some(column => {
        const value = getNestedValue(row, column.key)
        return String(value).toLowerCase().includes(query)
      })
    )
  }

  // Apply sorting
  if (sortKey.value) {
    filtered.sort((a, b) => {
      const aVal = getNestedValue(a, sortKey.value)
      const bVal = getNestedValue(b, sortKey.value)
      
      if (aVal === bVal) return 0
      
      let result = 0
      if (aVal < bVal) result = -1
      else if (aVal > bVal) result = 1
      
      return sortOrder.value === 'desc' ? -result : result
    })
  }

  return filtered
})

const totalPages = computed(() => 
  Math.ceil(filteredData.value.length / props.pageSize)
)

const paginatedData = computed(() => {
  if (!props.paginated) return filteredData.value
  
  const start = (currentPage.value - 1) * props.pageSize
  const end = start + props.pageSize
  return filteredData.value.slice(start, end)
})

// Methods
const getNestedValue = (obj: any, path: string): any => {
  return path.split('.').reduce((current, key) => current?.[key], obj)
}

const formatValue = (value: any, column: TableColumn, row: any): string => {
  if (column.formatter) {
    return String(column.formatter(value, row))
  }
  
  if (value === null || value === undefined) return ''
  
  return String(value)
}

const getRowKey = (row: any, index: number): string | number => {
  if (typeof props.rowKey === 'function') {
    return props.rowKey(row)
  }
  return row[props.rowKey] || index
}

const sort = (key: string) => {
  if (sortKey.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortOrder.value = 'asc'
  }
  
  emit('sort-change', key, sortOrder.value)
}

// Reset pagination when data changes
watch(() => props.data, () => {
  currentPage.value = 1
})

watch(() => searchQuery.value, () => {
  currentPage.value = 1
})
</script>

<style scoped>
.data-table {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.table-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

.table-controls {
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  min-width: 200px;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.loading-state,
.error-state {
  padding: 40px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f4f6;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-state {
  color: #dc2626;
}

.error-icon {
  font-size: 24px;
}

.table-container {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table-header-cell {
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: #374151;
  background-color: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.table-header-cell.sortable {
  cursor: pointer;
  user-select: none;
}

.table-header-cell.sortable:hover {
  background-color: #f3f4f6;
}

.sort-indicator {
  margin-left: 8px;
  opacity: 0.5;
  transition: opacity 0.2s;
}

.sort-indicator.sort-asc,
.sort-indicator.sort-desc {
  opacity: 1;
}

.sort-indicator.sort-asc::before {
  content: '↑';
}

.sort-indicator.sort-desc::before {
  content: '↓';
}

.table-row:hover {
  background-color: #f9fafb;
}

.table-cell {
  padding: 12px 16px;
  border-bottom: 1px solid #e5e7eb;
  color: #1f2937;
}

.text-left { text-align: left; }
.text-center { text-align: center; }
.text-right { text-align: right; }

.actions-header,
.actions-cell {
  width: 120px;
}

.empty-state {
  padding: 40px 20px;
  text-align: center;
  color: #6b7280;
}

.empty-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 16px;
}

.pagination {
  padding: 16px 20px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
}

.pagination-btn {
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  background: white;
  color: #374151;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.pagination-btn:hover:not(:disabled) {
  background-color: #f3f4f6;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  font-size: 14px;
  color: #6b7280;
  margin: 0 16px;
}
</style>