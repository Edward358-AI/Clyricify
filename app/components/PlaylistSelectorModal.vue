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

        <h2 class="text-lg font-medium text-text-primary mb-1">Add to playlist</h2>
        <p class="text-[13px] text-text-muted mb-5 truncate pr-8">{{ song?.name }} — {{ song?.artist }}</p>

        <div v-if="isLoading" class="text-center py-6 text-sm text-text-muted">Loading playlists</div>
        <div
          v-else-if="playlists.length === 0"
          class="text-center py-6 px-4 text-sm text-text-muted border border-dashed border-border rounded-lg"
        >
          No playlists yet. Create one in the sidebar
        </div>
        <ul v-else class="space-y-1.5 max-h-60 overflow-y-auto">
          <li v-for="pl in playlists" :key="pl.id">
            <button
              type="button"
              @click="addToPlaylist(pl)"
              :disabled="isAdding || pl.hasSong"
              class="w-full text-left h-10 px-3 border border-border rounded-lg transition-colors duration-150 text-sm font-medium flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              :class="pl.hasSong
                ? 'bg-bg-surface text-text-muted cursor-default'
                : 'bg-bg-raised hover:bg-bg-hover text-text-primary disabled:opacity-50'"
            >
              <span class="truncate">{{ pl.name }}</span>
              <Check
                v-if="pl.hasSong"
                :size="16"
                :stroke-width="1.5"
                class="text-positive shrink-0"
                aria-label="Already in playlist"
              />
            </button>
          </li>
        </ul>

        <div
          v-if="message"
          class="mt-4 text-xs"
          :class="messageType === 'positive' ? 'text-positive' : messageType === 'negative' ? 'text-negative' : 'text-text-secondary'"
        >
          {{ message }}
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Check, X } from 'lucide-vue-next'

const props = defineProps<{ isOpen: boolean; song: any }>()
const emit = defineEmits<{ close: []; added: [playlistId: string, song: any] }>()

const playlists = ref<any[]>([])
const isLoading = ref(false)
const isAdding = ref(false)
const message = ref('')
const messageType = ref<'positive' | 'neutral' | 'negative'>('neutral')

watch(() => props.isOpen, (open) => {
  if (open) {
    message.value = ''
    messageType.value = 'neutral'
    fetchPlaylists()
  }
})

async function fetchPlaylists() {
  isLoading.value = true
  try {
    const data = await $fetch<{ playlists: any[] }>('/api/playlists', {
      params: props.song?.id ? { songId: props.song.id } : undefined,
    })
    playlists.value = data.playlists
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

async function addToPlaylist(pl: any) {
  if (pl.hasSong || isAdding.value) return
  isAdding.value = true
  message.value = ''
  try {
    await $fetch(`/api/playlists/${pl.id}/songs`, {
      method: 'POST',
      body: { song: props.song },
    })
    pl.hasSong = true
    message.value = 'Added to playlist'
    messageType.value = 'positive'
    emit('added', pl.id, props.song)
    setTimeout(() => { emit('close') }, 900)
  } catch (e: any) {
    if (e.data?.statusCode === 409 || e.response?.status === 409) {
      pl.hasSong = true
      message.value = 'Already in playlist'
      messageType.value = 'neutral'
      setTimeout(() => { emit('close') }, 900)
    } else {
      message.value = e.data?.statusMessage || 'Failed to add'
      messageType.value = 'negative'
    }
  } finally {
    isAdding.value = false
  }
}
</script>
