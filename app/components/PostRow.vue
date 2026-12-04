<script setup lang="ts">
import type { BlogPostSummary } from '~/composables/useBlog'

const props = defineProps<{
  post: BlogPostSummary
  live?: boolean
  showDescription?: boolean
  lit?: boolean
  dim?: boolean
}>()

const station = computed(() => stationFor(props.post.tags))
const year = computed(() => new Date(props.post.pubDatetime).getFullYear())
const minutes = computed(() => props.post.readingMinutes)
</script>

<template>
  <NuxtLink
    :to="postPath(post)"
    class="part group"
    :data-lit="lit || undefined"
    :data-dim="dim || undefined"
  >
    <span class="part-station flex items-baseline gap-2 whitespace-nowrap text-(--ink-2)">
      <span class="stencil text-lg">ST-{{ station.code }}</span>
      <span class="marking text-[0.8125rem]">{{ station.name }}</span>
    </span>

    <span class="part-title min-w-0">
      <span class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span class="text-lg font-semibold leading-snug text-(--ink) decoration-(--tape) decoration-2 underline-offset-4 group-hover:underline">
          {{ post.title }}
        </span>
        <span
          v-if="live"
          class="marking inline-flex items-center gap-1.5 text-[0.8125rem] text-(--live)"
        >
          <span
            class="lamp size-2!"
            data-state="live"
            aria-hidden="true"
          />
          Latest
        </span>
      </span>
      <span
        v-if="showDescription"
        class="mt-1.5 line-clamp-2 block max-w-[68ch] text-[0.9375rem] leading-relaxed text-(--ink-2)"
      >
        {{ post.description }}
      </span>
    </span>

    <span class="data text-(--ink-2)">{{ year }}</span>
    <span class="data text-right text-(--ink-2)">{{ minutes }} min</span>
  </NuxtLink>
</template>
