<template>
  <div :class="['loading-spinner', sizeClass]">
    <div class="spinner" :style="spinnerStyle"></div>
    <span v-if="message" class="loading-message">{{ message }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  size?: 'small' | 'medium' | 'large'
  color?: string
  message?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 'medium',
  color: '#3b82f6'
})

const sizeClass = computed(() => `size-${props.size}`)

const spinnerStyle = computed(() => ({
  borderTopColor: props.color
}))
</script>

<style scoped>
.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.spinner {
  border: 3px solid #f3f4f6;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.size-small .spinner {
  width: 20px;
  height: 20px;
  border-width: 2px;
}

.size-medium .spinner {
  width: 32px;
  height: 32px;
  border-width: 3px;
}

.size-large .spinner {
  width: 48px;
  height: 48px;
  border-width: 4px;
}

.loading-message {
  font-size: 14px;
  color: #6b7280;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>