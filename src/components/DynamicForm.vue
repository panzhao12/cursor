<template>
  <form @submit.prevent="handleSubmit" class="dynamic-form">
    <div v-if="title" class="form-header">
      <h3 class="form-title">{{ title }}</h3>
      <p v-if="description" class="form-description">{{ description }}</p>
    </div>

    <div class="form-fields">
      <div
        v-for="field in fields"
        :key="field.name"
        class="field-group"
        :class="{ 'field-error': fieldErrors[field.name] }"
      >
        <label :for="field.name" class="field-label">
          {{ field.label }}
          <span v-if="field.required" class="required-indicator">*</span>
        </label>

        <!-- Text input -->
        <input
          v-if="field.type === 'text' || field.type === 'email' || field.type === 'password'"
          :id="field.name"
          v-model="formData[field.name]"
          :type="field.type"
          :placeholder="field.placeholder"
          :required="field.required"
          class="field-input"
          @blur="validateField(field)"
        />

        <!-- Number input -->
        <input
          v-else-if="field.type === 'number'"
          :id="field.name"
          v-model.number="formData[field.name]"
          type="number"
          :placeholder="field.placeholder"
          :required="field.required"
          :min="field.validation?.min"
          :max="field.validation?.max"
          class="field-input"
          @blur="validateField(field)"
        />

        <!-- Date input -->
        <input
          v-else-if="field.type === 'date'"
          :id="field.name"
          v-model="formData[field.name]"
          type="date"
          :required="field.required"
          class="field-input"
          @blur="validateField(field)"
        />

        <!-- Textarea -->
        <textarea
          v-else-if="field.type === 'textarea'"
          :id="field.name"
          v-model="formData[field.name]"
          :placeholder="field.placeholder"
          :required="field.required"
          class="field-textarea"
          rows="4"
          @blur="validateField(field)"
        ></textarea>

        <!-- Select dropdown -->
        <select
          v-else-if="field.type === 'select'"
          :id="field.name"
          v-model="formData[field.name]"
          :required="field.required"
          class="field-select"
          @blur="validateField(field)"
        >
          <option value="">Select {{ field.label }}</option>
          <option
            v-for="option in field.options"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </option>
        </select>

        <!-- Checkbox -->
        <label
          v-else-if="field.type === 'checkbox'"
          class="checkbox-label"
        >
          <input
            :id="field.name"
            v-model="formData[field.name]"
            type="checkbox"
            class="field-checkbox"
            @change="validateField(field)"
          />
          <span class="checkbox-text">{{ field.placeholder || field.label }}</span>
        </label>

        <!-- Radio buttons -->
        <div v-else-if="field.type === 'radio'" class="radio-group">
          <label
            v-for="option in field.options"
            :key="option.value"
            class="radio-label"
          >
            <input
              v-model="formData[field.name]"
              type="radio"
              :value="option.value"
              :name="field.name"
              class="field-radio"
              @change="validateField(field)"
            />
            <span class="radio-text">{{ option.label }}</span>
          </label>
        </div>

        <!-- Custom field slot -->
        <slot
          v-else
          :name="`field-${field.name}`"
          :field="field"
          :value="formData[field.name]"
          :error="fieldErrors[field.name]"
          :update-value="(value) => updateFieldValue(field.name, value)"
        ></slot>

        <!-- Field error message -->
        <div v-if="fieldErrors[field.name]" class="field-error-message">
          {{ fieldErrors[field.name] }}
        </div>
      </div>
    </div>

    <!-- Form actions -->
    <div class="form-actions">
      <slot name="actions" :loading="loading" :valid="isFormValid">
        <button
          type="button"
          v-if="showCancelButton"
          @click="handleCancel"
          class="btn btn-secondary"
          :disabled="loading"
        >
          Cancel
        </button>
        <button
          type="submit"
          class="btn btn-primary"
          :disabled="loading || !isFormValid"
        >
          <span v-if="loading" class="loading-spinner"></span>
          {{ submitLabel || 'Submit' }}
        </button>
      </slot>
    </div>

    <!-- Form-level error -->
    <div v-if="formError" class="form-error">
      {{ formError }}
    </div>
  </form>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { FormField } from '../types'

interface Props {
  fields: FormField[]
  initialData?: Record<string, any>
  title?: string
  description?: string
  submitLabel?: string
  showCancelButton?: boolean
  loading?: boolean
  validateOnBlur?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  initialData: () => ({}),
  showCancelButton: true,
  validateOnBlur: true
})

const emit = defineEmits<{
  submit: [data: Record<string, any>]
  cancel: []
  'field-change': [name: string, value: any]
}>()

// Form state
const formData = reactive<Record<string, any>>({})
const fieldErrors = reactive<Record<string, string>>({})
const formError = ref<string>('')

// Initialize form data
const initializeFormData = () => {
  props.fields.forEach(field => {
    formData[field.name] = props.initialData[field.name] ?? getDefaultValue(field)
  })
}

const getDefaultValue = (field: FormField): any => {
  switch (field.type) {
    case 'checkbox':
      return false
    case 'number':
      return 0
    case 'select':
    case 'radio':
      return ''
    default:
      return ''
  }
}

// Validation
const validateField = (field: FormField): boolean => {
  const value = formData[field.name]
  let error = ''

  // Required validation
  if (field.required && (value === '' || value === null || value === undefined)) {
    error = `${field.label} is required`
  }
  // Type-specific validation
  else if (value !== '' && value !== null && value !== undefined) {
    if (field.type === 'email' && !isValidEmail(value)) {
      error = 'Please enter a valid email address'
    }
    else if (field.type === 'number' && field.validation) {
      if (field.validation.min !== undefined && value < field.validation.min) {
        error = `${field.label} must be at least ${field.validation.min}`
      }
      else if (field.validation.max !== undefined && value > field.validation.max) {
        error = `${field.label} must be no more than ${field.validation.max}`
      }
    }
    else if (field.validation?.pattern && !field.validation.pattern.test(value)) {
      error = `${field.label} format is invalid`
    }
    else if (field.validation?.custom) {
      const customError = field.validation.custom(value)
      if (customError) {
        error = customError
      }
    }
  }

  fieldErrors[field.name] = error
  return !error
}

const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

const validateAllFields = (): boolean => {
  let allValid = true
  props.fields.forEach(field => {
    const isValid = validateField(field)
    if (!isValid) allValid = false
  })
  return allValid
}

const isFormValid = computed(() => {
  return props.fields.every(field => !fieldErrors[field.name]) &&
         props.fields.filter(f => f.required).every(field => {
           const value = formData[field.name]
           return value !== '' && value !== null && value !== undefined
         })
})

// Event handlers
const updateFieldValue = (name: string, value: any) => {
  formData[name] = value
  emit('field-change', name, value)
  
  // Validate field if validateOnBlur is enabled
  if (props.validateOnBlur) {
    const field = props.fields.find(f => f.name === name)
    if (field) {
      validateField(field)
    }
  }
}

const handleSubmit = () => {
  formError.value = ''
  
  if (validateAllFields()) {
    emit('submit', { ...formData })
  } else {
    formError.value = 'Please fix the errors above before submitting'
  }
}

const handleCancel = () => {
  emit('cancel')
}

// Watch for initial data changes
watch(
  () => props.initialData,
  () => {
    initializeFormData()
  },
  { deep: true, immediate: true }
)

// Initialize on mount
initializeFormData()
</script>

<style scoped>
.dynamic-form {
  background: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.form-header {
  margin-bottom: 24px;
}

.form-title {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
}

.form-description {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.form-fields {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-group.field-error .field-input,
.field-group.field-error .field-textarea,
.field-group.field-error .field-select {
  border-color: #dc2626;
}

.field-label {
  font-weight: 500;
  color: #374151;
  font-size: 14px;
}

.required-indicator {
  color: #dc2626;
  margin-left: 2px;
}

.field-input,
.field-textarea,
.field-select {
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.field-input:focus,
.field-textarea:focus,
.field-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.field-textarea {
  resize: vertical;
  min-height: 80px;
}

.checkbox-label,
.radio-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
}

.field-checkbox,
.field-radio {
  margin: 0;
}

.radio-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-error-message {
  color: #dc2626;
  font-size: 12px;
  margin-top: 4px;
}

.form-actions {
  margin-top: 32px;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.btn {
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.btn-primary:hover:not(:disabled) {
  background-color: #2563eb;
  border-color: #2563eb;
}

.btn-secondary {
  background-color: white;
  color: #374151;
  border-color: #d1d5db;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #f9fafb;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.form-error {
  margin-top: 16px;
  padding: 12px;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  color: #dc2626;
  font-size: 14px;
}
</style>