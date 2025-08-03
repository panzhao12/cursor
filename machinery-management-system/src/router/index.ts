import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Authentication routes
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginView.vue'),
      meta: {
        guest: true,
        title: 'Sign In'
      }
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/auth/RegisterView.vue'),
      meta: {
        guest: true,
        title: 'Register'
      }
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('@/views/auth/ForgotPasswordView.vue'),
      meta: {
        guest: true,
        title: 'Forgot Password'
      }
    },
    
    // Main application routes (protected)
    {
      path: '/',
      component: () => import('@/components/common/AppLayout.vue'),
      meta: {
        requiresAuth: true
      },
      children: [
        // Dashboard
        {
          path: '',
          name: 'dashboard',
          component: () => import('@/views/DashboardView.vue'),
          meta: {
            title: 'Dashboard',
            description: 'Overview of your machinery management system',
            permission: 'dashboard.view'
          }
        },
        
        // User Management
        {
          path: '/users',
          name: 'users',
          component: () => import('@/views/users/UsersView.vue'),
          meta: {
            title: 'User Management',
            description: 'Manage users and their access',
            permission: 'users.view'
          }
        },
        {
          path: '/users/new',
          name: 'users-create',
          component: () => import('@/views/users/UserCreateView.vue'),
          meta: {
            title: 'Add New User',
            description: 'Create a new user account',
            permission: 'users.create'
          }
        },
        {
          path: '/users/:id',
          name: 'users-detail',
          component: () => import('@/views/users/UserDetailView.vue'),
          meta: {
            title: 'User Details',
            permission: 'users.view'
          }
        },
        {
          path: '/users/:id/edit',
          name: 'users-edit',
          component: () => import('@/views/users/UserEditView.vue'),
          meta: {
            title: 'Edit User',
            permission: 'users.edit'
          }
        },
        {
          path: '/users/roles',
          name: 'roles',
          component: () => import('@/views/users/RolesView.vue'),
          meta: {
            title: 'Roles & Permissions',
            description: 'Manage user roles and permissions',
            permission: 'roles.view'
          }
        },
        
        // Company Management
        {
          path: '/company',
          name: 'company',
          component: () => import('@/views/company/CompanyView.vue'),
          meta: {
            title: 'Company Management',
            description: 'Manage company information and settings',
            permission: 'company.view'
          }
        },
        {
          path: '/company/edit',
          name: 'company-edit',
          component: () => import('@/views/company/CompanyEditView.vue'),
          meta: {
            title: 'Edit Company',
            permission: 'company.edit'
          }
        },
        {
          path: '/company/departments',
          name: 'departments',
          component: () => import('@/views/company/DepartmentsView.vue'),
          meta: {
            title: 'Departments',
            description: 'Manage company departments',
            permission: 'company.view'
          }
        },
        
        // Asset Management
        {
          path: '/assets',
          name: 'assets',
          component: () => import('@/views/assets/AssetsView.vue'),
          meta: {
            title: 'Asset Management',
            description: 'Manage all company assets and machinery',
            permission: 'assets.view'
          }
        },
        {
          path: '/assets/new',
          name: 'assets-create',
          component: () => import('@/views/assets/AssetCreateView.vue'),
          meta: {
            title: 'Add New Asset',
            description: 'Register a new asset or machinery',
            permission: 'assets.create'
          }
        },
        {
          path: '/assets/:id',
          name: 'assets-detail',
          component: () => import('@/views/assets/AssetDetailView.vue'),
          meta: {
            title: 'Asset Details',
            permission: 'assets.view'
          }
        },
        {
          path: '/assets/:id/edit',
          name: 'assets-edit',
          component: () => import('@/views/assets/AssetEditView.vue'),
          meta: {
            title: 'Edit Asset',
            permission: 'assets.edit'
          }
        },
        {
          path: '/assets/categories',
          name: 'asset-categories',
          component: () => import('@/views/assets/CategoriesView.vue'),
          meta: {
            title: 'Asset Categories',
            description: 'Manage asset categories and types',
            permission: 'assets.manage'
          }
        },
        {
          path: '/assets/maintenance',
          name: 'maintenance',
          component: () => import('@/views/assets/MaintenanceView.vue'),
          meta: {
            title: 'Maintenance Management',
            description: 'Schedule and track asset maintenance',
            permission: 'maintenance.view'
          }
        },
        {
          path: '/assets/maintenance/schedule',
          name: 'maintenance-schedule',
          component: () => import('@/views/assets/MaintenanceScheduleView.vue'),
          meta: {
            title: 'Schedule Maintenance',
            permission: 'maintenance.create'
          }
        },
        
        // Analytics
        {
          path: '/analytics',
          name: 'analytics',
          component: () => import('@/views/AnalyticsView.vue'),
          meta: {
            title: 'Analytics & Reports',
            description: 'View system analytics and generate reports',
            permission: 'analytics.view'
          }
        },
        
        // Profile
        {
          path: '/profile',
          name: 'profile',
          component: () => import('@/views/ProfileView.vue'),
          meta: {
            title: 'Profile Settings',
            description: 'Manage your account settings'
          }
        },
        
        // Settings
        {
          path: '/settings',
          name: 'settings',
          component: () => import('@/views/SettingsView.vue'),
          meta: {
            title: 'System Settings',
            description: 'Configure system-wide settings',
            permission: 'settings.manage'
          }
        }
      ]
    },
    
    // Catch all route - redirect to dashboard or login
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      redirect: '/'
    }
  ]
})

// Navigation guards
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // Check if route requires authentication
  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!authStore.isAuthenticated) {
      // Redirect to login if not authenticated
      next({
        name: 'login',
        query: { redirect: to.fullPath }
      })
      return
    }
    
    // Check permissions if specified
    const requiredPermission = to.meta.permission as string
    if (requiredPermission && !authStore.hasPermission(requiredPermission) && !authStore.hasPermission('*')) {
      // Redirect to dashboard if no permission
      next({ name: 'dashboard' })
      return
    }
  }
  
  // Redirect authenticated users away from guest routes
  if (to.matched.some(record => record.meta.guest) && authStore.isAuthenticated) {
    next({ name: 'dashboard' })
    return
  }
  
  // Continue navigation
  next()
})

// After each navigation
router.afterEach((to) => {
  // Update document title
  const title = to.meta.title as string
  if (title) {
    document.title = `${title} - Machinery Management System`
  } else {
    document.title = 'Machinery Management System'
  }
})

export default router
