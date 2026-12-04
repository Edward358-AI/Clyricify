<template>
  <div
    role="group"
    aria-label="Character script"
    class="inline-flex items-center h-8 p-1 rounded-lg bg-bg-surface border border-border"
  >
    <button
      type="button"
      title="Simplified Chinese"
      :aria-pressed="!isTraditional"
      @click="isTraditional = false"
      class="px-2.5 h-6 rounded-[4px] text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
      :class="!isTraditional
        ? 'bg-bg-raised text-text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
        : 'text-text-muted hover:text-text-secondary'"
    >
      简
    </button>
    <button
      type="button"
      title="Traditional Chinese"
      :aria-pressed="isTraditional"
      @click="isTraditional = true"
      class="px-2.5 h-6 rounded-[4px] text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
      :class="isTraditional
        ? 'bg-bg-raised text-text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
        : 'text-text-muted hover:text-text-secondary'"
    >
      繁
    </button>
  </div>
</template>

<script setup lang="ts">
const isTraditional = defineModel<boolean>('isTraditional', { default: false })
</script>
