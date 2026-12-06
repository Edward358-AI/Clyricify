<template>
  <div class="w-full">
    <!-- Loading skeleton -->
    <div v-if="isLoading" class="space-y-6 mt-8">
      <div v-for="(widths, i) in skeletonWidths" :key="i" class="flex items-start gap-4 px-4">
        <div class="skeleton h-4 w-6 mt-1.5 shrink-0"></div>
        <div class="flex-1 space-y-2">
          <div class="skeleton h-6" :style="{ width: `${widths[0]}%` }"></div>
          <div class="skeleton h-4" :style="{ width: `${widths[1]}%` }"></div>
          <div class="skeleton h-4" :style="{ width: `${widths[2]}%` }"></div>
        </div>
      </div>
    </div>

    <!-- Lyrics display -->
    <div v-else-if="lyrics.length > 0" class="space-y-1 mt-6 animate-fade-in">
      <template v-for="(item, index) in numberedLyrics" :key="index">
        <!-- Stanza pause -->
        <div v-if="item.isSpacer" class="h-6" aria-hidden="true" />

        <!-- Lyric line -->
        <div
          v-else
          role="button"
          tabindex="0"
          @click="toggleActiveLine(index)"
          @keydown.enter.prevent="toggleActiveLine(index)"
          @keydown.space.prevent="toggleActiveLine(index)"
          class="group relative flex items-start gap-3 sm:gap-4 px-3 sm:px-4 py-3 rounded-lg
                 transition-colors duration-150 cursor-pointer
                 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60
                 before:content-[''] before:absolute before:left-0 before:top-3 before:bottom-3 before:w-[2px] before:rounded-full
                 before:transition-colors before:duration-150"
          :class="activeLineIndex === index
            ? 'bg-bg-surface before:bg-accent'
            : 'hover:bg-bg-surface/70 before:bg-transparent hover:before:bg-accent/70'"
        >
          <!-- Mono line index -->
          <span class="w-7 shrink-0 text-right font-mono text-xs text-text-muted/60 tabular-nums select-none pt-1.5">
            {{ String(item.lineNumber).padStart(2, '0') }}
          </span>

          <div class="flex-1 min-w-0">
            <!-- Plain text line (English / non-Chinese) -->
            <template v-if="item.isPlainText">
              <p class="text-base font-normal leading-6 text-text-primary">
                {{ item.chinese }}
              </p>
            </template>

            <!-- Chinese line with upright pinyin + translation -->
            <template v-else>
              <p
                class="text-xl font-medium leading-[1.6] text-text-primary"
                style="font-family: var(--font-chinese), var(--font-sans);"
              >
                {{ item.chinese }}
              </p>

              <p v-if="item.pinyin" class="text-sm leading-5 text-text-secondary mt-1">
                {{ item.pinyin }}
              </p>

              <p v-if="item.english" class="text-sm leading-5 text-text-muted mt-1">
                {{ item.english }}
              </p>
            </template>
          </div>
        </div>
      </template>
    </div>

    <!-- Empty state: annotated liner-note specimen -->
    <div v-else-if="!isLoading && showEmpty" class="mt-4 animate-fade-in">
      <div class="bg-bg-surface border border-border rounded-xl p-4 sm:p-6">
        <!-- Specimen header -->
        <div class="flex items-center justify-between pb-4 mb-4 border-b border-border">
          <div class="min-w-0 truncate">
            <span
              class="text-sm font-medium text-text-primary"
              style="font-family: var(--font-chinese), var(--font-sans);"
            >月亮代表我的心</span>
            <span
              class="text-[13px] text-text-muted ml-2"
              style="font-family: var(--font-chinese), var(--font-sans);"
            >邓丽君</span>
          </div>
          <span class="font-mono text-xs text-text-muted shrink-0">Specimen</span>
        </div>

        <!-- Specimen lines -->
        <div class="space-y-4">
          <!-- Line 01 with active vermilion reading rule and layer labels -->
          <div class="relative flex items-start gap-4 pl-4 pr-2 py-2 rounded-lg bg-bg-raised/40 before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[2px] before:rounded-full before:bg-accent">
            <span class="w-7 shrink-0 text-right font-mono text-xs text-text-muted/60 tabular-nums select-none pt-1.5">
              01
            </span>
            <div class="flex-1 min-w-0 space-y-1">
              <div class="flex items-baseline justify-between gap-4">
                <p
                  class="text-xl font-medium leading-[1.6] text-text-primary"
                  style="font-family: var(--font-chinese), var(--font-sans);"
                >
                  你问我爱你有多深
                </p>
                <span class="hidden sm:inline font-mono text-xs text-text-muted shrink-0">Hanzi</span>
              </div>
              <div class="flex items-baseline justify-between gap-4">
                <p class="text-sm leading-5 text-text-secondary">
                  nǐ wèn wǒ ài nǐ yǒu duō shēn
                </p>
                <span class="hidden sm:inline font-mono text-xs text-text-muted shrink-0">Pinyin</span>
              </div>
              <div class="flex items-baseline justify-between gap-4">
                <p class="text-sm leading-5 text-text-muted">
                  You ask me how deeply I love you
                </p>
                <span class="hidden sm:inline font-mono text-xs text-text-muted shrink-0">English</span>
              </div>
            </div>
          </div>

          <!-- Line 02 -->
          <div class="relative flex items-start gap-4 pl-4 pr-2 py-2">
            <span class="w-7 shrink-0 text-right font-mono text-xs text-text-muted/60 tabular-nums select-none pt-1.5">
              02
            </span>
            <div class="flex-1 min-w-0">
              <p
                class="text-xl font-medium leading-[1.6] text-text-primary"
                style="font-family: var(--font-chinese), var(--font-sans);"
              >
                月亮代表我的心
              </p>
              <p class="text-sm leading-5 text-text-secondary mt-1">
                yuè liàng dài biǎo wǒ de xīn
              </p>
              <p class="text-sm leading-5 text-text-muted mt-1">
                The moon represents my heart
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick-try queries -->
      <div class="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-text-muted">
        <span>Try searching</span>
        <button
          v-for="sample in sampleQueries"
          :key="sample"
          type="button"
          @click="$emit('tryQuery', sample)"
          class="text-text-secondary hover:text-text-primary underline decoration-border-strong underline-offset-4 hover:decoration-text-secondary transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-sm"
          style="font-family: var(--font-chinese), var(--font-sans);"
        >
          {{ sample }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface LyricLine {
  chinese: string
  pinyin: string
  english: string
  isPlainText?: boolean
}

const props = defineProps<{
  lyrics: LyricLine[]
  isLoading?: boolean
  showEmpty?: boolean
}>()

defineEmits<{
  tryQuery: [query: string]
}>()

const skeletonWidths: [number, number, number][] = [
  [68, 56, 62],
  [82, 64, 74],
  [54, 48, 58],
  [76, 60, 68],
  [62, 52, 64],
  [70, 58, 66],
]

const sampleQueries = ['月亮代表我的心', '晴天', '我们是查理·柯克']

const activeLineIndex = ref<number | null>(null)

watch(() => props.lyrics, () => {
  activeLineIndex.value = null
})

function toggleActiveLine(index: number) {
  activeLineIndex.value = activeLineIndex.value === index ? null : index
}

const numberedLyrics = computed(() => {
  let count = 0
  return props.lyrics.map((line) => {
    const trimmed = line.chinese?.trim() || ''
    if (!trimmed) {
      return {
        ...line,
        isSpacer: true,
        lineNumber: 0,
      }
    }
    count += 1
    return {
      ...line,
      isSpacer: false,
      lineNumber: count,
    }
  })
})
</script>
