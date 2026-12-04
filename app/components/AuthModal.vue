<template>
  <Transition name="modal">
    <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-6" @click.self="$emit('close')">
      <div class="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>

      <div class="relative bg-bg-surface border border-border rounded-2xl max-w-sm w-full p-6">
        <button
          type="button"
          @click="$emit('close')"
          class="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-raised transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          aria-label="Close"
        >
          <X :size="16" :stroke-width="1.5" />
        </button>

        <h2 class="text-lg font-medium text-text-primary mb-5">
          {{ isLogin ? 'Log in' : 'Create account' }}
        </h2>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label for="auth-username" class="block text-xs text-text-secondary mb-1.5">Username</label>
            <input
              id="auth-username"
              v-model="username"
              type="text"
              class="w-full h-10 bg-bg-raised border border-border rounded-lg px-3 text-base sm:text-sm text-text-primary focus:outline-none focus:border-accent/70 transition-colors duration-150"
              required
              minlength="3"
            />
          </div>
          <div>
            <label for="auth-password" class="block text-xs text-text-secondary mb-1.5">Password</label>
            <input
              id="auth-password"
              v-model="password"
              type="password"
              class="w-full h-10 bg-bg-raised border border-border rounded-lg px-3 text-base sm:text-sm text-text-primary focus:outline-none focus:border-accent/70 transition-colors duration-150"
              required
              minlength="6"
            />
          </div>

          <div v-if="error" class="text-negative text-xs px-3 py-2 bg-negative/10 rounded-lg border border-negative/25">
            {{ error }}
          </div>

          <button
            type="submit"
            :disabled="isLoading"
            class="w-full h-10 bg-text-primary text-bg-primary text-sm font-medium rounded-lg hover:bg-white transition-colors duration-150 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          >
            {{ isLoading ? 'Working' : (isLogin ? 'Log in' : 'Create account') }}
          </button>
        </form>

        <p class="text-center text-xs text-text-muted mt-5">
          {{ isLogin ? "Don't have an account?" : "Already have an account?" }}
          <button
            type="button"
            @click="isLogin = !isLogin; error = ''"
            class="text-text-primary underline underline-offset-4 hover:text-accent transition-colors duration-150 ml-1"
          >
            {{ isLogin ? 'Sign up' : 'Log in' }}
          </button>
        </p>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { X } from 'lucide-vue-next'

defineProps<{ isOpen: boolean }>()
const emit = defineEmits<{
  close: []
  success: [user: any]
}>()

const isLogin = ref(true)
const username = ref('')
const password = ref('')
const isLoading = ref(false)
const error = ref('')

async function handleSubmit() {
  error.value = ''
  isLoading.value = true

  try {
    const endpoint = isLogin.value ? '/api/auth/login' : '/api/auth/register'
    const data = await $fetch(endpoint, {
      method: 'POST',
      body: { username: username.value, password: password.value },
    })

    emit('success', (data as any).user)
    emit('close')

    username.value = ''
    password.value = ''
  } catch (err: any) {
    error.value = err.data?.statusMessage || 'An error occurred'
  } finally {
    isLoading.value = false
  }
}
</script>
