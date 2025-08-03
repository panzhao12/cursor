<template>
  <div class="space-y-6">
    <div class="sm:flex sm:items-center">
      <div class="sm:flex-auto">
        <h1 class="text-2xl font-semibold text-gray-900">Company Management</h1>
        <p class="mt-2 text-sm text-gray-700">
          Manage your company information, settings, and departments.
        </p>
      </div>
    </div>
    
    <div class="card">
      <div class="p-6">
        <div class="text-center py-12">
          <BuildingOfficeIcon class="mx-auto h-12 w-12 text-gray-400" />
          <h3 class="mt-2 text-sm font-medium text-gray-900">Company Management</h3>
          <p class="mt-1 text-sm text-gray-500">
            This section will manage company information and settings.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { BuildingOfficeIcon } from '@heroicons/vue/24/outline'
</script>