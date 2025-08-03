<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="sm:flex sm:items-center">
      <div class="sm:flex-auto">
        <h1 class="text-2xl font-semibold text-gray-900">Users</h1>
        <p class="mt-2 text-sm text-gray-700">
          Manage user accounts, roles, and permissions for your organization.
        </p>
      </div>
      <div class="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
        <router-link
          to="/users/new"
          class="btn btn-primary"
        >
          <PlusIcon class="h-4 w-4 mr-2" />
          Add User
        </router-link>
      </div>
    </div>

    <!-- Users table placeholder -->
    <div class="card">
      <div class="px-6 py-4 border-b border-gray-200">
        <h3 class="text-lg font-medium text-gray-900">All Users</h3>
      </div>
      <div class="p-6">
        <div class="text-center py-12">
          <UsersIcon class="mx-auto h-12 w-12 text-gray-400" />
          <h3 class="mt-2 text-sm font-medium text-gray-900">User Management</h3>
          <p class="mt-1 text-sm text-gray-500">
            This section will display and manage all users in your system.
          </p>
          <div class="mt-6">
            <router-link
              to="/users/new"
              class="btn btn-primary"
            >
              <PlusIcon class="h-4 w-4 mr-2" />
              Add your first user
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PlusIcon, UsersIcon } from '@heroicons/vue/24/outline'
</script>