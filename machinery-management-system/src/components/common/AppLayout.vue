<template>
  <div class="min-h-screen bg-gray-50 flex">
    <!-- Sidebar -->
    <Transition
      enter-active-class="transition-all duration-300 ease-in-out"
      enter-from-class="-translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition-all duration-300 ease-in-out"
      leave-from-class="translate-x-0"
      leave-to-class="-translate-x-full"
    >
      <aside
        v-if="isSidebarOpen || !isMobile"
        class="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg lg:static lg:inset-0"
      >
        <div class="flex flex-col h-full">
          <!-- Logo -->
          <div class="flex items-center justify-between h-16 px-6 border-b border-gray-200">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <img
                  class="h-8 w-auto"
                  src="/logo.svg"
                  alt="Machinery Management"
                />
              </div>
              <div class="ml-3">
                <h1 class="text-lg font-semibold text-gray-900">MachineryMS</h1>
              </div>
            </div>
            <button
              v-if="isMobile"
              @click="closeSidebar"
              class="lg:hidden p-1 rounded-md text-gray-500 hover:text-gray-600"
            >
              <XMarkIcon class="h-6 w-6" />
            </button>
          </div>

          <!-- Navigation -->
          <nav class="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            <template v-for="item in navigation" :key="item.id">
              <div v-if="hasPermission(item.permission)">
                <!-- Single menu item -->
                <router-link
                  v-if="!item.children"
                  :to="item.path || '#'"
                  class="group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200"
                  :class="isActiveRoute(item.path) 
                    ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-500' 
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'"
                >
                  <component
                    :is="getIcon(item.icon)"
                    class="mr-3 h-5 w-5 flex-shrink-0"
                    :class="isActiveRoute(item.path) ? 'text-primary-500' : 'text-gray-400 group-hover:text-gray-500'"
                  />
                  {{ item.label }}
                  <span
                    v-if="item.badge"
                    class="ml-auto bg-red-100 text-red-600 text-xs font-medium px-2 py-0.5 rounded-full"
                  >
                    {{ item.badge }}
                  </span>
                </router-link>

                <!-- Menu item with children -->
                <div v-else>
                  <button
                    @click="toggleSubmenu(item.id)"
                    class="group w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
                  >
                    <component
                      :is="getIcon(item.icon)"
                      class="mr-3 h-5 w-5 flex-shrink-0 text-gray-400 group-hover:text-gray-500"
                    />
                    {{ item.label }}
                    <ChevronRightIcon
                      class="ml-auto h-4 w-4 transform transition-transform duration-200"
                      :class="openSubmenus.includes(item.id) ? 'rotate-90' : ''"
                    />
                  </button>
                  <Transition
                    enter-active-class="transition-all duration-300 ease-in-out"
                    enter-from-class="opacity-0 max-h-0"
                    enter-to-class="opacity-100 max-h-96"
                    leave-active-class="transition-all duration-300 ease-in-out"
                    leave-from-class="opacity-100 max-h-96"
                    leave-to-class="opacity-0 max-h-0"
                  >
                    <div
                      v-if="openSubmenus.includes(item.id)"
                      class="ml-6 mt-1 space-y-1 overflow-hidden"
                    >
                      <router-link
                        v-for="child in item.children"
                        :key="child.id"
                        :to="child.path || '#'"
                        class="group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200"
                        :class="isActiveRoute(child.path) 
                          ? 'bg-primary-50 text-primary-700' 
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'"
                      >
                        <component
                          :is="getIcon(child.icon)"
                          class="mr-3 h-4 w-4 flex-shrink-0"
                          :class="isActiveRoute(child.path) ? 'text-primary-500' : 'text-gray-400'"
                        />
                        {{ child.label }}
                      </router-link>
                    </div>
                  </Transition>
                </div>
              </div>
            </template>
          </nav>

          <!-- User menu -->
          <div class="border-t border-gray-200 p-4">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <img
                  class="h-8 w-8 rounded-full"
                  :src="user?.avatar || '/default-avatar.png'"
                  :alt="userName"
                />
              </div>
              <div class="ml-3 flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">
                  {{ userName }}
                </p>
                <p class="text-xs text-gray-500 truncate">
                  {{ user?.email }}
                </p>
              </div>
              <Menu as="div" class="relative">
                <MenuButton class="flex items-center p-1 rounded-full text-gray-400 hover:text-gray-600">
                  <EllipsisVerticalIcon class="h-5 w-5" />
                </MenuButton>
                <MenuItems class="absolute bottom-full right-0 mb-2 w-48 py-1 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <HeadlessMenuItem>
                    <router-link
                      to="/profile"
                      class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Profile Settings
                    </router-link>
                  </HeadlessMenuItem>
                  <HeadlessMenuItem>
                    <button
                      @click="handleLogout"
                      class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Sign out
                    </button>
                  </HeadlessMenuItem>
                </MenuItems>
              </Menu>
            </div>
          </div>
        </div>
      </aside>
    </Transition>

    <!-- Overlay for mobile -->
    <Transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-300"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isSidebarOpen && isMobile"
        class="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
        @click="closeSidebar"
      />
    </Transition>

    <!-- Main content -->
    <div class="flex-1 flex flex-col min-w-0 lg:ml-0">
      <!-- Top header -->
      <header class="bg-white shadow-sm border-b border-gray-200">
        <div class="flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div class="flex items-center">
            <button
              v-if="isMobile"
              @click="openSidebar"
              class="lg:hidden p-1 rounded-md text-gray-500 hover:text-gray-600"
            >
              <Bars3Icon class="h-6 w-6" />
            </button>
            <div class="ml-4 lg:ml-0">
              <h1 class="text-xl font-semibold text-gray-900">
                {{ pageTitle }}
              </h1>
              <p v-if="pageDescription" class="mt-1 text-sm text-gray-500">
                {{ pageDescription }}
              </p>
            </div>
          </div>

          <div class="flex items-center space-x-4">
            <!-- Notifications -->
            <button class="p-1 rounded-full text-gray-400 hover:text-gray-500">
              <BellIcon class="h-6 w-6" />
            </button>
            
            <!-- Search -->
            <div class="hidden sm:block">
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MagnifyingGlassIcon class="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search..."
                  class="block w-full pl-9 pr-3 py-1.5 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- Page content -->
      <main class="flex-1 overflow-y-auto">
        <div class="p-4 sm:p-6 lg:p-8">
          <router-view />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { MenuItem } from '@/types'
import {
  Menu,
  MenuButton,
  MenuItems,
  MenuItem as HeadlessMenuItem,
} from '@headlessui/vue'
import {
  Bars3Icon,
  XMarkIcon,
  ChevronRightIcon,
  EllipsisVerticalIcon,
  BellIcon,
  MagnifyingGlassIcon,
  HomeIcon,
  UsersIcon,
  BuildingOfficeIcon,
  CpuChipIcon,
  Cog6ToothIcon,
  ChartBarIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
} from '@heroicons/vue/24/outline'

// Composables
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// State
const isSidebarOpen = ref(false)
const isMobile = ref(false)
const openSubmenus = ref<string[]>(['users', 'assets'])

// Computed
const user = computed(() => authStore.user)
const userName = computed(() => authStore.userName)
const pageTitle = computed(() => route.meta.title as string || 'Dashboard')
const pageDescription = computed(() => route.meta.description as string)

// Navigation menu
const navigation = computed((): MenuItem[] => [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'HomeIcon',
    path: '/',
    permission: 'dashboard.view'
  },
  {
    id: 'users',
    label: 'User Management',
    icon: 'UsersIcon',
    permission: 'users.view',
    children: [
      {
        id: 'users-list',
        label: 'All Users',
        icon: 'UsersIcon',
        path: '/users',
        permission: 'users.view'
      },
      {
        id: 'roles',
        label: 'Roles & Permissions',
        icon: 'ShieldCheckIcon',
        path: '/users/roles',
        permission: 'roles.view'
      }
    ]
  },
  {
    id: 'company',
    label: 'Company',
    icon: 'BuildingOfficeIcon',
    path: '/company',
    permission: 'company.view'
  },
  {
    id: 'assets',
    label: 'Asset Management',
    icon: 'CpuChipIcon',
    permission: 'assets.view',
    children: [
      {
        id: 'assets-list',
        label: 'All Assets',
        icon: 'CpuChipIcon',
        path: '/assets',
        permission: 'assets.view'
      },
      {
        id: 'maintenance',
        label: 'Maintenance',
        icon: 'Cog6ToothIcon',
        path: '/assets/maintenance',
        permission: 'maintenance.view',
        badge: '3'
      },
      {
        id: 'categories',
        label: 'Categories',
        icon: 'DocumentTextIcon',
        path: '/assets/categories',
        permission: 'assets.manage'
      }
    ]
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: 'ChartBarIcon',
    path: '/analytics',
    permission: 'analytics.view'
  }
])

// Methods
const openSidebar = () => {
  isSidebarOpen.value = true
}

const closeSidebar = () => {
  isSidebarOpen.value = false
}

const toggleSubmenu = (itemId: string) => {
  const index = openSubmenus.value.indexOf(itemId)
  if (index > -1) {
    openSubmenus.value.splice(index, 1)
  } else {
    openSubmenus.value.push(itemId)
  }
}

const isActiveRoute = (path?: string) => {
  if (!path) return false
  return route.path === path || route.path.startsWith(path + '/')
}

const hasPermission = (permission?: string) => {
  if (!permission) return true
  return authStore.hasPermission(permission) || authStore.hasPermission('*')
}

const getIcon = (iconName: string) => {
  const icons: Record<string, any> = {
    HomeIcon,
    UsersIcon,
    BuildingOfficeIcon,
    CpuChipIcon,
    Cog6ToothIcon,
    ChartBarIcon,
    DocumentTextIcon,
    ShieldCheckIcon,
  }
  return icons[iconName] || HomeIcon
}

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}

const updateIsMobile = () => {
  isMobile.value = window.innerWidth < 1024
}

// Lifecycle
onMounted(() => {
  updateIsMobile()
  window.addEventListener('resize', updateIsMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateIsMobile)
})
</script>