<template>
  <div class="min-h-dvh bg-bg-primary text-text-primary flex">
    <!-- Page column: shrinks when the playlists sidebar is open on desktop -->
    <div class="flex-1 min-w-0 flex flex-col min-h-dvh">
      <!-- Header -->
      <header class="w-full border-b border-border">
        <div class="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <!-- Brand mark -->
          <button
            type="button"
            @click="clearSelection"
            class="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            aria-label="Clyricify home"
          >
            <div class="w-7 h-7 rounded-[6px] bg-accent-seal flex items-center justify-center shrink-0">
              <span class="text-text-primary font-medium text-[15px] leading-none" style="font-family: var(--font-chinese);">词</span>
            </div>
            <span class="text-base font-medium text-text-primary">Clyricify</span>
          </button>

          <!-- Right side controls -->
          <div class="flex items-center gap-2">
            <!-- Character toggle (only visible when lyrics are loaded) -->
            <CharacterToggle
              v-if="lyrics.length > 0 && hasChinese"
              v-model:isTraditional="isTraditional"
            />

            <!-- Account dropdown -->
            <div class="relative">
              <button
                type="button"
                @click="showAccountDropdown = !showAccountDropdown"
                class="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-raised transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                title="Account"
                aria-label="Account"
              >
                <User :size="16" :stroke-width="1.5" />
              </button>

              <!-- Overlay to close dropdown when clicking outside -->
              <div v-if="showAccountDropdown" class="fixed inset-0 z-40" @click="showAccountDropdown = false"></div>

              <!-- Dropdown menu -->
              <Transition
                enter-active-class="transition duration-150 ease-[var(--ease-out-expo)]"
                enter-from-class="transform scale-95 opacity-0"
                enter-to-class="transform scale-100 opacity-100"
                leave-active-class="transition duration-100 ease-in"
                leave-from-class="transform scale-100 opacity-100"
                leave-to-class="transform scale-95 opacity-0"
              >
                <div
                  v-if="showAccountDropdown"
                  class="absolute right-0 mt-2 w-48 bg-bg-surface border border-border rounded-xl z-50 overflow-hidden"
                >
                  <template v-if="currentUser">
                    <div class="px-3 py-2.5 border-b border-border">
                      <p class="text-sm font-medium text-text-primary truncate">{{ currentUser.username }}</p>
                    </div>
                    <div class="p-1">
                      <button
                        type="button"
                        @click="showPlaylists = true; showAccountDropdown = false"
                        class="w-full flex items-center gap-2.5 text-left px-2.5 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-bg-raised rounded-lg transition-colors duration-150"
                      >
                        <ListMusic :size="16" :stroke-width="1.5" class="text-text-muted shrink-0" />
                        <span>Playlists</span>
                      </button>
                    </div>
                    <div class="p-1 border-t border-border">
                      <button
                        type="button"
                        @click="logout(); showAccountDropdown = false"
                        class="w-full flex items-center gap-2.5 text-left px-2.5 py-2 text-sm text-negative hover:bg-negative/10 rounded-lg transition-colors duration-150"
                      >
                        <LogOut :size="16" :stroke-width="1.5" class="shrink-0" />
                        <span>Log out</span>
                      </button>
                    </div>
                  </template>
                  <template v-else>
                    <div class="p-1">
                      <button
                        type="button"
                        @click="showAuthModal = true; showAccountDropdown = false"
                        class="w-full flex items-center gap-2.5 text-left px-2.5 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-bg-raised rounded-lg transition-colors duration-150"
                      >
                        <User :size="16" :stroke-width="1.5" class="text-text-muted shrink-0" />
                        <span>Log in or sign up</span>
                      </button>
                    </div>
                  </template>
                </div>
              </Transition>
            </div>

            <!-- GitHub link -->
            <a
              href="https://github.com/Edward358-AI/Clyricify"
              target="_blank"
              rel="noopener noreferrer"
              class="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-raised transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              aria-label="GitHub repository"
            >
              <Github :size="16" :stroke-width="1.5" />
            </a>

            <!-- About button -->
            <button
              type="button"
              @click="showAbout = true"
              class="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-raised transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              aria-label="About Clyricify"
            >
              <Info :size="16" :stroke-width="1.5" />
            </button>
          </div>
        </div>
      </header>

      <!-- Main content -->
      <main class="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <!-- Search section -->
        <div class="mb-6">
          <SearchBar
            ref="searchBarRef"
            :is-loading="isSearching"
            @search="handleSearch"
            @clear="handleClearSearch"
          />

          <SearchResults
            v-if="searchResults.length > 0"
            :results="searchResults"
            @select="s => handleSelectSong(s, 'search')"
            @addToPlaylist="handleAddToPlaylist"
          />
        </div>

        <!-- Selected song info bar -->
        <div v-if="selectedSong" class="animate-fade-in mb-6">
          <div class="bg-bg-surface border border-border rounded-xl overflow-hidden">
            <!-- Main song row -->
            <div class="px-4 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div class="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                <!-- Album art -->
                <div class="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden bg-bg-raised border border-border flex items-center justify-center">
                  <img
                    v-if="selectedSong.coverUrl && !coverFailed"
                    :src="formatCoverUrl(selectedSong.coverUrl, selectedSong.source, 112)"
                    alt=""
                    referrerpolicy="no-referrer"
                    @error="coverFailed = true"
                    class="w-full h-full object-cover"
                  />
                  <Music v-else :size="18" :stroke-width="1.5" class="text-text-muted" />
                </div>

                <!-- Song info -->
                <div class="flex-1 min-w-0">
                  <p class="text-base font-medium text-text-primary truncate">{{ selectedSong.name }}</p>
                  <p class="text-sm text-text-secondary truncate mt-0.5">{{ selectedSong.artist }}</p>
                </div>
              </div>

              <div class="flex items-center justify-between sm:justify-end gap-3 pt-3 border-t border-border sm:pt-0 sm:border-t-0 shrink-0">
                <!-- Source label -->
                <span class="shrink-0 font-mono text-xs text-text-muted">
                  {{ formatSource(selectedSong.source) }}
                </span>

                <!-- Track actions -->
                <div class="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    @click="handleAddToPlaylist(selectedSong)"
                    class="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-raised transition-colors duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                    title="Add to playlist"
                    aria-label="Add to playlist"
                  >
                    <ListPlus :size="16" :stroke-width="1.5" />
                  </button>

                  <button
                    type="button"
                    @click="handleManualRefresh"
                    :disabled="isRefreshing"
                    class="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-raised transition-colors duration-150 active:scale-[0.97] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                    title="Refresh lyrics"
                    aria-label="Refresh lyrics"
                  >
                    <RefreshCw :size="16" :stroke-width="1.5" :class="{ 'animate-spin': isRefreshing }" />
                  </button>

                  <button
                    type="button"
                    @click="showDetails = !showDetails"
                    class="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-raised transition-colors duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                    aria-label="Toggle song details"
                    :aria-expanded="showDetails"
                  >
                    <ChevronDown
                      :size="16"
                      :stroke-width="1.5"
                      class="transition-transform duration-150"
                      :class="showDetails ? 'rotate-180' : ''"
                    />
                  </button>

                  <button
                    type="button"
                    @click="clearSelection"
                    class="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-raised transition-colors duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                    aria-label="Close song"
                  >
                    <X :size="16" :stroke-width="1.5" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Expandable details panel -->
            <Transition name="panel">
              <div v-if="showDetails" class="border-t border-border px-4 py-4 bg-bg-deepest/40">
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
                  <div>
                    <span class="text-xs text-text-muted">Song</span>
                    <p class="text-sm text-text-primary mt-1">{{ selectedSong.name || '—' }}</p>
                  </div>
                  <div>
                    <span class="text-xs text-text-muted">Artist</span>
                    <p class="text-sm text-text-primary mt-1">{{ selectedSong.artist || '—' }}</p>
                  </div>
                  <div>
                    <span class="text-xs text-text-muted">Album</span>
                    <p class="text-sm text-text-primary mt-1">{{ selectedSong.album || '—' }}</p>
                  </div>
                  <div>
                    <span class="text-xs text-text-muted">Lyricist</span>
                    <p class="text-sm text-text-primary mt-1">{{ formatMeta(songMeta.lyricist) }}</p>
                  </div>
                  <div>
                    <span class="text-xs text-text-muted">Composer</span>
                    <p class="text-sm text-text-primary mt-1">{{ formatMeta(songMeta.composer) }}</p>
                  </div>
                  <div>
                    <span class="text-xs text-text-muted">Arranger</span>
                    <p class="text-sm text-text-primary mt-1">{{ formatMeta(songMeta.arranger) }}</p>
                  </div>
                  <div>
                    <span class="text-xs text-text-muted">Producer</span>
                    <p class="text-sm text-text-primary mt-1">{{ formatMeta(songMeta.producer) }}</p>
                  </div>
                </div>
              </div>
            </Transition>
          </div>
        </div>

        <!-- Error banner -->
        <div v-if="error" class="animate-fade-in mb-6">
          <div class="rounded-xl border border-negative/25 bg-negative/10 px-4 py-3 text-sm text-negative">
            {{ error }}
          </div>
        </div>

        <!-- Lyrics area -->
        <LyricsDisplay
          :lyrics="displayLyrics"
          :is-loading="isLoadingLyrics"
          :show-empty="!selectedSong && searchResults.length === 0"
          @tryQuery="handleTryQuery"
        />
      </main>

      <!-- Footer -->
      <footer class="w-full border-t border-border mt-auto">
        <div class="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-text-muted">
          <span>Sources: LRCLIB, NetEase, KuGou, Local</span>
          <span>Translations via Google</span>
        </div>
      </footer>
    </div>

    <PlaylistsSidebar
      ref="playlistsSidebarRef"
      :isOpen="showPlaylists"
      @close="showPlaylists = false"
      @play="handlePlayFromPlaylist"
    />

    <AuthModal
      :isOpen="showAuthModal"
      @close="showAuthModal = false"
      @success="handleLoginSuccess"
    />

    <PlaylistSelectorModal
      :isOpen="showPlaylistSelector"
      :song="songToAddToPlaylist"
      @close="showPlaylistSelector = false"
      @added="handleSongAddedToPlaylist"
    />

    <!-- About Modal -->
    <Transition name="modal">
      <div
        v-if="showAbout"
        class="fixed inset-0 z-50 flex items-center justify-center p-6"
        @click.self="showAbout = false"
      >
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>

        <div class="relative bg-bg-surface border border-border rounded-2xl max-w-md w-full p-6">
          <button
            type="button"
            @click="showAbout = false"
            class="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-raised transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            aria-label="Close about dialog"
          >
            <X :size="16" :stroke-width="1.5" />
          </button>

          <div class="flex items-center gap-3 mb-4">
            <div class="w-8 h-8 rounded-[6px] bg-accent-seal flex items-center justify-center shrink-0">
              <span class="text-text-primary font-medium text-base leading-none" style="font-family: var(--font-chinese);">词</span>
            </div>
            <div>
              <h2 class="text-base font-medium text-text-primary">Clyricify</h2>
              <p class="text-xs text-text-muted mt-0.5">Chinese lyrics with Pinyin and English translation</p>
            </div>
          </div>

          <p class="text-sm text-text-secondary leading-relaxed mb-5">
            Search Chinese songs across multiple catalogs and read lyrics with tonal Pinyin and English translations stacked line by line.
          </p>

          <ul class="border-t border-border divide-y divide-border text-sm text-text-secondary">
            <li class="py-3">
              <span class="text-text-primary font-medium">Multi-source search</span> — combines LRCLIB, NetEase, KuGou, and local songs
            </li>
            <li class="py-3">
              <span class="text-text-primary font-medium">Tonal Pinyin</span> — generated line by line with tone markers
            </li>
            <li class="py-3">
              <span class="text-text-primary font-medium">English translation</span> — stacked beneath each Chinese line
            </li>
            <li class="pt-3">
              <span class="text-text-primary font-medium">Simplified and Traditional</span> — switches scripts on the fly
            </li>
          </ul>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import * as OpenCC from 'opencc-js'
import { onMounted } from 'vue'
import {
  ChevronDown,
  Github,
  Info,
  ListMusic,
  ListPlus,
  LogOut,
  Music,
  RefreshCw,
  User,
  X,
} from 'lucide-vue-next'

// ── Types ──
interface Song {
  id: string
  name: string
  artist: string
  album?: string
  coverUrl?: string
  duration?: number
  source: 'lrclib' | 'netease' | 'kugou' | 'local'
}

interface LyricLine {
  chinese: string
  pinyin: string
  english: string
  isPlainText?: boolean
}

interface LyricsResponse {
  success: boolean
  lyrics: LyricLine[]
  meta?: any
  hasChinese?: boolean
  error?: string
  refreshQueued?: boolean
  lastUpdated?: number
}

// ── State ──
const searchBarRef = ref<{ setQuery: (q: string) => void } | null>(null)
const searchResults = ref<Song[]>([])
const selectedSong = ref<Song | null>(null)
const coverFailed = ref(false)
const lyrics = ref<LyricLine[]>([])
const isSearching = ref(false)
const isLoadingLyrics = ref(false)
const isRefreshing = ref(false)
const refreshCooldowns = ref<Record<string, number>>({})
const isTraditional = ref(false)
const error = ref('')
const showAbout = ref(false)
const showDetails = ref(false)
const songMeta = ref<{ lyricist?: string; composer?: string; arranger?: string; producer?: string }>({})
const hasChinese = ref(true)

const currentUser = ref<any>(null)
const showAuthModal = ref(false)
const showPlaylists = ref(false)
const playlistsSidebarRef = ref<any>(null)
const showPlaylistSelector = ref(false)
const showAccountDropdown = ref(false)
const songToAddToPlaylist = ref<Song | null>(null)

onMounted(async () => {
  try {
    const data = await $fetch<{ user: any }>('/api/auth/me')
    currentUser.value = data.user
  } catch (e) {
    // Not logged in
  }
})

function handleLoginSuccess(user: any) {
  currentUser.value = user
}

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  currentUser.value = null
  showPlaylists.value = false
}

function handleAddToPlaylist(song: Song) {
  if (!currentUser.value) {
    showAuthModal.value = true
    return
  }
  songToAddToPlaylist.value = song
  showPlaylistSelector.value = true
}

function handleSongAddedToPlaylist(playlistId: string) {
  if (playlistsSidebarRef.value) {
    playlistsSidebarRef.value.refreshPlaylistIfActive(playlistId)
  }
}

// Below this width an open sidebar leaves too little room for the reading column
const SIDEBAR_AUTO_CLOSE_BELOW_PX = 1420

async function handlePlayFromPlaylist(song: any) {
  if (window.innerWidth < SIDEBAR_AUTO_CLOSE_BELOW_PX) {
    showPlaylists.value = false
  }
  await handleSelectSong(song as Song, 'playlist')
}

function formatMeta(val: string | undefined | null) {
  if (!val || val.toLowerCase() === 'null') return '—'
  return val
}

function formatSource(source: Song['source']): string {
  switch (source) {
    case 'lrclib': return 'LRCLIB'
    case 'netease': return 'NetEase'
    case 'kugou': return 'KuGou'
    case 'local': return 'Local'
  }
}

// ── OpenCC converters ──
// T→S: normalize any incoming lyrics to Simplified (canonical form)
const t2sConverter = OpenCC.ConverterFactory(
  OpenCC.Locale.from.tw,
  OpenCC.Locale.to.cn
)
// S→T: convert Simplified to Traditional for display
const s2tConverter = OpenCC.ConverterFactory(
  OpenCC.Locale.from.cn,
  OpenCC.Locale.to.tw
)

function toSimplified(text: string): string {
  return t2sConverter(text)
}

// ── Computed: normalize Chinese lines, skip plain text lines ──
const displayLyrics = computed<LyricLine[]>(() => {
  return lyrics.value.map((line) => {
    if (line.isPlainText) return line

    const simplified = toSimplified(line.chinese)
    return {
      ...line,
      chinese: isTraditional.value ? s2tConverter(simplified) : simplified,
    }
  })
})

function handleTryQuery(query: string) {
  if (searchBarRef.value) {
    searchBarRef.value.setQuery(query)
  } else {
    handleSearch(query)
  }
}

// ── Search handler ──
async function handleSearch(query: string) {
  error.value = ''
  isSearching.value = true

  try {
    const data = await $fetch<{ results: Song[] }>('/api/search', {
      params: { q: query },
    })
    searchResults.value = data.results
  } catch (e: any) {
    error.value = e.data?.statusMessage || 'Search failed, please try again'
    searchResults.value = []
  } finally {
    isSearching.value = false
  }
}

// ── Clear search ──
function handleClearSearch() {
  searchResults.value = []
  error.value = ''
}

// ── Background refresh watcher ──
let refreshWatchTimer: ReturnType<typeof setTimeout> | null = null

function stopRefreshWatch() {
  if (refreshWatchTimer) {
    clearTimeout(refreshWatchTimer)
    refreshWatchTimer = null
  }
}

function watchForBackgroundRefresh(song: Song, servedVersion: number) {
  stopRefreshWatch()
  let attempts = 0

  const check = async () => {
    refreshWatchTimer = null
    if (!selectedSong.value || selectedSong.value.id !== song.id) return

    try {
      const v = await $fetch<{ lastUpdated: number }>('/api/lyrics-version', {
        params: { id: song.id },
      })
      if (v.lastUpdated > servedVersion) {
        const data = await $fetch<LyricsResponse>('/api/lyrics', {
          params: { id: song.id, name: song.name, artist: song.artist },
        })
        if (data.success && selectedSong.value?.id === song.id) {
          lyrics.value = data.lyrics
          songMeta.value = data.meta || {}
          hasChinese.value = data.hasChinese !== false
          console.log(`[Hot Swap] Lyrics for ${song.id} updated in background!`)
        }
        return
      }
    } catch {
      // Transient failure — retry on the next tick
    }

    if (++attempts < 8) {
      refreshWatchTimer = setTimeout(check, 15000)
    }
  }

  refreshWatchTimer = setTimeout(check, 15000)
}

// ── Song selection ──
async function handleSelectSong(song: Song, context: 'search' | 'playlist' = 'search') {
  stopRefreshWatch()
  error.value = ''
  coverFailed.value = false
  selectedSong.value = song
  searchResults.value = []
  isLoadingLyrics.value = true
  lyrics.value = []

  try {
    const data = await $fetch<LyricsResponse>('/api/lyrics', {
      params: {
        id: song.id,
        name: song.name,
        artist: song.artist,
        context,
      },
    })

    if (data.success) {
      lyrics.value = data.lyrics
      songMeta.value = data.meta || {}
      hasChinese.value = data.hasChinese !== false
      if (data.refreshQueued) {
        watchForBackgroundRefresh(song, data.lastUpdated || 0)
      }
    } else {
      error.value = data.error || 'No lyrics found for this song'
    }
  } catch (e: any) {
    error.value = e.data?.statusMessage || 'Failed to load lyrics'
  } finally {
    isLoadingLyrics.value = false
  }
}

// ── Clear selection ──
function clearSelection() {
  stopRefreshWatch()
  selectedSong.value = null
  coverFailed.value = false
  lyrics.value = []
  error.value = ''
  isTraditional.value = false
  showDetails.value = false
  songMeta.value = {}
  hasChinese.value = true
}

async function handleManualRefresh() {
  if (!selectedSong.value || isRefreshing.value) return

  const now = Date.now()
  const lastRefresh = refreshCooldowns.value[selectedSong.value.id] || 0
  // 60 second cooldown per song
  if (now - lastRefresh < 60000) {
    error.value = 'Wait a minute before refreshing this song again'
    return
  }

  isRefreshing.value = true
  error.value = ''
  stopRefreshWatch()

  try {
    const data = await $fetch<LyricsResponse>('/api/lyrics', {
      params: {
        id: selectedSong.value.id,
        name: selectedSong.value.name,
        artist: selectedSong.value.artist,
        forceRefresh: 'true',
      },
    })

    if (data.success) {
      lyrics.value = data.lyrics
      songMeta.value = data.meta || {}
      hasChinese.value = data.hasChinese !== false
      refreshCooldowns.value[selectedSong.value.id] = Date.now()
    } else {
      error.value = data.error || 'Failed to refresh lyrics'
    }
  } catch (e: any) {
    error.value = e.data?.statusMessage || 'Failed to refresh lyrics'
  } finally {
    isRefreshing.value = false
  }
}
</script>
