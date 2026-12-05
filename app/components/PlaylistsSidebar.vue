<template>
  <!-- Mobile backdrop scrim when open at 700px and below -->
  <Transition
    enter-active-class="transition-opacity duration-200 ease-[var(--ease-out-expo)]"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-opacity duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="isOpen"
      @click="$emit('close')"
      class="fixed inset-0 bg-black/50 z-30 min-[701px]:hidden"
      aria-hidden="true"
    />
  </Transition>

  <!-- Desktop (>700px): sticky push column; Mobile (<=700px): transform drawer -->
  <aside
    class="fixed right-0 top-0 h-dvh w-[272px] shrink-0 z-40
           transition-transform duration-300 ease-[var(--ease-out-expo)]
           min-[701px]:sticky min-[701px]:z-auto min-[701px]:translate-x-0 min-[701px]:transition-none"
    :class="isOpen ? 'translate-x-0' : 'translate-x-full min-[701px]:hidden'"
    :inert="!isOpen"
  >
    <div class="w-full h-full bg-bg-deepest border-l border-border flex flex-col">
      <!-- Header -->
      <div class="px-4 h-16 border-b border-border flex items-center justify-between shrink-0">
        <h2 class="text-[15px] font-medium text-text-primary">Playlists</h2>
        <button
          type="button"
          @click="$emit('close')"
          class="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-raised transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          aria-label="Close playlists"
        >
          <X :size="16" :stroke-width="1.5" />
        </button>
      </div>

      <!-- View: Playlist List -->
      <div v-if="!selectedPlaylist" class="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        <form @submit.prevent="createPlaylist" class="flex gap-2">
          <input
            v-model="newPlaylistName"
            type="text"
            placeholder="New playlist"
            class="h-9 flex-1 min-w-0 bg-bg-surface border border-border rounded-lg px-3 text-base sm:text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/70 transition-colors duration-150"
            required
          />
          <button
            type="submit"
            :disabled="isCreating"
            class="h-9 px-3 rounded-lg bg-text-primary text-bg-primary text-sm font-medium hover:bg-white transition-colors duration-150 active:scale-[0.98] disabled:opacity-50 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          >
            Add
          </button>
        </form>

        <div v-if="isLoading" class="text-center py-8 text-text-muted text-sm">Loading playlists</div>
        <div
          v-else-if="playlists.length === 0"
          class="text-center py-8 px-4 text-text-muted text-sm border border-dashed border-border rounded-lg"
        >
          No playlists yet
        </div>
        <ul v-else class="space-y-1">
          <li v-for="pl in playlists" :key="pl.id">
            <button
              type="button"
              @click="selectPlaylist(pl)"
              class="w-full h-10 text-left px-3 bg-bg-surface hover:bg-bg-raised border border-border rounded-lg transition-colors duration-150 flex justify-between items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            >
              <span class="text-sm font-medium text-text-primary truncate">{{ pl.name }}</span>
              <ChevronRight :size="16" :stroke-width="1.5" class="text-text-muted group-hover:text-text-primary transition-colors duration-150 shrink-0" />
            </button>
          </li>
        </ul>
      </div>

      <!-- View: Playlist Details (Songs) -->
      <div v-else class="flex-1 flex flex-col overflow-hidden">
        <div class="px-3 h-12 bg-bg-surface/60 border-b border-border flex items-center gap-2 shrink-0">
          <button
            type="button"
            @click="closePlaylist"
            class="w-7 h-7 rounded-md flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-raised transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            aria-label="Back to playlists"
          >
            <ChevronLeft :size="16" :stroke-width="1.5" />
          </button>
          <span class="text-sm font-medium text-text-primary truncate">{{ selectedPlaylist.name }}</span>
        </div>

        <!-- Playlist song search -->
        <div v-if="songs.length > 0 || songQuery" class="px-3 pt-3 pb-1 shrink-0">
          <div class="relative">
            <Search
              :size="14"
              :stroke-width="1.5"
              class="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
            />
            <input
              v-model="songQuery"
              @keydown.esc="songQuery = ''"
              type="text"
              placeholder="Filter playlist"
              autocomplete="off"
              class="w-full h-9 bg-bg-surface border border-border rounded-lg pl-9 pr-8 text-base sm:text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/70 transition-colors duration-150"
            />
            <button
              v-if="songQuery"
              type="button"
              @click="songQuery = ''"
              class="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-raised transition-colors duration-150"
              aria-label="Clear playlist filter"
            >
              <X :size="14" :stroke-width="1.5" />
            </button>
          </div>
        </div>

        <div class="flex-1 overflow-y-auto p-2">
          <div v-if="isLoadingSongs" class="text-center py-8 text-text-muted text-sm">Loading songs</div>
          <div v-else-if="songs.length === 0" class="text-center py-8 px-4 text-text-muted text-sm">
            No songs in this playlist
          </div>
          <div v-else-if="filteredSongs.length === 0" class="text-center py-8 px-4 text-text-muted text-sm">
            No songs match "{{ songQuery.trim() }}"
          </div>
          <ul v-else class="space-y-1">
            <li v-for="song in filteredSongs" :key="song.id" class="group/song relative">
              <button
                type="button"
                @click="$emit('play', song)"
                class="w-full text-left p-2 hover:bg-bg-raised rounded-lg transition-colors duration-150 flex items-center gap-3 pr-9 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              >
                <div class="w-10 h-10 rounded-md overflow-hidden bg-bg-surface border border-border flex items-center justify-center shrink-0">
                  <img
                    v-if="song.coverUrl && !failedCovers[song.id]"
                    :src="formatCoverUrl(song.coverUrl, song.source, 48)"
                    alt=""
                    referrerpolicy="no-referrer"
                    @error="failedCovers[song.id] = true"
                    class="w-full h-full object-cover"
                  />
                  <Music v-else :size="16" :stroke-width="1.5" class="text-text-muted" />
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm text-text-primary truncate font-medium">{{ song.name }}</p>
                  <p class="text-xs text-text-muted truncate mt-0.5">{{ song.artist }}</p>
                </div>
              </button>
              <button
                type="button"
                @click.stop="removeSong(song.id)"
                class="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md flex items-center justify-center text-text-muted hover:text-negative hover:bg-negative/10 opacity-0 group-hover/song:opacity-100 focus-visible:opacity-100 transition-[opacity,color,background-color] duration-150"
                title="Remove song"
                aria-label="Remove song"
              >
                <X :size="14" :stroke-width="1.5" />
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ChevronLeft, ChevronRight, Music, Search, X } from 'lucide-vue-next'

const props = defineProps<{ isOpen: boolean }>()
defineEmits<{ close: []; play: [song: any] }>()

const playlists = ref<any[]>([])
const isLoading = ref(false)
const newPlaylistName = ref('')
const isCreating = ref(false)

const selectedPlaylist = ref<any>(null)
const songs = ref<any[]>([])
const isLoadingSongs = ref(false)
const songQuery = ref('')
const failedCovers = ref<Record<string, boolean>>({})

const filteredSongs = computed(() => {
  const q = songQuery.value.trim().toLowerCase()
  if (!q) return songs.value
  return songs.value.filter(s =>
    [s.name, s.artist, s.album].some(field => field?.toLowerCase().includes(q))
  )
})

watch(() => props.isOpen, (open) => {
  if (open) {
    fetchPlaylists()
    if (selectedPlaylist.value) {
      selectPlaylist(selectedPlaylist.value)
    }
  }
})

async function fetchPlaylists() {
  isLoading.value = true
  try {
    const data = await $fetch<{ playlists: any[] }>('/api/playlists')
    playlists.value = data.playlists
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

async function createPlaylist() {
  if (!newPlaylistName.value.trim()) return
  isCreating.value = true
  try {
    const data = await $fetch<{ playlist: any }>('/api/playlists', {
      method: 'POST',
      body: { name: newPlaylistName.value },
    })
    playlists.value.unshift(data.playlist)
    newPlaylistName.value = ''
  } catch (e) {
    console.error(e)
  } finally {
    isCreating.value = false
  }
}

function closePlaylist() {
  selectedPlaylist.value = null
  songQuery.value = ''
}

async function selectPlaylist(pl: any) {
  if (selectedPlaylist.value?.id !== pl.id) songQuery.value = ''
  selectedPlaylist.value = pl
  isLoadingSongs.value = true
  songs.value = []
  failedCovers.value = {}
  try {
    const data = await $fetch<{ songs: any[] }>(`/api/playlists/${pl.id}/songs`)
    songs.value = data.songs
  } catch (e) {
    console.error(e)
  } finally {
    isLoadingSongs.value = false
  }
}

async function removeSong(songId: string) {
  if (!selectedPlaylist.value) return

  try {
    await $fetch(`/api/playlists/${selectedPlaylist.value.id}/songs/${songId}`, {
      method: 'DELETE',
    })
    songs.value = songs.value.filter(s => s.id !== songId)
  } catch (e) {
    console.error('Failed to remove song', e)
  }
}

defineExpose({
  refreshPlaylistIfActive: async (playlistId: string) => {
    if (selectedPlaylist.value && selectedPlaylist.value.id === playlistId) {
      await selectPlaylist(selectedPlaylist.value)
    }
  },
})
</script>
