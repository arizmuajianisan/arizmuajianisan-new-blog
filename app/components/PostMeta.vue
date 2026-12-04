<script setup lang="ts">
const props = defineProps<{
  date: Date | string
  tags?: string[]
  author?: string
  readingMinutes?: number
}>()

const station = computed(() => stationFor(props.tags))
const formatted = computed(() => formatDate(props.date))
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
    <NuxtLink
      :to="`/posts?station=${station.id}`"
      class="flex items-center gap-2 text-(--ink) hover:underline decoration-(--tape) decoration-2 underline-offset-4"
    >
      <span class="stencil text-lg">ST-{{ station.code }}</span>
      <span class="marking text-[0.8125rem]">{{ station.name }}</span>
    </NuxtLink>
    <time class="data text-(--ink-2)">{{ formatted }}</time>
    <span
      v-if="readingMinutes"
      class="data text-(--ink-2)"
    >{{ readingMinutes }} min read</span>
    <span
      v-if="author"
      class="data text-(--ink-2)"
    >{{ author }}</span>
  </div>
</template>
