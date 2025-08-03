<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div class="text-center">
        <h2 class="mt-6 text-3xl font-bold text-gray-900">
          Forgot Password
        </h2>
        <p class="mt-2 text-sm text-gray-600">
          Contact your administrator to reset your password
        </p>
        <div class="mt-6">
          <router-link
            to="/login"
            class="font-medium text-primary-600 hover:text-primary-500"
          >
            Back to Sign In
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>