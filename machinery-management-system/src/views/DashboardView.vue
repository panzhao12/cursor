<template>
  <div class="space-y-6">
    <!-- Welcome section -->
    <div class="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg shadow-sm">
      <div class="px-6 py-8 text-white">
        <h1 class="text-3xl font-bold">
          Welcome back, {{ authStore.userName }}!
        </h1>
        <p class="mt-2 text-primary-100">
          Here's what's happening with your machinery management system today.
        </p>
      </div>
    </div>

    <!-- Key Metrics -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div
        v-for="metric in metrics"
        :key="metric.name"
        class="bg-white rounded-lg shadow-sm p-6 border border-gray-200"
      >
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <component
              :is="metric.icon"
              class="h-8 w-8"
              :class="metric.iconColor"
            />
          </div>
          <div class="ml-5 w-0 flex-1">
            <dl>
              <dt class="text-sm font-medium text-gray-500 truncate">
                {{ metric.name }}
              </dt>
              <dd class="text-2xl font-semibold text-gray-900">
                {{ metric.value }}
              </dd>
            </dl>
          </div>
        </div>
        <div class="mt-4 flex items-center">
          <div
            class="flex items-center text-sm"
            :class="metric.changeType === 'increase' ? 'text-green-600' : 'text-red-600'"
          >
            <ArrowTrendingUpIcon
              v-if="metric.changeType === 'increase'"
              class="h-4 w-4 mr-1"
            />
            <ArrowTrendingDownIcon
              v-else
              class="h-4 w-4 mr-1"
            />
            {{ metric.change }}
          </div>
          <span class="ml-2 text-sm text-gray-500">from last month</span>
        </div>
      </div>
    </div>

    <!-- Charts and Analytics -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Asset Status Chart -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="px-6 py-4 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">Asset Status Distribution</h3>
        </div>
        <div class="p-6">
          <div class="space-y-4">
            <div
              v-for="status in assetStatusData"
              :key="status.name"
              class="flex items-center justify-between"
            >
              <div class="flex items-center">
                <div
                  class="w-4 h-4 rounded-full mr-3"
                  :class="status.color"
                ></div>
                <span class="text-sm font-medium text-gray-900">{{ status.name }}</span>
              </div>
              <div class="flex items-center">
                <span class="text-sm text-gray-500 mr-2">{{ status.count }}</span>
                <div class="w-20 bg-gray-200 rounded-full h-2">
                  <div
                    class="h-2 rounded-full"
                    :class="status.color"
                    :style="{ width: `${status.percentage}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Maintenance Schedule -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="px-6 py-4 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">Upcoming Maintenance</h3>
            <router-link
              to="/assets/maintenance"
              class="text-sm text-primary-600 hover:text-primary-500"
            >
              View all
            </router-link>
          </div>
        </div>
        <div class="p-6">
          <div class="space-y-4">
            <div
              v-for="maintenance in upcomingMaintenance"
              :key="maintenance.id"
              class="flex items-center space-x-4"
            >
              <div
                class="w-3 h-3 rounded-full"
                :class="{
                  'bg-red-400': maintenance.priority === 'high',
                  'bg-yellow-400': maintenance.priority === 'medium',
                  'bg-green-400': maintenance.priority === 'low'
                }"
              ></div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">
                  {{ maintenance.assetName }}
                </p>
                <p class="text-sm text-gray-500">
                  {{ maintenance.type }} - {{ formatDate(maintenance.scheduledDate) }}
                </p>
              </div>
              <div class="text-right">
                <p class="text-sm text-gray-900">
                  {{ maintenance.estimatedCost }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Activities and Quick Actions -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Recent Activities -->
      <div class="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="px-6 py-4 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">Recent Activities</h3>
        </div>
        <div class="p-6">
          <div class="flow-root">
            <ul class="-mb-8">
              <li
                v-for="(activity, activityIdx) in recentActivities"
                :key="activity.id"
              >
                <div class="relative pb-8">
                  <span
                    v-if="activityIdx !== recentActivities.length - 1"
                    class="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                  ></span>
                  <div class="relative flex space-x-3">
                    <div>
                      <span
                        class="h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white"
                        :class="getActivityColor(activity.type)"
                      >
                        <component
                          :is="getActivityIcon(activity.type)"
                          class="h-4 w-4 text-white"
                        />
                      </span>
                    </div>
                    <div class="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                      <div>
                        <p class="text-sm text-gray-500">
                          {{ activity.description }}
                          <span class="font-medium text-gray-900">{{ activity.performedBy }}</span>
                        </p>
                      </div>
                      <div class="text-right text-sm whitespace-nowrap text-gray-500">
                        <time :datetime="activity.performedAt">
                          {{ formatRelativeTime(activity.performedAt) }}
                        </time>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="px-6 py-4 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">Quick Actions</h3>
        </div>
        <div class="p-6 space-y-4">
          <router-link
            to="/assets/new"
            class="flex items-center p-3 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors duration-200"
          >
            <PlusIcon class="h-5 w-5 text-primary-600 mr-3" />
            <span class="text-sm font-medium text-primary-700">Add New Asset</span>
          </router-link>
          
          <router-link
            to="/users/new"
            class="flex items-center p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors duration-200"
          >
            <UserPlusIcon class="h-5 w-5 text-green-600 mr-3" />
            <span class="text-sm font-medium text-green-700">Add New User</span>
          </router-link>
          
          <router-link
            to="/assets/maintenance/schedule"
            class="flex items-center p-3 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors duration-200"
          >
            <CalendarIcon class="h-5 w-5 text-yellow-600 mr-3" />
            <span class="text-sm font-medium text-yellow-700">Schedule Maintenance</span>
          </router-link>
          
          <router-link
            to="/analytics"
            class="flex items-center p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors duration-200"
          >
            <ChartBarIcon class="h-5 w-5 text-purple-600 mr-3" />
            <span class="text-sm font-medium text-purple-700">View Analytics</span>
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { format, formatDistanceToNow } from 'date-fns'
import {
  UsersIcon,
  CpuChipIcon,
  BuildingOfficeIcon,
  ExclamationTriangleIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  PlusIcon,
  UserPlusIcon,
  CalendarIcon,
  ChartBarIcon,
  WrenchScrewdriverIcon,
  CheckCircleIcon,
  ClockIcon,
} from '@heroicons/vue/24/outline'
import type { DashboardStats, Activity } from '@/types'

// Composables
const authStore = useAuthStore()

// State
const stats = ref<DashboardStats>({
  totalUsers: 0,
  activeUsers: 0,
  totalAssets: 0,
  assetsNeedingMaintenance: 0,
  totalCompanies: 0,
  recentActivities: []
})

const isLoading = ref(true)

// Computed
const metrics = computed(() => [
  {
    name: 'Total Assets',
    value: stats.value.totalAssets.toLocaleString(),
    change: '+12%',
    changeType: 'increase' as const,
    icon: CpuChipIcon,
    iconColor: 'text-blue-600'
  },
  {
    name: 'Active Users',
    value: stats.value.activeUsers.toLocaleString(),
    change: '+8%',
    changeType: 'increase' as const,
    icon: UsersIcon,
    iconColor: 'text-green-600'
  },
  {
    name: 'Maintenance Required',
    value: stats.value.assetsNeedingMaintenance.toLocaleString(),
    change: '-3%',
    changeType: 'decrease' as const,
    icon: ExclamationTriangleIcon,
    iconColor: 'text-yellow-600'
  },
  {
    name: 'Companies',
    value: stats.value.totalCompanies.toLocaleString(),
    change: '+2%',
    changeType: 'increase' as const,
    icon: BuildingOfficeIcon,
    iconColor: 'text-purple-600'
  }
])

const assetStatusData = ref([
  { name: 'Active', count: 245, percentage: 70, color: 'bg-green-500' },
  { name: 'Maintenance', count: 28, percentage: 8, color: 'bg-yellow-500' },
  { name: 'Inactive', count: 42, percentage: 12, color: 'bg-gray-500' },
  { name: 'Out of Service', count: 35, percentage: 10, color: 'bg-red-500' }
])

const upcomingMaintenance = ref([
  {
    id: '1',
    assetName: 'CNC Machine #001',
    type: 'Preventive',
    scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    priority: 'high' as const,
    estimatedCost: '$1,200'
  },
  {
    id: '2',
    assetName: 'Hydraulic Press #003',
    type: 'Inspection',
    scheduledDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    priority: 'medium' as const,
    estimatedCost: '$450'
  },
  {
    id: '3',
    assetName: 'Conveyor Belt #002',
    type: 'Corrective',
    scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    priority: 'low' as const,
    estimatedCost: '$800'
  }
])

const recentActivities = ref<Activity[]>([
  {
    id: '1',
    type: 'asset_added',
    description: 'Added new asset',
    performedBy: 'John Smith',
    performedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    metadata: { assetName: 'Industrial Robot #004' }
  },
  {
    id: '2',
    type: 'maintenance_completed',
    description: 'Completed scheduled maintenance for',
    performedBy: 'Mike Johnson',
    performedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    metadata: { assetName: 'CNC Machine #002' }
  },
  {
    id: '3',
    type: 'user_created',
    description: 'Created new user account for',
    performedBy: 'Sarah Wilson',
    performedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    metadata: { userName: 'David Brown' }
  },
  {
    id: '4',
    type: 'company_updated',
    description: 'Updated company information for',
    performedBy: 'Admin User',
    performedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    metadata: { companyName: 'ABC Manufacturing' }
  }
])

// Methods
const formatDate = (dateString: string): string => {
  return format(new Date(dateString), 'MMM dd, yyyy')
}

const formatRelativeTime = (dateString: string): string => {
  return formatDistanceToNow(new Date(dateString), { addSuffix: true })
}

const getActivityColor = (type: string): string => {
  const colors = {
    asset_added: 'bg-blue-500',
    maintenance_completed: 'bg-green-500',
    user_created: 'bg-purple-500',
    company_updated: 'bg-yellow-500'
  }
  return colors[type as keyof typeof colors] || 'bg-gray-500'
}

const getActivityIcon = (type: string) => {
  const icons = {
    asset_added: PlusIcon,
    maintenance_completed: CheckCircleIcon,
    user_created: UserPlusIcon,
    company_updated: BuildingOfficeIcon
  }
  return icons[type as keyof typeof icons] || ClockIcon
}

const loadDashboardData = async () => {
  try {
    isLoading.value = true
    
    // Simulate API call - replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Mock data - replace with actual API response
    stats.value = {
      totalUsers: 156,
      activeUsers: 142,
      totalAssets: 350,
      assetsNeedingMaintenance: 28,
      totalCompanies: 12,
      recentActivities: recentActivities.value
    }
  } catch (error) {
    console.error('Failed to load dashboard data:', error)
  } finally {
    isLoading.value = false
  }
}

// Lifecycle
onMounted(() => {
  loadDashboardData()
})
</script>