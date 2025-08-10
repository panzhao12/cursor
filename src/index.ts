import type { App } from 'vue'

// Components
import DataTable from './components/DataTable.vue'
import DynamicForm from './components/DynamicForm.vue'
import LoadingSpinner from './components/LoadingSpinner.vue'
import Modal from './components/Modal.vue'

// Composables
export { useApi, useResource } from './composables/useApi'

// Types
export * from './types'

// Components
export {
  DataTable,
  DynamicForm,
  LoadingSpinner,
  Modal
}

// Component library as Vue plugin
export function install(app: App) {
  app.component('DataTable', DataTable)
  app.component('DynamicForm', DynamicForm)
  app.component('LoadingSpinner', LoadingSpinner)
  app.component('Modal', Modal)
}

// Default export for plugin installation
export default {
  install
}

// Individual component exports for tree-shaking
export const VueComponentLibrary = {
  DataTable,
  DynamicForm,
  LoadingSpinner,
  Modal,
  install
}