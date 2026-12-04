<template>
  <div class="relative w-full" ref="searchContainer">
    <div class="relative">
      <!-- Search icon -->
      <div
        class="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-150"
        :class="isFocused ? 'text-text-primary' : 'text-text-muted'"
      >
        <Search :size="16" :stroke-width="1.5" />
      </div>

      <!-- Input -->
      <input
        id="search-input"
        ref="inputRef"
        v-model="searchQuery"
        @focus="isFocused = true"
        @blur="handleBlur"
        @keydown.esc="handleEscape"
        type="text"
        placeholder="Search songs or artists"
        autocomplete="off"
        class="w-full h-12 pl-11 pr-12 rounded-[10px]
               bg-bg-surface border border-border
               text-text-primary placeholder:text-text-muted
               text-base sm:text-[15px] font-normal
               transition-colors duration-150
               hover:border-border-strong
               focus:outline-none focus:border-accent/70 focus-visible:ring-2 focus-visible:ring-accent/25"
      />

      <!-- Right adornment (non-overlapping single slot) -->
      <div class="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
        <!-- Loading spinner -->
        <div
          v-if="isLoading"
          class="w-4 h-4 border-[1.5px] border-text-muted/30 border-t-text-primary rounded-full animate-spin"
          aria-label="Searching"
        />

        <!-- Clear button -->
        <button
          v-else-if="searchQuery.length > 0"
          type="button"
          @click="clearSearch"
          class="w-7 h-7 rounded-md flex items-center justify-center
                 text-text-muted hover:text-text-primary hover:bg-bg-hover
                 transition-colors duration-150
                 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          aria-label="Clear search"
        >
          <X :size="16" :stroke-width="1.5" />
        </button>

        <!-- Shortcut keycap -->
        <kbd
          v-else
          class="hidden sm:inline-flex items-center justify-center h-6 min-w-6 px-1.5 rounded-[4px]
                 bg-bg-raised border border-border font-mono text-[11px] text-text-muted select-none"
          aria-hidden="true"
        >
          /
        </kbd>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Search, X } from 'lucide-vue-next'

defineProps<{
  isLoading?: boolean
}>()

const emit = defineEmits<{
  search: [query: string]
  clear: []
}>()

const searchQuery = ref('')
const isFocused = ref(false)
const inputRef = ref<HTMLInputElement | null>(null)
const searchContainer = ref<HTMLElement | null>(null)

let debounceTimer: ReturnType<typeof setTimeout> | null = null
let skipNextDebounce = false

watch(searchQuery, (newVal) => {
  if (debounceTimer) clearTimeout(debounceTimer)

  if (skipNextDebounce) {
    skipNextDebounce = false
    return
  }

  if (newVal.trim().length === 0) {
    emit('clear')
    return
  }

  debounceTimer = setTimeout(() => {
    emit('search', newVal.trim())
  }, 400)
})

function setQuery(query: string) {
  const trimmed = query.trim()
  if (!trimmed) return
  if (debounceTimer) clearTimeout(debounceTimer)
  skipNextDebounce = true
  searchQuery.value = trimmed
  emit('search', trimmed)
  inputRef.value?.focus()
}

function clearSearch() {
  if (debounceTimer) clearTimeout(debounceTimer)
  searchQuery.value = ''
  emit('clear')
  inputRef.value?.focus()
}

function handleEscape() {
  if (searchQuery.value.length > 0) {
    clearSearch()
  } else {
    inputRef.value?.blur()
  }
}

function handleBlur() {
  // Small delay so click events on results can fire
  setTimeout(() => {
    isFocused.value = false
  }, 200)
}

function handleGlobalKeydown(e: KeyboardEvent) {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return
  const target = e.target as HTMLElement | null
  if (
    target &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable)
  ) {
    return
  }
  e.preventDefault()
  inputRef.value?.focus()
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
  if (debounceTimer) clearTimeout(debounceTimer)
})

defineExpose({ setQuery })
</script>
