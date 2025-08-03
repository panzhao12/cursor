<template>
  <div class="space-y-6">
    <div class="sm:flex sm:items-center">
      <div class="sm:flex-auto">
        <h1 class="text-2xl font-semibold text-gray-900">Asset Management</h1>
        <p class="mt-2 text-sm text-gray-700">
          Track and manage all your machinery and equipment assets.
        </p>
      </div>
      <div class="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
        <router-link
          to="/assets/new"
          class="btn btn-primary"
        >
          <PlusIcon class="h-4 w-4 mr-2" />
          Add Asset
        </router-link>
      </div>
    </div>
    
    <div class="card">
      <div class="px-6 py-4 border-b border-gray-200">
        <h3 class="text-lg font-medium text-gray-900">All Assets</h3>
      </div>
      <div class="p-6">
        <div class="text-center py-12">
          <CpuChipIcon class="mx-auto h-12 w-12 text-gray-400" />
          <h3 class="mt-2 text-sm font-medium text-gray-900">Asset Management</h3>
          <p class="mt-1 text-sm text-gray-500">
            This section will display and manage all assets and machinery.
          </p>
          <div class="mt-6">
            <router-link
              to="/assets/new"
              class="btn btn-primary"
            >
              <PlusIcon class="h-4 w-4 mr-2" />
              Add your first asset
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PlusIcon, CpuChipIcon } from '@heroicons/vue/24/outline'
</script>