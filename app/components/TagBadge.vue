<script setup lang="ts">
const props = defineProps<{
  tag: string
}>()

const slug = computed(() => tagSlug(props.tag))
</script>

<template>
  <NuxtLink
    :to="`/posts?tag=${slug}`"
    class="data border-2 border-(--line) px-2 py-1 text-(--ink-2) transition-colors hover:border-(--line-strong) hover:text-(--ink)"
  >
    #{{ slug }}
  </NuxtLink>
</template>
