<script setup lang="ts">
const route = useRoute()
const site = useSiteConfig()

// Content paths are stored without a trailing slash, but Cloudflare's canonical
// URL carries one (the no-slash URL redirects to it). Strip any trailing slash
// so the query matches the same document on both the server and the client —
// otherwise a direct hit on the trailing-slash URL finds nothing and the page
// renders blank after hydration.
const contentPath = route.path.replace(/\/+$/, '') || '/'

const { data: project } = await useAsyncData(`project-${contentPath}`, () => {
  return queryCollection('showcase')
    .path(contentPath)
    .first()
})

if (!project.value || (!import.meta.dev && project.value.draft)) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}

const ogImage = computed(() => project.value?.image || '/arizmuajianisan-og.jpg')
const canonicalUrl = computed(() => `${site.url}${projectPath(project.value!)}`)

useSeoMeta({
  title: () => project.value?.title,
  description: () => project.value?.description,
  ogTitle: () => project.value?.title,
  ogDescription: () => project.value?.description,
  ogImage: () => ogImage.value
})

useHead({
  link: [{ rel: 'canonical', href: canonicalUrl }]
})
</script>

<template>
  <ArticleShell
    v-if="project"
    :item="project"
    back-to="/showcase"
    back-label="All projects"
  >
    <template #meta="{ item }">
      <ul
        v-if="item.tech?.length"
        class="flex flex-wrap gap-2"
        aria-label="Built with"
      >
        <li
          v-for="tech in item.tech"
          :key="tech"
          class="data border-2 border-(--line) px-2 py-1"
        >
          {{ tech }}
        </li>
      </ul>

      <div
        v-if="item.url || item.repo"
        class="flex flex-wrap gap-3"
      >
        <a
          v-if="item.url"
          :href="item.url"
          target="_blank"
          rel="noopener"
          class="btn-tape"
        >
          Open the app
          <UIcon
            name="i-lucide-arrow-up-right"
            class="arrow size-4.5"
            aria-hidden="true"
          />
        </a>
        <a
          v-if="item.repo"
          :href="item.repo"
          target="_blank"
          rel="noopener"
          class="btn-line"
        >
          <UIcon
            name="i-simple-icons-github"
            class="size-4.5"
            aria-hidden="true"
          />
          Source
        </a>
      </div>
    </template>

    <template #default="{ item }">
      <ContentRenderer :value="item" />
    </template>
  </ArticleShell>
</template>
