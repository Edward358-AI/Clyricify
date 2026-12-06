<template>
  <div v-if="results.length > 0" class="w-full mt-2 animate-slide-down">
    <div class="bg-bg-surface border border-border rounded-xl overflow-hidden">
      <div class="max-h-[400px] overflow-y-auto">
        <div
          v-for="song in results"
          :key="song.id"
          role="button"
          tabindex="0"
          @click="$emit('select', song)"
          @keydown.enter.self="$emit('select', song)"
          @keydown.space.self.prevent="$emit('select', song)"
          class="w-full flex items-center gap-3 px-3 sm:px-4 py-3
                 hover:bg-bg-raised
                 transition-colors duration-150
                 border-b border-border last:border-b-0
                 text-left cursor-pointer
                 focus-visible:outline-none focus-visible:bg-bg-raised focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/60"
        >
          <!-- Album art -->
          <div class="shrink-0 w-10 h-10 rounded-lg overflow-hidden bg-bg-raised border border-border flex items-center justify-center">
            <img
              v-if="song.coverUrl && !failedCovers[song.id]"
              :src="formatCoverUrl(song.coverUrl, song.source, 96)"
              alt=""
              referrerpolicy="no-referrer"
              loading="lazy"
              @error="failedCovers[song.id] = true"
              class="w-full h-full object-cover"
            />
            <Music v-else :size="16" :stroke-width="1.5" class="text-text-muted" />
          </div>

          <!-- Song info -->
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-text-primary truncate">
              {{ song.name }}
            </p>
            <p class="text-[13px] text-text-secondary truncate mt-0.5">
              {{ song.artist }}<span v-if="song.album" class="text-text-muted"> · {{ song.album }}</span>
            </p>
            <p class="flex sm:hidden items-center gap-1.5 font-mono text-[11px] text-text-muted mt-1">
              <span>{{ formatSource(song.source) }}</span>
              <span v-if="song.duration">· {{ formatDuration(song.duration) }}</span>
            </p>
          </div>

          <!-- Source label (desktop) -->
          <span class="hidden sm:inline shrink-0 font-mono text-xs text-text-muted">
            {{ formatSource(song.source) }}
          </span>

          <!-- Duration (desktop) -->
          <span class="hidden sm:inline shrink-0 font-mono text-xs text-text-muted tabular-nums w-11 text-right">
            {{ formatDuration(song.duration || 0) }}
          </span>

          <!-- Add to playlist button -->
          <button
            type="button"
            @click.stop="$emit('addToPlaylist', song)"
            class="shrink-0 w-8 h-8 rounded-md flex items-center justify-center
                   text-text-muted hover:text-text-primary hover:bg-bg-hover
                   transition-colors duration-150 active:scale-[0.97]
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            title="Add to playlist"
            aria-label="Add to playlist"
          >
            <ListPlus :size="16" :stroke-width="1.5" />
          </button>

          <!-- Chevron (desktop) -->
          <div class="hidden sm:block shrink-0 text-text-muted/60">
            <ChevronRight :size="16" :stroke-width="1.5" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ChevronRight, ListPlus, Music } from 'lucide-vue-next'

interface Song {
  id: string
  name: string
  artist: string
  album?: string
  coverUrl?: string
  duration?: number
  source: 'lrclib' | 'netease' | 'kugou' | 'local'
}

const props = defineProps<{
  results: Song[]
}>()

defineEmits<{
  select: [song: Song]
  addToPlaylist: [song: Song]
}>()

const failedCovers = ref<Record<string, boolean>>({})

watch(() => props.results, () => {
  failedCovers.value = {}
})

function formatSource(source: Song['source']): string {
  switch (source) {
    case 'lrclib': return 'LRCLIB'
    case 'netease': return 'NetEase'
    case 'kugou': return 'KuGou'
    case 'local': return 'Local'
  }
}

function formatDuration(ms: number): string {
  if (!ms) return ''
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}
</script>
